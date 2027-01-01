#!/usr/bin/env node
// 글에 쓴 이미지가 실제로 열리는지 확인해요. (GitHub Actions에서 실행: 이 컨테이너 밖 인터넷이 필요)
// 하나라도 깨지면 실패로 끝나요.
// .github/image-query.txt 가 있으면 줄마다 Wikimedia Commons에서 검색해 후보 파일과 라이선스를 보여 줘요.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const UA = { 'User-Agent': 'weekdayart-image-check/1.0 (static art site)' };
const dir = join(root, 'src/content/posts');
let bad = 0;
let dl = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(url) {
  for (let i = 0; i < 4; i++) {
    const t = await (await fetch(url, { headers: UA })).text();
    try { return JSON.parse(t); } catch { await sleep(5000 * (i + 1)); }
  }
  return {};
}

async function probe(url) {
  // Commons는 요청이 몰리면 잠깐 429를 줘요. 기다렸다가 다시 시도해요.
  let r;
  for (let i = 0; i < 6; i++) {
    r = await probeOnce(url);
    if (r.status !== 429 && r.status < 500) return r;
    // Retry-After 가 오면 그만큼, 없으면 점점 길게(최대 90초) 기다려요.
    const wait = r.retryAfter ? r.retryAfter * 1000 : Math.min(20000 * (i + 1), 90000);
    await sleep(wait);
  }
  return r;
}

async function probeOnce(url) {
  try {
    const res = await fetch(url, { headers: UA, redirect: 'follow' });
    const type = res.headers.get('content-type') || '';
    const buf = await res.arrayBuffer();
    const retryAfter = Number(res.headers.get('retry-after')) || 0;
    return { ok: res.ok && type.startsWith('image/'), status: res.status, type, kb: Math.round(buf.byteLength / 1024), final: res.url, retryAfter: Math.min(retryAfter, 120) };
  } catch (e) {
    return { ok: false, status: 0, type: String(e), kb: 0, final: url };
  }
}

