// 「내 마음이 머무는 그림」 채팅방 미리보기 이미지(og:image)를 만들어요. 1200×630 JPG.
// public/og/eye/index.jpg(테스트 소개) + 타입별 16장. GitHub Actions(og-eye 워크플로)에서 돌려요.
// 실행: node --experimental-strip-types scripts/og-eye.mjs
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AXES, TYPES, TYPE_ORDER, QUESTIONS, img } from '../src/data/eye.ts';

const { chromium } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public/og/eye');
const tmp = join(root, '.og-tmp');
mkdirSync(out, { recursive: true });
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
  const chips = AXES.map((a, i) => (code[i] === a.a.k ? a.a : a.b).name);
  return `<!doctype html><html><head><meta charset="utf-8">${base}</head><body>
  <div class="art" style="background:${t.color}"><img src="${esc(img(t.art.file, 960))}"></div>
  <div class="txt">
    <p class="kick"><i></i>대구 평일 미술관 · 내 마음이 머무는 그림</p>
    <p class="who">친구의 그림 타입은</p>
    <h1>${esc(t.name)}</h1>
    <p class="line">${esc(t.line)}</p>
    <div class="chips">${chips.map((c) => `<span>${c}</span>`).join('')}</div>
    <div class="foot"><span class="go">나도 해 보기 <b>→</b></span><span class="meta">16문항 · 4분</span></div>
  </div></body></html>`;
};

const indexHtml = () => {
  const arts = [TYPES.FCPD.art, TYPES.RCPD.art, TYPES.FCIE.art];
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
    <h1>내 마음이<br>머무는 그림</h1>
    <p class="line">미술관을 한 바퀴 돌며 찾는 나의 그림 타입,<br>그리고 나와 어울리는 화가</p>
    <div class="foot"><span class="go">해 보기 <b>→</b></span><span class="meta">16문항 · 4분 · 16가지 타입</span></div>
  </div></body></html>`;
};

// 그림 조각(3장 질문) 확인용 미리보기 — 사람이 눈으로 확인하려고 만들어요
const cropHtml = () => {
  const items = QUESTIONS.flatMap((q) => q.opts.filter((o) => o.crop).map((o) => o));
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    body { margin: 0; display: grid; grid-template-columns: repeat(${items.length}, 300px); gap: 10px; background: #fff; width: ${items.length * 310}px; }
    .f { width: 300px; height: 300px; overflow: hidden; } .f img { width: 100%; height: 100%; object-fit: cover; }
    .w { width: 300px; height: 300px; } .w img { width: 100%; height: 100%; object-fit: contain; }
  </style></head><body>
  ${items.map((o) => `<div class="f"><img src="${esc(img(o.art.file, 1600))}" style="transform:scale(${o.crop.z});transform-origin:${o.crop.x}% ${o.crop.y}%;object-position:${o.crop.x}% ${o.crop.y}%"></div>`).join('')}
  ${items.map((o) => `<div class="w"><img src="${esc(img(o.art.file, 960))}"></div>`).join('')}
  </body></html>`;
};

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
if (!(await shoot('index', indexHtml(), join(out, 'index.jpg')))) bad++;
for (const code of TYPE_ORDER) {
  if (!(await shoot(code, typeHtml(code), join(out, `${code}.jpg`)))) bad++;
  await page.waitForTimeout(600);
}
if (process.env.CROP_PREVIEW) {
  mkdirSync(join(root, '.github/preview'), { recursive: true });
  await shoot('crops', cropHtml(), join(root, '.github/preview/crops.png'), { width: 1240, height: 620 });
}
await browser.close();
rmSync(tmp, { recursive: true, force: true });
if (bad) { console.error(`그림이 안 뜬 미리보기 ${bad}장`); process.exit(1); }
