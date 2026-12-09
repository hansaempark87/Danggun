// 「나와 맞는 화가 찾기」 채팅방 미리보기 이미지(og:image)를 만들어요. 1200×630 JPG.
// public/og/eye/index.jpg(테스트 소개) + 화가별 16장(<id>.jpg). GitHub Actions(og-eye 워크플로)에서 돌려요.
// 실행: node --experimental-strip-types scripts/og-eye.mjs
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TYPES, TYPE_ORDER, ARTIST, img } from '../src/data/eye.ts';
import { POOL, ROUNDS } from '../src/data/mind.ts';

const { chromium } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public/og/eye');
const tmp = join(root, '.og-tmp');
mkdirSync(out, { recursive: true });
const outMind = join(root, 'public/og/mind');
mkdirSync(outMind, { recursive: true });
mkdirSync(tmp, { recursive: true });
const fontCss = pathToFileURL(join(root, 'node_modules/@fontsource-variable/noto-sans-kr/index.css')).href;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const base = `
<link rel="stylesheet" href="${fontCss}">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { font-family: 'Noto Sans KR Variable', sans-serif; background: #f3f2ee; color: #111110; display: grid; grid-template-columns: 470px 1fr; -webkit-font-smoothing: antialiased; }
  .art { display: grid; place-items: center; padding: 44px; position: relative; overflow: hidden; }
  .art img { max-width: 100%; max-height: 100%; object-fit: contain; box-shadow: 0 30px 60px -22px rgba(0,0,0,.6); }
  .txt { padding: 56px 64px 52px 60px; display: flex; flex-direction: column; }
  .kick { display: flex; align-items: center; gap: 10px; font-size: 21px; font-weight: 600; color: #8a8882; letter-spacing: -0.01em; }
  .kick i { width: 12px; height: 12px; border-radius: 50%; background: #d8321e; }
  .who { margin-top: auto; font-size: 27px; font-weight: 600; color: #8a8882; letter-spacing: -0.02em; }
  h1 { font-size: 66px; font-weight: 800; letter-spacing: -0.05em; line-height: 1.12; margin: 6px 0 12px; word-break: keep-all; }
  .line { font-size: 27px; font-weight: 600; color: #3b3a37; letter-spacing: -0.03em; line-height: 1.4; word-break: keep-all; }
  .chips { display: flex; gap: 8px; margin-top: 18px; }
  .chips span { border: 2px solid #111110; border-radius: 99px; padding: 4px 16px; font-size: 19px; font-weight: 700; }
  .foot { margin-top: auto; display: flex; align-items: center; justify-content: space-between; }
  .go { background: #111110; color: #f3f2ee; border-radius: 99px; padding: 14px 30px; font-size: 25px; font-weight: 700; letter-spacing: -0.02em; }
  .go b { color: #ff8a73; font-weight: 800; }
  .meta { font-size: 20px; color: #8a8882; font-weight: 600; }
</style>`;

const typeHtml = (code) => {
  const t = TYPES[code];
  const x = ARTIST[code];
  return `<!doctype html><html><head><meta charset="utf-8">${base}</head><body>
  <div class="art" style="background:${t.color}"><img src="${esc(img(x.works[0].file, 960))}"></div>
  <div class="txt">
    <p class="kick"><i></i>대구 평일 미술관 · 나와 맞는 화가 찾기</p>
    <p class="who">친구와 가장 잘 맞는 화가는</p>
    <h1>${esc(t.artist)}</h1>
    <p class="line">${esc(t.line)}</p>
    <div class="chips">${x.keywords.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
    <div class="foot"><span class="go">나도 찾아보기 <b>→</b></span><span class="meta">${esc(x.years)} · ${esc(x.from)}</span></div>
  </div></body></html>`;
};

