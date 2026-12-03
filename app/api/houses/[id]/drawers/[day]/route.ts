import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { isOwner } from '@/lib/owner';
import { seasonDay } from '@/lib/season';
import { question } from '@/lib/questions';

// 주인이 서랍 열기: 날짜가 된 서랍만 열 수 있어요.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string; day: string }> }) {
  const { id, day: dayStr } = await params;
  const day = Number(dayStr);
  const house = await store().getHouse(id);
  if (!house) return NextResponse.json({ error: '서랍 집을 찾을 수 없어요' }, { status: 404 });
  if (!(await isOwner(house))) return NextResponse.json({ error: '서랍은 주인만 열 수 있어요' }, { status: 403 });
  if (!Number.isInteger(day) || day < house.startDay || day > 31) {
    return NextResponse.json({ error: '없는 서랍이에요' }, { status: 400 });
  }
  if (day > seasonDay()) return NextResponse.json({ error: `12월 ${day}일에 열 수 있어요` }, { status: 403 });

  const notes = await store().notesForDay(id, day);
  if (!house.openedDays.includes(day)) {
    await store().setOpenedDays(id, [...house.openedDays, day].sort((a, b) => a - b));
  }
  return NextResponse.json({
    day,
    notes: notes.map(n => ({ id: n.id, question: question(n.questionIdx, house.ownerName), body: n.body, authorName: n.authorName }))
  });
}
