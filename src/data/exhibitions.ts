// 대구 전시 일정. 새 전시가 열리면 갱신합니다.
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
