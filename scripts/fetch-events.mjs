// 공공데이터포털 '한눈에보는문화정보조회서비스'(한국문화정보원)에서
// 대구(메인)와 전국의 전시·공연을 받아 src/data/events.json 에 저장해요.
// 키: 환경변수 CULTURE_API_KEY (공공데이터포털의 '일반 인증키(Decoding)').
// 키가 없으면 아무것도 바꾸지 않고 끝나요.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

let KEY = (process.env.CULTURE_API_KEY || '').trim();
// 'Encoding' 키(%2B 등이 들어 있는 것)를 넣었어도 동작하게 한 번 풀어 둬요.
if (/%[0-9A-Fa-f]{2}/.test(KEY)) { try { KEY = decodeURIComponent(KEY); } catch { /* 그대로 */ } }
console.log(`키 길이 ${KEY.length}, 형식 ${/^[A-Za-z0-9+/=]+$/.test(KEY) ? '정상' : '특수문자 포함'}`);
const OUT = 'src/data/events.json';
const BASE = 'https://apis.data.go.kr/B553457/cultureinfo';
const MAIN = '대구';
const DAYS = 60; // 앞으로 60일 안에 열려 있는 것
const OTHER_LIMIT = 60; // 공개 페이지 「다른 지역」 탭 맛보기용 (전체는 regions 에 지역별로 다 저장)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!KEY) {
  console.log('CULTURE_API_KEY 가 없어요. 전시·공연 목록을 건너뛰어요.');
  process.exit(0);
}

const kst = (d = 0) => new Date(Date.now() + 9 * 3600e3 + d * 86400e3).toISOString().slice(0, 10).replaceAll('-', '');
const FROM = kst();
const TO = kst(DAYS);

const unescape = (s) => {
  for (let i = 0; i < 2; i++) {
    s = s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  }
  return s;
};
const clean = (s) => unescape(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const field = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return m ? clean(m[1]) : '';
};

