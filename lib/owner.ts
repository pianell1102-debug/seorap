import 'server-only';
import { createHash, randomBytes } from 'crypto';
import { cookies } from 'next/headers';
import type { House } from './store';

// 주인 확인: 서랍 집을 만들 때 받은 비밀 키를 쿠키에 넣어두고, 서버에는 해시만 저장해요.

export const ownerCookie = (houseId: string) => `dh_${houseId}`;
export const LAST_HOUSE_COOKIE = 'dh_last';
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 120;

export function newHouseId(): string {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = randomBytes(8);
  return Array.from(bytes, b => abc[b % abc.length]).join('');
}
export function newOwnerKey(): string {
  return randomBytes(18).toString('base64url');
}
export function hashKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

export async function isOwner(house: House): Promise<boolean> {
  const jar = await cookies();
  const key = jar.get(ownerCookie(house.id))?.value;
  return !!key && hashKey(key) === house.ownerKeyHash;
}

export function ownerCookieOptions() {
  return { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', maxAge: COOKIE_MAX_AGE };
}
