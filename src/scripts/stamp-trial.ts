/* ── 새 도장 (시범) ──
 * 모임장 스튜디오에서 '시범 켜기'를 누른 브라우저에서만 동작해요. 모임원 화면은 그대로예요.
 *  1) 자동 도장: 작품 페이지를 끝까지 내려 보거나 20초 머물면 저절로 찍혀요 (버튼 안 눌러도 됨)
 *  2) 기록 보존: localStorage + 쿠키 + IndexedDB 세 곳에 저장하고, 한 곳이 지워져도 나머지로 복구
 *  3) 내 도장첩 주소: 기록을 담은 짧은 코드가 붙은 주소. 즐겨찾기나 카톡 '나와의 채팅'에 두면 다른 폰에서도 이어서
 *  4) 이번 주 5칸 · 연속 기록 · 채팅방 자랑 문구 복사
 */
const SEEN_KEY = 'weekdayart:seen';
const TRIAL_KEY = 'weekdayart:trial-stamp';
const COOKIE = 'wa_seen';
const EPOCH = Date.UTC(2026, 11, 7); // 2026-12-07 (월) 첫 글
const DAY = 86400000;

type Seen = Record<string, number>;
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

export function trialOn(): boolean {
  try { return localStorage.getItem(TRIAL_KEY) === '1'; } catch { return false; }
}
export function setTrial(on: boolean) {
  try { on ? localStorage.setItem(TRIAL_KEY, '1') : localStorage.removeItem(TRIAL_KEY); } catch { /* */ }
}

/* 평일 번호 <-> 날짜 */
function weekdayIndex(id: string): number {
  const d = Math.round((Date.parse(id) - EPOCH) / DAY);
  if (d < 0) return -1;
  const dow = d % 7; // 0=월
  if (dow > 4) return -1;
  return Math.floor(d / 7) * 5 + dow;
}
function idFromIndex(i: number): string {
  const d = Math.floor(i / 5) * 7 + (i % 5);
  return new Date(EPOCH + d * DAY).toISOString().slice(0, 10);
}

/* 도장 코드: 평일마다 1비트, 36진수 */
export function encode(seen: Seen): string {
  let n = 0n;
  for (const id of Object.keys(seen)) {
    const i = weekdayIndex(id);
    if (i >= 0) n |= 1n << BigInt(i);
  }
  return n === 0n ? '' : n.toString(36);
}
export function decode(code: string): Seen {
  const out: Seen = {};
  if (!/^[0-9a-z]{1,400}$/.test(code)) return out;
  let n = 0n;
  for (const ch of code) n = n * 36n + BigInt(parseInt(ch, 36));
  for (let i = 0; n > 0n; i++, n >>= 1n) if (n & 1n) out[idFromIndex(i)] = 1;
  return out;
}

