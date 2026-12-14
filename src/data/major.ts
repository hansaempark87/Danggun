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

// match: 공공데이터·KOPIS 지역 이름 중 이 지역으로 볼 것
export type Region = { key: string; name: string; match: string[]; checked?: string; majors: Major[] };


// 다른 지역 대표 전시 (2026-12-14 확인: 기관 공식 페이지, 공공데이터 공식 링크, 언론 보도로 교차 확인)
const NM = (code: string) => `https://www.museum.go.kr/MUSEUM/contents/M0207000000.do?museum=${code}`;
const MORE: Record<string, Major[]> = {
  gyeonggi: [
    { title: '해외 명작: 수련과 샹들리에', venue: '국립현대미술관 과천', start: '2025-10-02', end: '2027-01-03', url: 'https://www.mmca.go.kr/exhibitions/exhibitionsDetail.do?exhFlag=2&exhId=202508210001995' },
    { title: '2026 아트스펙트럼 《방이있고모든라디오가각기다른주파수를향하고있다》', venue: '호암미술관', place: '용인', start: '2026-09-01', end: '2026-12-27', note: '아시아 10개국 창작자 23명(팀)의 작품 63점', url: 'https://www.leeumhoam.org/hoam' },
    { title: '하늘의 잔물결을 따라 — 달, 메아리, 모기, 그리고 밈', venue: '백남준아트센터', place: '용인', start: '2026-11-05', end: '2027-03-28', note: '현대 트랜스로컬 시리즈', url: 'https://njp.ggcf.kr/' },
    { title: '별, 괘卦', venue: '백남준아트센터', place: '용인', start: '2026-07-16', end: '2027-02-14', url: 'https://njp.ggcf.kr/' },
    { title: '사랑노동아시아하기', venue: '경기도미술관', place: '안산', start: '2026-10-29', end: '2027-02-14', url: 'https://gmoma.ggcf.kr/' },
    { title: '확장팩: 아티스틱 리서치', venue: '수원시립아트스페이스광교', start: '2026-08-28', end: '2026-12-20', note: '무료', url: 'https://suma.suwon.go.kr/exhi/schedule_view.do?lang=ko&ge_idx=1269' },
  ],
  incheon: [
    { title: '바이오 프레스코 — 물질과 생명 사이', venue: '인천아트플랫폼', start: '2026-11-19', end: '2027-01-31', note: '한국·프랑스 수교 140주년 기념전 · 무료', url: 'https://inartplatform.kr/program/view?no=1370' },
  ],
  busan: [
    { title: '2026 부산현대미술관 플랫폼 《공생 직조》', venue: '부산현대미술관', place: '2층 전시실5', start: '2026-12-11', end: '2027-03-07', note: '인간·자연·기술의 공존을 다룬 뉴미디어아트 · 무료', url: 'https://www.busan.go.kr/moca/exhibition02/1714074' },
  ],
  gwangju: [
    { title: '2026 국제 하이퍼리얼리즘 《실재와 환영의 미로》', venue: '광주시립미술관', place: '본관 제1·2전시실', start: '2026-10-14', end: '2027-02-14', note: '국내외 14명 작가, 100여 점', url: 'https://gjartmuse.jeonnam-gwangju.go.kr/pj/pjExhibit.php?pageID=artmuse0209000000&action=view&exhiCd=001&lang=kor&eSeq=957' },
    { title: '한·중 수교 35주년 기념 특별전', venue: '광주시립미술관', place: '본관 제5·6전시실', start: '2026-12-02', end: '2027-02-28', note: '한국과 중국의 수묵 작가들', url: 'https://gjartmuse.jeonnam-gwangju.go.kr/pj/pjExhibit.php?pageID=artmuse0209000000&action=view&exhiCd=001&lang=kor&eSeq=963' },
    { title: '모던시대 선비의 안목이 머문 자리 — 일상과 예술의 균형', venue: '국립나주박물관', start: '2026-06-23', end: '2026-12-31', note: '무료', url: 'https://naju.museum.go.kr/prog/spclexht/B/kor/sub02_02_01/view.do?spclExhtId=SPCLEXHT_00000000046' },
  ],
  daejeon: [
    { title: '선과 색, 지역의 기억', venue: '대전시립미술관', start: '2026-10-21', end: '2027-01-31', note: '지역미술조명사업Ⅲ', url: 'https://www.daejeon.go.kr/dma/DmaExhibView.do?exYear=&exType=02&menuSeq=6084&exSeq=106392&&pageIndex=1' },
    { title: '풀의 시간', venue: '대전시립미술관', place: '열린수장고', start: '2026-09-08', end: '2026-12-20', note: '소장품 기획전 · 무료', url: 'https://www.daejeon.go.kr/dma/DmaExhibView.do?exType=01&menuSeq=6082&exSeq=106394&&pageIndex=1' },
    { title: '시대와 함께한 예술가, 이응노', venue: '이응노미술관', start: '2026-01-16', end: '2026-12-25', note: '소장품 상설전', url: 'https://www.leeungnomuseum.or.kr/bbs/bbsView.do?bbsId=exhibit&seqno=7684&pageIndex=1&searchDisplayYn=Y&en=' },
  ],
  gangwon: [
    { title: '강원의 불교미술, 깨달음을 찾는 길', venue: '국립춘천박물관', start: '2025-11-25', end: '2028-12-31', note: '무료', url: 'https://chuncheon.museum.go.kr/prog/spclExht/kor/sub02_03/view.do?pageIndex=1&spclExhtId=SPCLEXHT_00000000403&searchCondition=0&searchBgnDe=&searchEndDe=&searchKeyword=' },
  ],
  chungbuk: [
    { title: '세상의 모든 것 — 시들고 피어나고 그렇게 살아가고', venue: '청주시립미술관', start: '2026-11-17', end: '2027-02-09', url: 'https://cmoa.cheongju.go.kr/www/speclExbiView.do?key=63&exbiNo=868&pageUnit=10&searchCnd=all&searchKrwd=&pageIndex=1&kindExhi=' },
    { title: '특별수장고: 드로잉·일본 현대 판화 소장품', venue: '국립현대미술관 청주', start: '2025-07-22', end: '2026-12-31', note: '무료', url: 'https://www.mmca.go.kr/exhibitions/exhibitionsDetail.do?exhFlag=1&exhId=202507100001975' },
  ],
  chungnam: [
    { title: '한국의 영산, 계룡산', venue: '국립공주박물관', place: '기획전시실', start: '2026-09-22', end: '2027-03-01', url: NM('GONGJU') },
    { title: '상설전시실 재개관', venue: '국립부여박물관', start: '2026-12-15', end: '2027-12-31', url: NM('BUYEO') },
  ],
  jeonbuk: [
    { title: '고귀하고 고귀한 Ⅴ', venue: '전북도립미술관', place: '본관', start: '2026-09-04', end: '2027-01-24', url: 'https://www.jma.go.kr/' },
    { title: '고귀하고 고귀한 Ⅳ', venue: '전북도립미술관', place: '본관', start: '2026-07-10', end: '2026-12-27', url: 'https://www.jma.go.kr/' },
  ],
  gyeongbuk: [
    { title: 'RE: Figure 변화하는 형상, 확장되는 조각', venue: '포항시립미술관', start: '2026-09-22', end: '2027-01-03', note: '2026 스틸아트기획전 · 무료', url: 'https://poma.pohang.go.kr/poma/bbs/board.php?bo_table=exhibition&wr_id=6326&ketime=future' },
    { title: '울릉도, 1919', venue: '독도박물관', place: '울릉', start: '2026-08-14', end: '2027-02-12', note: '무료', url: 'https://www.dokdomuseum.go.kr/ko/page.do?srchVote=-1&srchBgpuid=-1&srchEnable=1&srchSDate=&srchKwd=&srchColumn=&srchEDate=&mnu_uid=371&bod_uid=815&pageNo=1&cmd=2' },
  ],
  gyeongnam: [
    { title: '환영들: 렌즈, 눈, 스크린', venue: '경남도립미술관', place: '1층 영상전시실', start: '2026-11-25', end: '2026-12-27', note: '작가 5명의 영상 상영 프로그램', url: 'https://www.gyeongnam.go.kr/gam/index.gyeong?menuCd=DOM_000003401001000000&pageIndex=1&exhibitKey=1587' },
  ],
  jeju: [
    { title: '찰나의 영원, 제주를 담다 — 고 김영갑 작가 기증 사진전', venue: '국립제주박물관', place: '기획전시실, 브랜드실', start: '2026-06-16', end: '2027-03-01', url: NM('JEJU') },
    { title: '10/10: 미술관 10년의 선택', venue: '제주도립김창열미술관', start: '2026-02-10', end: '2026-12-31', note: '무료', url: 'https://kimtschang-yeul.jeju.go.kr/offExDetail.do?menuNum=3100&searchState=2&idx=133' },
    { title: '피벗 제주: 사진으로 살아가기', venue: '산지천갤러리', start: '2026-12-17', end: '2027-03-14', note: '무료', url: 'https://www.jfac.kr/notification/notice/20630?keyword=%ED%94%BC%EB%B2%97&searchType=titlecontent' },
  ],
};

