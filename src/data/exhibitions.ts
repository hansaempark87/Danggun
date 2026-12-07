// 대구 전시 일정. 화요일 '대구 전시 브리핑' 전에 갱신합니다.
// 4단계(문화포털 API 연동)부터는 스크립트가 이 목록을 자동으로 채웁니다.
export type Exhibition = {
  title: string;
  venue: string;
  start: string; // YYYY-MM-DD
  end: string;
  url: string; // 공식 안내 페이지
  free?: boolean;
};

export const EXHIBITIONS: Exhibition[] = [];
