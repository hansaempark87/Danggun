// 요일 표시. 콘텐츠의 date는 UTC 자정으로 들어오므로 getUTCDay로 읽어요.
export const DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
export const DAY_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/** @param {Date} date */
export function dayKo(date) { return DAY_KO[date.getUTCDay()]; }
/** @param {Date} date */
export function dayEn(date) { return DAY_EN[date.getUTCDay()]; }
