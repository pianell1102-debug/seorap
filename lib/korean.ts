// 이름 뒤 조사 처리: 하은 → 하은이랑 / 하은은, 민지 → 민지랑 / 민지는

function lastHangul(name: string): number | null {
  const ch = name.trim().slice(-1);
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return code;
  return null;
}

export function hasBatchim(name: string): boolean {
  const code = lastHangul(name);
  if (code === null) return false;
  return (code - 0xac00) % 28 !== 0;
}

/** 부를 때 쓰는 이름: 하은 → 하은이, 민지 → 민지 */
export function callName(name: string): string {
  return hasBatchim(name) ? `${name}이` : name;
}

/** 은/는 */
export function eunNeun(name: string): string {
  return `${name}${hasBatchim(name) ? '은' : '는'}`;
}
