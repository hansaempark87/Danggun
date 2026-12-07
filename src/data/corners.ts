export type CornerKey = 'masterpiece' | 'exhibition' | 'korea' | 'details' | 'spoonful';

export const CORNERS: Record<
  CornerKey,
  { day: string; dayEn: string; name: string; en: string; emoji: string; desc: string }
> = {
  masterpiece: {
    day: '월', dayEn: 'MON', name: '월요명화', en: 'Monday Masterpiece', emoji: '🖼',
    desc: '한 주를 여는 명화 한 점을 천천히 들여다봐요.',
  },
  exhibition: {
    day: '화', dayEn: 'TUE', name: '대구 전시 브리핑', en: 'Daegu Exhibitions', emoji: '🏛',
    desc: '이번 주 대구에서 볼 수 있는 전시와 미술관을 소개해요.',
  },
  korea: {
    day: '수', dayEn: 'WED', name: '한국의 미', en: 'Korean Beauty', emoji: '🇰🇷',
    desc: '우리 옛 그림과 근대 미술의 아름다움을 만나요.',
  },
  details: {
    day: '목', dayEn: 'THU', name: '숨은그림 읽기', en: 'Reading Details', emoji: '🔍',
    desc: '확대해야 보이는 작은 디테일을 함께 찾아요.',
  },
  spoonful: {
    day: '금', dayEn: 'FRI', name: '예술 한 스푼', en: 'A Spoonful of Art', emoji: '🎭',
    desc: '음악, 건축, 사진까지. 미술 밖의 예술 이야기를 나눠요.',
  },
};

export const CORNER_ORDER: CornerKey[] = ['masterpiece', 'exhibition', 'korea', 'details', 'spoonful'];
