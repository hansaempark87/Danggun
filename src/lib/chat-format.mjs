// 당근 채팅방용 글 형식. 사이트(스튜디오 페이지)와 메일 발송 스크립트가 함께 써요.
const CORNER_HEAD = {
  masterpiece: ['🖼', '월요명화'],
  exhibition: ['🏛', '대구 전시 브리핑'],
  korea: ['🇰🇷', '한국의 미'],
  details: ['🔍', '숨은그림 읽기'],
  spoonful: ['🎭', '예술 한 스푼'],
};

/**
 * @param {{ id: string, date: string, data: any, siteUrl: string }} p  date: YYYY-MM-DD
 * @returns {string}
 */
export function formatChat({ id, date, data, siteUrl }) {
  const [emoji, name] = CORNER_HEAD[data.corner];
  const head = `${emoji} [${name}] ${date.replaceAll('-', '.')}`;
  const work = data.artist
    ? `《${data.title}》 ${data.artist}${data.year ? `, ${data.year}` : ''}`
    : data.title;
  const lines = [head, '', work, '', String(data.summary).trim(), '', `💬 오늘의 질문: ${data.question}`];
  if (data.answer) lines.push('(정답은 사이트에서 확인해 주세요)');
  lines.push('', `🔗 크게 보기 · 감상 포인트: ${siteUrl}/works/${id}/`);
  if (data.image) lines.push(`📷 ${data.image.credit} · ${data.image.license}`);
  return lines.join('\n');
}
