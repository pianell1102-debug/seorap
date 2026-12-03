import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { pickDrawer, seasonDay } from '@/lib/season';
import { ACTIVE_QUESTIONS } from '@/lib/questions';

// 친구가 쪽지 넣기: 서버가 들어갈 서랍을 정해서 알려줘요.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const house = await store().getHouse(id);
  if (!house) return NextResponse.json({ error: '서랍 집을 찾을 수 없어요' }, { status: 404 });

  const today = seasonDay();
  if (today > 31) return NextResponse.json({ error: '올해 서랍 집은 문을 닫았어요' }, { status: 410 });

  const b = await req.json().catch(() => ({}));
  const text = String(b?.body ?? '').trim();
  const questionIdx = Number(b?.questionIdx);
  const rawName = b?.authorName == null ? '' : String(b.authorName).trim();

  if (!text) return NextResponse.json({ error: '쪽지를 먼저 써주세요' }, { status: 400 });
  if (text.length > 300) return NextResponse.json({ error: '쪽지는 300자까지 쓸 수 있어요' }, { status: 400 });
  if (!Number.isInteger(questionIdx) || questionIdx < 0 || !ACTIVE_QUESTIONS.includes(questionIdx)) {
    return NextResponse.json({ error: '질문을 다시 골라주세요' }, { status: 400 });
  }
  if (rawName.length > 12) return NextResponse.json({ error: '이름은 12자까지 쓸 수 있어요' }, { status: 400 });

  const counts = await store().noteCounts(id);
  const day = pickDrawer(house.startDay, today, counts);
  await store().addNote({ houseId: id, day, questionIdx, body: text, authorName: rawName || null });

  return NextResponse.json({ day, openNow: day <= today });
}
