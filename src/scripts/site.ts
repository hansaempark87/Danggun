import * as store from './stamp-store';
/* 대구 평일 미술관 — 인터랙션 모음
 * 페이지 이동(View Transitions) 때마다 initSite()가 다시 호출되므로
 * 각 요소에는 data-bound 표시를 해서 한 번만 연결합니다. */

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function once(el: Element, key: string): boolean {
  const k = `bound${key}`;
  const d = (el as HTMLElement).dataset;
  if (d[k]) return false;
  d[k] = '1';
  return true;
}

/* ── 스크롤하면 나타나기 ── */
function initReveal() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)');
  if (reduceMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  els.forEach((el) => io.observe(el));
}

/* ── 이미지 로딩 · 실패 처리 ── */
function initImages() {
  document.querySelectorAll<HTMLImageElement>('img.art-img').forEach((img) => {
    if (!once(img, 'Img')) return;
    const holder = img.closest('.slide, .frame') ?? img.parentElement!;
    const ok = () => img.classList.add('is-loaded');
    const fail = () => holder.classList.add('is-broken');
    if (img.complete) (img.naturalWidth > 0 ? ok : fail)();
    img.addEventListener('load', ok);
    img.addEventListener('error', fail);
  });
}

/* ── 3D 기울기 + 빛 반사 ── */
function initTilt() {
  if (!finePointer() || reduceMotion()) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((stage) => {
    if (!once(stage, 'Tilt')) return;
    const frame = stage.querySelector<HTMLElement>('.frame');
    if (!frame) return;
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      frame.style.transitionDuration = '.18s';
      frame.style.setProperty('--ry', `${(px - 0.5) * 9}deg`);
      frame.style.setProperty('--rx', `${(0.5 - py) * 7}deg`);
      frame.style.setProperty('--mx', `${px * 100}%`);
      frame.style.setProperty('--my', `${py * 100}%`);
    });
    stage.addEventListener('pointerleave', () => {
      frame.style.transitionDuration = '';
      frame.style.setProperty('--ry', '0deg');
      frame.style.setProperty('--rx', '0deg');
    });
  });
}

/* ── 커스텀 커서 (VIEW) ── */
function initCursor() {
  if (!finePointer()) return;
  const cur = () => document.querySelector<HTMLElement>('.cursor');
  window.addEventListener('pointermove', (e) => {
    const c = cur();
    if (!c) return;
    c.style.setProperty('--cx', `${e.clientX}px`);
    c.style.setProperty('--cy', `${e.clientY}px`);
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const c = cur();
    if (!c) return;
    const t = (e.target as Element).closest<HTMLElement>('[data-cursor]');
    if (t) {
      c.querySelector('span')!.textContent = t.dataset.cursor ?? '';
      c.classList.add('is-on');
    } else {
      c.classList.remove('is-on');
    }
  });
  document.addEventListener('astro:before-swap', () => cur()?.classList.remove('is-on'));
}

