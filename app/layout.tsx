import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '서랍 집',
  description: '친구들이 나에 대한 쪽지를 서랍에 넣어주고, 12월 31일까지 하루에 한 서랍씩 열어보는 송년 어드벤트 캘린더'
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1c110c'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=Gowun+Dodum&family=Nanum+Pen+Script&display=swap" />
      </head>
      <body>
        <div className="bokeh" aria-hidden="true">
          <i style={{ left: '72%', top: '3%', width: 14, height: 14 }} />
          <i style={{ left: '86%', top: '9%', width: 9, height: 9, animationDelay: '-1s' }} />
          <i style={{ left: '62%', top: '11%', width: 7, height: 7, animationDelay: '-2s' }} />
          <i style={{ left: '92%', top: '20%', width: 12, height: 12, animationDelay: '-3s' }} />
          <i style={{ left: '8%', top: '8%', width: 8, height: 8, animationDelay: '-1.5s' }} />
          <i style={{ left: '18%', top: '2%', width: 11, height: 11, animationDelay: '-2.6s' }} />
          <i style={{ left: '4%', top: '58%', width: 10, height: 10, animationDelay: '-.5s' }} />
          <i style={{ left: '94%', top: '66%', width: 13, height: 13, animationDelay: '-3.4s' }} />
        </div>
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <symbol id="fl" viewBox="-10 -10 20 20">
            <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M0-9V9M-7.8-4.5 7.8 4.5M-7.8 4.5 7.8-4.5" />
              <path d="M-2.4-7 0-4.8 2.4-7M-2.4 7 0 4.8 2.4 7" />
            </g>
          </symbol>
        </svg>
        {children}
      </body>
    </html>
  );
}
