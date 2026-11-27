import { isAdmin } from '@/lib/auth-server';
import { getSiteSettings, saveSiteSettings } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: 'Sign in to manage settings.' }, { status: 401 });
  return Response.json(await getSiteSettings(), { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  if (!(await isAdmin())) return Response.json({ error: 'You are signed out. Sign in again.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: 'Invalid settings.' }, { status: 400 });
  try {
    const settings = await saveSiteSettings(body);
    return Response.json({ ok: true, settings });
  } catch (error) {
    return Response.json({ error: error.message || 'Could not save settings.' }, { status: 400 });
  }
}
