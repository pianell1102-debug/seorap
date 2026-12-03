// 열어 본 쪽지를 인스타 스토리 크기(1080×1920) 카드 이미지로 그려요. 브라우저에서만 써요.
import { YEAR } from './season';

export type CardNote = { ownerName: string; day: number; question: string; body: string; authorName: string | null };

export const PEN = '"Nanum Pen Script", "Gowun Dodum", cursive';
export const UI = '"Gowun Dodum", sans-serif';
export const SERIF = '"Gowun Batang", serif';

export function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/(\s+)/)) {
      if (!word) continue;
      if (ctx.measureText(line + word).width <= maxW) { line += word; continue; }
      if (line.trim()) { out.push(line.trimEnd()); line = ''; }
      if (/^\s+$/.test(word)) continue;
      // 한 단어가 너무 길면 글자 단위로 끊어요.
      for (const ch of word) {
        if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ''; }
        line += ch;
      }
    }
    out.push(line.trimEnd());
  }
  return out;
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function drawNoteCard(n: CardNote): Promise<Blob> {
  try {
    await Promise.all(['84px "Nanum Pen Script"', '700 56px "Gowun Batang"', '36px "Gowun Dodum"'].map(f => document.fonts.load(f)));
  } catch { /* 폰트를 못 불러오면 기본 글꼴로 그려요 */ }

  const W = 1080, H = 1920, PAD = 70, CX = 100, CW = W - CX * 2, TW = CW - PAD * 2;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  if (!ctx) throw new Error('canvas');

  // 밤 방
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2c1b14'); g.addColorStop(0.7, '#1c110c'); g.addColorStop(1, '#2b1a10');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W * 0.85, 0, 0, W * 0.85, 0, 700);
  g.addColorStop(0, 'rgba(255,190,90,.3)'); g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,207,122,.28)';
  for (const [x, y, r] of [[780, 90, 16], [930, 190, 10], [120, 150, 12], [990, 520, 14], [60, 1150, 11], [1010, 1400, 15]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // 쪽지가 길면 글씨를 줄여서 한 장에 다 들어가게 해요.
  ctx.font = `38px ${UI}`;
  const qLines = wrapLines(ctx, n.question, TW);
  let aSize = 92, aLines: string[] = [], aLH = 0;
  for (; aSize >= 48; aSize -= 6) {
    ctx.font = `${aSize}px ${PEN}`;
    aLines = wrapLines(ctx, n.body, TW);
    aLH = Math.round(aSize * 1.08);
    if (aLines.length * aLH <= 860) break;
  }
  const cardH = 70 + 44 + 30 + 40 + qLines.length * 52 + 46 + aLines.length * aLH + 50 + 64 + 60;
  const top = Math.max(330, Math.round(330 + (1480 - cardH) / 2));

  // 위 제목
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fbeee0';
  const title = `${n.ownerName}의 ${YEAR} 어드벤트 캘린더`;
  let ts = 60;
  for (; ts > 34; ts -= 2) { ctx.font = `700 ${ts}px ${SERIF}`; if (ctx.measureText(title).width <= W - 100) break; }
  ctx.fillText(title, W / 2, top - 120);
  ctx.fillStyle = '#ffcf7a'; ctx.font = `58px ${PEN}`;
  ctx.fillText(`${n.day}번 서랍 · 12월 ${n.day}일`, W / 2, top - 46);

  // 종이
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24;
  ctx.fillStyle = '#fbf3e4'; roundRect(ctx, CX, top, CW, cardH, 10); ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, CX, top, CW, cardH, 10); ctx.clip();
  ctx.strokeStyle = 'rgba(150,110,70,.2)'; ctx.lineWidth = 2;
  for (let y = top + 64; y < top + cardH; y += 64) { ctx.beginPath(); ctx.moveTo(CX, y); ctx.lineTo(CX + CW, y); ctx.stroke(); }
  ctx.fillStyle = '#b52f28'; ctx.fillRect(CX, top, CW, 18);
  ctx.restore();

  // 종이 안 글
  ctx.textAlign = 'left';
  let y = top + 70 + 44;
  ctx.fillStyle = '#7a5c48'; ctx.font = `32px ${UI}`;
  ctx.fillText('친구가 받은 질문', CX + PAD, y);
  y += 30 + 40;
  ctx.fillStyle = '#3a2418'; ctx.font = `38px ${UI}`;
  for (const l of qLines) { ctx.fillText(l, CX + PAD, y); y += 52; }
  y += 46 + aLH - 20;
  ctx.font = `${aSize}px ${PEN}`;
  for (const l of aLines) { ctx.fillText(l, CX + PAD, y); y += aLH; }
  y += 50;
  ctx.textAlign = 'right'; ctx.fillStyle = '#7a5c48'; ctx.font = `60px ${PEN}`;
  ctx.fillText(`— ${n.authorName || '익명의 친구'}`, CX + CW - PAD, y);

  // 아래 서명
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(251,238,224,.6)'; ctx.font = `32px ${UI}`;
  ctx.fillText(`${YEAR} 연말 어드벤트 · 서랍 집`, W / 2, H - 110);

  return new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('blob'))), 'image/png'));
}

export const cardFileName = (day: number) => `서랍집-${day}번서랍.png`;

export function noteShareText(n: CardNote): string {
  return `${n.ownerName}의 ${YEAR} 어드벤트 캘린더 · ${n.day}번 서랍\n\nQ. ${n.question}\n"${n.body}"\n— ${n.authorName || '익명의 친구'}`;
}
