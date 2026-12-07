import type { APIRoute } from 'astro';
import { SITE, INDEXABLE } from '../data/site';

export const GET: APIRoute = () => {
  const body = INDEXABLE
    ? `User-agent: *\nAllow: /\nDisallow: ${new URL(SITE.url).pathname.replace(/\/$/, '')}/studio/\n\nSitemap: ${SITE.url}/sitemap-index.xml\n`
    : `# 개발 중: 도메인 연결 전까지 검색엔진에 노출하지 않아요\nUser-agent: *\nDisallow: /\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
