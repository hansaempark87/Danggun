// 「마음을 읽는 큐레이터」 — 그림마다 9가지 특징 점수(-2~2)를 매겨 두고,
// 화면에서는 고른 그림으로 취향(특징별 가중치)을 베이즈 방식으로 배우며 다음 선택을 예측해요.
import { A } from './eye.ts';

export const FEATURES = [
  { id: 'bright', name: '밝기', neg: '어두운 그림', pos: '밝은 그림' },
  { id: 'warm', name: '색 온도', neg: '차가운 색', pos: '따뜻한 색' },
  { id: 'vivid', name: '색의 세기', neg: '차분한 색', pos: '강렬한 색' },
  { id: 'busy', name: '화면 밀도', neg: '비어 있는 화면', pos: '꽉 찬 화면' },
  { id: 'fantasy', name: '현실과 상상', neg: '눈에 보이는 그대로', pos: '상상과 추상' },
  { id: 'intense', name: '분위기', neg: '고요함', pos: '격정' },
  { id: 'people', name: '주인공', neg: '풍경과 사물', pos: '사람' },
  { id: 'modern', name: '시대', neg: '옛 그림', pos: '근대 이후 그림' },
  { id: 'east', name: '동서양', neg: '서양 그림', pos: '동양 그림' },
] as const;

type Key = keyof typeof A;
// [밝기, 색온도, 색세기, 밀도, 상상, 격정, 사람, 근대, 동양]
export const VEC: Record<Key, number[]> = {
  monet: [1, -1, 0, -1, 0, -2, -2, 1, -1],
  impression: [-1, 0, 0, -1, 0, -1, -2, 1, -1],
  jeongseonGeumgang: [1, 0, -2, 1, 0, 0, -2, -2, 2],
  jeongseonInwang: [0, 0, -2, 0, -1, 1, -2, -2, 2],
  rousseau: [-1, -1, 0, -1, 2, -1, 1, 1, -1],
  surprised: [0, 0, 1, 2, 1, 2, -2, 1, -1],
  klimt: [1, 2, 2, 1, 1, 0, 2, 1, -1],
  adele: [1, 2, 2, 2, 1, -1, 2, 1, -1],
  sunflowers: [2, 2, 2, 0, -1, 1, -2, 1, -1],
  starry: [-1, -1, 1, 0, 0, 0, -1, 1, -1],
  renoir: [1, 1, 1, 2, -2, 0, 2, 1, -1],
  sisters: [2, 1, 2, 1, -2, -1, 2, 1, -1],
  turner: [-1, 0, -1, 1, 1, 2, -2, 0, -1],
  temeraire: [0, 2, 1, -1, 0, 0, -2, 0, -1],
  kandinsky: [1, 0, 1, 1, 2, 0, -2, 2, -1],
  comp7: [0, 0, 2, 2, 2, 2, -2, 2, -1],
  vermeer: [0, 1, 1, -1, -2, -2, 2, -1, -1],
  pearl: [-1, 0, 1, -2, -1, -1, 2, -1, -1],
  seodang: [1, 0, -1, 1, -1, 0, 2, -1, 2],
  ssireum: [1, 0, -1, 1, -2, 1, 2, -1, 2],
  sehando: [1, 0, -2, -2, 0, -2, -2, -1, 2],
  mondrian: [2, 0, 2, -2, 2, -1, -2, 2, -1],
  broadway: [2, 1, 2, 1, 2, 0, -2, 2, -1],
  caravaggio: [-2, 1, 0, 0, -1, 1, 2, -2, -1],
  bacchus: [0, 1, 1, -1, -1, -1, 2, -2, -1],
  games: [0, 1, 0, 2, -1, 0, 1, -2, -1],
  wedding: [0, 1, 1, 1, -2, 0, 2, -2, -1],
  scream: [0, 2, 2, 0, 1, 2, 1, 1, -1],
  bosch: [1, 0, 1, 2, 2, 1, 1, -2, -1],
  fools: [0, 0, 0, 1, 2, 1, 1, -2, -1],
  wave: [1, -2, 1, 1, 0, 2, -1, -1, 2],
  hammershoi: [0, -1, -2, -2, -1, -2, 1, 1, -1],
  wanderer: [0, -1, -1, -1, 0, 0, 1, -1, -1],
};

export const POOL = (Object.keys(VEC) as Key[]).map((k) => ({ key: k, ...A[k], v: VEC[k] }));
export const ROUNDS = 20;
