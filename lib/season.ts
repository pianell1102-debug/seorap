// 날짜 규칙: 모든 날짜는 한국 시간(Asia/Seoul) 기준이에요.
// 서랍은 "12월 N일"로 번호가 붙고, 서랍 집을 만든 다음 날부터 12월 31일까지 하루에 하나씩 열려요.

export const YEAR = Number(process.env.ADVENT_YEAR || 2026);
export const LAST_DAY = 31;

/** 한국 시간 기준 YYYY-MM-DD */
export function kstDate(d: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** 오늘 날짜 (개발 중에는 ADVENT_TODAY로 고정 가능) */
export function todayKst(): string {
  const fake = process.env.ADVENT_TODAY;
  if (fake && /^\d{4}-\d{2}-\d{2}$/.test(fake)) return fake;
  return kstDate();
}

/**
 * 어드벤트 기준 "오늘이 12월 며칠인가".
 * 12월 이전이면 0, 시즌이 끝났으면 32(모든 서랍이 열림)를 돌려줘요.
 */
export function seasonDay(date: string = todayKst()): number {
  const [y, m, d] = date.split('-').map(Number);
  if (y < YEAR || (y === YEAR && m < 12)) return 0;
  if (y > YEAR) return LAST_DAY + 1;
  return d;
}

/** 서랍 집을 만든 날을 기준으로 첫 서랍 날짜(12월 N일)를 정해요. */
export function startDayFor(createdDate: string = todayKst()): number {
  const day = seasonDay(createdDate);
  if (day === 0) return 1;
  return Math.min(day + 1, LAST_DAY);
}

export function drawerDays(startDay: number): number[] {
  const days: number[] = [];
  for (let d = startDay; d <= LAST_DAY; d++) days.push(d);
  return days;
}

/**
 * 새 쪽지가 들어갈 서랍을 골라요.
 * 오늘 이후(오늘 포함) 서랍 중 비어 있는 가장 빠른 서랍 → 없으면 쪽지가 가장 적은 가장 빠른 서랍.
 */
export function pickDrawer(startDay: number, today: number, counts: Record<number, number>): number {
  const from = Math.max(startDay, Math.min(today, LAST_DAY));
  const candidates = drawerDays(from);
  const empty = candidates.find(d => !counts[d]);
  if (empty !== undefined) return empty;
  let best = candidates[0];
  for (const d of candidates) if ((counts[d] || 0) < (counts[best] || 0)) best = d;
  return best;
}
