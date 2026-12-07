/** 사이트 내부 링크. GitHub Pages(/Danggun/)와 자체 도메인(/) 모두에서 맞는 주소를 만들어요. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path = '/'): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${p}` || '/';
}

/** 현재 경로에서 base를 뺀 경로 (메뉴 활성 표시용) */
export function stripBase(pathname: string): string {
  return (BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname) || '/';
}
