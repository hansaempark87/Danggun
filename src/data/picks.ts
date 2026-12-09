// 이번 주 추천 전시. 매주 금요일에 다시 골라요(관람객 반응·후기 기사로 확인된 것만).
// end 가 지나면 화면에서 저절로 빠져요.
export type Pick = {
  title: string;
  venue: string;
  start: string; // YYYY-MM-DD
  end: string;
  why: string; // 추천 이유 한두 문장 (확인된 사실만)
  info?: string; // 휴관일·관람료 등
  url: string; // 공식 안내 또는 예매 상세 페이지
  eyes?: string[]; // 그림 취향 테스트 결과와 연결 (light·story·blank·order·heart·hidden)
};

export const PICKS_WEEK = '2026-12-07';

export const PICKS: Pick[] = [
  {
    title: '겸재 정선 — 조선의 눈으로 조선을 그리다',
    venue: '대구간송미술관',
    start: '2026-09-16',
    end: '2026-12-27',
    why: '누적 관람객 10만 명을 넘긴 화제의 특별전. 국보 〈금강전도〉를 비롯한 216점이 나왔고, 관람객 절반 이상이 다른 지역에서 찾아올 만큼 반응이 좋아요.',
    info: '월요일 휴관 · 곧 끝나요',
    url: 'https://nol.yanolja.com/ticket/products/26011790',
    eyes: ['blank', 'order'],
  },
  {
    title: '고야의 판화: 나는 그것을 보았다',
    venue: '대구미술관 6전시실',
    start: '2026-09-15',
    end: '2027-02-14',
    why: '고야의 판화 연작 〈전쟁의 참화〉 에칭 41점. “회화와는 또 다른 방식으로 마음을 무겁게 했다”는 관람 후기처럼, 작은 판화 앞에서 오래 머물게 되는 전시예요.',
    info: '월요일 휴관',
    url: 'https://daeguartmuseum.or.kr/index.do?menu_id=00000729',
    eyes: ['story', 'hidden'],
  },
  {
    title: '피카소에서 키키 스미스까지 — 모더니티의 초상',
    venue: '대구미술관',
    start: '2026-11-17',
    end: '2027-03-14',
    why: '프랑스 릴 메트로폴 현대미술관(LaM)과 함께 만든 국제 교류전. 피카소·모딜리아니부터 키키 스미스까지 ‘초상’ 90여 점을 한자리에서 봐요. 새로 열려 입소문이 막 시작된 전시예요.',
    info: '월요일 휴관 · 성인 10,000원',
    url: 'https://daeguartmuseum.or.kr/index.do?menu_id=00000729',
    eyes: ['light', 'heart'],
  },
];
