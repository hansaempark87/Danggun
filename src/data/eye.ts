// 「내 마음이 머무는 그림」 — 그림 취향 테스트(재미용).
// 그림은 모두 저작권이 끝난 작품, Wikimedia Commons 고화질 이미지예요. (check-images 가 열리는지 확인해요)

export type EyeId = 'light' | 'story' | 'blank' | 'order' | 'heart' | 'hidden';

export type Art = {
  file: string; // Commons 파일 이름
  title: string;
  artist: string;
  year: string;
  main: EyeId; // 2점
  sub?: EyeId; // 1점
};

const FP = 'https://commons.wikimedia.org/wiki/Special:FilePath/';
export const img = (file: string, w = 960) => `${FP}${encodeURIComponent(file.replaceAll(' ', '_'))}?width=${w}`;

export const PAIRS: { q: string; a: Art; b: Art }[] = [
  {
    q: '어느 쪽에 더 오래 머물게 되나요?',
    a: { file: 'Monet - Impression, Sunrise.jpg', title: '인상, 해돋이', artist: '클로드 모네', year: '1872', main: 'light', sub: 'blank' },
    b: { file: 'Piet Mondriaan, 1930 - Mondrian Composition II in Red, Blue, and Yellow.jpg', title: '빨강, 파랑, 노랑의 구성 II', artist: '피에트 몬드리안', year: '1930', main: 'order' },
  },
  {
    q: '지금 걸어 들어가고 싶은 그림은요?',
    a: { file: 'Pieter Bruegel the Elder - Children’s Games - Google Art Project.jpg', title: '아이들의 놀이', artist: '피터르 브뤼헐', year: '1560', main: 'story', sub: 'hidden' },
    b: { file: 'Sehando.jpg', title: '세한도', artist: '추사 김정희', year: '1844', main: 'blank', sub: 'heart' },
  },
  {
    q: '오늘 기분과 더 닮은 쪽은요?',
    a: { file: 'Vincent van Gogh - Starry Night - Google Art Project.jpg', title: '별이 빛나는 밤', artist: '빈센트 반 고흐', year: '1889', main: 'heart', sub: 'light' },
    b: { file: 'Giuseppe Arcimboldo - Rudolf II of Habsburg as Vertumnus - Google Art Project.jpg', title: '베르툼누스', artist: '주세페 아르침볼도', year: '1591', main: 'hidden', sub: 'story' },
  },
  {
    q: '매일 아침 보고 싶은 그림은요?',
    a: { file: 'Johannes Vermeer - Het melkmeisje - Google Art Project.jpg', title: '우유 따르는 여인', artist: '요하네스 페르메이르', year: '1658 무렵', main: 'light', sub: 'blank' },
    b: { file: 'Garden delights.jpg', title: '쾌락의 정원', artist: '히에로니무스 보스', year: '1500 무렵', main: 'hidden', sub: 'story' },
  },
  {
    q: '소리가 들리는 것 같은 쪽은요?',
    a: { file: 'Hyewon-Danopungjeong.jpg', title: '단오풍정', artist: '혜원 신윤복', year: '18세기 말', main: 'story', sub: 'heart' },
    b: { file: 'Wassily Kandinsky Composition VIII.jpg', title: '구성 VIII', artist: '바실리 칸딘스키', year: '1923', main: 'order', sub: 'heart' },
  },
  {
    q: '마음이 먼저 움직이는 쪽은요?',
    a: { file: 'Edvard Munch - The Scream - NG.M.00939 - National Museum of Art, Architecture and Design.jpg', title: '절규', artist: '에드바르 뭉크', year: '1893', main: 'heart' },
    b: { file: 'Inwangjesaekdo.jpg', title: '인왕제색도', artist: '겸재 정선', year: '1751', main: 'blank', sub: 'order' },
  },
  {
    q: '친구에게 먼저 보여 주고 싶은 쪽은요?',
    a: { file: 'Auguste Renoir - Dance at Le Moulin de la Galette - Google Art Project.jpg', title: '물랭 드 라 갈레트의 무도회', artist: '오귀스트 르누아르', year: '1876', main: 'light', sub: 'story' },
    b: { file: 'La Bohémienne endormie.jpg', title: '잠자는 집시', artist: '앙리 루소', year: '1897', main: 'hidden', sub: 'blank' },
  },
  {
    q: '마지막이에요. 눈을 감았다 떴을 때 먼저 보이는 쪽은요?',
    a: { file: 'J.M.W. Turner – Snow Storm - Steam-Boat off a Harbour\'s Mouth.jpg', title: '눈보라 — 항구 어귀의 증기선', artist: 'J. M. W. 터너', year: '1842', main: 'heart', sub: 'light' },
    b: { file: 'Anonymous - Munja-Chaekgeori Screen (Character-Books Screen) - 2017.6 - Cleveland Museum of Art.tiff', title: '문자도 책거리 병풍', artist: '작가 미상', year: '19세기', main: 'order', sub: 'hidden' },
  },
];