/* ── 상세 페이지: 돋보기 · 어둠 속 감상 · 전체 화면 ── */
function initFullArtwork() {
  document.querySelectorAll<HTMLElement>('.art[data-mode="full"]').forEach((fig) => {
    if (!once(fig, 'Full')) return;
    const stage = fig.querySelector<HTMLElement>('.stage')!;
    const frame = fig.querySelector<HTMLElement>('.frame')!;
    let img = frame.querySelector<HTMLImageElement>('img')!;
    const loupe = frame.querySelector<HTMLElement>('.loupe')!;
    let zoomSrc = fig.dataset.zoom || img.src;
    // 여러 장 슬라이드(입체 작품)
    const track = frame.querySelector<HTMLElement>('[data-track]');
    const slides = track ? [...track.querySelectorAll<HTMLElement>('[data-slide]')] : [];
    let cur = 0;
    const btnLoupe = fig.querySelector<HTMLButtonElement>('[data-tool="loupe"]')!;
    const btnSpot = fig.querySelector<HTMLButtonElement>('[data-tool="spot"]')!;
    const btnViewer = fig.querySelector<HTMLButtonElement>('[data-tool="viewer"]')!;
    const hint = fig.querySelector<HTMLElement>('[data-tool-hint]');
    const touch = !finePointer();
    const Z = touch ? 3 : 2.6;
    let hiLoaded = false;
    let dragged = false;

    const setMode = (mode: 'loupe' | 'spot' | 'none') => {
      frame.classList.toggle('loupe-on', mode === 'loupe');
      frame.classList.toggle('spot-on', mode === 'spot');
      frame.classList.remove('loupe-show');
      btnLoupe.setAttribute('aria-pressed', String(mode === 'loupe'));
      btnSpot.setAttribute('aria-pressed', String(mode === 'spot'));
      // 모바일: 돋보기·어둠 모드에서는 그림 위 손가락 움직임을 스크롤 대신 감상에 써요
      stage.style.touchAction = mode !== 'none' && touch ? 'none' : '';
      if (hint) {
        hint.textContent =
          mode === 'loupe' && touch ? '그림 위를 손가락으로 누른 채 움직여 보세요.'
          : mode === 'spot' && touch ? '그림 위를 손가락으로 문질러 비춰 보세요.'
          : mode === 'spot' ? '마우스 휠로 빛의 크기를 바꿀 수 있어요.' : '';
      }
      if (mode === 'loupe') loadHi();
    };

    loupe.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
    function loadHi() {
      if (hiLoaded) return;
      hiLoaded = true;
      const hi = new Image();
      hi.referrerPolicy = 'no-referrer';
      hi.onload = () => (loupe.style.backgroundImage = `url("${zoomSrc}")`);
      hi.src = zoomSrc;
    }

    setMode(touch ? 'none' : 'loupe');

    btnLoupe.addEventListener('click', () => setMode(frame.classList.contains('loupe-on') ? 'none' : 'loupe'));
    btnSpot.addEventListener('click', () => {
      const on = !frame.classList.contains('spot-on');
      setMode(on ? 'spot' : touch ? 'none' : 'loupe');
      if (on) {
        const r = frame.getBoundingClientRect();
        frame.style.setProperty('--sx', `${r.width / 2}px`);
        frame.style.setProperty('--sy', `${r.height / 2}px`);
      }
    });

    const move = (e: PointerEvent) => {
      if ((e.target as Element).closest?.('.nav')) { frame.classList.remove('loupe-show'); return; }
      // r: 액자, ir: 실제 사진이 보이는 자리(슬라이드에서는 액자 안에 맞춰 들어가요)
      const r = frame.getBoundingClientRect();
      const ir = img.getBoundingClientRect();
      const ix = Math.min(ir.width, Math.max(0, e.clientX - ir.left));
      const iy = Math.min(ir.height, Math.max(0, e.clientY - ir.top));
      const x = ix + ir.left - r.left;
      const y = iy + ir.top - r.top;
      if (frame.classList.contains('loupe-on')) {
        if (e.pointerType === 'mouse') frame.classList.add('loupe-show');
        let size = 220;
        let lx = x, ly = y;
        if (e.pointerType !== 'mouse') {
          // 그림 크기에 맞춰 돋보기 크기를 정하고, 손가락에 가리지 않는 자리를 찾아요
          size = Math.round(Math.min(170, r.height * 0.62, r.width * 0.5));
          loupe.style.width = loupe.style.height = `${size}px`;
          loupe.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
          const h = size / 2, gap = size * 0.7;
          if (y - gap - h >= 0) ly = y - gap;            // 손가락 위
          else if (y + gap + h <= r.height) ly = y + gap; // 손가락 아래
          else {                                          // 옆
            ly = Math.min(r.height - h, Math.max(h, y));
            lx = x > r.width / 2 ? x - gap : x + gap;
          }
          lx = Math.min(r.width - h, Math.max(h, lx));
        }
        const half = size / 2;
        loupe.style.setProperty('--lx', `${lx}px`);
        loupe.style.setProperty('--ly', `${ly}px`);
        loupe.style.backgroundSize = `${ir.width * Z}px ${ir.height * Z}px`;
        loupe.style.backgroundPosition = `${-(ix * Z - half)}px ${-(iy * Z - half)}px`;
      }
      if (frame.classList.contains('spot-on')) {
        frame.style.setProperty('--sx', `${Math.min(r.width, Math.max(0, e.clientX - r.left))}px`);
        frame.style.setProperty('--sy', `${Math.min(r.height, Math.max(0, e.clientY - r.top))}px`);
      }
    };

    frame.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') { loadHi(); frame.classList.add('loupe-show'); }
    });
    frame.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') frame.classList.remove('loupe-show');
    });
    frame.addEventListener('pointerdown', (e) => {
      dragged = false;
      if (e.pointerType === 'mouse') return;
      if (frame.classList.contains('loupe-on') || frame.classList.contains('spot-on')) {
        frame.setPointerCapture(e.pointerId);
        frame.classList.add('loupe-show');
        move(e);
      }
    });
    frame.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') dragged = true;
      move(e);
    });
    const end = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') frame.classList.remove('loupe-show');
    };
    frame.addEventListener('pointerup', end);
    frame.addEventListener('pointercancel', end);

    frame.addEventListener('wheel', (e) => {
      if (!frame.classList.contains('spot-on')) return;
      e.preventDefault();
      const cur = parseFloat(getComputedStyle(frame).getPropertyValue('--sr')) || 120;
      frame.style.setProperty('--sr', `${Math.min(280, Math.max(50, cur - e.deltaY * 0.2))}px`);
    }, { passive: false });

    const open = () => {
      const sl = slides[cur];
      openViewer(sl ? { src: zoomSrc, alt: img.alt, cap: sl.dataset.cap || '' } : undefined);
    };
    stage.addEventListener('click', (e) => {
      if ((e.target as Element).closest('.nav')) return;
      if (frame.classList.contains('spot-on') || frame.classList.contains('is-broken')) return;
      if (slides[cur]?.classList.contains('is-broken')) return;
      // 모바일에서 돋보기로 끌어 보던 중에는 전체 화면을 열지 않아요
      if (touch && (dragged || frame.classList.contains('loupe-on'))) return;
      open();
    });
    btnViewer.addEventListener('click', open);

    if (!track || slides.length < 2) return;
    const prev = frame.querySelector<HTMLButtonElement>('[data-nav="-1"]')!;
    const next = frame.querySelector<HTMLButtonElement>('[data-nav="1"]')!;
    const count = frame.querySelector<HTMLElement>('[data-count]');
    const thumbs = [...fig.querySelectorAll<HTMLButtonElement>('[data-thumb]')];
    const caps = [...fig.querySelectorAll<HTMLElement>('[data-cap-i]')];

    // 액자 비율은 대표 사진에 맞춰 한 번만 정해요(넘길 때 높이가 바뀌지 않게)
    const first = slides[0].querySelector('img')!;
    const setRatio = () => {
      if (!first.naturalWidth) return;
      const ar = Math.min(1.8, Math.max(0.62, first.naturalWidth / first.naturalHeight));
      frame.style.setProperty('--ar', String(ar));
    };
    if (first.complete) setRatio(); else first.addEventListener('load', setRatio, { once: true });

    const show = (i: number) => {
      if (i === cur) return;
      cur = i;
      img = slides[i].querySelector('img')!;
      zoomSrc = slides[i].dataset.zoom || img.src;
      hiLoaded = false;
      loupe.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      frame.classList.remove('loupe-show');
      if (frame.classList.contains('loupe-on')) loadHi();
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
      if (count) count.textContent = `${i + 1} / ${slides.length}`;
      thumbs.forEach((t, k) => t.setAttribute('aria-selected', String(k === i)));
      thumbs[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      caps.forEach((c, k) => (c.hidden = k !== i));
    };
    const go = (i: number) => {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: reduceMotion() ? 'auto' : 'smooth' });
      show(i);
    };
    let raf = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => show(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))));
    }, { passive: true });
    [prev, next].forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      go(cur + Number(b.dataset.nav));
    }));
    thumbs.forEach((t, k) => t.addEventListener('click', () => go(k)));
    track.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      go(cur + (e.key === 'ArrowRight' ? 1 : -1));
    });
    // 창 크기가 바뀌면 보던 사진에 다시 맞춰요
    window.addEventListener('resize', () => track.scrollTo({ left: cur * track.clientWidth, behavior: 'auto' }));
  });
}