/* 세 군데 저장소 */
function readLocal(): Seen {
  try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}'); } catch { return {}; }
}
function readCookie(): Seen {
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([0-9a-z]+)`));
  return m ? decode(m[1]) : {};
}
function idb<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  return new Promise((resolve) => {
    try {
      const open = indexedDB.open('weekdayart', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('kv');
      open.onerror = () => resolve(undefined);
      open.onsuccess = () => {
        const tx = open.result.transaction('kv', mode);
        const req = fn(tx.objectStore('kv'));
        tx.oncomplete = () => resolve(req ? (req.result as T) : undefined);
        tx.onerror = () => resolve(undefined);
      };
    } catch { resolve(undefined); }
  });
}
const merge = (...all: Seen[]): Seen => Object.assign({}, ...all.reverse());

export function readSeen(): Seen {
  return merge(readLocal(), readCookie());
}
export function writeSeen(v: Seen) {
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(v)); } catch { /* */ }
  document.cookie = `${COOKIE}=${encode(v)}; path=/; max-age=${400 * DAY / 1000}; SameSite=Lax`;
  idb('readwrite', (s) => { s.put(v, 'seen'); });
}

/** 저장소끼리 맞추고, 주소의 #도장=코드 를 합쳐요. 바뀌었으면 true */
export async function syncStores(): Promise<number> {
  const before = Object.keys(readLocal()).length;
  const fromIdb = ((await idb<Seen>('readonly', (s) => s.get('seen'))) || {}) as Seen;
  let fromHash: Seen = {};
  const m = location.hash.match(/(?:도장|s)=([0-9a-z]+)/i) || decodeURIComponent(location.hash).match(/도장=([0-9a-z]+)/);
  if (m) {
    fromHash = decode(m[1].toLowerCase());
    history.replaceState(null, '', location.pathname + location.search);
  }
  const all = merge(readLocal(), readCookie(), fromIdb, fromHash);
  writeSeen(all);
  try { await navigator.storage?.persist?.(); } catch { /* */ }
  return Object.keys(all).length - before;
}

export function myBookUrl(): string {
  const code = encode(readSeen());
  return `${location.origin}/${code ? `#s=${code}` : ''}`;
}

/* 이번 주, 연속 기록 */
function kstToday(): string {
  return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
}
export function weekIds(today = kstToday()): string[] {
  const t = Date.parse(today);
  const dow = (new Date(t).getUTCDay() + 6) % 7; // 0=월
  const mon = t - Math.min(dow, 4) * DAY - (dow > 4 ? (dow - 4) * DAY : 0);
  return [0, 1, 2, 3, 4].map((i) => new Date(mon + i * DAY).toISOString().slice(0, 10));
}
export function streak(seen: Seen, today = kstToday()): number {
  // 오늘(평일)이 아직 안 찍혔으면 어제까지로 셉니다. 주말은 건너뜀.
  let i = weekdayIndex(today);
  if (i < 0) {
    let t = Date.parse(today);
    while (weekdayIndex(new Date(t).toISOString().slice(0, 10)) < 0 && t > EPOCH) t -= DAY;
    i = weekdayIndex(new Date(t).toISOString().slice(0, 10));
  } else if (!seen[today]) i -= 1;
  let n = 0;
  for (; i >= 0 && seen[idFromIndex(i)]; i--) n++;
  return n;
}
export function bragText(seen: Seen): string {
  const w = weekIds();
  const dots = w.map((id) => (seen[id] ? '●' : '○')).join('');
  const got = w.filter((id) => seen[id]).length;
  const s = streak(seen);
  return `🖼 대구 평일 미술관 도장 ${dots} 이번 주 ${got}/5${s >= 2 ? ` · ${s}일 연속` : ''} · 지금까지 ${Object.keys(seen).length}점`;
}

/* 토스트 */
function toast(msg: string) {
  const el = document.createElement('div');
  el.className = 'stamp-toast';
  el.textContent = msg;
  Object.assign(el.style, {
    position: 'fixed', left: '50%', bottom: '24px', transform: 'translateX(-50%)', zIndex: '9999',
    background: '#141414', color: '#f4f1ea', padding: '12px 18px', borderRadius: '999px', fontSize: '14px',
    fontWeight: '600', boxShadow: '0 8px 24px rgba(0,0,0,.25)', transition: 'opacity .4s', maxWidth: '90vw', textAlign: 'center',
  });
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 500); }, 2800);
}

/** 작품 페이지의 도장 상자를 새 방식으로 바꿔요 */
export function upgradeSeenBox(box: HTMLElement, render: () => void) {
  const id = box.dataset.seen!;
  if (!isDate(id)) return;
  const txt = box.querySelector<HTMLElement>('[data-seen-text]');
  const stampNow = (auto: boolean) => {
    const v = readSeen();
    if (v[id]) return;
    v[id] = Date.now();
    writeSeen(v);
    render();
    const w = weekIds();
    const got = w.filter((d) => v[d]).length;
    if (auto) toast(`도장 쾅! 이번 주 ${w.includes(id) ? `${got}/5` : '기록'} · 지금까지 ${Object.keys(v).length}점`);
  };
  if (txt && !readSeen()[id]) txt.textContent = '끝까지 보면 도장이 저절로 찍혀요';
  // 끝까지 보기(도장 상자가 1.2초 보이면) 또는 20초 머물기
  let timer = window.setTimeout(() => stampNow(true), 20000);
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) {
      window.setTimeout(() => { stampNow(true); io.disconnect(); clearTimeout(timer); }, 1200);
    }
  }, { threshold: 0.6 });
  io.observe(box);
  document.addEventListener('astro:before-swap', () => { io.disconnect(); clearTimeout(timer); }, { once: true });
}
