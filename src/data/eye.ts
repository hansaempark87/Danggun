// 「나와 맞는 화가 찾기」 — 성향 질문 9개 + 이름을 가린 그림 월드컵(8강·4강·결승 7번) = 16번 고르기.
// 화가 16명은 축 4개 × 2 조합(코드 예: FCPD)마다 한 명씩이에요. 성향 일치도 + 월드컵 선택으로 화가별 일치도를 내요.
// 그림은 모두 저작권이 끝난 작품, Wikimedia Commons 이미지예요. (check-images 가 `file:` 을 모두 열어 봐요)

export type Letter = 'F' | 'R' | 'C' | 'H' | 'P' | 'I' | 'D' | 'E';

export const AXES: { id: string; name: string; a: { k: Letter; name: string; desc: string }; b: { k: Letter; name: string; desc: string } }[] = [
  { id: 'see', name: '보는 방식', a: { k: 'F', name: '느낌', desc: '색과 분위기에 먼저 끌려요' }, b: { k: 'R', name: '이유', desc: '의미와 배경이 먼저 궁금해요' } },
  { id: 'temp', name: '끌리는 온도', a: { k: 'C', name: '고요', desc: '차분하고 조용한 그림' }, b: { k: 'H', name: '열기', desc: '강렬하고 움직이는 그림' } },
  { id: 'world', name: '좋아하는 세계', a: { k: 'P', name: '현실', desc: '일상과 실제 풍경' }, b: { k: 'I', name: '상상', desc: '꿈, 상징, 환상' } },
  { id: 'pace', name: '관람 리듬', a: { k: 'D', name: '몰입', desc: '한 점 앞에 오래' }, b: { k: 'E', name: '탐험', desc: '많이, 넓게' } },
];

export type Art = { file: string; title: string; artist: string; year: string };
export type Crop = { x: number; y: number; z: number }; // 확대 중심(%)과 배율

export type Opt = {
  t?: string; // 글 보기
  art?: Art; // 그림 보기
  crop?: Crop; // 그림 조각(고른 뒤 전체가 보여요)
  colors?: string[]; // 색 조합 보기
  p: Letter[]; // 점수(글자마다 1점)
};

export type Q = {
  kind: 'text' | 'art' | 'crop' | 'titled' | 'palette';
  q: string;
  sub?: string; // 질문 아래 작은 안내
  hero?: Art; // titled: 제목을 가린 그림
  reveal?: string; // titled: 고른 뒤 보여 줄 진짜 제목
  opts: Opt[];
};

export const CHAPTERS = [
  { n: 1, name: '나는 어떤 사람', len: 9, intro: '먼저 미술관에서의 나를 알아볼게요.\n정답은 없어요. 떠오르는 대로 골라 주세요.' },
  { n: 2, name: '그림 월드컵', len: 7, intro: '이름을 가린 그림 8점이 기다려요.\n더 끌리는 쪽을 골라 마지막 한 점을 남겨 주세요.' },
];

const FP = 'https://commons.wikimedia.org/wiki/Special:FilePath/';
export const img = (file: string, w = 960) => `${FP}${encodeURIComponent(file.replaceAll(' ', '_'))}?width=${w}`;

