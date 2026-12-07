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

async function probe(url) {
  try {
    const res = await fetch(url, { headers: UA, redirect: 'follow' });
    const type = res.headers.get('content-type') || '';
    const buf = await res.arrayBuffer();
    return { ok: res.ok && type.startsWith('image/'), status: res.status, type, kb: Math.round(buf.byteLength / 1024), final: res.url };
  } catch (e) {
    return { ok: false, status: 0, type: String(e), kb: 0, final: url };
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

const qfile = join(root, '.github/image-query.txt');
if (existsSync(qfile)) {
  const api = 'https://commons.wikimedia.org/w/api.php?format=json&origin=*&';
  for (const q of readFileSync(qfile, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)) {
    console.log(`\n=== Commons 검색: ${q}`);
    const s = await (await fetch(api + `action=query&list=search&srnamespace=6&srlimit=8&srsearch=${encodeURIComponent(q)}`, { headers: UA })).json();
    const titles = (s.query?.search || []).map((x) => x.title);
    if (!titles.length) { console.log('  (결과 없음)'); continue; }
    const info = await (await fetch(api + `action=query&prop=imageinfo&iiprop=url|size|extmetadata&titles=${encodeURIComponent(titles.join('|'))}`, { headers: UA })).json();
    for (const p of Object.values(info.query?.pages || {})) {
      const ii = p.imageinfo?.[0];
      if (!ii) continue;
      const md = ii.extmetadata || {};
      const strip = (v) => String(v?.value ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').slice(0, 120);
      console.log(`  ${p.title}\n    ${ii.width}x${ii.height} | ${strip(md.LicenseShortName)} | ${strip(md.Artist)} | ${strip(md.Credit)}\n    ${ii.url}`);
    }
  }
}

if (bad) { console.error(`\n깨진 이미지 ${bad}개`); process.exit(1); }
console.log('\n모든 이미지가 열려요.');
