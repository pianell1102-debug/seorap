import { cookies } from 'next/headers';
import { LAST_HOUSE_COOKIE } from '@/lib/owner';
import { House, DrawerInfo } from '@/components/House';
import CreateForm from '@/components/CreateForm';

export default async function Landing() {
  const last = (await cookies()).get(LAST_HOUSE_COOKIE)?.value;
  const drawers: DrawerInfo[] = Array.from({ length: 24 }, (_, i) => {
    const day = i + 8;
    return { day, className: [10, 15].includes(day) ? 'opened has' : 'has', label: '예시 서랍' };
  });

  return (
    <main className="app">
      <header className="head">
        <span className="eyebrow">연말 어드벤트 캘린더</span>
        <h1 className="title">친구들이 채워주는 나의 서랍 집</h1>
        <p className="sub">
          링크를 보내면 친구들이 <b>나에 대한 질문</b>에 쪽지를 써서 서랍에 넣어줘요.
          12월 31일까지 하루에 한 서랍씩 열어 올해의 나를 꺼내 보세요.
        </p>
      </header>
      {last && <a className="ghost" href={`/h/${last}`}>내 서랍 집으로 가기</a>}
      <CreateForm />
      <House roofId="landing" drawers={drawers} />
    </main>
  );
}