export type Eye = {
  name: string; // 「빛을 따라가는 눈」
  line: string; // 한 줄
  body: string; // 두세 문장
  like: { art: Art; note: string }; // 닮은 그림
  friend: EyeId; // 잘 맞는 시선
  other: EyeId; // 다른 시선
  posts: string[]; // 우리 사이트에서 이어 볼 작품(공개된 것만 보여요)
};

const find = (title: string) => PAIRS.flatMap((p) => [p.a, p.b]).find((a) => a.title === title)!;

export const EYES: Record<EyeId, Eye> = {
  light: {
    name: '빛을 따라가는 눈',
    line: '당신의 눈은 빛이 흔들리는 순간을 따라가요.',
    body: '같은 풍경도 아침과 저녁이 다르다는 걸 아는 사람이에요. 무엇을 그렸는지보다 공기의 온도와 색의 떨림에 먼저 반응해요.',
    like: { art: find('인상, 해돋이'), note: '안개 속 해가 막 떠오르는 순간. ‘인상주의’라는 이름이 이 그림에서 나왔어요.' },
    friend: 'heart',
    other: 'order',
    posts: ['2026-12-10', '2026-12-09', '2026-12-11'],
  },
  story: {
    name: '이야기를 읽는 눈',
    line: '당신의 눈은 그림 속 사람들의 사연을 찾아가요.',
    body: '한 장면 안에서도 누가 무엇을 하고, 다음엔 어떻게 될지 궁금해지는 사람이에요. 그림 앞에서 시간이 가장 빨리 가는 타입이지요.',
    like: { art: find('아이들의 놀이'), note: '그림 한 장에 놀이가 80가지 넘게 숨어 있어요. 하나씩 세다 보면 한 시간이 금방 가요.' },
    friend: 'hidden',
    other: 'blank',
    posts: ['2026-12-07', '2026-12-14', '2026-12-15'],
  },
  blank: {
    name: '여백에 머무는 눈',
    line: '당신의 눈은 그려지지 않은 곳에서 더 많은 것을 들어요.',
    body: '꽉 찬 화면보다 비어 있는 자리에 마음이 가는 사람이에요. 조용한 그림 앞에서 오래 머물고, 그 고요를 오래 기억해요.',
    like: { art: find('세한도'), note: '추운 겨울에도 푸른 소나무와 잣나무. 제주에 유배 중이던 추사가 변치 않는 마음을 그린 그림이에요.' },
    friend: 'order',
    other: 'story',
    posts: ['2026-12-09', '2026-12-11', '2026-12-07'],
  },
  order: {
    name: '질서를 찾는 눈',
    line: '당신의 눈은 선과 면이 만드는 균형을 찾아가요.',
    body: '복잡한 세상에서도 구조와 리듬을 먼저 알아보는 사람이에요. 반듯한 선 하나, 딱 맞는 색 한 칸에서 편안함을 느껴요.',
    like: { art: find('빨강, 파랑, 노랑의 구성 II'), note: '검은 선과 세 가지 색만으로 완벽한 균형을 찾으려 했던 몬드리안의 대표작이에요.' },
    friend: 'blank',
    other: 'heart',
    posts: ['2026-12-17', '2026-12-16', '2026-12-18'],
  },
  heart: {
    name: '마음의 온도를 느끼는 눈',
    line: '당신의 눈은 붓질에 담긴 마음을 먼저 느껴요.',
    body: '무엇을 그렸는지보다 어떤 마음으로 그렸는지가 궁금한 사람이에요. 거친 붓 자국, 소용돌이치는 하늘에서 그린 사람의 숨소리를 들어요.',
    like: { art: find('별이 빛나는 밤'), note: '요양원에 머물던 고흐가 창밖의 밤하늘을 소용돌이치는 붓질로 그렸어요.' },
    friend: 'light',
    other: 'blank',
    posts: ['2026-12-08', '2026-12-15', '2026-12-10'],
  },
  hidden: {
    name: '숨은 것을 발견하는 눈',
    line: '당신의 눈은 한 번 더 들여다보고, 남들이 놓친 것을 찾아내요.',
    body: '수수께끼와 상상을 좋아하는 사람이에요. 처음엔 안 보이던 것이 두 번째에 보일 때, 그림이 가장 재미있어지지요.',
    like: { art: find('베르툼누스'), note: '가까이서 보면 과일과 채소, 멀리서 보면 황제의 얼굴. 보는 거리에 따라 그림이 바뀌어요.' },
    friend: 'story',
    other: 'blank',
    posts: ['2026-12-10', '2026-12-18', '2026-12-07'],
  },
};

export const EYE_ORDER: EyeId[] = ['light', 'story', 'blank', 'order', 'heart', 'hidden'];
