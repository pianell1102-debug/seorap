import 'server-only';
import { headers } from 'next/headers';
import { seasonDay, todayKst } from './season';

/** 공유 링크에 쓸 주소 (배포 시 SITE_URL로 고정 권장) */
export async function siteOrigin(): Promise<string> {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3100';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

/** 예: "12월 15일 화요일 · 올해가 16일 남았어요" */
export function dateLabel(): string {
  const today = todayKst();
  const d = new Date(`${today}T12:00:00+09:00`);
  const text = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'long' }).format(d);
  const day = seasonDay(today);
  if (day >= 1 && day < 31) return `${text} · 올해가 ${31 - day}일 남았어요`;
  if (day === 31) return `${text} · 올해의 마지막 날이에요`;
  return text;
}
