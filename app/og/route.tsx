import { ImageResponse } from 'next/og';

// 카톡·SNS 링크 미리보기 이미지 (글자 없이 서랍 집 그림만: 한글 폰트를 따로 싣지 않기 위해)
export const runtime = 'edge';

export function GET() {
  const rows = Array.from({ length: 8 }, (_, i) => i);
  const cols = [0, 1, 2];
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(#3a2418, #1c110c)' }}>
        <div style={{ position: 'absolute', left: 860, top: 60, width: 60, height: 60, borderRadius: 60, background: '#ffcf7a', opacity: 0.35, display: 'flex' }} />
        <div style={{ position: 'absolute', left: 240, top: 120, width: 40, height: 40, borderRadius: 40, background: '#ffcf7a', opacity: 0.3, display: 'flex' }} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <svg width="420" height="200" viewBox="0 0 320 152">
            <polygon points="0,152 160,6 320,152" fill="#b52f28" />
            <polygon points="34,146 160,32 286,146" fill="#f6a94e" />
            <polygon points="80,140 96,100 112,140" fill="#f6e7cc" />
            <polygon points="208,140 222,108 236,140" fill="#f6e7cc" />
            <rect x="148" y="118" width="26" height="22" fill="#f6e7cc" />
            <polygon points="144,120 161,104 178,120" fill="#f6e7cc" />
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column', width: 420, padding: 14, gap: 8, background: '#b52f28', border: '6px solid #8f231e' }}>
            {rows.map(r => (
              <div key={r} style={{ display: 'flex', gap: 8 }}>
                {cols.map(c => (
                  <div key={c} style={{ flex: 1, height: 40, background: '#cf3b32', borderRadius: 4, display: 'flex', justifyContent: 'center' }}>
                    <div style={{ width: 22, height: 10, background: '#3a0e0b', borderRadius: '0 0 11px 11px', marginTop: 5 }} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
