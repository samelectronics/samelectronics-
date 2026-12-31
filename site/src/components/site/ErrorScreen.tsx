'use client';
// Owner (19 Nov): "prepare the website for an error: a designed page with a message saying what the issue is or why it
// crashed, and options to report it by contact". Used by app/error.tsx (inside the site frame) and app/global-error.tsx.
// It says the reason in plain words, keeps the technical detail one tap away, stores the warning (Control Room inbox +
// this device's /notices) and lets the visitor report it through any contact way, with the details already written.
import React, { useEffect, useMemo, useState } from 'react';
import LiveSam from '@/components/samsoom/LiveSam';
import { site } from '@/content/facts';

const T = (s: string) => { const w = typeof window !== 'undefined' ? (window as unknown as { seI18n?: { t: (x: string) => string } }) : null; return w?.seI18n ? w.seI18n.t(s) : s; };

export function explain(error: unknown): { why: string; tech: string; reload: boolean } {
  const e = error instanceof Error ? error : null, msg = e ? e.message : String(error ?? ''), name = e?.name || '', dg = (e as { digest?: string } | null)?.digest;
  const tech = (name ? name + ': ' : '') + (msg || 'Unknown error') + (dg ? ' (ref ' + dg + ')' : '');
  if (/ChunkLoad|Loading chunk|Failed to fetch dynamically imported|Importing a module script failed/i.test(name + msg)) return { why: 'We published a newer version of the site while this page was open. Reloading brings it in.', tech, reload: true };
  if (typeof navigator !== 'undefined' && !navigator.onLine) return { why: 'Your device is offline, so this page could not load its parts.', tech, reload: true };
  if (/Failed to fetch|NetworkError|Load failed|network/i.test(msg)) return { why: 'The connection dropped while this page was loading.', tech, reload: true };
  if (dg) return { why: 'Our server could not finish this page.', tech, reload: true };
  if (/quota|localStorage|storage/i.test(msg)) return { why: 'Your browser’s storage for this site is full or blocked.', tech, reload: false };
  return { why: 'A part of this page stopped working.', tech, reload: false };
}

