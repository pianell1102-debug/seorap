import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { hashKey, ownerCookie, ownerCookieOptions, LAST_HOUSE_COOKIE, COOKIE_MAX_AGE } from '@/lib/owner';

// 다른 기기에서 내 서랍 집 열기: /h/{id}/claim?key=... 로 들어오면 주인 쿠키를 심고 서랍 집으로 보내요.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const key = url.searchParams.get('key') ?? '';
  const house = await store().getHouse(id);
  const dest = new URL(`/h/${id}`, url.origin);
  const res = NextResponse.redirect(dest);
  if (house && key && hashKey(key) === house.ownerKeyHash) {
    res.cookies.set(ownerCookie(id), key, ownerCookieOptions());
    res.cookies.set(LAST_HOUSE_COOKIE, id, { sameSite: 'lax', path: '/', maxAge: COOKIE_MAX_AGE });
  }
  return res;
}