// 굵게(**)가 문장부호에 붙어 있으면 화면에 ** 가 그대로 보여요. 예: **‘시인’**이라고 → ‘**시인**’이라고
for (const f of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
  readFileSync(join(dir, f), 'utf8').split('\n').forEach((line, i) => {
    if (/\*\*[‘“'"(「『《〈\[]|[’”'")」』》〉\]]\*\*[가-힣A-Za-z0-9]/.test(line)) {
      bad++;
      console.log(`BAD ${f}:${i + 1} 굵게 표시가 깨져요 → 따옴표·괄호 안쪽으로 ** 를 옮기세요\n    ${line.trim().slice(0, 120)}`);
    }
  });
}

// 그림 취향 테스트(src/data/eye.ts)의 그림도 열리는지 확인해요.
{
  const src = readFileSync(join(root, 'src/data/eye.ts'), 'utf8');
  const files = [...new Set([...src.matchAll(/file: (?:'((?:[^'\\]|\\.)+)'|"([^"]+)")/g)].map((m) => (m[1] ?? m[2]).replace(/\\'/g, "'")))];
  for (const file of files) {
    const u = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.replaceAll(' ', '_'))}?width=960`;
    const r = await probe(u);
    if (!r.ok) bad++;
    console.log(`${r.ok ? 'OK ' : 'BAD'} eye ${r.status} ${r.type} ${r.kb}KB ${file}`);
  }
}

for (const f of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
  const m = readFileSync(join(dir, f), 'utf8').match(/^---\n([\s\S]*?)\n---/);
  const data = parse(m[1]);
  if (!data.image) { console.log(`- ${f}: 이미지 없음 (포스터로 표시)`); continue; }
  for (const key of ['src', 'zoom']) {
    const u = data.image[key];
    if (!u) continue;
    const r = await probe(u);
    if (!r.ok) bad++;
    console.log(`${r.ok ? 'OK ' : 'BAD'} ${f} ${key} ${r.status} ${r.type} ${r.kb}KB\n    ${u}${r.final !== u ? `\n    -> ${r.final}` : ''}`);
  }
}

// 바깥 링크도 열리는지 봐요. 봇을 막는 사이트가 있어서 실패로 치지는 않고 경고만 해요.
console.log('\n=== 링크');
for (const f of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
  const m = readFileSync(join(dir, f), 'utf8').match(/^---\n([\s\S]*?)\n---/);
  for (const l of parse(m[1]).links || []) {
    let st = 0;
    try { st = (await fetch(l.url, { headers: UA, redirect: 'follow' })).status; } catch {}
    console.log(`${st >= 200 && st < 400 ? 'OK  ' : 'WARN'} ${f} ${st} ${l.url}`);
  }
}

const qfile = join(root, '.github/image-query.txt');
if (existsSync(qfile)) {
  const base = 'https://commons.wikimedia.org/w/api.php?format=json&origin=*&';
  for (const q of readFileSync(qfile, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)) {
    // dl:URL  → candidates/ 폴더에 내려받아요(워크플로가 아티팩트로 올려 눈으로 확인)
    if (q.startsWith('dl:')) {
      const u = q.slice(3);
      const { mkdirSync, writeFileSync } = await import('node:fs');
      mkdirSync(join(root, 'candidates'), { recursive: true });
      dl = (typeof dl === 'number' ? dl : 0) + 1;
      try {
        const res = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36' } });
        const buf = Buffer.from(await res.arrayBuffer());
        const ext = (res.headers.get('content-type') || '').split('/')[1]?.split(';')[0] || 'bin';
        const name = `${String(dl).padStart(2, '0')}.${ext}`;
        writeFileSync(join(root, 'candidates', name), buf);
        console.log(`\n=== 내려받음 ${name} ${res.status} ${Math.round(buf.length / 1024)}KB ${u}`);
      } catch (e) { console.log(`\n=== 내려받기 실패 ${u} ${e}`); }
      continue;
    }
    // txt:키워드|URL  → 공개 페이지 본문에서 키워드 뒤 글(사실 확인용, 최대 2500자)
    if (q.startsWith('txt:')) {
      const [kw, u] = q.slice(4).split('|');
      console.log(`\n=== 본문: ${u} (${kw})`);
      try {
        const res = await fetch(u, { headers: { ...UA, 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36' } });
        const text = (await res.text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
        const i = Math.max(0, text.indexOf(kw));
        console.log(`  status ${res.status}\n  ${text.slice(i, i + 2500)}`);
      } catch (e) { console.log('  실패 ' + e); }
      continue;
    }
    // a:키워드|URL  → 그 페이지에서 글자에 키워드가 들어간 링크(주소 찾기용)
    if (q.startsWith('a:')) {
      const [kw, u] = q.slice(2).split('|');
      console.log(`\n=== 링크 찾기: ${u} (${kw})`);
      try {
        const res = await fetch(u, { headers: { ...UA, 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36' } });
        const html = await res.text();
        const seen = new Set();
        for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
          const t = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          if (!t.includes(kw) || seen.has(m[1])) continue;
          seen.add(m[1]);
          console.log(`  ${t.slice(0, 60)} → ${new URL(m[1].replace(/&amp;/g, '&'), res.url).href}`);
          if (seen.size >= 15) break;
        }
      } catch (e) { console.log('  실패 ' + e); }
      continue;
    }
    // og:URL  → 그 페이지의 대표 이미지(og:image)와 큰 이미지 후보
    if (q.startsWith('og:')) {
      const u = q.slice(3);
      console.log(`\n=== 페이지 이미지: ${u}`);
      try {
        const res = await fetch(u, { headers: { ...UA, 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36' } });
        const html = await res.text();
        const t = (html.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)/i) || html.match(/<title>([^<]+)/i) || [])[1] || '';
        console.log(`  status ${res.status} | final ${res.url} | title ${t.slice(0, 120)}`);
        const d = (html.match(/<meta[^>]+(?:property|name)=["'](?:og:)?description["'][^>]*content=["']([^"']+)/i) || [])[1] || '';
        if (d) console.log(`  desc ${d.slice(0, 700)}`);
        if (u.includes('artsandculture.google.com')) {
          // 작품 정보 표(제목·연도·소장처 등)
          const facts = [...html.matchAll(/<li[^>]*><span[^>]*>([^<]{2,40}):\s*<\/span>([^<]{1,200})/g)].map((m) => `${m[1]}: ${m[2]}`);
          if (facts.length) console.log('  facts ' + facts.slice(0, 14).join(' | '));
          continue;
        }
        const found = new Set();
        for (const m of html.matchAll(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]*>/gi)) {
          const c = m[0].match(/content=["']([^"']+)/i); if (c) found.add('og  ' + new URL(c[1], u).href);
        }
        for (const m of html.matchAll(/<img[^>]+>/gi)) {
          const c = m[0].match(/\s(?:data-src|src)=["']([^"']+)/i);
          const alt = (m[0].match(/alt=["']([^"']*)/i) || [])[1] || '';
          if (c && !/\.svg|logo|icon|sprite|data:/i.test(c[1])) found.add(`img ${new URL(c[1], u).href}  [${alt.slice(0, 60)}]`);
        }
        [...found].slice(0, 15).forEach((x) => console.log('  ' + x));
      } catch (e) { console.log('  실패 ' + e); }
      continue;
    }
    // wp:en:제목  → 위키백과 문서의 대표 이미지
    if (q.startsWith('wp:')) {
      const [, lang, ...rest] = q.split(':');
      const title = rest.join(':');
      console.log(`\n=== 위키백과(${lang}) 대표 이미지: ${title}`);
      await sleep(1500);
      const j = await api(`https://${lang}.wikipedia.org/w/api.php?format=json&action=query&prop=pageimages|images&piprop=original&imlimit=20&redirects=1&titles=${encodeURIComponent(title)}`);
      for (const p of Object.values(j.query?.pages || {})) {
        console.log(`  ${p.title} | original: ${p.original?.source || '(없음)'} ${p.original ? p.original.width + 'x' + p.original.height : ''}`);
        (p.images || []).forEach((im) => console.log(`    - ${im.title}`));
      }
      continue;
    }
    console.log(`\n=== Commons 검색: ${q}`);
    await sleep(1500);
    const s = await api(base + `action=query&list=search&srnamespace=6&srlimit=10&srsearch=${encodeURIComponent(q)}`);
    const titles = (s.query?.search || []).map((x) => x.title);
    if (!titles.length) { console.log('  (결과 없음)'); continue; }
    await sleep(1500);
    const info = await api(base + `action=query&prop=imageinfo&iiprop=url|size|extmetadata&titles=${encodeURIComponent(titles.join('|'))}`);
    for (const p of Object.values(info.query?.pages || {})) {
      const ii = p.imageinfo?.[0];
      if (!ii) continue;
      const md = ii.extmetadata || {};
      const strip = (v) => String(v?.value ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').slice(0, 220);
      console.log(`  ${p.title}\n    ${ii.width}x${ii.height} | ${strip(md.LicenseShortName)} | ${strip(md.Artist)} | ${strip(md.Credit)}\n    ${ii.url}`);
    }
  }
}

if (bad) { console.error(`\n깨진 이미지 ${bad}개`); process.exit(1); }
console.log('\n모든 이미지가 열려요.');