/* ── 전체 화면 뷰어 (확대/이동/핀치) ── */
function openViewer(pick?: { src: string; alt: string; cap: string }) {
  const dlg = document.querySelector<HTMLDialogElement>('[data-viewer]');
  if (!dlg) return;
  const canvas = dlg.querySelector<HTMLElement>('[data-viewer-canvas]')!;
  const img = dlg.querySelector<HTMLImageElement>('[data-viewer-img]')!;
  const pct = dlg.querySelector<HTMLElement>('[data-viewer-pct]')!;
  // 슬라이드에서 열면 지금 보던 사진을 크게 보여 줘요
  if (pick) {
    img.dataset.src = pick.src;
    img.alt = pick.alt;
    const cap = dlg.querySelector<HTMLElement>('.cap');
    if (cap) cap.textContent = pick.cap;
  }
  if (img.getAttribute('src') !== img.dataset.src) {
    img.referrerPolicy = 'no-referrer';
    img.src = img.dataset.src!;
  }
  dlg.showModal();

  if (!once(dlg, 'Viewer')) {
    (dlg as any)._reset?.();
    return;
  }

  let s = 1, tx = 0, ty = 0;
  // 변환(transform)과 무관한 이미지의 원래 위치
  const base = { get left() { return canvas.getBoundingClientRect().left + img.offsetLeft; },
                 get top() { return canvas.getBoundingClientRect().top + img.offsetTop; } };
  const apply = () => {
    img.style.setProperty('--s', String(s));
    img.style.setProperty('--tx', `${tx}px`);
    img.style.setProperty('--ty', `${ty}px`);
    pct.textContent = `${Math.round(s * 100)}%`;
  };
  const reset = () => { s = 1; tx = 0; ty = 0; apply(); };
  (dlg as any)._reset = reset;
  const zoomAt = (ns: number, cx: number, cy: number) => {
    ns = Math.min(8, Math.max(1, ns));
    if (ns === 1) return reset();
    const px = cx - base.left, py = cy - base.top;
    tx = px - (ns * (px - tx)) / s;
    ty = py - (ns * (py - ty)) / s;
    s = ns;
    apply();
  };
  img.addEventListener('load', reset);
  window.addEventListener('resize', () => dlg.open && reset());
  reset();

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomAt(s * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
  }, { passive: false });
  canvas.addEventListener('dblclick', (e) => (s > 1 ? reset() : zoomAt(2.5, e.clientX, e.clientY)));

  const pts = new Map<number, { x: number; y: number }>();
  let pinch0 = 0, s0 = 1;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.classList.add('dragging');
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch0 = Math.hypot(a.x - b.x, a.y - b.y);
      s0 = s;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const prev = pts.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pts.set(e.pointerId, cur);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(s0 * (d / pinch0), (a.x + b.x) / 2, (a.y + b.y) / 2);
    } else if (s > 1) {
      tx += cur.x - prev.x;
      ty += cur.y - prev.y;
      apply();
    }
  });
  // 모바일: 두 번 탭하면 확대 / 원래대로
  let lastTap = 0;
  const up = (e: PointerEvent) => {
    if (e.pointerType === 'touch' && pts.size === 1) {
      const now = Date.now();
      if (now - lastTap < 300) {
        s > 1 ? reset() : zoomAt(2.5, e.clientX, e.clientY);
        lastTap = 0;
      } else lastTap = now;
    }
    pts.delete(e.pointerId);
    if (pts.size === 0) canvas.classList.remove('dragging');
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  dlg.querySelectorAll<HTMLButtonElement>('[data-viewer-zoom]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = canvas.getBoundingClientRect();
      zoomAt(s * (Number(b.dataset.viewerZoom) > 0 ? 1.5 : 1 / 1.5), r.left + r.width / 2, r.top + r.height / 2);
    }),
  );
  dlg.querySelector('[data-viewer-close]')!.addEventListener('click', () => dlg.close());
}

