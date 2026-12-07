import { getCollection, type CollectionEntry } from 'astro:content';
// @ts-ignore - 공용 JS 모듈
import { formatChat } from './chat-format.mjs';
import { SITE } from '../data/site';

export type Post = CollectionEntry<'posts'>;

/** 오늘 날짜(한국 시간) YYYY-MM-DD */
export function todayKST(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export function ymd(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** 초안이 아닌 모든 글 (예약 포함), 최신순 */
export async function getAllPosts(): Promise<Post[]> {
  const all = await getCollection('posts', (p) => !p.data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** 오늘(한국 시간) 기준으로 공개된 글인지 */
export function isPublished(p: Post): boolean {
  const showFuture = import.meta.env.DEV || import.meta.env.SHOW_FUTURE === '1';
  return showFuture || ymd(p.data.date) <= todayKST();
}

/** 공개된 글만, 최신순. 개발 중이거나 SHOW_FUTURE=1 이면 예약 글도 보여 줍니다. */
export async function getPublished(): Promise<Post[]> {
  const showFuture = import.meta.env.DEV || import.meta.env.SHOW_FUTURE === '1';
  const today = todayKST();
  const all = await getCollection('posts', (p) => !p.data.draft);
  return all
    .filter((p) => showFuture || ymd(p.data.date) <= today)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
export function formatDate(d: Date): string {
  const s = ymd(d).replaceAll('-', '.');
  return `${s} ${DAYS[d.getUTCDay()]}`;
}

/** 당근 모임 채팅방에 붙여 넣을 글 */
export function chatText(p: Post): string {
  return formatChat({ id: p.id, date: ymd(p.data.date), data: p.data, siteUrl: SITE.url });
}