// 자주 쓰는 그림
const A = {
  monet: { file: 'Claude Monet - Water Lilies - Google Art Project (462013).jpg', title: '수련', artist: '클로드 모네', year: '연작, 1897–1926' },
  jeongseonGeumgang: { file: 'Geumgangjeondo.jpg', title: '금강전도', artist: '겸재 정선', year: '1734' },
  jeongseonInwang: { file: 'Inwangjesaekdo.jpg', title: '인왕제색도', artist: '겸재 정선', year: '1751' },
  rousseau: { file: 'La Bohémienne endormie.jpg', title: '잠자는 집시', artist: '앙리 루소', year: '1897' },
  klimt: { file: 'The Kiss - Gustav Klimt - Google Cultural Institute.jpg', title: '키스', artist: '구스타프 클림트', year: '1907–1908' },
  sunflowers: { file: 'Vincent van Gogh - Sunflowers (1888, National Gallery London).jpg', title: '해바라기', artist: '빈센트 반 고흐', year: '1888' },
  starry: { file: 'Vincent van Gogh - Starry Night - Google Art Project.jpg', title: '론강의 별이 빛나는 밤', artist: '빈센트 반 고흐', year: '1888' },
  renoir: { file: 'Auguste Renoir - Dance at Le Moulin de la Galette - Google Art Project.jpg', title: '물랭 드 라 갈레트의 무도회', artist: '오귀스트 르누아르', year: '1876' },
  turner: { file: "J.M.W. Turner – Snow Storm - Steam-Boat off a Harbour's Mouth.jpg", title: '눈보라 — 항구 어귀의 증기선', artist: 'J. M. W. 터너', year: '1842' },
  kandinsky: { file: 'Wassily Kandinsky Composition VIII.jpg', title: '구성 VIII', artist: '바실리 칸딘스키', year: '1923' },
  vermeer: { file: 'Johannes Vermeer - Het melkmeisje - Google Art Project.jpg', title: '우유 따르는 여인', artist: '요하네스 페르메이르', year: '1658 무렵' },
  seodang: { file: 'Danwon Seodang.jpg', title: '서당', artist: '단원 김홍도', year: '18세기 후반' },
  sehando: { file: 'Sehando.jpg', title: '세한도', artist: '추사 김정희', year: '1844' },
  mondrian: { file: 'Piet Mondriaan, 1930 - Mondrian Composition II in Red, Blue, and Yellow.jpg', title: '빨강, 파랑, 노랑의 구성 II', artist: '피에트 몬드리안', year: '1930' },
  caravaggio: { file: 'The Calling of Saint Matthew-Caravaggo (1599-1600).jpg', title: '성 마태오의 소명', artist: '카라바조', year: '1599–1600' },
  games: { file: 'Pieter Bruegel the Elder - Children’s Games - Google Art Project.jpg', title: '아이들의 놀이', artist: '피터르 브뤼헐', year: '1560' },
  wedding: { file: 'Pieter Bruegel the Elder - Peasant Wedding - Google Art Project.jpg', title: '농민의 결혼식', artist: '피터르 브뤼헐', year: '1567 무렵' },
  scream: { file: 'Edvard Munch - The Scream - NG.M.00939 - National Museum of Art, Architecture and Design.jpg', title: '절규', artist: '에드바르 뭉크', year: '1893' },
  bosch: { file: 'Garden delights.jpg', title: '쾌락의 정원', artist: '히에로니무스 보스', year: '1500 무렵' },
  wave: { file: 'Tsunami by hokusai 19th century.jpg', title: '가나가와 해변의 높은 파도 아래', artist: '가쓰시카 호쿠사이', year: '1831 무렵' },
  hammershoi: { file: 'Vilhelm Hammershoi - Interieur mit Rueckenansicht einer Frau - 1903-1904 - Randers Kunstmuseum.jpg', title: '등을 보인 여인이 있는 실내', artist: '빌헬름 함메르쇠이', year: '1903–1904' },
  wanderer: { file: 'Caspar David Friedrich - Wanderer above the sea of fog.jpg', title: '안개 바다 위의 방랑자', artist: '카스파르 다비트 프리드리히', year: '1818 무렵' },
  impression: { file: 'Monet - Impression, Sunrise.jpg', title: '인상, 해돋이', artist: '클로드 모네', year: '1872' },
  surprised: { file: 'Henri Rousseau - Surprise!.jpg', title: '놀람! (열대 폭풍 속의 호랑이)', artist: '앙리 루소', year: '1891' },
  adele: { file: 'Gustav Klimt, 1907, Adele Bloch-Bauer I, Neue Galerie New York.jpg', title: '아델레 블로흐바우어의 초상 I', artist: '구스타프 클림트', year: '1907' },
  sisters: { file: 'Pierre-Auguste Renoir - Two Sisters (On the Terrace) - Google Art Project.jpg', title: '두 자매 (테라스에서)', artist: '오귀스트 르누아르', year: '1881' },
  temeraire: { file: 'Turner - The Fighting Temeraire.jpg', title: '전함 테메레르', artist: 'J. M. W. 터너', year: '1839' },
  comp7: { file: 'Composition VII - Wassily Kandinsky, GAC.jpg', title: '구성 VII', artist: '바실리 칸딘스키', year: '1913' },
  pearl: { file: 'Meisje met de parel.jpg', title: '진주 귀걸이를 한 소녀', artist: '요하네스 페르메이르', year: '1665 무렵' },
  ssireum: { file: 'Danwon Ssireum.jpg', title: '씨름', artist: '단원 김홍도', year: '18세기 후반' },
  broadway: { file: 'Piet Mondrian, 1942 - Broadway Boogie Woogie.jpg', title: '브로드웨이 부기우기', artist: '피에트 몬드리안', year: '1942–1943' },
  bacchus: { file: 'Bacchus-Caravaggio (1598).jpg', title: '바쿠스', artist: '카라바조', year: '1590년대 후반' },
  fools: { file: 'La Nef des fous - Jérôme Bosch - Musée du Louvre Peintures RF 2218.jpg', title: '바보들의 배', artist: '히에로니무스 보스', year: '1500 무렵' },
} satisfies Record<string, Art>;

// 1부 · 나는 어떤 사람 (9개). 2부 그림 월드컵은 화면에서 성향에 맞춰 8점을 골라 만들어요.
export const QUESTIONS: Q[] = [
  {
    kind: 'text',
    q: '미술관 문을 열고 들어섰어요.\n제일 먼저 하는 일은?',
    opts: [
      { t: '안내 지도부터 펼쳐요', p: ['R', 'E'] },
      { t: '끌리는 방으로 그냥 걸어가요', p: ['F', 'D'] },
      { t: '오늘의 대표작 하나만 확인해요', p: ['R', 'D'] },
      { t: '일단 한 바퀴 돌며 분위기를 봐요', p: ['F', 'E'] },
    ],
  },
  {
    kind: 'text',
    q: '오늘 같이 온 사람은요?',
    opts: [
      { t: '혼자가 제일 편해요', p: ['C', 'D'] },
      { t: '그림 설명을 잘해 주는 친구', p: ['R', 'H'] },
      { t: '뭘 봐도 잘 웃는 친구', p: ['H', 'E'] },
      { t: '각자 보다가 출구에서 만나는 친구', p: ['C', 'E'] },
    ],
  },
  {
    kind: 'text',
    q: '오늘 미술관에 있을 시간은 2시간이에요.',
    opts: [
      { t: '한 방에서 몇 점만 오래 볼래요', p: ['D', 'C'] },
      { t: '전관을 빠르게 한 바퀴 돌래요', p: ['E', 'H'] },
      { t: '특별전 하나만 꼼꼼히 볼래요', p: ['R', 'D'] },
      { t: '절반은 카페와 정원에서 보낼래요', p: ['F', 'C'] },
    ],
  },
  {
    kind: 'text',
    q: '한 그림 앞에 선 지 3분이 지났어요.\n지금 당신은?',
    opts: [
      { t: '아직 색을 보고 있어요', p: ['F', 'D'] },
      { t: '그림 속 사람들 사이를 추리하는 중이에요', p: ['R', 'D'] },
      { t: '벌써 다음 그림 앞이에요', p: ['E', 'H'] },
      { t: '앞 벤치에 앉아 멍하니 있어요', p: ['C', 'F'] },
    ],
  },
  {
    kind: 'titled',
    q: '이 그림에 제목을 붙인다면?',
    hero: A.wanderer,
    reveal: '진짜 제목은 「안개 바다 위의 방랑자」예요.',
    opts: [
      { t: '푸른 회색의 아침', p: ['F', 'C'] },
      { t: '그는 왜 여기까지 왔을까', p: ['R', 'D'] },
      { t: '구름 위의 나', p: ['I', 'C'] },
      { t: '등산 3일째', p: ['P', 'H'] },
    ],
  },
  {
    kind: 'titled',
    q: '친구가 이 그림을 보고\n「이건 나도 그리겠다」고 해요.',
    hero: A.mondrian,
    reveal: '피에트 몬드리안, 「빨강, 파랑, 노랑의 구성 II」(1930)',
    opts: [
      { t: '「그럼 그려 봐」 하고 웃어요', p: ['H', 'E'] },
      { t: '왜 대단한지 설명해 줘요', p: ['R', 'D'] },
      { t: '사실 저도 그렇게 생각했어요', p: ['P', 'F'] },
      { t: '「그 말 들으라고 그린 걸지도」', p: ['I', 'R'] },
    ],
  },
  {
    kind: 'palette',
    q: '엽서를 딱 한 장만 산다면?',
    sub: '그림 대신 색만 보여 드려요',
    opts: [
      { t: '새벽의 푸른빛', colors: ['#c9d6df', '#8fa9bb', '#4f6d84', '#e8e2d4'], p: ['F', 'C'] },
      { t: '금박과 진홍', colors: ['#c9a227', '#8c1c13', '#e3c565', '#3b1f1a'], p: ['H', 'I'] },
      { t: '먹과 여백', colors: ['#f2efe6', '#d9d4c7', '#5b5750', '#1d1c1a'], p: ['C', 'R'] },
      { t: '선명한 원색', colors: ['#d8321e', '#1f4e9c', '#f2c230', '#111110'], p: ['H', 'E'] },
    ],
  },
  {
    kind: 'text',
    q: '집에 가는 길,\n머릿속에 가장 오래 남은 건?',
    opts: [
      { t: '그림 한 장의 장면', p: ['F', 'D'] },
      { t: '오늘 새로 알게 된 이야기', p: ['R', 'P'] },
      { t: '그날의 기분과 공기', p: ['F', 'C'] },
      { t: '같이 간 사람과 나눈 대화', p: ['H', 'E'] },
    ],
  },
  {
    kind: 'text',
    q: '출구에 다음 전시 포스터가 붙어 있어요.\n어느 전시에 다시 오고 싶어요?',
    opts: [
      { t: '빛의 순간, 인상파', p: ['F', 'P'] },
      { t: '조선의 풍속화', p: ['R', 'P'] },
      { t: '꿈의 방, 환상 미술', p: ['I', 'E'] },
      { t: '거장의 드로잉 — 그리는 과정', p: ['R', 'D'] },
    ],
  },
];

