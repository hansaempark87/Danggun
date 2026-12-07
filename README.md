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

## Cloudflare 배포 (Workers)

이 사이트는 Cloudflare **Workers**(정적 파일 배포)로 올려요. 설정은 저장소의 `wrangler.jsonc`에 있어요.

### 대시보드 설정 경로

**Workers & Pages → `weekdayart` → Settings → Build**

| 항목 | 값 |
|---|---|
| Build configuration → Build command | `npm run build` |
| Build configuration → Deploy command | `npx wrangler deploy` |
| Build configuration → Root directory | (비워 두기) |
| Branch control → Production branch | `claude/nifty-lovelace-s4p89h` (나중에 `main`) |
| Build variables and secrets | `NODE_VERSION` = `22.23.5`, `SITE_URL` = 이 Worker 주소, (선택) `SHOW_FUTURE` = `1` |

Worker 주소는 **Settings → Domains & Routes**의 `workers.dev` 항목에서 확인해요 (예: `https://weekdayart.<계정이름>.workers.dev`).
도메인을 연결하기 전까지는 검색엔진에 노출되지 않아요 (`noindex`).

### 도메인을 산 뒤

1. **Settings → Domains & Routes → Add → Custom domain** 에 `weekdayart.co.kr`, `www.weekdayart.co.kr` 추가
2. Build variables의 `SITE_URL`을 `https://weekdayart.co.kr`로 바꾸고 다시 배포 → 검색 노출이 켜져요
3. GitHub 저장소 변수 `SITE_URL`도 같이 바꿔요 (아래 자동 공개용)
4. 구글 서치 콘솔 · 네이버 서치어드바이저 등록 → 애드센스 신청

### 평일 아침 자동 공개

`.github/workflows/daily-publish.yml`이 평일 06:00(KST)마다 빌드하고 배포해요. GitHub 저장소 **Settings → Secrets and variables → Actions**에 다음을 넣어요.

- Secrets: `CLOUDFLARE_API_TOKEN` (Cloudflare → My Profile → API Tokens → *Edit Cloudflare Workers* 템플릿), `CLOUDFLARE_ACCOUNT_ID` (대시보드 주소의 `dash.cloudflare.com/` 바로 뒤 문자열)
- Variables: `SITE_URL`

## 구조

```
src/
├─ content/posts/      하루치 글 (Markdown)
├─ data/               코너, 대구 전시 공간, 전시 목록, 사이트 정보
├─ components/         Artwork(돋보기·어둠 속 감상·3D 기울기), Viewer(전체 화면 확대) 등
├─ scripts/site.ts     인터랙션
└─ pages/              홈 · 작품 · 아카이브 · 대구 전시 · 소개 · 개인정보처리방침
```
