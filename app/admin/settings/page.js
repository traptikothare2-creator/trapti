'use client';
import { useEffect, useState } from 'react';

const initial = {
  siteName: '', tagline: '', description: '', authorName: '',
  googleVerification: '', bingVerification: '', gaId: '', accentColor: '#7c3aed',
};

export default function SiteSettingsPage() {
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/site-settings').then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load settings.');
      setForm({ ...initial, ...data });
    }).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  async function save(e) {
    e.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch('/api/site-settings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save settings.');
      setForm({ ...initial, ...data.settings });
      setMessage('Settings saved. Your public site will refresh shortly.');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="settings-loading">Loading your site settings…</div>;

  return (
    <section className="settings-page">
      <div className="settings-intro">
        <span className="eyebrow">SITE CONTROL CENTER</span>
        <h1>Site settings</h1>
        <p>Make your website yours. Update branding and connect search tools without touching code.</p>
      </div>
      <form className="settings-form" onSubmit={save}>
        <section className="settings-card">
          <div className="settings-card-head"><span className="settings-icon">✦</span><div><h2>Brand identity</h2><p>These details appear across your website and search previews.</p></div></div>
          <label className="field"><span>Website title *</span><input className="input" value={form.siteName} onChange={(e) => update('siteName', e.target.value)} maxLength={80} required placeholder="Your brand name" /></label>
          <label className="field"><span>Tagline</span><input className="input" value={form.tagline} onChange={(e) => update('tagline', e.target.value)} maxLength={160} placeholder="A short line under your logo" /></label>
          <label className="field"><span>Website description</span><textarea className="input" rows={3} value={form.description} onChange={(e) => update('description', e.target.value)} maxLength={300} placeholder="Describe your website in a clear sentence" /></label>
          <label className="field"><span>Author / publisher name</span><input className="input" value={form.authorName} onChange={(e) => update('authorName', e.target.value)} maxLength={80} placeholder="Your name or company" /></label>
          <label className="field"><span>Accent color</span><div className="color-row"><input type="color" value={form.accentColor} onChange={(e) => update('accentColor', e.target.value)} /><code>{form.accentColor}</code><small>Used for buttons, links and highlights.</small></div></label>
        </section>

        <section className="settings-card">
          <div className="settings-card-head"><span className="settings-icon">⌁</span><div><h2>Search & analytics</h2><p>Connect your site to search engines and measure performance.</p></div></div>
          <label className="field"><span>Google Search Console verification</span><input className="input" value={form.googleVerification} onChange={(e) => update('googleVerification', e.target.value)} placeholder="Paste the content value from the HTML tag" /><small>In Search Console: Settings → Ownership verification → HTML tag. Paste only the content value, not the full tag.</small></label>
          <label className="field"><span>Bing Webmaster verification</span><input className="input" value={form.bingVerification} onChange={(e) => update('bingVerification', e.target.value)} placeholder="Paste msvalidate.01 value" /><small>Paste the verification code from Bing Webmaster Tools.</small></label>
          <label className="field"><span>Google Analytics 4 Measurement ID</span><input className="input" value={form.gaId} onChange={(e) => update('gaId', e.target.value)} placeholder="G-XXXXXXXXXX" /><small>Find it in Google Analytics → Admin → Data streams → Web.</small></label>
          <div className="integration-note"><strong>After saving:</strong> open Google Search Console and submit your sitemap at <code>/sitemap.xml</code>. Verification changes may need a redeploy or a short cache refresh before Google detects them.</div>
        </section>
        {error && <p className="msg msg-error" role="alert">{error}</p>}
        {message && <p className="msg msg-success" role="status">✓ {message}</p>}
        <div className="settings-savebar"><span>Changes are stored securely in your Vercel Blob project.</span><button className="btn" disabled={busy}>{busy ? 'Saving settings…' : 'Save settings'}</button></div>
      </form>
    </section>
  );
}
