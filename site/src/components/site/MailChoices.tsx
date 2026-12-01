'use client';
// One e-mail chooser for the whole site: Gmail, Outlook, Yahoo and the mail app on this device, wherever a message can go by e-mail.
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { T } from '@/components/site/ui';

// owner (doc 1): "should we include Gmail, Outlook and Yahoo, the top e-mails together, then use that across every button that shows e-mail".
// The same four choices wherever a message can go by e-mail: Gmail, Outlook, Yahoo, or the app on this device.
const enc = encodeURIComponent;
type Mail = { k: string; name: string; col: string; href: (s: string, b: string, to?: string) => string; ic: React.ReactNode };
const MAILS: Mail[] = [
  { k: 'gmail', name: 'Gmail', col: '#EA4335', href: (s, b, to) => 'https://mail.google.com/mail/?view=cm&fs=1' + (to ? '&to=' + enc(to) : '') + '&su=' + enc(s) + '&body=' + enc(b),
    ic: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 7.5v10M20.5 7.5v10M3.5 7.5L12 14l8.5-6.5" /></svg> },
  { k: 'outlook', name: 'Outlook', col: '#0A64C8', href: (s, b, to) => 'https://outlook.live.com/mail/0/deeplink/compose?' + (to ? 'to=' + enc(to) + '&' : '') + 'subject=' + enc(s) + '&body=' + enc(b),
    ic: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><ellipse cx="11" cy="12" rx="5.6" ry="6.2" fill="none" stroke="#fff" strokeWidth="2.4" /><path d="M17 8.5l4 3-4 3z" fill="#fff" /></svg> },
  { k: 'yahoo', name: 'Yahoo', col: '#6001D2', href: (s, b, to) => 'https://compose.mail.yahoo.com/?' + (to ? 'to=' + enc(to) + '&' : '') + 'subject=' + enc(s) + '&body=' + enc(b),
    ic: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><text x="12" y="16.4" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontWeight="800" fontSize="14" fill="#fff">y!</text></svg> },
  { k: 'app', name: '', col: '#3A3D42', href: (s, b, to) => 'mailto:' + (to || '') + '?subject=' + enc(s) + '&body=' + enc(b),
    ic: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6.5h16v11H4zM4 7.5l8 6 8-6" /></svg> },
];
export function MailChoices({ subject, body, to, onDone }: { subject: string; body: string; to?: string; onDone?: () => void }) {
  const [open, setOpen] = useState(false), [pick, setPick] = useState<Mail | null>(null), [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); if (pick) setPick(null); else setOpen(false); } };
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true);
  }, [open, pick]);
  const close = () => { setOpen(false); setPick(null); setCopied(false); };
  const go = async (m: Mail) => {
    try { await navigator.clipboard.writeText(body); setCopied(true); } catch { /* the preview shows the text anyway */ }
    if (m.k === 'app') location.href = m.href(subject, body, to); else window.open(m.href(subject, body, to), '_blank', 'noopener');
    onDone?.();
  };
  return (
    <>
      {/* one E-mail button: the provider logos come on one after another in round brand-coloured badges */}
      <button type="button" className="mc-btn" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="mc-logos" aria-hidden="true">{MAILS.map((m, i) => <i key={m.k} style={{ background: m.col, ['--i' as string]: i } as React.CSSProperties}>{m.ic}</i>)}</span>
        <b>{T('E-mail')}</b>
      </button>
      {open ? createPortal(
        <div className="mc-veil" role="dialog" aria-modal="true" aria-label={T('Choose your e-mail')} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className="mc">
            <button type="button" className="mc-x" aria-label={T('Close')} onClick={close}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            {!pick ? (
              <>
                <b className="mc-h">{T('Choose your e-mail')}</b>
                <span className="mc-list">{MAILS.map((m) => (
                  <button key={m.k} type="button" className="mc-row" onClick={() => setPick(m)}><i style={{ background: m.col }}>{m.ic}</i><span>{m.name || T('Mail app')}</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
                ))}</span>
              </>
            ) : (
              <>
                <b className="mc-h"><i className="mc-dot" style={{ background: pick.col }}>{pick.ic}</i>{pick.name || T('Mail app')} · {T('Preview')}</b>
                <span className="mc-meta">{to ? <span><small>{T('To')}</small><b dir="ltr">{to}</b></span> : null}<span><small>{T('Subject')}</small><b dir="auto">{subject}</b></span></span>
                <pre className="mc-msg" dir="auto">{body}</pre>
                <small className="mc-note">{copied ? '✓ ' + T('Message copied') + '. ' : ''}{T('We copied your message. If your e-mail opens empty, paste it.')}</small>
                <span className="mc-acts">
                  <button type="button" className="mc-b" onClick={() => { setPick(null); setCopied(false); }}>{T('Back')}</button>
                  <button type="button" className="mc-b" onClick={async () => { try { await navigator.clipboard.writeText(body); setCopied(true); } catch { /* */ } }}>{copied ? T('Message copied') + ' ✓' : T('Copy message')}</button>
                  <button type="button" className="mc-b y" onClick={() => go(pick)}>{T('Open')} {pick.name || T('Mail app')} ↗</button>
                </span>
              </>
            )}
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
