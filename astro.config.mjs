// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // 도메인을 사기 전에는 Cloudflare 무료 주소(*.pages.dev)를 씁니다.
  // 도메인 연결 후 Cloudflare Pages 환경 변수 SITE_URL=https://weekdayart.co.kr 로 바꾸면 끝.
  site: process.env.SITE_URL || 'https://weekdayart.pages.dev',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  build: { format: 'directory' },
});