const indexHtml = () => {
  const arts = [ARTIST.FCPD.works[0], ARTIST.RCPD.works[0], ARTIST.FCIE.works[0]];
  return `<!doctype html><html><head><meta charset="utf-8">${base}
  <style>
    .art { background: #2a2925; }
    .fan { position: relative; width: 100%; height: 100%; }
    .fan img { position: absolute; top: 50%; left: 50%; width: 190px; height: 240px; object-fit: cover; max-height: none; border: 6px solid #f3f2ee; }
    .fan img:nth-child(1) { transform: translate(-104%, -46%) rotate(-8deg); }
    .fan img:nth-child(2) { transform: translate(-50%, -54%); z-index: 2; }
    .fan img:nth-child(3) { transform: translate(4%, -46%) rotate(8deg); }
    h1 { font-size: 76px; margin-top: auto; }
  </style></head><body>
  <div class="art"><div class="fan">${arts.map((a) => `<img src="${esc(img(a.file, 640))}">`).join('')}</div></div>
  <div class="txt">
    <p class="kick"><i></i>대구 평일 미술관</p>
    <h1>나와 맞는<br>화가 찾기</h1>
    <p class="line">질문 9개와 이름을 가린 그림 월드컵으로<br>화가 16명 중 나와 닮은 한 명을</p>
    <div class="foot"><span class="go">찾아보기 <b>→</b></span><span class="meta">4분 · 화가 16명</span></div>
  </div></body></html>`;
};


// 「마음을 읽는 큐레이터」 소개(index)와 도전장(0~20)
const mindBase = `<link rel="stylesheet" href="${fontCss}"><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { font-family: 'Noto Sans KR Variable', sans-serif; background: #161512; color: #f3f2ee; -webkit-font-smoothing: antialiased; display: grid; grid-template-columns: 1fr 420px; }
  .txt { padding: 56px 40px 52px 64px; display: flex; flex-direction: column; }
  .kick { display: flex; align-items: center; gap: 10px; font-size: 21px; font-weight: 600; color: rgba(243,242,238,.6); }
  .kick i { width: 12px; height: 12px; border-radius: 50%; background: #d8321e; }
  .go { background: #f3f2ee; color: #161512; border-radius: 99px; padding: 14px 30px; font-size: 25px; font-weight: 700; }
  .go b { color: #d8321e; }
  .foot { margin-top: auto; display: flex; align-items: center; justify-content: space-between; }
  .meta { font-size: 20px; color: rgba(243,242,238,.55); font-weight: 600; }
  .art { position: relative; overflow: hidden; }
  .art img { position: absolute; width: 230px; height: 290px; object-fit: cover; border: 6px solid #f3f2ee; box-shadow: 0 24px 50px -20px rgba(0,0,0,.8); }
  .art img:nth-child(1) { left: 40px; top: 70px; transform: rotate(-7deg); }
  .art img:nth-child(2) { left: 150px; top: 250px; transform: rotate(6deg); z-index: 2; }
  .seal { position: absolute; left: 150px; top: 215px; z-index: 3; width: 84px; height: 84px; border-radius: 50%; background: #d8321e; display: grid; place-items: center; font-size: 38px; box-shadow: 0 12px 30px -8px rgba(0,0,0,.6); }
  .dots { display: grid; grid-template-columns: repeat(20, 1fr); gap: 6px; width: 560px; margin-top: 22px; }
  .dots span { height: 10px; border-radius: 5px; background: rgba(243,242,238,.2); }
  .dots span.on { background: #ff8a73; }
</style>`;
const mindArt = () => {
  const a = POOL.find((p) => p.key === 'pearl'), b = POOL.find((p) => p.key === 'wave');
  return `<div class="art"><img src="${esc(img(a.file, 640))}"><img src="${esc(img(b.file, 640))}"><span class="seal"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2" fill="#fff"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span></div>`;
};
const mindIndexHtml = () => `<!doctype html><html><head><meta charset="utf-8">${mindBase}<style>h1 { font-size: 80px; font-weight: 800; letter-spacing: -0.05em; line-height: 1.1; margin-top: auto; } .line { font-size: 27px; font-weight: 600; color: rgba(243,242,238,.8); margin-top: 16px; line-height: 1.45; }</style></head><body>
  <div class="txt"><p class="kick"><i></i>대구 평일 미술관</p>
  <h1>마음을 읽는<br>큐레이터</h1>
  <p class="line">당신이 고르기 전에, 큐레이터가<br>선택을 미리 예측해 봉인해 둬요</p>
  <div class="foot"><span class="go">겨뤄 보기 <b>→</b></span><span class="meta">20라운드 · 3분</span></div></div>
  ${mindArt()}</body></html>`;
