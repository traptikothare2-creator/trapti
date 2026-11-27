import './globals.css';
import Link from 'next/link';
import { Newsreader, Bricolage_Grotesque } from 'next/font/google';
import JsonLd from '@/components/JsonLd';
import Analytics from '@/components/Analytics';
import { SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION, SITE_URL, SITE_LANG, AUTHOR_NAME, TWITTER_HANDLE } from '@/lib/config';
import { absoluteUrl, websiteLd } from '@/lib/seo';
import { getSiteSettings } from '@/lib/site-settings';

const serif = Newsreader({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
const sans = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0d6e73' };

export async function generateMetadata() {
  const settings = await getSiteSettings();
  const siteName = settings.siteName || SITE_NAME;
  const description = settings.description || SITE_DESCRIPTION;
  const author = settings.authorName || AUTHOR_NAME;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: siteName, template: `%s | ${siteName}` },
    description, applicationName: siteName, authors: [{ name: author }], creator: author,
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    openGraph: { siteName, type: 'website', locale: SITE_LANG, images: [{ url: absoluteUrl(`/api/og?title=${encodeURIComponent(siteName)}`), width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', site: TWITTER_HANDLE || undefined, creator: TWITTER_HANDLE || undefined },
    verification: {
      google: settings.googleVerification || process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: (settings.bingVerification || process.env.BING_SITE_VERIFICATION) ? { 'msvalidate.01': settings.bingVerification || process.env.BING_SITE_VERIFICATION } : undefined,
    },
  };
}

export default async function RootLayout({ children }) {
  const settings = await getSiteSettings();
  const siteName = settings.siteName || SITE_NAME;
  const tagline = settings.tagline || SITE_TAGLINE;
  return (
    <html lang={SITE_LANG} className={`${serif.variable} ${sans.variable}`}>
      <head>
        <link rel="alternate" type="application/rss+xml" title={`${SITE_NAME} feed`} href="/feed.xml" />
      </head>
      <body style={{ "--accent": settings.accentColor || "#7c3aed" }}>
        <JsonLd data={websiteLd(siteName, settings.description || SITE_DESCRIPTION)} />
        <header className="masthead">
          <Link href="/" className="brand">{siteName}</Link>
          <span className="tagline">{tagline}</span>
        </header>
        <main className="page">{children}</main>
        <footer className="footer">
          <span>© {new Date().getFullYear()} {siteName}</span>
          <span className="footer-links">
            <a href="/feed.xml">RSS</a>
            <a href="/sitemap.xml">Sitemap</a>
            <Link href="/admin">Admin</Link>
          </span>
        </footer>
        <Analytics measurementId={settings.gaId} />
      </body>
    </html>
  );
}