export type TypeInfo = {
  name: string;
  line: string; // 한 줄 요약
  body: string; // 나는 이런 사람
  tags: string[]; // 좋아하는 그림 타입
  artist: string; // 나와 어울리는 화가
  why: string; // 그 화가와 어울리는 이유
  art: Art; // 대표작
  note: string; // 대표작 한마디
  also: { name: string; why: string }[]; // 이 화가도 좋아할 거예요
  tip: string; // 나의 관람 팁
  posts: string[]; // 우리 미술관 글(공개된 것만 보여요)
  color: string; // 결과 카드 색
};

export const TYPES: Record<string, TypeInfo> = {
  FCPD: {
    name: '새벽의 산책자',
    line: '아무도 없는 아침 전시실을 좋아하는 사람',
    body: '같은 풍경도 아침과 저녁이 다르다는 걸 아는 사람이에요. 무엇을 그렸는지보다 공기의 온도와 빛의 결에 먼저 마음이 가요. 마음에 드는 그림 하나를 찾으면 오래오래 그 앞에 머물러요.',
    tags: ['#인상주의', '#물과빛', '#풍경화', '#파스텔톤'],
    artist: '클로드 모네',
    why: '같은 연못을 30년 가까이 그리고 또 그린 화가예요. 빛 하나에 오래 머무는 당신의 눈과 꼭 닮았어요.',
    art: A.monet,
    note: '지베르니 정원의 연못을 그린 연작이에요. 모네는 말년까지 이 연못만 200점 넘게 그렸어요.',
    also: [
      { name: '조르주 쇠라', why: '햇빛을 작은 점으로 쪼개 화면에 담았어요' },
      { name: '요하네스 페르메이르', why: '창가로 들어오는 조용한 빛의 화가예요' },
    ],
    tip: '개관 직후 첫 30분에 가 보세요. 사람 없는 전시실에서 그림 한 점과 단둘이 마주할 수 있어요.',
    posts: ['2027-01-01', '2026-12-10', '2026-12-09'],
    color: '#4f6d84',
  },
  FCPE: {
    name: '풍경 수집가',
    line: '마음에 드는 풍경을 하나씩 모으는 사람',
    body: '걷는 걸 좋아하고, 처음 가 보는 곳에서 눈이 반짝이는 사람이에요. 전시실을 천천히 돌며 마음에 드는 풍경을 하나씩 마음에 담아 와요. 그림 속 산과 물을 보면 실제로 그곳에 가 보고 싶어져요.',
    tags: ['#진경산수', '#산과물', '#풍경화', '#여행하는그림'],
    artist: '겸재 정선',
    why: '금강산과 한양 곳곳을 직접 걸으며 조선의 진짜 풍경을 그렸어요. 길 위에서 그림을 찾던 화가예요.',
    art: A.jeongseonGeumgang,
    note: '금강산 1만 2천 봉을 한 화면에 담은 국보예요. 하늘에서 내려다보듯 산 전체가 한눈에 들어와요.',
    also: [
      { name: '가쓰시카 호쿠사이', why: '후지산을 서른여섯 가지 풍경으로 그렸어요' },
      { name: '피터르 브뤼헐', why: '마을과 들판이 끝없이 펼쳐지는 풍경의 화가예요' },
    ],
    tip: '전시를 다 보고 나면 그림 속 장소를 지도에서 찾아보세요. 다음 여행지가 생겨요.',
    posts: ['2026-12-09', '2026-12-11', '2026-12-07'],
    color: '#5d7a5a',
  },
  FCID: {
    name: '꿈꾸는 은둔자',
    line: '조용한 그림 속으로 숨어 들어가는 사람',
    body: '현실에서 잠깐 벗어나 나만의 세계에 머무는 시간을 좋아해요. 고요하지만 어딘가 이상한 그림, 꿈에서 본 듯한 장면에 마음이 끌려요. 한 그림 앞에서 이야기를 상상하다 보면 시간 가는 줄 몰라요.',
    tags: ['#소박한환상', '#달밤', '#꿈같은장면', '#고요한초현실'],
    artist: '앙리 루소',
    why: '정글에 한 번도 가 본 적 없이 상상만으로 신비로운 정글을 그렸어요. 고요한 꿈을 그리는 화가예요.',
    art: A.rousseau,
    note: '달빛 아래 잠든 사람 곁에 사자가 다가와요. 무섭기보다 이상하게 평화로운 장면이에요.',
    also: [
      { name: '카스파르 다비트 프리드리히', why: '안개와 달빛 속 고요한 풍경을 그렸어요' },
      { name: '오딜롱 르동', why: '꽃과 꿈이 섞인 몽환적인 그림을 그렸어요' },
    ],
    tip: '전시실 한쪽 벤치에 앉아 그림 한 점을 10분만 바라보세요. 처음엔 안 보이던 것이 보여요.',
    posts: ['2027-01-05', '2026-12-08', '2026-12-17'],
    color: '#3e4a5c',
  },
  FCIE: {
    name: '황금빛 몽상가',
    line: '아름다운 것들을 반짝이게 모으는 사람',
    body: '예쁜 것을 알아보는 눈이 남다른 사람이에요. 무늬, 금빛, 장식처럼 화려하지만 우아한 것에 끌리고, 여러 전시를 두루 다니며 아름다운 장면을 모아요. 그림을 볼 때 마음이 먼저 말랑해져요.',
    tags: ['#아르누보', '#금빛장식', '#패턴', '#사랑의장면'],
    artist: '구스타프 클림트',
    why: '그림에 진짜 금박을 입혀 꿈처럼 반짝이는 세계를 만들었어요. 아름다움을 아낌없이 쓰는 화가예요.',
    art: A.klimt,
    note: '금박으로 뒤덮인 연인의 포옹. 빈 벨베데레 궁전에서 가장 사랑받는 그림이에요.',
    also: [
      { name: '알폰스 무하', why: '꽃과 곡선으로 가득한 아르누보 포스터의 대가예요' },
      { name: '안토니 가우디', why: '건물 전체를 장식처럼 빚어낸 건축가예요' },
    ],
    tip: '기념품샵을 꼭 들르세요. 당신에게 기념품샵은 전시의 마지막 전시실이에요.',
    posts: ['2026-12-28', '2026-12-25', '2026-12-16'],
    color: '#b08a2e',
  },
  FHPD: {
    name: '한낮의 정열가',
    line: '마음이 움직이는 그림 앞에서 오래 뜨거워지는 사람',
    body: '좋아하는 것 앞에서 숨기지 못하는 사람이에요. 두껍게 올린 물감, 쨍한 노랑처럼 에너지가 넘치는 그림에 마음이 확 움직여요. 한번 빠지면 그 화가의 삶까지 다 찾아보게 돼요.',
    tags: ['#후기인상주의', '#두꺼운붓질', '#노란색', '#정물화'],
    artist: '빈센트 반 고흐',
    why: '해바라기 하나에도 온 마음을 쏟아 그렸어요. 좋아하는 것 앞에서 뜨거워지는 당신과 닮았어요.',
    art: A.sunflowers,
    note: '친구 고갱을 맞이하려고 방을 꾸미며 그린 해바라기예요. 노란색 하나로 이렇게 많은 색을 썼어요.',
    also: [
      { name: '폴 고갱', why: '강렬한 색과 대담한 면으로 그렸어요' },
      { name: '앙리 드 툴루즈로트레크', why: '밤의 열기를 생생하게 담은 화가예요' },
    ],
    tip: '좋아하는 그림을 만나면 가까이, 멀리, 옆에서 세 번 보세요. 붓 자국이 달리 보여요.',
    posts: ['2026-12-11', '2026-12-15'],
    color: '#d19a1c',
  },
  FHPE: {
    name: '햇살 아래 사교가',
    line: '사람들 사이의 즐거운 공기를 사랑하는 사람',
    body: '좋은 걸 보면 누군가와 함께 나누고 싶은 사람이에요. 사람들로 북적이는 장면, 웃음소리가 들릴 것 같은 그림을 좋아해요. 미술관도 혼자보다 함께 갈 때 더 즐거워요.',
    tags: ['#인상주의', '#축제와모임', '#햇살', '#도시의일상'],
    artist: '오귀스트 르누아르',
    why: '「그림은 즐겁고 예뻐야 한다」고 말한 화가예요. 사람들이 어울리는 행복한 장면을 가장 많이 그렸어요.',
    art: A.renoir,
    note: '파리 몽마르트르의 야외 무도회. 나뭇잎 사이로 떨어지는 햇살까지 춤추는 것 같아요.',
    also: [
      { name: '조르주 쇠라', why: '공원에서 쉬는 파리 사람들을 그렸어요' },
      { name: '에드가 드가', why: '무대와 카페의 생기를 담았어요' },
    ],
    tip: '친구와 가서 「각자 제일 좋았던 한 점」을 골라 서로 소개해 보세요. 같은 전시가 두 배가 돼요.',
    posts: ['2026-12-10', '2026-12-15'],
    color: '#c8664a',
  },
  FHID: {
    name: '폭풍 속의 낭만가',
    line: '거대한 자연 앞에서 가슴이 뛰는 사람',
    body: '잔잔한 것보다 마음을 흔드는 것에 끌리는 사람이에요. 폭풍, 파도, 소용돌이처럼 압도하는 장면 앞에서 오히려 살아 있다고 느껴요. 한 그림에 깊이 빠져 감정의 파도를 끝까지 타요.',
    tags: ['#낭만주의', '#바다와폭풍', '#빛의소용돌이', '#숭고한풍경'],
    artist: 'J. M. W. 터너',
    why: '폭풍을 직접 느끼려고 배 돛대에 몸을 묶었다는 이야기가 전해지는 화가예요.',
    art: A.turner,
    note: '눈보라 속 증기선이 휘몰아치는 바람에 휩쓸려요. 형태보다 소용돌이가 먼저 보이는 그림이에요.',
    also: [
      { name: '가쓰시카 호쿠사이', why: '하늘까지 솟구치는 거대한 파도를 그렸어요' },
      { name: '빈센트 반 고흐', why: '밤하늘을 소용돌이로 그렸어요' },
    ],
    tip: '큰 그림은 전시실 반대편 끝에서 먼저 보세요. 한 걸음씩 다가가면 그림이 밀려와요.',
    posts: ['2026-12-31', '2026-12-11', '2026-12-08'],
    color: '#6b5b45',
  },
  FHIE: {
    name: '색채의 모험가',
    line: '새로운 색과 모양을 보면 신나는 사람',
    body: '정해진 틀보다 새로운 실험을 좋아하는 사람이에요. 무엇을 그렸는지 몰라도 색과 선이 리듬을 타면 그걸로 충분해요. 처음 보는 전시, 낯선 작품일수록 더 설레요.',
    tags: ['#추상화', '#색과리듬', '#음악같은그림', '#실험'],
    artist: '바실리 칸딘스키',
    why: '색에서 소리를 듣던 화가예요. 그림을 음악처럼 작곡하듯 그렸어요.',
    art: A.kandinsky,
    note: '원, 삼각형, 선이 악기처럼 어울려요. 바우하우스에서 가르치던 시절의 대표작이에요.',
    also: [
      { name: '카지미르 말레비치', why: '사각형 하나로 새로운 미술을 열었어요' },
      { name: '앙리 마티스', why: '오려 낸 색종이로도 그림을 그렸어요' },
    ],
    tip: '설명을 읽기 전에 그림 제목부터 지어 보세요. 작가의 제목과 비교하는 재미가 있어요.',
    posts: ['2027-01-06', '2026-12-17', '2026-12-16'],
    color: '#2f5aa8',
  },
  RCPD: {
    name: '조용한 관찰자',
    line: '작은 디테일에서 큰 이야기를 읽는 사람',
    body: '말수는 적어도 보는 눈은 누구보다 깊은 사람이에요. 그림 속 작은 소품, 빛이 떨어지는 위치까지 하나하나 살펴요. 왜 그렇게 그렸는지 알게 되는 순간을 가장 좋아해요.',
    tags: ['#네덜란드황금시대', '#실내풍경', '#창가의빛', '#작은디테일'],
    artist: '요하네스 페르메이르',
    why: '평생 30여 점만 남길 만큼 한 점 한 점을 오래, 꼼꼼하게 그렸어요.',
    art: A.vermeer,
    note: '우유가 떨어지는 소리까지 들릴 것 같은 고요한 부엌. 빵 위에 찍힌 작은 빛의 점들을 찾아보세요.',
    also: [
      { name: '빌헬름 함메르쇠이', why: '고요한 방과 빛을 그린 덴마크 화가예요' },
      { name: '장 시메옹 샤르댕', why: '부엌의 작은 물건들을 정성껏 그렸어요' },
    ],
    tip: '오디오 가이드로 한 바퀴, 그다음엔 가이드 없이 한 바퀴 더 보세요. 두 번째가 진짜예요.',
    posts: ['2026-12-24', '2026-12-14', '2026-12-08'],
    color: '#3d5a73',
  },
  RCPE: {
    name: '골목의 기록가',
    line: '평범한 하루 속 이야기를 발견하는 사람',
    body: '사람 구경을 좋아하고, 일상의 장면에서 재미를 찾는 사람이에요. 그림 속 사람들이 무슨 말을 하는지, 어떤 하루를 보내는지 궁금해해요. 전시를 넓게 돌며 시대와 사람들의 이야기를 모아요.',
    tags: ['#풍속화', '#사람들의하루', '#옛날일상', '#유머'],
    artist: '단원 김홍도',
    why: '서당, 씨름판, 빨래터처럼 조선 사람들의 하루를 따뜻하고 재치 있게 기록했어요.',
    art: A.seodang,
    note: '훈장님께 혼나 우는 아이와 킥킥대는 친구들. 아이들 표정 하나하나에 이야기가 있어요.',
    also: [
      { name: '혜원 신윤복', why: '조선 사람들의 멋과 흥을 그렸어요' },
      { name: '피터르 브뤼헐', why: '네덜란드 마을 사람들의 하루를 그렸어요' },
    ],
    tip: '그림 속 사람 한 명을 골라 그 사람의 하루를 상상해 보세요. 그림이 짧은 소설이 돼요.',
    posts: ['2027-01-04', '2026-12-23', '2026-12-07'],
    color: '#8a6d4b',
  },
  RCID: {
    name: '여백의 사색가',
    line: '비어 있는 자리에서 더 많은 것을 읽는 사람',
    body: '꽉 찬 화면보다 비어 있는 곳에 마음이 가는 사람이에요. 그림에 담긴 뜻, 그린 사람의 마음을 오래 곱씹어요. 조용한 그림 한 점이 한참 동안 마음에 남아요.',
    tags: ['#문인화', '#수묵', '#여백', '#상징'],
    artist: '추사 김정희',
    why: '몇 그루 나무와 집 한 채로 변하지 않는 마음을 그렸어요. 덜어 낼수록 깊어지는 화가예요.',
    art: A.sehando,
    note: '제주 유배 중에도 책을 보내 준 제자에게 그려 준 그림이에요. 추운 겨울에도 푸른 소나무처럼.',
    also: [
      { name: '겸재 정선', why: '먹의 농담으로 산의 기운을 그렸어요' },
      { name: '카스파르 다비트 프리드리히', why: '안개 속 빈 풍경에 마음을 담았어요' },
    ],
    tip: '그림 옆 설명보다 작품 제목을 먼저 오래 보세요. 짧은 제목에 많은 것이 담겨 있어요.',
    posts: ['2026-12-30', '2026-12-09', '2026-12-08'],
    color: '#5b5750',
  },
  RCIE: {
    name: '선과 면의 설계자',
    line: '복잡한 세상에서 구조와 균형을 찾는 사람',
    body: '정리된 것에서 편안함을 느끼는 사람이에요. 선 하나, 색 한 칸이 왜 거기 있는지 생각하고, 숨은 규칙을 찾으면 즐거워요. 회화에서 건축, 디자인까지 두루 관심이 많아요.',
    tags: ['#추상', '#기하학', '#원색', '#건축과디자인'],
    artist: '피에트 몬드리안',
    why: '검은 선과 세 가지 원색만으로 완벽한 균형을 찾으려 한 화가예요.',
    art: A.mondrian,
    note: '빨강, 파랑, 노랑의 넓이가 모두 달라도 화면은 신기하게 균형을 이뤄요.',
    also: [
      { name: '카지미르 말레비치', why: '도형만으로 그림을 새로 썼어요' },
      { name: '안토니 가우디', why: '자연의 구조로 건물을 설계했어요' },
    ],
    tip: '전시장 동선도 작품이에요. 왜 이 순서로 걸었는지 생각하며 걸어 보세요.',
    posts: ['2027-01-07', '2026-12-22', '2026-12-17'],
    color: '#1f4e9c',
  },
  RHPD: {
    name: '무대 위의 연출가',
    line: '한 장면의 극적인 순간을 놓치지 않는 사람',
    body: '드라마틱한 순간을 알아보는 사람이에요. 빛과 그림자가 부딪치는 장면, 사람들의 몸짓과 시선이 만드는 긴장에 끌려요. 한 그림 앞에서 영화 한 편을 보듯 몰입해요.',
    tags: ['#바로크', '#명암대비', '#극적인순간', '#인물화'],
    artist: '카라바조',
    why: '어둠 속에 한 줄기 빛을 비추듯, 그림을 무대처럼 연출한 화가예요.',
    art: A.caravaggio,
    note: '오른쪽 위에서 쏟아진 빛이 세리 마태오에게 닿아요. 예수가 「나를 따르라」고 부르는 순간이 멈춰 있어요.',
    also: [
      { name: '렘브란트 판레인', why: '빛과 어둠으로 사람의 마음을 그렸어요' },
      { name: '앙리 드 툴루즈로트레크', why: '무대 위 사람들을 생생하게 그렸어요' },
    ],
    tip: '그림 속 빛이 어디서 들어오는지 먼저 찾아보세요. 화가가 보여 주고 싶은 곳이 거기 있어요.',
    posts: ['2026-12-15', '2026-12-08'],
    color: '#7a2e1f',
  },
  RHPE: {
    name: '이야기 수집가',
    line: '그림 한 장에서 백 가지 이야기를 찾는 사람',
    body: '호기심이 많고 사람을 좋아하는 사람이에요. 그림 구석구석에서 숨은 사연을 찾아내고, 그걸 누군가에게 이야기해 주는 걸 즐겨요. 넓게 보고 많이 알수록 더 재미있어져요.',
    tags: ['#북유럽르네상스', '#마을풍경', '#숨은그림', '#사람들'],
    artist: '피터르 브뤼헐',
    why: '그림 한 장에 수백 명의 사람과 이야기를 담았어요. 볼 때마다 새 사연이 보여요.',
    art: A.games,
    note: '광장에서 아이들이 80가지가 넘는 놀이를 해요. 아는 놀이를 몇 개나 찾을 수 있을까요?',
    also: [
      { name: '단원 김홍도', why: '조선 사람들의 하루를 재치 있게 그렸어요' },
      { name: '히에로니무스 보스', why: '작은 장면이 끝없이 숨어 있는 그림이에요' },
    ],
    tip: '같이 간 사람에게 「이 그림에서 제일 웃긴 사람 찾기」를 제안해 보세요.',
    posts: ['2026-12-23', '2026-12-07', '2026-12-18'],
    color: '#a2552b',
  },
  RHID: {
    name: '마음의 해석가',
    line: '그림 속 감정을 끝까지 들여다보는 사람',
    body: '겉으로 보이는 것보다 그 안의 마음이 궁금한 사람이에요. 불안, 외로움, 그리움처럼 말하기 어려운 감정을 그린 그림에 깊이 공감해요. 그림을 통해 자기 마음도 들여다봐요.',
    tags: ['#표현주의', '#감정', '#상징', '#강렬한색'],
    artist: '에드바르 뭉크',
    why: '보이지 않는 감정을 색과 선으로 보이게 만든 화가예요.',
    art: A.scream,
    note: '노을 진 다리 위에서 「자연을 뚫고 지나가는 비명」을 들었다는 뭉크의 경험에서 나왔어요.',
    also: [
      { name: '빈센트 반 고흐', why: '마음의 소용돌이를 붓질로 그렸어요' },
      { name: '에곤 실레', why: '날카로운 선으로 감정을 드러냈어요' },
    ],
    tip: '전시를 다 보고 「오늘 내 기분과 닮은 그림」을 하나 골라 보세요. 그게 오늘의 그림이에요.',
    posts: ['2026-12-08', '2026-12-15'],
    color: '#b3412b',
  },
  RHIE: {
    name: '수수께끼 탐정',
    line: '이상하고 신기한 것을 그냥 지나치지 못하는 사람',
    body: '상상력이 넘치고 수수께끼를 좋아하는 사람이에요. 이상한 생물, 숨은 상징, 알쏭달쏭한 장면 앞에서 눈이 반짝여요. 전시장을 누비며 「이건 왜 이렇지?」를 계속 찾아다녀요.',
    tags: ['#환상미술', '#숨은상징', '#기묘한생물', '#수수께끼'],
    artist: '히에로니무스 보스',
    why: '500년이 지난 지금도 그림 속 수수께끼가 다 풀리지 않았어요.',
    art: A.bosch,
    note: '천국, 지상, 지옥이 세 폭에 펼쳐져요. 거대한 딸기, 새 머리 괴물… 찾을수록 이상한 게 나와요.',
    also: [
      { name: '주세페 아르침볼도', why: '과일과 채소로 사람 얼굴을 그렸어요' },
      { name: '피터르 브뤼헐', why: '숨은 속담과 장면을 그림에 가득 담았어요' },
    ],
    tip: '그림에서 「이상한 것 세 개 찾기」를 해 보세요. 세 개가 금방 열 개가 돼요.',
    posts: ['2027-01-08', '2026-12-29', '2026-12-18'],
    color: '#4d6b3a',
  },
};

