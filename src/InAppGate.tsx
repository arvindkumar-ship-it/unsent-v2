import {useState} from 'react';

// Full-screen "Open in Chrome" page shown first when the site is opened inside Instagram / Facebook / Snapchat.
// "Try here anyway" hides it for this tab (sessionStorage) and shows the normal site.
const KEY = 'unsent.stayInApp';
const ua = () => (typeof navigator === 'undefined' ? '' : navigator.userAgent || '');
const inApp = () => /Instagram|FBAN|FBAV|FB_IAB|Snapchat|Line\//i.test(ua());

export function shouldShowGate(pathname: string) {
  if (!inApp() || pathname.startsWith('/admin')) return false;
  try { return sessionStorage.getItem(KEY) !== '1'; } catch { return true; }
}

function copy(text: string) {
  const fallback = () => {
    const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); return ok;
  };
  try { if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text).then(() => true, fallback); } catch {}
  return Promise.resolve(fallback());
}

export default function InAppGate({onStay}: {onStay: () => void}) {
  const here = location.href, android = /Android/i.test(ua()), ios = /iPhone|iPad|iPod/i.test(ua());
  const browser = android ? 'Chrome' : ios ? 'Safari' : 'your browser';
  const open = android
    ? `intent://${here.replace(/^https?:\/\//, '')}#Intent;scheme=${location.protocol.replace(':', '')};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(here)};end`
    : ios ? `x-safari-${here}` : here;
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('');
  const stay = () => { try { sessionStorage.setItem(KEY, '1'); } catch {} onStay(); };

  return (
    <main className="min-h-[100svh] bg-ivory text-ink px-6 py-8 flex flex-col">
      <header className="flex items-center justify-between">
        <span className="font-serif italic text-[1.7rem] leading-none">unsent<span className="text-wine not-italic">.</span></span>
        <span className="lbl text-ink/60">The Unsent Department</span>
      </header>

      <div className="flex-1 flex flex-col justify-center max-w-md w-full mx-auto py-10">
        <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" className="mb-7 -rotate-6">
          <path d="M32 3c6 0 9 5 15 6s9 7 8 13 5 9 3 15-9 9-12 14-8 8-14 7-9-6-15-8S6 44 7 38s-3-9 0-15 8-8 11-12S26 3 32 3z" fill="#581D2B"/>
          <circle cx="32" cy="32" r="19" fill="none" stroke="#7a2e40" strokeWidth="2"/>
          <text x="32" y="42" textAnchor="middle" fontFamily="Cormorant Garamond,serif" fontStyle="italic" fontSize="30" fill="#e9c9cf">u</text>
        </svg>
        <p className="lbl text-wine">You're inside Instagram</p>
        <h1 className="h-serif text-[3.1rem] mt-3">Open unsent.<br/>in <em className="text-wine">{browser}</em></h1>
        <p className="mt-5 text-ink/75 leading-relaxed">Instagram's browser blocks downloads, so your letter's PDF and receipt can't be saved here. In {browser}, the whole department works.</p>

        <a href={open} className="btn w-full justify-center mt-8 !py-4 text-base">Open in {browser} <span aria-hidden="true">→</span></a>

        <div className="mt-5 border border-taupe/70 bg-warm px-5 py-4">
          <p className="lbl text-ink/60">Nothing happened?</p>
          <ol className="mt-2 space-y-1 text-[.95rem] text-ink/80 list-decimal list-inside">
            <li>Tap <b>⋯</b> at the top right of this screen</li>
            <li>Tap <b>Open in external browser</b></li>
          </ol>
        </div>

        <button type="button" onClick={() => copy(here).then(ok => setCopied(ok ? 'ok' : 'fail'))} className="btn btn2 w-full justify-center mt-4 !py-3.5">
          {copied === 'ok' ? 'Link copied. Paste it in ' + browser : copied === 'fail' ? here.replace(/^https?:\/\//, '') : 'Copy link'}
        </button>

        <button type="button" onClick={stay} className="mt-6 self-center text-sm text-ink/55 underline underline-offset-4">Try here anyway</button>
      </div>

      <p className="lbl text-center text-ink/40">For everything left unsaid.</p>
    </main>
  );
}
