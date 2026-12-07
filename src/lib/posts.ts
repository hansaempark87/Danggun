import { getCollection, type CollectionEntry } from 'astro:content';
import { CORNERS } from '../data/corners';
import { SITE } from '../data/site';

export type Post = CollectionEntry<'posts'>;

/** 오늘 날짜(한국 시간) YYYY-MM-DD */
export function todayKST(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export function ymd(d: Date): string {
  return d.toISOString().slice(0, 10);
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
  const c = CORNERS[p.data.corner];
  const head = `${c.emoji} [${c.name}] ${ymd(p.data.date).replaceAll('-', '.')}`;
  const work = p.data.artist
    ? `《${p.data.title}》 ${p.data.artist}${p.data.year ? `, ${p.data.year}` : ''}`
    : p.data.title;
  const lines = [head, '', work, '', p.data.summary.trim(), '', `💬 오늘의 질문: ${p.data.question}`];
  if (p.data.answer) lines.push('(정답은 사이트에서 확인해 주세요)');
  lines.push('', `🔗 크게 보기 · 감상 포인트: ${SITE.url}/works/${p.id}/`);
  if (p.data.image) lines.push(`📷 ${p.data.image.credit} · ${p.data.image.license}`);
  return lines.join('\n');
}
