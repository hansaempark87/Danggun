// 예전 GitHub Pages 주소(…github.io/Danggun/…)로 들어오면 새 주소로 보내는 작은 사이트를 만들어요.
import { mkdirSync, writeFileSync } from 'node:fs';
const target = (process.env.SITE_URL || 'https://danggun-tawny.vercel.app').replace(/\/$/, '');
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="robots" content="noindex"><title>대구 평일 미술관</title>
<script>location.replace(${JSON.stringify(target)} + location.pathname.replace(/^\\/Danggun/, '') + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=${target}/"></head>
<body><a href="${target}/">대구 평일 미술관으로 이동</a></body></html>`;
mkdirSync('redirect', { recursive: true });
writeFileSync('redirect/index.html', html);
writeFileSync('redirect/404.html', html);
writeFileSync('redirect/.nojekyll', '');
// 이 브랜치는 Vercel이 빌드하지 않아요
writeFileSync('redirect/vercel.json', JSON.stringify({ git: { deploymentEnabled: false } }, null, 2));
console.log('redirect site ->', target);
