import './globals.css';
import Link from 'next/link';
import { Newsreader, Bricolage_Grotesque } from 'next/font/google';
import JsonLd from '@/components/JsonLd';
import Analytics from '@/components/Analytics';
import { SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION, SITE_URL, SITE_LANG, AUTHOR_NAME, TWITTER_HANDLE } from '@/lib/config';
import { absoluteUrl, websiteLd } from '@/lib/seo';

const serif = Newsreader({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
const sans = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0d6e73' };

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR_NAME }],
  creator: AUTHOR_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  openGraph: {
    siteName: SITE_NAME,
    type: 'website',
    locale: SITE_LANG,
    images: [{ url: absoluteUrl(`/api/og?title=${encodeURIComponent(SITE_NAME)}`), width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', site: TWITTER_HANDLE || undefined, creator: TWITTER_HANDLE || undefined },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : undefined,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang={SITE_LANG} className={`${serif.variable} ${sans.variable}`}>
      <head>
        <link rel="alternate" type="application/rss+xml" title={`${SITE_NAME} feed`} href="/feed.xml" />
      </head>
      <body>
        <JsonLd data={websiteLd()} />
        <header className="masthead">
          <Link href="/" className="brand">{SITE_NAME}</Link>
          <span className="tagline">{SITE_TAGLINE}</span>
        </header>
        <main className="page">{children}</main>
        <footer className="footer">
          <span>© {new Date().getFullYear()} {SITE_NAME}</span>
          <span className="footer-links">
            <a href="/feed.xml">RSS</a>
            <a href="/sitemap.xml">Sitemap</a>
            <Link href="/admin">Admin</Link>
          </span>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
