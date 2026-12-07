# 대구 평일 미술관 · weekdayart.co.kr

평일 아침, 작품 한 점. 당근 모임 「대구 평일 미술관」의 웹사이트예요.
기획 문서는 [`docs/PLAN.md`](docs/PLAN.md)에 있어요.

## 로컬에서 보기

```bash
npm install
npm run dev        # http://localhost:4321 (예약된 글까지 모두 보여요)
npm run build      # dist/ 에 정적 사이트 생성 (오늘 날짜까지의 글만)
```

## 글 올리기

`src/content/posts/YYYY-MM-DD.md` 파일 하나가 하루치 글이에요. 기존 파일을 복사해서 고치면 돼요.

| 항목 | 설명 |
|---|---|
| `corner` | `masterpiece`(월) · `exhibition`(화) · `korea`(수) · `details`(목) · `spoonful`(금) |
| `summary` | 당근 채팅방에 그대로 들어가는 3줄 소개 |
| `image` | 퍼블릭 도메인 / CC0 / 공공누리 1유형 이미지만. `credit`, `license` 필수 |
| `question` / `answer` | 오늘의 질문. `answer`가 있으면 사이트에서만 정답 공개 |
| 본문 | 사이트에만 보이는 긴 해설 (감상 포인트) |

날짜가 미래인 글은 그날 아침에 자동으로 공개돼요. 각 작품 페이지 아래 **「모임장용 · 당근 채팅방에 붙여 넣을 글」**에서 복사 버튼을 누르면 돼요.

대구 전시 목록은 `src/data/exhibitions.ts`에 추가해요.

## Cloudflare Pages 배포

### 1단계 · 도메인 없이 개발 (무료 주소 `weekdayart.pages.dev`)

1. Cloudflare 대시보드 → Workers & Pages → Create → Pages → **Connect to Git** → 이 저장소 선택
2. **Project name을 `weekdayart`로** 지으면 주소가 `https://weekdayart.pages.dev`가 돼요.
   이름이 이미 쓰이고 있으면 다른 이름을 쓰고, 환경 변수 `SITE_URL`에 그 주소를 넣어 주세요.
3. 빌드 설정
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Production branch: `main` (개발 브랜치를 바로 보려면 이 브랜치 이름을 넣어도 돼요)
   - 환경 변수: `NODE_VERSION` = `22.23.5`
   - (선택) `SHOW_FUTURE` = `1` → 예약된 글까지 미리 보기
4. 이 단계에서는 사이트가 **검색엔진에 노출되지 않아요** (`noindex`). 나중에 도메인으로 옮길 때 검색 결과가 나뉘는 걸 막기 위해서예요.
5. 브랜치마다 미리보기 주소(`<브랜치>.weekdayart.pages.dev`)가 자동으로 생겨요.

### 2단계 · 도메인을 산 뒤

1. Pages 프로젝트 → **Custom domains** → `weekdayart.co.kr`, `www.weekdayart.co.kr` 추가
2. Settings → Environment variables 에 `SITE_URL` = `https://weekdayart.co.kr` 추가 후 다시 배포
   → 검색 노출, 사이트맵, 당근 공유 링크가 모두 새 주소로 바뀌어요
3. 구글 서치 콘솔 · 네이버 서치어드바이저 등록 → 애드센스 신청

### 평일 아침 자동 공개

Pages 프로젝트 Settings → Builds → **Deploy hooks**에서 훅을 만들고, GitHub 저장소 Settings → Secrets → Actions에 `CF_DEPLOY_HOOK`으로 저장해요. `.github/workflows/daily-publish.yml`이 평일 06:00(KST)마다 다시 빌드해요. (도메인과 상관없이 1단계부터 작동해요)

## 구조

```
src/
├─ content/posts/      하루치 글 (Markdown)
├─ data/               코너, 대구 전시 공간, 전시 목록, 사이트 정보
├─ components/         Artwork(돋보기·어둠 속 감상·3D 기울기), Viewer(전체 화면 확대) 등
├─ scripts/site.ts     인터랙션
└─ pages/              홈 · 작품 · 아카이브 · 대구 전시 · 소개 · 개인정보처리방침
```
