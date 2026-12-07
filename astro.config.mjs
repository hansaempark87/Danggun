// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // 도메인을 사기 전에는 Cloudflare 무료 주소(*.pages.dev)를 씁니다.
  // 빌드 환경 변수 SITE_URL 로 실제 주소를 넣어요 (workers.dev 주소 → 도메인 구입 후 https://weekdayart.co.kr).
  site: process.env.SITE_URL || 'https://weekdayart.pages.dev',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  build: { format: 'directory' },
});
