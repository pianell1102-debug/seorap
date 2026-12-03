'use client';
import { useEffect, useState } from 'react';
import { useToast } from './useToast';
import { YEAR } from '@/lib/season';
import { RECAP_TOP, RecapData, drawRecapCard, recapFileName, recapShareText } from '@/lib/recapCard';

type Loaded = Omit<RecapData, 'ownerName'>;

export default function RecapView({ houseId, ownerName, onClose }: { houseId: string; ownerName: string; onClose: () => void }) {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState('');
  const [openQ, setOpenQ] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<{ url: string; hint: string } | null>(null);
  const [toast, toastNode] = useToast();

  useEffect(() => {
    let dead = false;
    fetch(`/api/houses/${houseId}/recap`).then(async r => {
      const j = await r.json();
      if (dead) return;
      if (!r.ok) setError(j.error || '불러오지 못했어요');
      else setData(j);
    }).catch(() => { if (!dead) setError('불러오지 못했어요. 잠시 후 다시 해 주세요'); });
    return () => { dead = true; };
  }, [houseId]);

  const full = (): RecapData => ({ ownerName, ...data! });

  function showImage(blob: Blob, hint: string) { setPreview({ url: URL.createObjectURL(blob), hint }); }
  function closePreview() { if (preview) URL.revokeObjectURL(preview.url); setPreview(null); }

  async function share() {
    if (!data) return;
    setBusy(true);
    try {
      const blob = await drawRecapCard(full()).catch(() => null);
      if (blob && navigator.share && navigator.canShare) {
        const file = new File([blob], recapFileName(), { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], text: `${ownerName}의 ${YEAR}, 친구들이 본 한 해` }); return; }
          catch (e) { if ((e as Error).name === 'AbortError') return; }
        }
      }
      try { await navigator.clipboard.writeText(recapShareText(full())); toast('요약을 복사했어요. 카톡에 붙여넣어 보내세요'); }
      catch {
        if (blob) showImage(blob, '공유창을 열 수 없어요. 이미지를 길게 눌러 저장한 뒤 보내 주세요');
        else toast('공유하지 못했어요. 잠시 후 다시 해 주세요');
      }
    } finally { setBusy(false); }
  }

  async function save() {
    if (!data) return;
    setBusy(true);
    try {
      const blob = await drawRecapCard(full()).catch(() => null);
      if (!blob) { toast('이미지를 만들지 못했어요. 잠시 후 다시 해 주세요'); return; }
      if (window.matchMedia('(pointer: coarse)').matches) { showImage(blob, '이미지를 길게 눌러 사진에 저장하세요'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = recapFileName();
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('이미지를 저장했어요');
    } finally { setBusy(false); }
  }

  const toggle = (idx: number) => setOpenQ(prev => { const n = new Set(prev); if (n.has(idx)) n.delete(idx); else n.add(idx); return n; });

  return (
    <div className="recap" role="dialog" aria-modal="true" aria-label="올해 돌아보기">
      <div className="recap-in">
        <span className="eyebrow">12월 31일 · 서랍을 모두 열었어요</span>
        <h2>{ownerName}의 {YEAR},<br />친구들이 본 한 해</h2>
        {error && <p className="foot">{error}</p>}
        {!data && !error && <p className="foot">쪽지를 모으는 중이에요…</p>}
        {data && (
          <>
            <div className="rstats">
              <div className="rstat"><span>받은 쪽지</span><b>{data.total}장</b></div>
              <div className="rstat"><span>쓴 친구</span><b>{data.friends}명</b></div>
            </div>
            {data.groups.length === 0 && <p className="foot">올해는 쪽지가 오지 않았어요.</p>}
            {data.groups.map(g => {
              const open = openQ.has(g.idx);
              const list = open ? g.answers : g.answers.slice(0, RECAP_TOP);
              const rest = g.answers.length - RECAP_TOP;
              return (
                <section className="rq" key={g.idx}>
                  <h3>Q. {g.question}</h3>
                  {list.map((a, i) => (
                    <p className="ra" key={i}>“{a.body}” <i>— {a.authorName ?? '익명의 친구'}</i></p>
                  ))}
                  {rest > 0 && (
                    <button type="button" className="rmore" onClick={() => toggle(g.idx)}>
                      {open ? '접기' : `나머지 답변 ${rest}개 펼치기`}
                    </button>
                  )}
                </section>
              );
            })}
            {data.total > 0 && (
              <div className="ract">
                <button type="button" className="primary" disabled={busy} onClick={share}>친구에게 공유하기</button>
                <button type="button" className="ghost" disabled={busy} onClick={save}>저장하기</button>
              </div>
            )}
            <p className="foot" style={{ margin: 0 }}>공유·저장 이미지에는 질문마다 가장 긴 답변 {RECAP_TOP}개까지 담겨요.</p>
          </>
        )}
        <button type="button" className="ghost" onClick={onClose}>닫기</button>
      </div>
      {preview && (
        <div className="imgview" role="dialog" aria-modal="true" aria-label="결산 이미지">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview.url} alt="올해 돌아보기 이미지" />
          <p>{preview.hint}</p>
          <button type="button" className="ghost" onClick={closePreview}>닫기</button>
        </div>
      )}
      {toastNode}
    </div>
  );
}