/* ── 퀴즈 정답 보기 ── */
function initQuiz() {
  document.querySelectorAll<HTMLElement>('[data-quiz]').forEach((q) => {
    if (!once(q, 'Quiz')) return;
    const btn = q.querySelector<HTMLButtonElement>('[data-quiz-reveal]');
    const ans = q.querySelector<HTMLElement>('[data-quiz-answer]');
    btn?.addEventListener('click', () => {
      const show = ans!.hidden;
      ans!.hidden = !show;
      btn.setAttribute('aria-expanded', String(show));
      btn.textContent = show ? '정답 숨기기' : '정답 보기';
    });
  });
}

/* ── 봤어요 도장 (직접 눌러 찍기, 기록은 stamp-store 가 세 곳에 보관) ── */
let storesSynced = false;
function readSeen(): Record<string, number> {
  return store.readSeen();
}
function writeSeen(v: Record<string, number>) {
  store.writeSeen(v);
}

function initSeen() {
  if (!storesSynced) {
    storesSynced = true;
    store.syncStores().then(() => initSeen(), () => initSeen());
    return;
  }
  const seen = readSeen();
  const total = () => Object.keys(readSeen()).length;

  document.querySelectorAll<HTMLElement>('[data-seen]').forEach((box) => {
    if (!once(box, 'Seen')) return;
    const id = box.dataset.seen!;
    const btn = box.querySelector<HTMLButtonElement>('[data-seen-btn]')!;
    const txt = box.querySelector<HTMLElement>('[data-seen-text]')!;
    const cnt = box.querySelector<HTMLElement>('[data-seen-count]')!;
    const render = () => {
      const on = !!readSeen()[id];
      btn.setAttribute('aria-pressed', String(on));
      txt.textContent = on ? '감상 완료! 도장이 찍혔어요' : '감상했다면 도장을 찍어 주세요';
      cnt.textContent = `나의 감상 기록 ${total()}점`;
    };
    btn.addEventListener('click', () => {
      const v = readSeen();
      if (v[id]) delete v[id]; else v[id] = Date.now();
      writeSeen(v);
      render();
    });
    render();
  });

  document.querySelectorAll<HTMLElement>('[data-post-id]').forEach((card) => {
    card.classList.toggle('is-seen', !!seen[card.dataset.postId!]);
  });
  document.querySelectorAll<HTMLElement>('[data-seen-summary]').forEach((el) => {
    const n = Object.keys(seen).length;
    el.textContent = n > 0 ? `지금까지 ${n}점을 감상했어요` : '아직 감상 도장이 없어요. 오늘의 작품부터 시작해 볼까요?';
  });
}

/* ── 당근 채팅방용 글 복사 ── */
function initCopy() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy-btn]').forEach((btn) => {
    if (!once(btn, 'Copy')) return;
    btn.addEventListener('click', async () => {
      const text = btn.parentElement!.querySelector('[data-copy-src]')!.textContent ?? '';
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      btn.textContent = '복사했어요 ✓';
      btn.classList.add('done');
      setTimeout(() => { btn.textContent = '복사하기'; btn.classList.remove('done'); }, 2000);
    });
  });
}

let globalReady = false;
export function initSite() {
  initReveal();
  initImages();
  initTilt();
  initFullArtwork();
  initQuiz();
  initSeen();
  initCopy();
  if (!globalReady) {
    initCursor();
    globalReady = true;
  }
}
