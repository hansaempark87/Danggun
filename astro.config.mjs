// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// 지금은 GitHub Pages 주소(https://hansaempark87.github.io/Danggun/)로 운영해요.
// 도메인을 산 뒤에는 빌드 환경 변수 SITE_URL=https://weekdayart.co.kr, BASE_PATH=/ 로 바꾸면 끝.
export default defineConfig({
  site: process.env.SITE_URL || 'https://hansaempark87.github.io',
  base: process.env.BASE_PATH || '/Danggun',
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
