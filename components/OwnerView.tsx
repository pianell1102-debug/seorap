'use client';
import { useEffect, useRef, useState } from 'react';
import { House, DrawerInfo, useRattle } from './House';
import { useToast, sleep } from './useToast';
import RecapView from './RecapView';
import { YEAR } from '@/lib/season';
import { CardNote, drawNoteCard, cardFileName, noteShareText } from '@/lib/noteCard';

type OpenedNote = { id: string; question: string; body: string; authorName: string | null };

type Props = {
  houseId: string;
  ownerName: string;
  callName: string;
  startDay: number;
  today: number;           // 시즌 기준 오늘 (12월 며칠, 12월 전이면 0, 끝나면 32)
  dateLabel: string;       // 예: 12월 15일 화요일 · 올해가 16일 남았어요
  counts: Record<number, number>;
  openedDays: number[];
  shareUrl: string;
  claimUrl: string;
};

export default function OwnerView(p: Props) {
  const [opened, setOpened] = useState(() => new Set(p.openedDays));
  const [pulling, setPulling] = useState<number | null>(null);
  const [sheet, setSheet] = useState<{ day: number; notes: OpenedNote[] } | null>(null);
  const [toast, toastNode] = useToast();
  const rattle = useRattle();
  const [preview, setPreview] = useState<{ url: string; hint: string } | null>(null);
  const [recapOpen, setRecapOpen] = useState(false);
  const [cardBusy, setCardBusy] = useState<string | null>(null);
  // 공유·저장을 누를 때 기다리지 않도록 서랍이 열리면 쪽지 카드 이미지를 미리 그려 둬요.
  const cards = useRef<Record<string, Promise<Blob | null>>>({});

  useEffect(() => {
    if (!sheet) return;
    const map: Record<string, Promise<Blob | null>> = {};
    for (const n of sheet.notes) map[n.id] = drawNoteCard(toCard(n, sheet.day)).catch(() => null);
    cards.current = map;
  }, [sheet]); // eslint-disable-line react-hooks/exhaustive-deps

  function toCard(n: OpenedNote, day: number): CardNote {
    return { ownerName: p.ownerName, day, question: n.question, body: n.body, authorName: n.authorName };
  }
  const cardFor = (n: OpenedNote, day: number) => cards.current[n.id] ?? drawNoteCard(toCard(n, day)).catch(() => null);

  function showImage(blob: Blob, hint: string) {
    setPreview({ url: URL.createObjectURL(blob), hint });
  }
  function closePreview() {
    if (preview) URL.revokeObjectURL(preview.url);
    setPreview(null);
  }

  async function shareNote(n: OpenedNote, day: number) {
    setCardBusy(n.id);
    try {
      const blob = await cardFor(n, day);
      if (blob && navigator.share && navigator.canShare) {
        const file = new File([blob], cardFileName(day), { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], text: `${p.ownerName}의 ${YEAR} 어드벤트 캘린더 ${day}번 서랍` }); return; }
          catch (e) { if ((e as Error).name === 'AbortError') return; }
        }
      }
      // 이미지 공유를 못 하는 브라우저면 쪽지 내용을 복사해요.
      try { await navigator.clipboard.writeText(noteShareText(toCard(n, day))); toast('쪽지 내용을 복사했어요. 카톡에 붙여넣어 보내세요'); }
      catch {
        if (blob) showImage(blob, '공유창을 열 수 없어요. 이미지를 길게 눌러 저장한 뒤 보내 주세요');
        else toast('공유하지 못했어요. 잠시 후 다시 해 주세요');
      }
    } finally { setCardBusy(null); }
  }

  async function saveNote(n: OpenedNote, day: number) {
    setCardBusy(n.id);
    try {
      const blob = await cardFor(n, day);
      if (!blob) { toast('이미지를 만들지 못했어요. 잠시 후 다시 해 주세요'); return; }
      // 휴대폰은 이미지를 띄워 길게 눌러 사진에 저장하고, 컴퓨터는 파일로 내려받아요.
      if (window.matchMedia('(pointer: coarse)').matches) {
        showImage(blob, '이미지를 길게 눌러 사진에 저장하세요');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = cardFileName(day);
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('쪽지 이미지를 저장했어요');
    } finally { setCardBusy(null); }
  }

  const days: number[] = [];
  for (let d = p.startDay; d <= 31; d++) days.push(d);
  const total = Object.values(p.counts).reduce((a, b) => a + b, 0);
  const allOpened = days.length > 0 && days.every(d => opened.has(d));
  const emptyLeft = days.filter(d => !p.counts[d]).length;

  const status = (d: number) =>
    d > p.today ? 'locked' : opened.has(d) ? 'opened' : d === p.today ? 'today' : 'missed';

  const drawers: DrawerInfo[] = days.map(d => {
    const s = status(d);
    const cls = [s === 'missed' ? '' : s, p.counts[d] ? 'has' : 'empty', pulling === d ? 'pull' : ''].join(' ');
    const label = { locked: '아직 잠김', opened: '열어 본 서랍', today: '오늘 열 수 있음', missed: '아직 안 열어 봄' }[s];
    return { day: d, className: cls, label, star: s === 'today', tag: s === 'missed' && p.counts[d] ? '깜빡!' : undefined };
  });

  async function onDrawer(day: number, el: HTMLButtonElement) {
    if (pulling !== null) return;
    if (status(day) === 'locked') {
      rattle(el);
      toast(day === 31 && p.counts[day] ? '마지막 서랍은 12월 31일에 열려요'
        : p.counts[day] ? `쪽지가 기다리고 있어요. 12월 ${day}일에 열려요`
        : `아직 빈 서랍이에요. 12월 ${day}일에 열려요`);
      return;
    }
    setPulling(day);
    try {
      const [res] = await Promise.all([fetch(`/api/houses/${p.houseId}/drawers/${day}`, { method: 'POST' }), sleep(650)]);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '서랍을 열지 못했어요');
      setSheet({ day, notes: data.notes });
    } catch (e) {
      setPulling(null);
      toast(e instanceof Error ? e.message : '서랍을 열지 못했어요. 잠시 후 다시 해 주세요');
    }
  }

  function closeSheet() {
    if (sheet) {
      const next = new Set(opened).add(sheet.day);
      setOpened(next);
      // 마지막 서랍까지 모두 열면 올해 돌아보기를 바로 보여줘요.
      if (days.every(d => next.has(d))) setRecapOpen(true);
    }
    setSheet(null);
    setPulling(null);
  }

  async function share() {
    const data = { title: `${p.ownerName}의 ${YEAR} 어드벤트 캘린더`, text: `${p.callName}에게 올해의 쪽지 한 장 넣어줘!`, url: p.shareUrl };
    if (navigator.share) {
      try { await navigator.share(data); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(p.shareUrl); toast('링크를 복사했어요. 카톡에 붙여넣어 보내세요'); }
    catch { toast(p.shareUrl); }
  }
  async function copyClaim() {
    try { await navigator.clipboard.writeText(p.claimUrl); toast('복사했어요. 이 링크는 나만 써야 해요'); }
    catch { toast('복사하지 못했어요. 주소창의 링크 대신 이 기기에서 다시 시도해 주세요'); }
  }

  const notStarted = p.today < p.startDay;

  return (
    <main className="app">
      <header className="head">
        <span className="eyebrow">{p.dateLabel}</span>
        <h1 className="title">{p.ownerName}의 {YEAR} 어드벤트 캘린더</h1>
        <p className="sub">
          {total > 0 ? <>친구들이 쪽지 <b>{total}장</b>을 넣어줬어요. </> : <>아직 쪽지가 없어요. 링크를 보내 친구들에게 부탁해 보세요. </>}
          {notStarted && <>서랍은 {p.startDay === 1 ? '12월 1일' : '내일'}부터 하루에 하나씩 열 수 있어요.</>}
        </p>
      </header>

      <House roofId="owner" drawers={drawers} onDrawer={onDrawer} />

      <div className="tags">
        <span className="ptag">빈 서랍 {emptyLeft}개</span>
        {allOpened && <button type="button" className="ptag btn" onClick={() => setRecapOpen(true)}>올해 돌아보기</button>}
        <button type="button" className="ptag btn" onClick={share}>링크 보내기</button>
      </div>

      <p className="foot">
        친구들은 링크에서 나에 대한 질문을 받고 쪽지를 써요.<br />
        쪽지는 빈 서랍부터 차례로 들어가고, 날짜가 되어야 열 수 있어요.
      </p>
      <button type="button" className="link" onClick={copyClaim}>다른 기기에서 내 서랍 집 열기 링크 복사</button>

      {sheet && (
        <div className="sheet" onClick={e => { if (e.target === e.currentTarget) closeSheet(); }}>
          <div className="sheet-inner">
            {sheet.notes.length === 0 ? (
              <div className="paper">
                <button type="button" className="close" onClick={closeSheet}>닫기 ✕</button>
                <span className="qday">{sheet.day}번 서랍 · 12월 {sheet.day}일</span>
                <p className="answer">이 서랍은 비어 있어요</p>
                <p className="q">링크를 보내면 친구들의 쪽지가 빈 서랍부터 채워져요.</p>
                <button type="button" className="primary" onClick={share}>링크 보내기</button>
              </div>
            ) : sheet.notes.map((n, i) => (
              <div className="paper" key={n.id}>
                {i === 0 && <button type="button" className="close" onClick={closeSheet}>닫기 ✕</button>}
                <span className="qday">{sheet.day}번 서랍 · 12월 {sheet.day}일{sheet.notes.length > 1 ? ` · ${i + 1}/${sheet.notes.length}` : ''}</span>
                <p className="q">친구가 받은 질문<br /><b>{n.question}</b></p>
                <p className="answer">{n.body}</p>
                <span className="sign">— {n.authorName ?? '익명의 친구'}</span>
                <div className="nacts">
                  <button type="button" className="nact main" disabled={cardBusy === n.id} onClick={() => shareNote(n, sheet.day)}>친구에게 공유하기</button>
                  <button type="button" className="nact" disabled={cardBusy === n.id} onClick={() => saveNote(n, sheet.day)}>저장하기</button>
                </div>
              </div>
            ))}
            {sheet.notes.length > 0 && <button type="button" className="ghost" onClick={closeSheet}>서랍 닫기</button>}
          </div>
        </div>
      )}
      {preview && (
        <div className="imgview" role="dialog" aria-modal="true" aria-label="쪽지 카드 이미지">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview.url} alt="쪽지 카드 이미지" />
          <p>{preview.hint}</p>
          <button type="button" className="ghost" onClick={closePreview}>닫기</button>
        </div>
      )}
      {recapOpen && <RecapView houseId={p.houseId} ownerName={p.ownerName} onClose={() => setRecapOpen(false)} />}
      {toastNode}
    </main>
  );
}