// 화가 정보(타입 코드별). 대표작 works[0]는 결과 화면 맨 위, works[cup]은 그림 월드컵에 나와요.
export type ArtistInfo = {
  id: string; // 공유 링크 주소
  years: string;
  from: string;
  life: string; // 이런 사람이었어요(확인된 사실만)
  keywords: string[];
  works: Art[];
  notes: string[]; // works 와 같은 순서
  cup: number;
};

export const ARTIST: Record<string, ArtistInfo> = {
  FCPD: {
    id: 'monet', years: '1840–1926', from: '프랑스',
    life: '어릴 적 르아브르 바닷가에서 캐리커처를 그려 팔며 자랐어요. 「인상, 해돋이」가 ‘인상주의’라는 이름의 시작이 됐고, 말년에는 지베르니 집 정원의 연못을 가꾸며 수련을 그렸어요.',
    keywords: ['#빛', '#끈기', '#정원'],
    works: [A.impression, A.monet],
    notes: ['르아브르 항구의 아침 풍경이에요. 이 그림의 제목에서 ‘인상주의’라는 이름이 나왔어요.', '지베르니 정원의 연못을 그린 연작이에요. 모네는 말년까지 이 연못을 200점 넘게 그렸어요.'],
    cup: 1,
  },
  FCPE: {
    id: 'jeongseon', years: '1676–1759', from: '조선',
    life: '조선 후기 화가예요. 중국 그림을 본떠 그리던 관습에서 벗어나 우리 땅의 실제 경치를 그리는 진경산수화를 완성했어요. 금강산과 한양 곳곳을 직접 다니며 그렸어요.',
    keywords: ['#여행', '#우리땅', '#진경산수'],
    works: [A.jeongseonGeumgang, A.jeongseonInwang],
    notes: ['금강산 1만 2천 봉을 한 화면에 담은 국보예요. 하늘에서 내려다보듯 산 전체가 한눈에 들어와요.', '비 갠 뒤 안개가 피어오르는 인왕산이에요. 정선이 일흔이 넘어 그린 국보예요.'],
    cup: 1,
  },
  FCID: {
    id: 'rousseau', years: '1844–1910', from: '프랑스',
    life: '파리 세관에서 일해 ‘세관원’이라는 별명이 붙었어요. 미술 교육을 받지 않고 독학으로 그렸고, 정글에 가 보지 않은 채 식물원과 책을 보며 정글을 그렸어요. 피카소 같은 젊은 화가들이 그를 아꼈어요.',
    keywords: ['#독학', '#상상', '#꿈'],
    works: [A.rousseau, A.surprised],
    notes: ['달빛 아래 잠든 사람 곁에 사자가 다가와요. 무섭기보다 이상하게 평화로운 장면이에요.', '폭풍우 치는 정글 속 호랑이. 루소가 처음으로 그린 정글 그림이에요.'],
    cup: 1,
  },
  FCIE: {
    id: 'klimt', years: '1862–1918', from: '오스트리아',
    life: '금세공사의 아들로 태어나 빈에서 활동했어요. 빈 분리파를 이끌며 새로운 미술을 열었고, 금박을 아낌없이 쓴 ‘황금 시기’의 그림들로 사랑받아요.',
    keywords: ['#금빛', '#장식', '#사랑'],
    works: [A.klimt, A.adele],
    notes: ['금박으로 뒤덮인 연인의 포옹. 빈 벨베데레 궁전에서 가장 사랑받는 그림이에요.', '금빛 무늬에 둘러싸인 초상화예요. ‘황금의 여인’이라는 이름으로도 불려요.'],
    cup: 1,
  },
  FHPD: {
    id: 'gogh', years: '1853–1890', from: '네덜란드',
    life: '화상, 교사, 전도사를 거쳐 스물일곱 살에 화가의 길을 택했어요. 10년 남짓한 동안 2,000점이 넘는 작품을 남겼고, 동생 테오와 주고받은 편지가 지금도 남아 그의 마음을 전해 줘요.',
    keywords: ['#열정', '#노랑', '#편지'],
    works: [A.sunflowers, A.starry],
    notes: ['친구 고갱을 맞이하려고 방을 꾸미며 그린 해바라기예요. 노란색 하나로 이렇게 많은 색을 썼어요.', '아를의 론강 위로 별빛과 가스등 불빛이 반짝여요. 유명한 「별이 빛나는 밤」보다 한 해 앞서 그렸어요.'],
    cup: 1,
  },
  FHPE: {
    id: 'renoir', years: '1841–1919', from: '프랑스',
    life: '십 대에 도자기 공장에서 그릇에 그림을 그리는 일로 시작했어요. 모네와 함께 인상주의를 이끌었고, 관절염으로 손이 불편해진 말년까지 그림을 놓지 않았어요.',
    keywords: ['#행복', '#사람들', '#햇살'],
    works: [A.renoir, A.sisters],
    notes: ['파리 몽마르트르의 야외 무도회. 나뭇잎 사이로 떨어지는 햇살까지 춤추는 것 같아요.', '센강 변 샤투의 레스토랑 테라스에서 그렸어요. 꽃과 털실 바구니까지 화사해요.'],
    cup: 1,
  },
  FHID: {
    id: 'turner', years: '1775–1851', from: '영국',
    life: '런던에서 이발사의 아들로 태어나 열네 살에 왕립 아카데미 미술학교에 들어갔어요. 빛과 대기, 폭풍을 그린 풍경으로 ‘빛의 화가’라 불리며 인상주의보다 앞서 새로운 길을 열었어요.',
    keywords: ['#폭풍', '#바다', '#빛'],
    works: [A.temeraire, A.turner],
    notes: ['트라팔가르 해전에서 싸운 늙은 전함이 해체되러 끌려가는 마지막 길이에요. 지는 해가 함께 저물어요.', '눈보라 속 증기선이 휘몰아치는 바람에 휩쓸려요. 형태보다 소용돌이가 먼저 보이는 그림이에요.'],
    cup: 1,
  },
  FHIE: {
    id: 'kandinsky', years: '1866–1944', from: '러시아',
    life: '모스크바에서 법학을 공부하고 가르치다 서른 살에 그림을 시작했어요. 색에서 소리를 느꼈다고 하고, 추상화를 처음 연 화가 중 한 사람으로 꼽혀요.',
    keywords: ['#음악', '#색', '#추상'],
    works: [A.kandinsky, A.comp7],
    notes: ['원, 삼각형, 선이 악기처럼 어울려요. 바우하우스에서 가르치던 시절의 대표작이에요.', '수많은 습작을 거쳐 완성한 대작이에요. 색과 선이 폭발하듯 화면을 채워요.'],
    cup: 1,
  },
  RCPD: {
    id: 'vermeer', years: '1632–1675', from: '네덜란드',
    life: '평생 고향 델프트에서 살았어요. 남은 작품이 30여 점뿐이고 생애도 거의 알려지지 않아 ‘델프트의 스핑크스’라고도 불려요.',
    keywords: ['#고요', '#창가의빛', '#수수께끼'],
    works: [A.pearl, A.vermeer],
    notes: ['커다란 진주와 돌아보는 눈빛. 실제 인물을 그린 초상이 아니라 상상의 얼굴을 그린 그림으로 알려져 있어요.', '우유가 떨어지는 소리까지 들릴 것 같은 고요한 부엌. 빵 위에 찍힌 작은 빛의 점들을 찾아보세요.'],
    cup: 1,
  },
  RCPE: {
    id: 'kimhongdo', years: '1745–1806 무렵', from: '조선',
    life: '조선 정조 때 나라의 그림을 맡은 도화서 화원이었어요. 임금의 초상(어진)을 그리는 일에도 참여했고, 서당과 씨름처럼 백성의 하루를 그린 풍속화로 사랑받아요.',
    keywords: ['#일상', '#유머', '#사람'],
    works: [A.seodang, A.ssireum],
    notes: ['훈장님께 혼나 우는 아이와 킥킥대는 친구들. 아이들 표정 하나하나에 이야기가 있어요.', '둥글게 둘러앉은 구경꾼 한가운데서 씨름이 한창이에요. 엿을 파는 아이도 숨어 있어요.'],
    cup: 1,
  },
  RCID: {
    id: 'chusa', years: '1786–1856', from: '조선',
    life: '조선 후기의 학자이자 서예가예요. ‘추사체’라는 독창적인 글씨를 만들었고, 제주도 유배 시절 제자에게 「세한도」를 그려 주었어요.',
    keywords: ['#여백', '#선비', '#글씨'],
    works: [A.sehando],
    notes: ['제주 유배 중에도 책을 보내 준 제자에게 그려 준 그림이에요. 추운 겨울에도 푸른 소나무처럼.'],
    cup: 0,
  },
  RCIE: {
    id: 'mondrian', years: '1872–1944', from: '네덜란드',
    life: '처음엔 네덜란드의 풍차와 나무를 그렸어요. 나무를 그리고 또 그리며 점점 단순한 선과 면으로 나아가 추상에 이르렀고, 말년에는 뉴욕에서 재즈에 빠졌어요.',
    keywords: ['#균형', '#원색', '#재즈'],
    works: [A.mondrian, A.broadway],
    notes: ['빨강, 파랑, 노랑의 넓이가 모두 달라도 화면은 신기하게 균형을 이뤄요.', '뉴욕의 거리와 재즈 리듬을 작은 색 네모들로 그렸어요.'],
    cup: 1,
  },
  RHPD: {
    id: 'caravaggio', years: '1571–1610', from: '이탈리아',
    life: '성인들을 거리의 평범한 사람 모습으로, 강한 빛과 어둠 속에 그려 큰 인기와 논란을 함께 얻었어요. 다툼 끝에 사람을 죽여 쫓기는 몸으로 그림을 그리다 서른여덟에 세상을 떠났어요.',
    keywords: ['#명암', '#드라마', '#반항'],
    works: [A.caravaggio, A.bacchus],
    notes: ['오른쪽 위에서 쏟아진 빛이 세리 마태오에게 닿아요. 예수가 「나를 따르라」고 부르는 순간이 멈춰 있어요.', '포도주 잔을 내미는 술의 신. 과일 바구니 속 벌레 먹은 과일까지 그대로 그렸어요.'],
    cup: 1,
  },
  RHPE: {
    id: 'bruegel', years: '1525 무렵–1569', from: '플랑드르',
    life: '플랑드르의 농민들과 마을 풍경을 즐겨 그려 ‘농민 브뤼헐’로 불려요. 시골 잔치에 손님처럼 찾아가 사람들을 관찰했다는 이야기가 전해져요.',
    keywords: ['#마을', '#이야기', '#관찰'],
    works: [A.games, A.wedding],
    notes: ['광장에서 아이들이 80가지가 넘는 놀이를 해요. 아는 놀이를 몇 개나 찾을 수 있을까요?', '헛간에서 열린 시골 결혼식이에요. 신부는 초록 천 앞에 앉아 있어요.'],
    cup: 1,
  },
  RHID: {
    id: 'munch', years: '1863–1944', from: '노르웨이',
    life: '어린 시절 어머니와 누나를 병으로 잃었어요. 불안과 사랑, 죽음 같은 감정을 평생 그렸고, 「절규」도 그림과 판화 등 여러 버전으로 남겼어요.',
    keywords: ['#감정', '#불안', '#고백'],
    works: [A.scream],
    notes: ['노을 진 다리 위에서 ‘자연을 뚫고 지나가는 비명’을 들었다는 뭉크의 경험에서 나왔어요.'],
    cup: 0,
  },
  RHIE: {
    id: 'bosch', years: '1450 무렵–1516', from: '네덜란드',
    life: '네덜란드 스헤르토헨보스에서 살았고, 이름도 고향에서 따왔어요. 남은 기록이 아주 적어서 그림 속 기묘한 상징들은 지금도 연구가 이어지고 있어요.',
    keywords: ['#상상', '#수수께끼', '#괴물'],
    works: [A.bosch, A.fools],
    notes: ['천국, 지상, 지옥이 세 폭에 펼쳐져요. 거대한 딸기, 새 머리 괴물… 찾을수록 이상한 게 나와요.', '배 위에서 먹고 마시며 떠드는 사람들. 어리석음을 꼬집은 그림이에요.'],
    cup: 1,
  },
};

// 타입 사이 관계
export const flip = (code: string, i: number) => {
  const ax = AXES[i];
  const c = code[i] === ax.a.k ? ax.b.k : ax.a.k;
  return code.slice(0, i) + c + code.slice(i + 1);
};
export const MATE = (code: string) => flip(code, 3); // 같은 그림을 좋아하지만 관람 리듬이 반대
export const SURPRISE = (code: string) => flip(code, 0); // 보는 방식이 반대

export const TYPE_ORDER = Object.keys(TYPES);
