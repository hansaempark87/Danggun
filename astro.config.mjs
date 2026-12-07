// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// 사이트 주소
// - Vercel에서 빌드하면 Vercel이 알려 주는 프로덕션 주소를 자동으로 써요 (도메인을 연결하면 그 도메인).
// - 직접 정하고 싶으면 빌드 환경 변수 SITE_URL / BASE_PATH 로 덮어써요.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL || (vercelUrl ? `https://${vercelUrl}` : 'https://danggun-tawny.vercel.app');

export default defineConfig({
  site,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => {
        if (page.includes('/studio/')) return false;
        // 예약된 글(미리보기 페이지)은 공개일이 지나야 사이트맵에 들어가요
        const m = page.match(/\/works\/(\d{4}-\d{2}-\d{2})\//);
        const today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
        return !m || m[1] <= today;
      },
    }),
  ],
  build: { format: 'directory' },
});
