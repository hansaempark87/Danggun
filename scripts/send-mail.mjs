#!/usr/bin/env node
// 평일 아침, 그날 당근 채팅방용 글을 메일로 보내요. (GitHub Actions에서 실행)
// 필요한 환경 변수: GMAIL_USER (보내는 Gmail 주소), GMAIL_APP_PASSWORD (그 계정의 앱 비밀번호)
// 선택: MAIL_TO (받는 주소, 없으면 GMAIL_USER), 인자로 YYYY-MM-DD를 주면 그 날짜 글
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import nodemailer from 'nodemailer';

const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
const to = process.env.MAIL_TO || GMAIL_USER;
if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
  console.error('GMAIL_USER, GMAIL_APP_PASSWORD 가 설정되지 않았어요.');
  process.exit(1);
}

const script = join(dirname(fileURLToPath(import.meta.url)), 'chat-text.mjs');
const args = process.argv[2] ? [script, process.argv[2]] : [script];
const msg = JSON.parse(execFileSync(process.execPath, args, { encoding: 'utf8' }));

const text = msg.missing
  ? `오늘(${msg.date}) 올릴 글이 아직 준비되지 않았어요.\nsrc/content/posts/${msg.date}.md 파일을 추가해 주세요.`
  : msg.text;
const html = msg.missing ? undefined : msg.html;

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD.replace(/\s+/g, '') },
});
const info = await transporter.sendMail({
  from: `대구 평일 미술관 <${GMAIL_USER}>`,
  to,
  subject: msg.missing ? `${msg.subject} (글 없음)` : msg.subject,
  text,
  html,
});
console.log(`보냈어요: ${msg.subject} (${info.messageId})`);