const mindScoreHtml = (n) => `<!doctype html><html><head><meta charset="utf-8">${mindBase}<style>
  .who { margin-top: auto; font-size: 30px; font-weight: 600; color: rgba(243,242,238,.75); }
  .big { display: flex; align-items: baseline; gap: 14px; margin-top: 4px; }
  .big b { font-size: 150px; font-weight: 800; letter-spacing: -0.06em; line-height: 1; color: #ff8a73; }
  .big span { font-size: 40px; font-weight: 700; }
</style></head><body>
  <div class="txt"><p class="kick"><i></i>대구 평일 미술관 · 마음을 읽는 큐레이터</p>
  <p class="who">친구는 큐레이터에게 마음을</p>
  <p class="big"><b>${n}</b><span>/ ${ROUNDS}번 들켰어요</span></p>
  <div class="dots">${Array.from({ length: ROUNDS }, (_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div>
  <div class="foot"><span class="go">나는 몇 번? 도전 <b>→</b></span></div></div>
  ${mindArt()}</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
if (process.env.OG_MOCK) {
  // 로컬 확인용: 그림 대신 색 상자
  let n = 0;
  await page.route('**/commons.wikimedia.org/**', (r) => r.fulfill({ contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${n++ % 2 ? 1000 : 640}"><rect width="100%" height="100%" fill="hsl(${n * 47},45%,55%)"/></svg>` }));
}

async function shoot(name, html, file, size) {
  const p = join(tmp, `${name}.html`);
  writeFileSync(p, html);
  for (let i = 0; i < 4; i++) {
    if (size) await page.setViewportSize(size);
    await page.goto(pathToFileURL(p).href, { waitUntil: 'load', timeout: 90000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    const ok = await page.evaluate(() => [...document.images].every((im) => im.complete && im.naturalWidth > 0));
    if (ok) break;
    console.log(`  ${name}: 그림을 다시 불러와요 (${i + 1})`);
    await page.waitForTimeout(8000 * (i + 1));
  }
  const ok = await page.evaluate(() => [...document.images].every((im) => im.naturalWidth > 0));
  await page.screenshot({ path: file, type: file.endsWith('.png') ? 'png' : 'jpeg', quality: file.endsWith('.png') ? undefined : 86, fullPage: !!size });
  console.log(`${ok ? 'OK ' : 'BAD'} ${file.replace(root + '/', '')}`);
  if (size) await page.setViewportSize({ width: 1200, height: 630 });
  return ok;
}

let bad = 0;
for (const f of readdirSync(out)) if (f.endsWith('.jpg')) rmSync(join(out, f));
if (!(await shoot('index', indexHtml(), join(out, 'index.jpg')))) bad++;
for (const code of TYPE_ORDER) {
  if (!(await shoot(code, typeHtml(code), join(out, `${ARTIST[code].id}.jpg`)))) bad++;
  await page.waitForTimeout(600);
}
for (const f of readdirSync(outMind)) if (f.endsWith('.jpg')) rmSync(join(outMind, f));
if (!(await shoot('mind-index', mindIndexHtml(), join(outMind, 'index.jpg')))) bad++;
for (let n = 0; n <= ROUNDS; n++) if (!(await shoot(`mind-${n}`, mindScoreHtml(n), join(outMind, `${n}.jpg`)))) bad++;
await browser.close();
rmSync(tmp, { recursive: true, force: true });
if (bad) { console.error(`그림이 안 뜬 미리보기 ${bad}장`); process.exit(1); }
