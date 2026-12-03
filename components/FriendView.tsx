'use client';
import { useRef, useState } from 'react';
import { YEAR } from '@/lib/season';
import { House, DrawerInfo } from './House';
import { useToast, sleep, reducedMotion } from './useToast';

type Props = {
  houseId: string;
  ownerName: string;
  callName: string;
  ownerTopic: string;      // 은/는 붙은 이름 (하은은 / 민지는)
  startDay: number;
  counts: Record<number, number>;
  questions: string[];
  active: number[];
  initialQuestion: number;
  closed: boolean;
};

export default function FriendView(p: Props) {
  const [qi, setQi] = useState(p.initialQuestion);
  const [body, setBody] = useState('');
  const [name, setName] = useState('');
  const [anon, setAnon] = useState(false);
  const [sending, setSending] = useState(false);
  const [counts, setCounts] = useState(p.counts);
  const [phase, setPhase] = useState<'write' | 'dropping' | 'done'>('write');
  const [result, setResult] = useState<{ day: number; openNow: boolean } | null>(null);
  const [pulling, setPulling] = useState<number | null>(null);
  const [toast, toastNode] = useToast();
  const houseRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const days: number[] = [];
  for (let d = p.startDay; d <= 31; d++) days.push(d);
  const drawers: DrawerInfo[] = days.map(d => ({
    day: d,
    className: [counts[d] ? 'has' : 'empty', pulling === d ? 'pull' : ''].join(' '),
    label: counts[d] ? '쪽지 있음' : '빈 서랍'
  }));

  function reroll() {
    let n = qi;
    while (n === qi && p.active.length > 1) n = p.active[Math.floor(Math.random() * p.active.length)];
    setQi(n);
  }

  async function send() {
    if (!body.trim()) { toast('쪽지를 먼저 써주세요'); return; }
    setSending(true);
    let data: { day: number; openNow: boolean; error?: string };
    try {
      const res = await fetch(`/api/houses/${p.houseId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionIdx: qi, body, authorName: anon ? null : name })
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.error || '쪽지를 넣지 못했어요');
    } catch (e) {
      setSending(false);
      toast(e instanceof Error ? e.message : '쪽지를 넣지 못했어요. 잠시 후 다시 해 주세요');
      return;
    }

    // 서랍에 쪽지가 들어가는 연출
    setPhase('dropping');
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    await sleep(350);
    setPulling(data.day);
    await sleep(550);
    const cell = houseRef.current?.querySelector<HTMLElement>(`.cell[data-day="${data.day}"]`);
    if (cell && !reducedMotion()) {
      const r = cell.getBoundingClientRect();
      const fly = document.createElement('div');
      fly.className = 'fly';
      document.body.appendChild(fly);
      const x0 = window.innerWidth / 2 - 32, y0 = window.innerHeight * 0.8;
      const x1 = r.left + r.width / 2 - 32, y1 = r.top - 4;
      await fly.animate([
        { transform: `translate(${x0}px, ${y0}px) scale(1.5) rotate(-8deg)` },
        { transform: `translate(${(x0 + x1) / 2}px, ${y1 - 80}px) scale(1) rotate(6deg)`, offset: 0.6 },
        { transform: `translate(${x1}px, ${y1}px) scale(.45) rotate(0deg)`, opacity: 0.9 }
      ], { duration: 950, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' }).finished;
      fly.remove();
    }
    setCounts(c => ({ ...c, [data.day]: (c[data.day] || 0) + 1 }));
    await sleep(250);
    setPulling(null);
    await sleep(450);
    setResult({ day: data.day, openNow: data.openNow });
    setPhase('done');
    setSending(false);
    setTimeout(() => doneRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'end' }), 50);
  }

  function again() {
    setBody('');
    reroll();
    setResult(null);
    setPhase('write');
    window.scrollTo({ top: 0 });
  }

  if (p.closed) {
    return (
      <main className="app">
        <header className="head">
          <span className="eyebrow">{p.ownerName}의 {YEAR} 어드벤트 캘린더</span>
          <h1 className="title">올해 서랍 집은 문을 닫았어요</h1>
          <p className="sub">{p.ownerTopic} 친구들이 넣어준 쪽지 {total}장을 모두 열어봤어요.</p>
        </header>
        <House roofId="friend" drawers={drawers} />
        <a className="primary" href="/">내년에 나도 서랍 집 만들기</a>
      </main>
    );
  }

  if (phase === 'write') {
    return (
      <main className="app">
        <header className="head">
          <span className="eyebrow">{p.ownerName}님이 서랍 집에 초대했어요</span>
          <h1 className="title">{p.callName}에게 올해의 쪽지 한 장</h1>
          <p className="sub">
            {total > 0 ? <>벌써 쪽지 <b>{total}장</b>이 들어있어요. </> : <>첫 번째 쪽지를 넣어주세요. </>}
            {p.ownerTopic} 12월 31일까지 하루에 한 서랍씩 열어봐요.
          </p>
        </header>
        <form className="paper" onSubmit={e => { e.preventDefault(); send(); }}>
          <span className="qday">랜덤 질문</span>
          <h2 className="qbig">{p.questions[qi]}</h2>
          <button type="button" className="reroll" onClick={reroll}>↻ 다른 질문</button>
          <textarea id="note-body" aria-label="쪽지 내용" placeholder="여기에 써주세요" maxLength={300} value={body} onChange={e => setBody(e.target.value)} />
          <span className="counter">{body.length}/300</span>
          <div className="from">
            <input type="text" id="note-name" aria-label="내 이름" placeholder="내 이름" maxLength={12} value={name} disabled={anon} onChange={e => setName(e.target.value)} />
            <label><input type="checkbox" id="note-anon" checked={anon} onChange={e => setAnon(e.target.checked)} /> 익명으로</label>
          </div>
          <button type="submit" className="primary" disabled={sending}>{sending ? '넣는 중…' : '서랍에 넣기'}</button>
          <p className="hint">{p.callName}만 읽을 수 있어요</p>
        </form>
        {toastNode}
      </main>
    );
  }

  return (
    <main className="app">
      <header className="head">
        <span className="eyebrow">{p.ownerName}의 {YEAR} 어드벤트 캘린더</span>
        <h1 className="title">{phase === 'done' ? '쪽지를 넣었어요!' : '쪽지를 서랍에 넣는 중…'}</h1>
      </header>
      <House roofId="friend" drawers={drawers} ref={houseRef} />
      {phase === 'done' && result && (
        <div className="done reveal" ref={doneRef}>
          <div className="paper">
            <span className="big">{result.day}번 서랍에 들어갔어요.</span>
            <span className="hint" style={{ textAlign: 'left' }}>
              {result.openNow ? `${p.ownerTopic} 오늘 바로 열어볼 수 있어요.` : `${p.ownerTopic} 12월 ${result.day}일에 열어봐요. 그 전엔 ${p.callName}도 열 수 없어요.`}
            </span>
          </div>
          <a className="primary" href="/">나도 서랍 집 만들기</a>
          <button type="button" className="ghost" onClick={again}>쪽지 하나 더 쓰기</button>
        </div>
      )}
      {toastNode}
    </main>
  );
}
