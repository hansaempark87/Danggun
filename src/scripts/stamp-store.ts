/* ── 봤어요 도장 기록 보관 ──
 * 도장은 모임원이 직접 눌러 찍어요. 기록은 localStorage + 쿠키 + IndexedDB 세 곳에 저장하고,
 * 한 곳이 지워져도 나머지로 복구해요. 브라우저에 '지우지 말아 달라'(storage.persist)도 요청해요.
 */
const SEEN_KEY = 'weekdayart:seen';
const COOKIE = 'wa_seen';
const EPOCH = Date.UTC(2026, 11, 7); // 2026-12-07 (월) 첫 글
const DAY = 86400000;

type Seen = Record<string, number>;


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

/** 세 저장소를 서로 맞춰요(하나가 지워졌으면 나머지로 복구). */
export async function syncStores(): Promise<void> {
  const fromIdb = ((await idb<Seen>('readonly', (s) => s.get('seen'))) || {}) as Seen;
  const all = merge(readLocal(), readCookie(), fromIdb);
  writeSeen(all);
  try { await navigator.storage?.persist?.(); } catch { /* */ }
}
