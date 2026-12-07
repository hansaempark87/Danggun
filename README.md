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

날짜가 미래인 글은 그날 아침에 자동으로 공개돼요. 당근 채팅방용 글은 **모임장 전용 페이지 `/studio/`**에서 복사해요 (메뉴·검색에 노출되지 않아요).

대구 전시 목록은 `src/data/exhibitions.ts`에 추가해요.

## 배포 (GitHub Pages)

지금 주소: **https://hansaempark87.github.io/Danggun/**

`.github/workflows/daily-publish.yml`이 알아서 해요.
- 글이나 코드를 올리면 → 빌드해서 `gh-pages` 브랜치에 올려요
- 평일 06:00(KST)마다 → 다시 빌드해서 그날 글을 공개해요

사이트가 안 열리면 저장소 **Settings → Pages**에서
**Source: Deploy from a branch**, **Branch: `gh-pages` / `(root)`** 로 한 번만 지정해 주세요.

도메인을 연결하기 전까지는 검색엔진에 노출되지 않아요 (`noindex`).

### 도메인(weekdayart.co.kr)을 산 뒤

1. 도메인 업체 DNS에 GitHub Pages 주소를 연결 (A 레코드 4개 + `www` CNAME → `hansaempark87.github.io`)
2. 저장소 **Settings → Secrets and variables → Actions → Variables**에 추가
   - `SITE_URL` = `https://weekdayart.co.kr`
   - `BASE_PATH` = `/`
   - `CUSTOM_DOMAIN` = `weekdayart.co.kr`
3. Actions에서 publish 워크플로를 다시 실행 → 검색 노출이 켜져요
4. 구글 서치 콘솔 · 네이버 서치어드바이저 등록 → 애드센스 신청

(선택) 예약된 글까지 미리 보고 싶으면 Variables에 `SHOW_FUTURE` = `1`

## 구조

```
src/
├─ content/posts/      하루치 글 (Markdown)
├─ data/               코너, 대구 전시 공간, 전시 목록, 사이트 정보
├─ components/         Artwork(돋보기·어둠 속 감상·3D 기울기), Viewer(전체 화면 확대) 등
├─ scripts/site.ts     인터랙션
└─ pages/              홈 · 작품 · 아카이브 · 대구 전시 · 소개 · 개인정보처리방침
```