export const REGIONS: Region[] = [
  {
    key: 'daegu',
    name: '대구',
    match: ['대구'],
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
    key: 'seoul',
    name: '서울',
    match: ['서울'],
    checked: '2026-12-14',
    majors: [
      {
        title: '서도호',
        venue: '국립현대미술관 서울',
        place: '지하1층 3·4·5전시실, 2층 MMCA 스튜디오',
        start: '2026-08-27',
        end: '2027-02-09',
        note: '대학 시절 작업부터 최근작까지 500여 점을 모은 대규모 개인전',
        url: 'https://www.mmca.go.kr/exhibitions/exhibitionsDetail.do?exhFlag=2&exhId=202601200002041',
      },
      {
        title: '서도호의 현장들',
        venue: '국립현대미술관 서울',
        start: '2026-11-11',
        end: '2027-01-10',
        url: 'https://www.mmca.go.kr/exhibitions/exhibitionsDetail.do?exhFlag=1&exhId=202610270002108',
      },
      {
        title: '파리의 이방인',
        venue: '국립현대미술관 덕수궁',
        start: '2026-12-17',
        end: '2027-05-09',
        note: '1925년 파리로 건너간 이종우부터 1950~70년대 프랑스로 간 한국 미술가들',
        url: 'https://www.mmca.go.kr/exhibitions/exhibitionsDetail.do?exhFlag=2&exhId=202601120002030',
      },
      {
        title: '마리 앙투아네트 스타일',
        venue: '국립중앙박물관',
        place: '특별전',
        start: '2026-12-18',
        end: '2027-03-31',
        url: 'https://www.museum.go.kr/MUSEUM/contents/M0202020000.do?schM=view&menuId=current&exhiSpThemId=3763677&listType=gallery',
      },
      {
        title: '천년의 봉인을 열다 — 돈황 불교 사경',
        venue: '국립중앙박물관',
        place: '세계문화관 중앙아시아실',
        start: '2026-10-23',
        end: '2027-01-24',
        note: '소장품 특별공개',
        url: 'https://www.museum.go.kr/MUSEUM/contents/M0202010000.do',
      },
      {
        title: '아는 사람만 아는 문인화가, 이인상',
        venue: '국립중앙박물관',
        place: '서화1실 테마전',
        start: '2026-11-27',
        end: '2027-03-14',
        url: 'https://www.museum.go.kr/MUSEUM/contents/M0202010000.do',
      },
      {
        title: '린 허쉬만 리슨: 나의 [나]들',
        venue: '서울시립미술관 서소문본관',
        place: '2·3층 전시실',
        start: '2026-10-21',
        end: '2027-02-21',
        note: '미디어아트 선구자의 아시아 첫 미술관 개인전 · 무료',
        url: 'https://sema.seoul.go.kr/kr/whatson/exhibition/detail?exNo=1559068',
      },
      {
        title: '요모조모 이슬기',
        venue: '서울시립미술관 서소문본관',
        place: '1층 전시실',
        start: '2026-11-26',
        end: '2027-02-28',
        note: '무료',
        url: 'https://sema.seoul.go.kr/kr/whatson/exhibition/detail?exNo=1596752',
      },
      {
        title: '구정아: 우스모스',
        venue: '리움미술관',
        place: 'M2, 로비, 고미술 상설전시실',
        start: '2026-09-05',
        end: '2026-12-27',
        note: '작가의 국내 최대 규모 개인전',
        url: 'https://www.leeumhoam.org/leeum',
      },
      {
        title: '스페인 미술 500년: 빛과 어둠의 연대기',
        venue: '예술의전당 한가람디자인미술관',
        start: '2026-09-22',
        end: '2027-01-20',
        url: 'https://www.sac.or.kr/site/main/show/show_view?SN=77679',
      },
      {
        title: '다비드 자맹',
        venue: '예술의전당 한가람미술관',
        place: '제7전시실',
        start: '2026-12-10',
        end: '2027-03-28',
        url: 'https://www.sac.or.kr/site/main/show/show_view?SN=78072',
      },
      {
        title: '툴루즈 로트렉과 수잔 발라동: 몽마르트르의 화가들',
        venue: '세종문화회관 미술관',
        start: '2026-11-07',
        end: '2027-02-09',
        url: 'https://www.sejongpac.or.kr/portal/performance/performance/performTicket.do?performIdx=37771&menuNo=200558&sdate=2026-11-12&searchWrd=&searchSort=1&searchGenreCdData=&searchCnd=1&edate=2026-12-12&searchPackage=&pageIndex=1',
      },
      {
        title: '에퀴녹스: 추분_춘분',
        venue: '서울공예박물관',
        place: '전시1동 3층 기획전시실',
        start: '2026-09-22',
        end: '2027-03-07',
        url: 'https://craftmuseum.seoul.go.kr/exhibit/plan/view/194',
      },
      {
        title: '독대 獨對 — 안중근이 남긴 여덟 글자',
        venue: '국립고궁박물관',
        start: '2026-10-27',
        end: '2026-12-27',
        note: '무료',
        url: 'https://www.gogung.go.kr/gogung/bbs/BMSR00002/view.do?boardId=7019&nextBoardId=&preBoardId=&menuNo=800040&gubunCd=&pageIndex=1',
      },
    ],
  },
  {
    key: 'ulsan',
    name: '울산',
    match: ['울산'],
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
  ...([
    ['gyeonggi', '경기', ['경기']],
    ['incheon', '인천', ['인천']],
    ['busan', '부산', ['부산']],
    ['gyeongbuk', '경북', ['경북']],
    ['gyeongnam', '경남', ['경남']],
    ['gwangju', '광주·전남', ['광주', '전남', '광주·전남', '전남광주통합특별시']],
    ['daejeon', '대전', ['대전']],
    ['sejong', '세종', ['세종']],
    ['gangwon', '강원', ['강원']],
    ['chungbuk', '충북', ['충북']],
    ['chungnam', '충남', ['충남']],
    ['jeonbuk', '전북', ['전북']],
    ['jeju', '제주', ['제주']],
  ] as const).map(([key, name, match]) => ({ key, name, match: [...match], majors: MORE[key] ?? [], checked: MORE[key] ? '2026-12-14' : undefined })),
];
