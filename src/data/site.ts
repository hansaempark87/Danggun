export const SITE = {
  name: '대구 평일 미술관',
  nameEn: 'Weekday Art Museum, Daegu',
  url: (import.meta.env.SITE.replace(/\/$/, '') + import.meta.env.BASE_URL).replace(/\/$/, ''),
  description:
    '평일 아침, 작품 한 점. 대구 평일 미술관이 매주 월요일부터 금요일까지 명화와 한국 미술, 대구의 전시 소식을 전해요.',
};

/** 실제 도메인일 때만 검색엔진 노출. *.pages.dev 개발 단계에서는 noindex
 *  (나중에 도메인으로 옮길 때 검색 결과가 둘로 나뉘는 것을 막아요) */
export const INDEXABLE = new URL(SITE.url).hostname === 'weekdayart.co.kr';
