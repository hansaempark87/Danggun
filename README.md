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

## 배포 (Vercel)

지금 주소: **https://danggun-tawny.vercel.app/**

- 저장소에 커밋이 올라오면 Vercel이 자동으로 다시 빌드해요. 주소는 Vercel 프로젝트의 프로덕션 주소를 자동으로 써요.
- 평일 06:00(KST)에 `.github/workflows/daily-publish.yml`이 `src/data/publish-stamp.json`을 커밋해요 → Vercel이 다시 빌드하면서 그날 글이 열려요.
- 예전 GitHub Pages 주소(`…github.io/Danggun/…`)는 새 주소로 자동 이동해요.
- 도메인을 연결하기 전까지는 검색엔진에 노출되지 않아요 (`noindex`).

### 도메인(weekdayart.co.kr)을 산 뒤

1. Vercel 프로젝트 → Settings → Domains 에 `weekdayart.co.kr` 추가, 안내대로 DNS 설정
2. 다시 배포하면 사이트 주소가 자동으로 도메인으로 바뀌고 검색 노출이 켜져요
3. 메일 발송 스크립트용으로 GitHub 저장소 Variables 에 `SITE_URL` = `https://weekdayart.co.kr`
4. 구글 서치 콘솔 · 네이버 서치어드바이저 등록 → 애드센스 신청

## 구조

```
src/
├─ content/posts/      하루치 글 (Markdown)
├─ data/               코너, 대구 전시 공간, 전시 목록, 사이트 정보
├─ components/         Artwork(돋보기·어둠 속 감상·3D 기울기), Viewer(전체 화면 확대) 등
├─ scripts/site.ts     인터랙션
└─ pages/              홈 · 작품 · 아카이브 · 대구 전시 · 소개 · 개인정보처리방침
```
