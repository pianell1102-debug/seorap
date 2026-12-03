import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { store } from '@/lib/store';
import { isOwner, ownerCookie } from '@/lib/owner';
import { seasonDay, YEAR } from '@/lib/season';
import { callName, eunNeun } from '@/lib/korean';
import { ACTIVE_QUESTIONS, questionList } from '@/lib/questions';
import { dateLabel, siteOrigin } from '@/lib/site';
import OwnerView from '@/components/OwnerView';
import FriendView from '@/components/FriendView';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const house = await store().getHouse(id);
  if (!house) return { title: '서랍 집' };
  const origin = await siteOrigin();
  const title = `${house.ownerName}의 ${YEAR} 어드벤트 캘린더`;
  const description = `${callName(house.ownerName)}에게 올해의 쪽지 한 장 넣어주세요. 12월 31일까지 하루에 한 서랍씩 열어봐요.`;
  return {
    title,
    description,
    openGraph: { title, description, url: `${origin}/h/${id}`, images: [{ url: `${origin}/og`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${origin}/og`] }
  };
}

export default async function HousePage({ params }: Params) {
  const { id } = await params;
  const house = await store().getHouse(id);
  if (!house) notFound();
  const counts = await store().noteCounts(id);
  const today = seasonDay();
  const origin = await siteOrigin();

  if (await isOwner(house)) {
    const key = (await cookies()).get(ownerCookie(id))?.value ?? '';
    return (
      <OwnerView
        houseId={id}
        ownerName={house.ownerName}
        callName={callName(house.ownerName)}
        startDay={house.startDay}
        today={today}
        dateLabel={dateLabel()}
        counts={counts}
        openedDays={house.openedDays}
        shareUrl={`${origin}/h/${id}`}
        claimUrl={`${origin}/h/${id}/claim?key=${encodeURIComponent(key)}`}
      />
    );
  }

  return (
    <FriendView
      houseId={id}
      ownerName={house.ownerName}
      callName={callName(house.ownerName)}
      ownerTopic={eunNeun(callName(house.ownerName))}
      startDay={house.startDay}
      counts={counts}
      questions={questionList(house.ownerName)}
      active={ACTIVE_QUESTIONS}
      initialQuestion={ACTIVE_QUESTIONS[Math.floor(Math.random() * ACTIVE_QUESTIONS.length)]}
      closed={today > 31}
    />
  );
}
