'use client';
import { forwardRef } from 'react';

const FLAKES: [number, number][][] = [[[6, 10]], [[70, 62], [12, 64]], [[68, 14]], [[8, 58]], [[72, 58], [60, 16]], []];

export function Roof({ id }: { id: string }) {
  return (
    <svg className="roof" viewBox="0 0 320 168" aria-hidden="true">
      <defs>
        <radialGradient id={`glow-${id}`} cx="50%" cy="75%" r="70%">
          <stop offset="0" stopColor="#ffe2a0" /><stop offset=".55" stopColor="#f6a94e" /><stop offset="1" stopColor="#c4602a" />
        </radialGradient>
      </defs>
      <rect x="236" y="22" width="30" height="80" fill="#f4ede4" /><rect x="232" y="16" width="38" height="11" fill="#fffaf3" />
      <polygon points="0,168 160,6 320,168" fill="#b52f28" />
      <polygon points="0,168 160,6 320,168" fill="none" stroke="#8f231e" strokeWidth="5" strokeLinejoin="round" />
      <polygon className="glowwin" points="30,162 160,32 290,162" fill={`url(#glow-${id})`} />
      <g fill="#f6e7cc">
        <polygon points="78,150 92,112 106,150" /><polygon points="82,128 92,98 102,128" /><polygon points="86,108 92,88 98,108" />
        <polygon points="214,150 226,118 238,150" /><polygon points="218,132 226,104 234,132" />
        <polygon points="112,150 120,130 128,150" />
        <rect x="178" y="128" width="26" height="22" /><polygon points="174,130 191,114 208,130" />
        <ellipse cx="146" cy="132" rx="15" ry="6.5" />
        <rect x="134" y="132" width="2.6" height="16" /><rect x="139" y="132" width="2.6" height="16" />
        <rect x="151" y="132" width="2.6" height="16" /><rect x="156" y="132" width="2.6" height="16" />
        <polygon points="156,129 160,111 164,112 162,131" /><ellipse cx="165" cy="111" rx="5.5" ry="3.2" />
        <path d="M40,162 Q 90,144 150,152 T 280,162 Z" />
      </g>
      <rect x="187" y="134" width="7" height="7" fill="#ffcf7a" />
      <g fill="none" stroke="#f6e7cc" strokeWidth="1.6" strokeLinecap="round">
        <path d="M161 108 l-4 -9 M159 103 l-4 -1 M165 108 l2 -10 M166 102 l4 -2" />
      </g>
    </svg>
  );
}

export type DrawerInfo = { day: number; className: string; label: string; star?: boolean; tag?: string };

type Props = {
  roofId: string;
  drawers: DrawerInfo[];
  onDrawer?: (day: number, el: HTMLButtonElement) => void;
};

export const House = forwardRef<HTMLDivElement, Props>(function House({ roofId, drawers, onDrawer }, ref) {
  return (
    <div className="house" ref={ref}>
      <Roof id={roofId} />
      <div className="hbody">
        <div className="grid">
          {drawers.map(d => (
            <button
              key={d.day}
              type="button"
              className={`cell ${d.className}`}
              data-day={d.day}
              aria-label={`${d.day}번 서랍, ${d.label}`}
              disabled={!onDrawer}
              onClick={e => onDrawer?.(d.day, e.currentTarget)}
            >
              <span className="front">
                <span className="box"><span className="item" /></span>
                {FLAKES[(d.day * 5) % FLAKES.length].map(([x, y], i) => (
                  <svg key={i} className="fl" style={{ left: `${x}%`, top: `${y}%` }}><use href="#fl" /></svg>
                ))}
                <span className="num">{d.day}</span>
                {d.star && <span className="star">★</span>}
              </span>
              {d.tag && <span className="tagx">{d.tag}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

export function useRattle() {
  return (el: HTMLElement) => { el.classList.remove('rattle'); void el.offsetWidth; el.classList.add('rattle'); };
}
