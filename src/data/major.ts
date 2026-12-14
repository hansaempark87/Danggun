// 지역별 대표 전시 (모임장 시범). 각 기관 공식 페이지에서 제목·기간을 직접 확인한 것만 넣어요.
// end 가 지나면 화면에서 저절로 빠져요. 대구는 매주, 다른 지역은 격주로 다시 확인해요.
export type Major = {
  title: string;
  venue: string;
  place?: string; // 전시실
  start: string; // YYYY-MM-DD
  end: string;
  note?: string; // 공식 안내에 나온 사실만
  url: string; // 공식 안내 페이지
};

export type Region = { key: string; name: string; checked: string; majors: Major[] };

export const REGIONS: Region[] = [
  {
    key: 'daegu',
    name: '대구',
    checked: '2026-12-14',
    majors: [
      {
        title: '피카소에서 키키 스미스까지 — 모더니티의 초상',
        venue: '대구미술관',
        place: '1전시실',
        start: '2026-11-17',
        end: '2027-03-14',
        url: 'https://daeguartmuseum.or.kr/index.do?menu_id=00000729',
      },
      {
        title: '이명미: 더 이상은 말할 수 없다',
        venue: '대구미술관',
        place: '2·3전시실, 선큰가든',
        start: '2026-11-03',
        end: '2027-02-14',
        note: '제26회 이인성미술상 수상자전',
        url: 'https://daeguartmuseum.or.kr/index.do?menu_id=00000729',
      },
      {
        title: '고야의 판화: 나는 그것을 보았다',
        venue: '대구미술관',
        place: '6전시실',
        start: '2026-09-15',
        end: '2027-02-14',
        url: 'https://daeguartmuseum.or.kr/index.do?menu_id=00000729',
      },
      {
        title: '스테판 티데: 시간의 어긋남',
        venue: '대구미술관',
        place: '어미홀',
        start: '2026-10-20',
        end: '2027-02-14',
        url: 'https://daeguartmuseum.or.kr/index.do?menu_id=00000729',
      },
      {
        title: '겸재 정선 — 조선의 눈으로 조선을 그리다',
        venue: '대구간송미술관',
        start: '2026-09-16',
        end: '2026-12-27',
        url: 'https://nol.yanolja.com/ticket/products/26011790',
      },
      {
        title: '달구벌達句伐, 이어진 터전, 펼쳐진 세계',
        venue: '국립대구박물관',
        place: '특별전',
        start: '2026-11-24',
        end: '2027-03-07',
        url: 'https://daegu.museum.go.kr/prog/speclDspy/01/kor/sub03_02_01/view.do?mngNo=148',
      },
      {
        title: '보존과학자가 들려주는 고대 나무 이야기',
        venue: '국립대구박물관',
        place: '특별전',
        start: '2026-11-03',
        end: '2027-10-04',
        url: 'https://daegu.museum.go.kr/prog/speclDspy/01/kor/sub03_02_01/view.do?mngNo=149',
      },
      {
        title: '2026 올해의 청년작가',
        venue: '대구문화예술회관 미술관',
        place: '스페이스 하이브 1~5전시실',
        start: '2026-11-12',
        end: '2027-01-10',
        url: 'https://daeguartscenter.or.kr/index.do?menu_id=00000351',
      },
    ],
  },
  {
    key: 'ulsan',
    name: '울산',
    checked: '2026-12-14',
    majors: [
      {
        title: '끝내지 못한 이야기 — 국민화가 이중섭',
        venue: '울산시립미술관',
        start: '2026-10-15',
        end: '2027-01-17',
        url: 'https://www.ulsan.go.kr/s/uam/main.ulsan',
      },
      {
        title: '산업의 꿈, 사람의 시간',
        venue: '울산시립미술관',
        start: '2026-11-05',
        end: '2027-02-21',
        note: '울산광역시 승격 30주년 기념전',
        url: 'https://www.ulsan.go.kr/s/uam/main.ulsan',
      },
      {
        title: '현대 트랜스로컬 시리즈Ⅰ: 호 추 니엔',
        venue: '울산시립미술관',
        place: 'XR랩',
        start: '2026-10-22',
        end: '2027-02-21',
        url: 'https://www.ulsan.go.kr/s/uam/main.ulsan',
      },
      {
        title: '울산 문화유산',
        venue: '울산박물관',
        place: '1층 기획전시실 Ⅰ·Ⅱ',
        start: '2026-10-13',
        end: '2027-01-03',
        note: '최근 국가지정유산으로 승격된 「고래뼈에 박힌 사슴뿔 작살촉」 등 울산의 지정문화유산을 한자리에',
        url: 'https://www.ulsan.go.kr/s/museum/event/siView.do?mId=001003002001000000&unqId=MUSM_000000000001245',
      },
    ],
  },
];
