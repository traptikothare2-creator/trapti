import { list, put } from '@vercel/blob';
import { SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION, AUTHOR_NAME } from './config';

const SETTINGS_PATH = 'meta/site-settings.json';
const defaults = {
  siteName: SITE_NAME,
  tagline: SITE_TAGLINE,
  description: SITE_DESCRIPTION,
  authorName: AUTHOR_NAME,
  googleVerification: process.env.GOOGLE_SITE_VERIFICATION || '',
  bingVerification: process.env.BING_SITE_VERIFICATION || '',
  gaId: process.env.NEXT_PUBLIC_GA_ID || '',
  accentColor: '#7c3aed',
};

export async function getSiteSettings() {
  try {
    const result = await list({ prefix: SETTINGS_PATH, limit: 5 });
    const blob = result.blobs.find((item) => item.pathname === SETTINGS_PATH);
    if (!blob) return defaults;
    const response = await fetch(`${blob.url}${blob.url.includes('?') ? '&' : '?'}v=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) return defaults;
    const saved = await response.json();
    return { ...defaults, ...saved };
  } catch {
    return defaults;
  }
}

export async function saveSiteSettings(input) {
  const settings = {
    siteName: String(input.siteName || defaults.siteName).trim().slice(0, 80),
    tagline: String(input.tagline || '').trim().slice(0, 160),
    description: String(input.description || '').trim().slice(0, 300),
    authorName: String(input.authorName || '').trim().slice(0, 80),
    googleVerification: String(input.googleVerification || '').trim().slice(0, 200),
    bingVerification: String(input.bingVerification || '').trim().slice(0, 200),
    gaId: String(input.gaId || '').trim().slice(0, 40),
    accentColor: /^#[0-9a-fA-F]{6}$/.test(input.accentColor) ? input.accentColor : defaults.accentColor,
  };
  if (!settings.siteName) throw new Error('Site title is required.');
  if (settings.gaId && !/^G-[A-Z0-9]+$/.test(settings.gaId)) throw new Error('Use a valid GA4 Measurement ID, e.g. G-XXXXXXXXXX.');
  await put(SETTINGS_PATH, JSON.stringify(settings), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });
  return settings;
}
