import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { hashKey, newHouseId, newOwnerKey, ownerCookie, ownerCookieOptions, LAST_HOUSE_COOKIE, COOKIE_MAX_AGE } from '@/lib/owner';
import { startDayFor } from '@/lib/season';

// 서랍 집 만들기
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const name = String(body?.name ?? '').trim();
  if (!name || name.length > 12) {
    return NextResponse.json({ error: '이름은 1~12자로 적어주세요' }, { status: 400 });
  }
  const id = newHouseId();
  const key = newOwnerKey();
  await store().createHouse({ id, ownerName: name, ownerKeyHash: hashKey(key), startDay: startDayFor() });

  const res = NextResponse.json({ id });
  res.cookies.set(ownerCookie(id), key, ownerCookieOptions());
  res.cookies.set(LAST_HOUSE_COOKIE, id, { sameSite: 'lax', path: '/', maxAge: COOKIE_MAX_AGE });
  return res;
}
