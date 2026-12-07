#!/usr/bin/env node
// 사용법: node scripts/chat-text.mjs [YYYY-MM-DD]   (날짜를 빼면 오늘, 한국 시간)
// 그날 당근 채팅방용 글을 JSON으로 출력해요: { date, subject, text, html, url }
// 그날 글이 없으면 { date, subject, missing: true } 를 출력해요.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parse } from 'yaml';
import { formatChat } from '../src/lib/chat-format.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const date = process.argv[2] || new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
const site = (process.env.SITE_URL || 'https://hansaempark87.github.io').replace(/\/$/, '');
const base = (process.env.BASE_PATH ?? '/Danggun').replace(/\/$/, '');
const siteUrl = site + base;
const subject = `[당근]대구평일미술관 메시지_${date.replaceAll('-', '.')}`;

const file = join(root, 'src/content/posts', `${date}.md`);
if (!existsSync(file)) {
  console.log(JSON.stringify({ date, subject, missing: true }, null, 2));
  process.exit(0);
}
const raw = readFileSync(file, 'utf8');
const m = raw.match(/^---\n([\s\S]*?)\n---/);
const data = parse(m[1]);
if (data.draft) {
  console.log(JSON.stringify({ date, subject, missing: true, draft: true }, null, 2));
  process.exit(0);
}
const text = formatChat({ id: date, date, data, siteUrl });
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const url = `${siteUrl}/works/${date}/`;
const html =
  `<div style="font-family:-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;font-size:15px;line-height:1.7;color:#111;white-space:pre-wrap">` +
  esc(text).replace(esc(url), `<a href="${url}" style="color:#d8321e">${url}</a>`) +
  `</div>`;
console.log(JSON.stringify({ date, subject, text, html, url }, null, 2));
