// 대구의 주요 전시 공간. 전시 일정은 src/data/exhibitions.ts 에서 관리합니다.
export const VENUES = [
  { name: '대구미술관', area: '수성구', note: '대구를 대표하는 공립 미술관. 대형 기획전과 소장품전.' },
  { name: '대구간송미술관', area: '수성구', note: '간송 컬렉션의 국보·보물을 상설로 만나는 곳. 대구미술관과 이웃.' },
  { name: '대구문화예술회관 미술관', area: '달서구', note: '두류공원 옆. 지역 작가전과 공모전이 활발해요.' },
  { name: '대구예술발전소', area: '중구', note: '옛 연초제조창 창고를 고친 복합 문화 공간.' },
  { name: '대구근대역사관', area: '중구', note: '근대 대구의 모습을 담은 역사 전시관.' },
  { name: '봉산문화거리 갤러리', area: '중구', note: '작은 화랑들이 모인 거리. 평일 산책 코스로 좋아요.' },
].map((v) => ({ ...v, map: `https://map.naver.com/p/search/${encodeURIComponent('대구 ' + v.name)}` }));
