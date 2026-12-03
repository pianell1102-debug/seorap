// 올해 돌아보기 요약판 카드(1080×1920). 질문마다 가장 긴 답변 3개까지만 담아요. 브라우저에서만 써요.
import { YEAR } from './season';
import { PEN, UI, SERIF, wrapLines, roundRect } from './noteCard';

export type RecapGroup = { idx: number; question: string; answers: { body: string; authorName: string | null }[] };
export type RecapData = { ownerName: string; total: number; friends: number; groups: RecapGroup[] };

export const RECAP_TOP = 3;

export async function drawRecapCard(r: RecapData): Promise<Blob> {
  try {
    await Promise.all(['84px "Nanum Pen Script"', '700 56px "Gowun Batang"', '36px "Gowun Dodum"'].map(f => document.fonts.load(f)));
  } catch { /* 기본 글꼴로 그려요 */ }

  const W = 1080, H = 1920, CX = 80, CW = W - CX * 2, PAD = 50, TW = CW - PAD * 2;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  if (!ctx) throw new Error('canvas');

  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2c1b14'); g.addColorStop(0.7, '#1c110c'); g.addColorStop(1, '#2b1a10');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W * 0.85, 0, 0, W * 0.85, 0, 700);
  g.addColorStop(0, 'rgba(255,190,90,.3)'); g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fbeee0';
  const title = `${r.ownerName}의 ${YEAR} 어드벤트 캘린더`;
  let ts = 64;
  for (; ts > 34; ts -= 2) { ctx.font = `700 ${ts}px ${SERIF}`; if (ctx.measureText(title).width <= W - 100) break; }
  ctx.fillText(title, W / 2, 150);
  ctx.fillStyle = '#ffcf7a'; ctx.font = `62px ${PEN}`;
  ctx.fillText('친구들이 본 한 해', W / 2, 225);
  ctx.fillStyle = 'rgba(251,238,224,.85)'; ctx.font = `38px ${UI}`;
  ctx.fillText(`쪽지 ${r.total}장 · 친구 ${r.friends}명`, W / 2, 295);

  // 질문마다 가장 긴 답변 3개를 줄여서 담고, 한 장에 들어가는 만큼만 그려요.
  type Block = { q: string[]; a: string[][] };
  const blocks: Block[] = r.groups.map(gr => {
    ctx.font = `700 36px ${UI}`;
    const q = wrapLines(ctx, `Q. ${gr.question}`, TW);
    ctx.font = `46px ${PEN}`;
    const a = gr.answers.slice(0, RECAP_TOP).map(x => {
      const body = x.body.replace(/\s+/g, ' ').trim();
      const text = `${body.length > 80 ? body.slice(0, 80) + '…' : body} — ${x.authorName || '익명의 친구'}`;
      const lines = wrapLines(ctx, text, TW);
      if (lines.length > 3) { lines.length = 3; lines[2] = lines[2].replace(/.{1}$/, '…'); }
      return lines;
    });
    return { q, a };
  });
  const heightOf = (b: Block) => b.q.length * 48 + 14 + b.a.reduce((s, l) => s + l.length * 52 + 14, 0) + 40;

  const TOP = 350, LIMIT = H - 190;
  let used = 90, shown = 0;
  for (const b of blocks) {
    if (TOP + used + heightOf(b) > LIMIT) break;
    used += heightOf(b); shown++;
  }
  const rest = blocks.length - shown;
  const paperH = shown === 0 ? 160 : used + (rest > 0 ? 40 : 0) - 40 + 50;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24;
  ctx.fillStyle = '#fbf3e4'; roundRect(ctx, CX, TOP, CW, paperH, 10); ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, CX, TOP, CW, paperH, 10); ctx.clip();
  ctx.fillStyle = '#b52f28'; ctx.fillRect(CX, TOP, CW, 18);
  ctx.restore();

  ctx.textAlign = 'left';
  let y = TOP + 90;
  if (shown === 0) {
    ctx.fillStyle = '#7a5c48'; ctx.font = `44px ${PEN}`;
    ctx.fillText('이번 해에는 쪽지가 오지 않았어요', CX + PAD, y);
  }
  for (let i = 0; i < shown; i++) {
    const b = blocks[i];
    ctx.fillStyle = '#3a2418'; ctx.font = `700 36px ${UI}`;
    for (const l of b.q) { ctx.fillText(l, CX + PAD, y); y += 48; }
    y += 14 - 6;
    ctx.font = `46px ${PEN}`; ctx.fillStyle = '#5a3a28';
    for (const lines of b.a) {
      for (const l of lines) { ctx.fillText(l, CX + PAD, y); y += 52; }
      y += 14;
    }
    y += 40 - 6;
    if (i < shown - 1) {
      ctx.strokeStyle = 'rgba(150,110,70,.3)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(CX + PAD, y - 32); ctx.lineTo(CX + CW - PAD, y - 32); ctx.stroke();
    }
  }
  if (rest > 0) {
    ctx.fillStyle = '#7a5c48'; ctx.font = `34px ${UI}`;
    ctx.fillText(`외 질문 ${rest}개의 답변은 서랍 집에서 볼 수 있어요`, CX + PAD, TOP + paperH - 36);
  }

  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(251,238,224,.6)'; ctx.font = `32px ${UI}`;
  ctx.fillText(`${YEAR} 연말 어드벤트 · 서랍 집`, W / 2, H - 100);

  return new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('blob'))), 'image/png'));
}

export const recapFileName = () => `서랍집-${YEAR}-올해돌아보기.png`;

export function recapShareText(r: RecapData): string {
  const lines = [`${r.ownerName}의 ${YEAR}, 친구들이 본 한 해`, `쪽지 ${r.total}장 · 친구 ${r.friends}명`, ''];
  for (const g of r.groups.slice(0, 4)) {
    lines.push(`Q. ${g.question}`);
    for (const a of g.answers.slice(0, RECAP_TOP)) lines.push(`- ${a.body.replace(/\s+/g, ' ').trim()} (${a.authorName || '익명의 친구'})`);
    lines.push('');
  }
  return lines.join('\n').trim();
}
