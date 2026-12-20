import { ImageResponse } from 'next/og';

export const alt = 'Just Watch — Stream movies and official trailers';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Social share card (og:image / twitter:image) rendered at build time. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #07080b 0%, #10131b 52%, #2b130c 100%)',
          color: '#f5f6f8',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 60,
              height: 60,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 18,
              background: '#ff5c35',
            }}
          >
            <div
              style={{
                width: 0,
                height: 0,
                marginLeft: 5,
                borderTop: '13px solid transparent',
                borderBottom: '13px solid transparent',
                borderLeft: '21px solid #1c0a04',
              }}
            />
          </div>
          <div style={{ display: 'flex', fontSize: 38, fontWeight: 800, letterSpacing: -1 }}>
            <span>Just</span>
            <span style={{ color: '#ff5c35' }}>Watch</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2.5 }}>
            Stream movies &amp; official trailers.
          </div>
          <div style={{ display: 'flex', fontSize: 30, color: '#b4bac7' }}>
            Trending tonight · Browse by genre · Sign in to press Play
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 64, height: 6, borderRadius: 3, background: '#ff5c35' }} />
          <div style={{ display: 'flex', fontSize: 24, color: '#7e8697' }}>
            A cinematic OTT demo built with Next.js
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