export default function ErrorScreen({ error, retry, bare }: { error: unknown; retry?: () => void; bare?: boolean }) {
  const { why, tech, reload } = useMemo(() => explain(error), [error]);
  const [ref] = useState(() => 'ER-' + Date.now().toString(36).toUpperCase().slice(-6));
  const [open, setOpen] = useState(false);
  useEffect(() => { import('@/lib/warnings').then((m) => m.logWarning('crash', ref + ' · ' + tech)).catch(() => {}); }, [ref, tech]);
  const report = '*' + T('Problem report') + '*\n*' + T('Reference') + ':* ' + ref + '\n*' + T('Page') + ':* ' + (typeof location !== 'undefined' ? location.href : '') + '\n*' + T('What happened') + ':* ' + T(why) + '\n*' + T('Technical detail') + ':* ' + tech;
  // R24 #21 (owner: "the Report to us button doesn't even work"): it asked the site's chat pop-up to open, but that pop-up
  // lives inside the page that just crashed, so nobody heard it. The report now opens right here in the card, and every
  // way works on its own: WhatsApp and e-mail with the report already written, WeChat with the report copied, a call,
  // or just copy the details. Nothing depends on the broken page.
  const [rep, setRep] = useState(false), [copied, setCopied] = useState(false);
  const plain = report.replace(/\*/g, '');
  const mail = 'mailto:' + site.contact.email + '?subject=' + encodeURIComponent('Problem report ' + ref) + '&body=' + encodeURIComponent(plain);
  const wa = 'https://wa.me/' + site.contact.whatsapp + '?text=' + encodeURIComponent(report);
  const copy = () => { const done = () => { setCopied(true); window.setTimeout(() => setCopied(false), 2400); };
    try { navigator.clipboard.writeText(plain).then(done, () => { fallbackCopy(plain); done(); }); } catch { fallbackCopy(plain); done(); } };
  return (
    <div className="ers" role="alert">
      <div className={'ers-card' + (bare ? '' : ' sam')}>
        {/* owner (19 Nov, round 2): Samsoom on top, the same card as every other pop-up */}
        {bare ? <span className="ers-ic" aria-hidden="true"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 2.5 20h19z" /><path d="M12 10v4.5M12 17.5v.01" /></svg></span>
          : <span className="sn2-sam ers-sam" aria-hidden="true"><LiveSam fit size={92} pose="sad" /><i className="sn2-badge"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 3 2.5 20h19z" /><path d="M12 10v4.5M12 17.5v.01" /></svg></i></span>}
        <span className="ers-k">{T('SOMETHING WENT WRONG')} · <span dir="ltr">{ref}</span></span>
        <h1 className="ers-h">{T('This page hit a problem.')}</h1>
        <p className="ers-why"><b>{T('What happened')}:</b> {T(why)}</p>
        <p className="ers-p">{T('Nothing you did caused this. Our team has been told automatically. You can try again, or tell us what you were doing so we fix it faster.')}</p>
        <div className="ers-acts">
          <button type="button" className="ers-b y" onClick={() => (reload || !retry ? location.reload() : retry())}>{T(reload ? 'Reload the page' : 'Try again')}</button>
          <button type="button" className={'ers-b' + (rep ? ' on' : '')} onClick={() => setRep((v) => !v)} aria-expanded={rep}>{T('Report it to us')}</button>
          <a className="ers-b ghost" href="/">{T('Back to the home page')}</a>
        </div>
        {rep ? (
          <div className="ers-rep">
            <span className="ers-rep-k">{T('Send us the report')} · <span dir="ltr">{ref}</span></span>
            <div className="ers-rep-g">
              <a className="ers-r wa" href={wa} target="_blank" rel="noopener noreferrer"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.9L2.3 21.7l4.9-1.3A9.7 9.7 0 1 0 12 2.2zm5.6 13.7c-.24.67-1.4 1.3-1.93 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.93-4.66-4.11-.13-.18-1.11-1.48-1.11-2.82s.7-2 .95-2.27c.25-.27.54-.34.72-.34l.52.01c.17.01.39-.06.61.47.23.54.77 1.88.84 2.02.07.13.11.29.02.47-.09.18-.13.29-.27.45-.13.16-.28.35-.4.47-.13.13-.27.28-.12.55.16.27.69 1.14 1.48 1.85 1.02.91 1.88 1.19 2.14 1.33.27.13.42.11.58-.07.16-.18.67-.78.85-1.05.18-.27.36-.22.6-.13.25.09 1.57.74 1.84.88.27.13.45.2.52.31.07.11.07.65-.17 1.32z" /></svg></i><span><b>WhatsApp</b><small>{T('The report is already written')}</small></span></a>
              <a className="ers-r" href={mail}><i aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18v12H3zM3 7l9 6 9-6" /></svg></i><span><b>{T('E-mail')}</b><small>{T('The report is already written')}</small></span></a>
              <button type="button" className="ers-r" onClick={copy}><i aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg></i><span><b>{T(copied ? 'Copied' : 'Copy the report')}</b><small>{T('Paste it on WeChat or anywhere')}</small></span></button>
              <a className="ers-r" href={'tel:' + site.contact.storeTel}><i aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg></i><span><b>{T('Call the shop')}</b><small dir="ltr">{site.contact.storePhone}</small></span></a>
            </div>
          </div>
        ) : null}
        <button type="button" className="ers-more" onClick={() => setOpen((v) => !v)} aria-expanded={open}>{T(open ? 'Hide the technical detail' : 'Show the technical detail')}</button>
        {open ? <pre className="ers-tech" dir="ltr">{tech}</pre> : null}
      </div>
    </div>
  );
}

function fallbackCopy(t: string) {
  const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0';
  document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch { /* nothing more to try */ } a.remove();
}
