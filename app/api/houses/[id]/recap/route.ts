import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { isOwner } from '@/lib/owner';
import { drawerDays } from '@/lib/season';
import { question } from '@/lib/questions';

// 올해 돌아보기: 주인이 모든 서랍을 연 뒤에만 쪽지 전체를 질문별로 묶어서 보내요.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const house = await store().getHouse(id);
  if (!house) return NextResponse.json({ error: '서랍 집을 찾을 수 없어요' }, { status: 404 });
  if (!(await isOwner(house))) return NextResponse.json({ error: '주인만 볼 수 있어요' }, { status: 403 });
  const opened = new Set(house.openedDays);
  if (!drawerDays(house.startDay).every(d => opened.has(d))) {
    return NextResponse.json({ error: '서랍을 모두 연 뒤에 볼 수 있어요' }, { status: 403 });
  }

  const notes = await store().allNotes(id);
  const names = new Set<string>();
  let anonymous = 0;
  const byQ = new Map<number, { body: string; authorName: string | null }[]>();
  for (const n of notes) {
    if (n.authorName) names.add(n.authorName); else anonymous++;
    const list = byQ.get(n.questionIdx) ?? [];
    list.push({ body: n.body, authorName: n.authorName });
    byQ.set(n.questionIdx, list);
  }
  // 질문은 답변이 많은 순, 답변은 긴 순으로 보여줘요.
  const groups = [...byQ.entries()]
    .map(([idx, answers]) => ({
      idx,
      question: question(idx, house.ownerName),
      answers: answers.sort((a, b) => b.body.length - a.body.length)
    }))
    .sort((a, b) => b.answers.length - a.answers.length || a.idx - b.idx);

  return NextResponse.json({ total: notes.length, friends: names.size + anonymous, groups });
}
