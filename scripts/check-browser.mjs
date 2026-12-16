#!/usr/bin/env node
// 배포된 사이트의 작품 페이지를 실제 크롬으로 열어, 작품 이미지가 화면에 그려졌는지 확인해요.
// (GitHub Actions에서 실행) 사용법: SITE_URL=https://... node scripts/check-browser.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = (process.env.SITE_URL || 'https://danggun-tawny.vercel.app').replace(/\/$/, '');
const ids = readdirSync(join(root, 'src/content/posts')).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)).sort();

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
let bad = 0;
for (const id of ids) {
  const url = `${site}/works/${id}/`;
  const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => null);
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const img = document.querySelector('img.art-img');
    if (!img) return { img: false };
    return { img: true, w: img.naturalWidth, h: img.naturalHeight, src: img.currentSrc };
  });
  const ok = res && res.status() === 200 && r.img && r.w > 0;
  if (!ok) bad++;
  console.log(`${ok ? 'OK ' : 'BAD'} ${id} page ${res ? res.status() : 'ERR'} ${r.img ? `${r.w}x${r.h}` : '이미지 없음'}${r.src ? '  ' + r.src.slice(0, 90) : ''}`);
}
// 입체 작품의 슬라이드 사진(gallery)도 모두 열리는지, 충분히 큰지 확인해요
for (const id of ids.filter((i) => /^gallery:/m.test(readFileSync(join(root, 'src/content/posts', `${i}.md`), 'utf8')))) {
  const url = `${site}/studio/gallery/${id}/`;
  const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await page.evaluate(() => document.querySelectorAll('[data-slide] img').forEach((im) => (im.loading = 'eager')));
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(3000);
  const list = await page.evaluate(() =>
    [...document.querySelectorAll('[data-slide] img')].map((im) => ({ w: im.naturalWidth, h: im.naturalHeight, src: im.currentSrc || im.src })),
  );
  if (!res || res.status() !== 200 || !list.length) { bad++; console.log(`BAD ${id} 슬라이드 페이지 ${res ? res.status() : 'ERR'}`); continue; }
  list.forEach((r, k) => {
    // 고화질 기준: 긴 변 1200px 이상
    const ok = r.w > 0 && Math.max(r.w, r.h) >= 1200;
    if (!ok) bad++;
    console.log(`${ok ? 'OK ' : 'BAD'} ${id} 슬라이드 ${k + 1}/${list.length} ${r.w}x${r.h}  ${decodeURIComponent(r.src).slice(0, 110)}`);
  });
}

await browser.close();
if (bad) { console.error(`\n화면에 안 뜬 작품 ${bad}개`); process.exit(1); }
console.log('\n모든 작품 이미지가 브라우저에서 보여요.');