async function call(op, params) {
  const qs = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  const url = `${BASE}/${op}?serviceKey=${encodeURIComponent(KEY)}&${qs}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      const text = await res.text();
      if (/LIMITED_NUMBER_OF_SERVICE_REQUESTS_PER_SECOND|<returnReasonCode>23/.test(text)) { await sleep(15000); continue; }
      if (/SERVICE_KEY_IS_NOT_REGISTERED|<returnReasonCode>30|<returnReasonCode>20|LIMITED_NUMBER_OF_SERVICE_REQUESTS_EXCEEDS|<returnReasonCode>22/.test(text)) {
        throw new Error(`API 거절: ${field(text, 'returnAuthMsg') || field(text, 'resultMsg') || text.slice(0, 200)}`);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
      const code = field(text, 'resultCode');
      if (code && code !== '00' && code !== '0000') throw new Error(`resultCode ${code}: ${field(text, 'resultMsg')}`);
      await sleep(400);
      return text;
    } catch (e) {
      if (attempt === 4 || String(e.message).startsWith('API 거절')) throw e;
      console.log(`재시도(${attempt}) ${op}: ${e.message}`);
      await sleep(3000 * attempt);
    }
  }
}

const items = (xml) => [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
const ymd = (s) => (s && /^\d{8}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}` : s);
const https = (u) => (u ? u.replace(/^http:\/\//, 'https://') : '');

// '서울시'·'전북특별자치도' 같은 표기를 짧은 이름으로 맞춰요.
const AREA = { 서울시: '서울', 서울특별시: '서울', 전북특별자치도: '전북', 전라북도: '전북', 강원특별자치도: '강원', 제주특별자치도: '제주', 세종특별자치시: '세종' };
const normArea = (a) => AREA[a] || a.replace(/(광역시|특별시|특별자치시)$/, '');
function toEvent(x) {
  return {
    seq: field(x, 'seq'),
    title: field(x, 'title'),
    start: ymd(field(x, 'startDate')),
    end: ymd(field(x, 'endDate')),
    place: field(x, 'place'),
    realm: field(x, 'realmName') || '기타',
    area: normArea(field(x, 'area')),
    sigungu: field(x, 'sigungu'),
    thumb: https(field(x, 'thumbnail')),
  };
}

async function list(op, extra, maxPages) {
  const out = [];
  for (let page = 1; page <= maxPages; page++) {
    const xml = await call(op, { from: FROM, to: TO, PageNo: page, numOfrows: 100, sortStdr: 1, ...extra });
    const got = items(xml).map(toEvent).filter((e) => e.seq && e.title);
    out.push(...got);
    const total = Number(field(xml, 'totalCount') || 0);
    console.log(`${op} ${JSON.stringify(extra)} p${page}: ${got.length}건 (전체 ${total})`);
    if (got.length === 0 || page * 100 >= total) break;
  }
  return out;
}

async function detail(e) {
  try {
    const xml = await call('detail2', { seq: e.seq });
    const x = items(xml)[0] || xml;
    e.url = https(field(x, 'url'));
    e.price = field(x, 'price').slice(0, 80);
    e.addr = field(x, 'placeAddr');
    if (!e.thumb) e.thumb = https(field(x, 'imgUrl'));
  } catch (err) {
    console.log(`상세 실패 ${e.seq}: ${err.message}`);
  }
  return e;
}

const isShowOrExhibit = (e) => !/교육|체험|강연|축제|행사/.test(e.realm);
// 같은 행사가 제목만 조금 달리 두 번 올라오는 경우가 있어요(예: 《FAT PET》 / - FAT PET). 장소·기간·제목 앞부분으로 한 번 더 걸러요.
const titleKey = (t) => t.replace(/\[[^\]]*\]/g, '').replace(/[^0-9A-Za-z가-힣]/g, '').toLowerCase().slice(0, 12);
const uniq = (arr) => {
  const bySeq = [...new Map(arr.map((e) => [e.seq, e])).values()];
  return [...new Map(bySeq.map((e) => [`${e.place}|${e.start}|${e.end}|${titleKey(e.title)}`, e])).values()];
};
const today = ymd(FROM);
const alive = (e) => !e.end || e.end >= today;

const daeguRaw = uniq(await list('area2', { sido: MAIN }, 5)).filter(alive).filter(isShowOrExhibit);
const allRaw = uniq(await list('period2', { serviceTp: 'A' }, 12)).filter(alive).filter(isShowOrExhibit);

// 다른 지역: 전시 위주로, 지역·장르가 고루 섞이게 골라요.
const others = allRaw.filter((e) => !e.area.startsWith(MAIN));
const byKey = new Map();
for (const e of others) {
  const k = `${e.area}|${/전시|미술/.test(e.realm) ? '전시' : '공연'}`;
  if (!byKey.has(k)) byKey.set(k, []);
  byKey.get(k).push(e);
}
const buckets = [...byKey.values()].map((b) => b.sort((a, c) => (a.end || '').localeCompare(c.end || '')));
const picked = [];
while (picked.length < OTHER_LIMIT && buckets.some((b) => b.length)) {
  for (const b of buckets) if (b.length && picked.length < OTHER_LIMIT) picked.push(b.shift());
}

const daegu = daeguRaw.slice(0, 80);
for (const e of [...daegu, ...others]) await detail(e);

// 지역별 전체 목록 (스튜디오 시범 페이지용): 제한 없이 다 저장
const regions = {};
for (const e of others.sort((a, b) => (a.end || '').localeCompare(b.end || ''))) (regions[e.area] ||= []).push(e);

const data = {
  updatedAt: new Date().toISOString(),
  source: '한국문화정보원 문화정보 (공공데이터포털)',
  range: { from: ymd(FROM), to: ymd(TO) },
  daegu: daegu.sort((a, b) => (a.end || '').localeCompare(b.end || '')),
  regions,
  others: picked.sort((a, b) => a.area.localeCompare(b.area) || (a.end || '').localeCompare(b.end || '')),
};

if (data.daegu.length + data.others.length === 0) {
  console.log('받은 전시·공연이 0건이라 기존 목록을 그대로 둬요.');
  process.exit(0);
}
const prev = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
const next = JSON.stringify(data, null, 2) + '\n';
const strip = (s) => s.replace(/"updatedAt": "[^"]*"/, '');
if (strip(prev) === strip(next)) {
  console.log('바뀐 내용이 없어요.');
} else {
  writeFileSync(OUT, next);
  console.log(`저장: 대구 ${data.daegu.length}건, 다른 지역 ${data.others.length}건, 지역별 전체 ${others.length}건`, Object.entries(regions).map(([k, v]) => `${k} ${v.length}`).join(', '));
}
