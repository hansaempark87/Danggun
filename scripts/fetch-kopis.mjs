// 공연예술통합전산망(KOPIS) Open API에서 앞으로 30일 동안 열리는 전국 공연을 받아
// src/data/kopis.json 에 저장해요. 키: 환경변수 KOPIS_API_KEY. 키가 없으면 아무것도 바꾸지 않아요.
// 지금은 모임장 페이지 시험판(/studio/exhibitions/)에서만 써요.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

const KEY = (process.env.KOPIS_API_KEY || '').trim();
const OUT = 'src/data/kopis.json';
if (!KEY) {
  console.log('KOPIS_API_KEY 가 없어요. 공연 목록을 건너뛰어요.');
  process.exit(0);
}
console.log(`키 길이 ${KEY.length}`);

const kst = (d = 0) => new Date(Date.now() + 9 * 3600e3 + d * 86400e3).toISOString().slice(0, 10).replaceAll('-', '');
const FROM = kst();
const TO = kst(30);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const field = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return m ? unescape(m[1].replace(/<!\[CDATA\[|\]\]>/g, '')).trim() : '';
};
const ymd = (s) => s.replace(/\./g, '-');
const AREA = { 서울특별시: '서울', 부산광역시: '부산', 대구광역시: '대구', 인천광역시: '인천', 광주광역시: '광주', 대전광역시: '대전', 울산광역시: '울산', 세종특별자치시: '세종', 경기도: '경기', 강원특별자치도: '강원', 강원도: '강원', 충청북도: '충북', 충청남도: '충남', 전북특별자치도: '전북', 전라북도: '전북', 전라남도: '전남', 경상북도: '경북', 경상남도: '경남', 제주특별자치도: '제주', 전남광주통합특별시: '광주·전남' };

async function page(cpage) {
  const url = `https://www.kopis.or.kr/openApi/restful/pblprfr?service=${encodeURIComponent(KEY)}&stdate=${FROM}&eddate=${TO}&cpage=${cpage}&rows=100`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      const text = await res.text();
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
      if (/<returncode>|<errmsg>|인증키|SERVICE KEY/i.test(text) && !/<db>/.test(text)) throw new Error(`API 거절: ${text.slice(0, 300)}`);
      await sleep(300);
      return [...text.matchAll(/<db>([\s\S]*?)<\/db>/g)].map((m) => m[1]);
    } catch (e) {
      if (attempt === 4 || String(e.message).startsWith('API 거절')) throw e;
      console.log(`재시도(${attempt}) p${cpage}: ${e.message}`);
      await sleep(3000 * attempt);
    }
  }
}

const out = [];
for (let p = 1; p <= 80; p++) {
  const rows = await page(p);
  console.log(`p${p}: ${rows.length}건`);
  for (const x of rows) {
    const id = field(x, 'mt20id');
    if (!id) continue;
    out.push({
      id,
      title: field(x, 'prfnm'),
      start: ymd(field(x, 'prfpdfrom')),
      end: ymd(field(x, 'prfpdto')),
      place: field(x, 'fcltynm'),
      area: AREA[field(x, 'area')] || field(x, 'area'),
      genre: field(x, 'genrenm'),
      state: field(x, 'prfstate'),
      poster: field(x, 'poster').replace(/^http:\/\//, 'https://'),
      url: `https://www.kopis.or.kr/por/db/pblprfr/pblprfrView.do?menuId=MNU_00020&mt20Id=${id}`,
    });
  }
  if (rows.length < 100) break;
}
const items = [...new Map(out.map((e) => [e.id, e])).values()].sort((a, b) => a.area.localeCompare(b.area) || a.end.localeCompare(b.end));
if (!items.length) {
  console.log('받은 공연이 0건이라 기존 목록을 그대로 둬요.');
  process.exit(0);
}
const count = {};
for (const e of items) count[e.area] = (count[e.area] || 0) + 1;
console.log('지역별', JSON.stringify(count));
const data = { updatedAt: new Date().toISOString(), source: '공연예술통합전산망(KOPIS)', range: { from: ymd(FROM.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3')), to: ymd(TO.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3')) }, items };
const prev = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
const next = JSON.stringify(data) + '\n';
const strip = (s) => s.replace(/"updatedAt":"[^"]*"/, '');
if (strip(prev) === strip(next)) console.log('바뀐 내용이 없어요.');
else { writeFileSync(OUT, next); console.log(`저장: 전국 ${items.length}건`); }
