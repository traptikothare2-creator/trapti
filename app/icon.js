import { ImageResponse } from 'next/og';
import { SITE_NAME } from '@/lib/config';

export const runtime = 'edge';
export const size = { width: 512, height: 512 };
export const contentType = 'image/png';

// Favicon / search-result icon: first letter of the site name
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: '#0d6e73', color: '#ffffff', fontSize: 320, fontWeight: 800,
        }}
      >
        {SITE_NAME.charAt(0).toUpperCase()}
      </div>
    ),
    size
  );
}
