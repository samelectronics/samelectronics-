'use client';
import InfoTip from '@/components/site/InfoTip';
// Owner (16 Nov): every WhatsApp or WeChat button on the site opens the same contact sheet, over a blurred page:
// - WhatsApp: open it on this device, or scan the code with your phone, and the number with a one-tap copy
// - WeChat: open WeChat, and the number to add with a one-tap copy (WeChat has no public chat link by number)
// owner (19 Nov): each opens on its own (no switching); the all-contacts list is ChatChoice. Any link to wa.me anywhere on the site lands here first.
import React, { useEffect, useState } from 'react';
import QrCode from '@/components/site/QrCode';
import { play } from '@/lib/sound';
import { T as t } from '@/components/site/ui';
import { backend, wasSent } from '@/lib/backend';
import { messageId, sysBlock } from '@/lib/ids';
import { site } from '@/content/facts';
import BrandLogo from '@/components/site/BrandLogo';
import { shopStatus } from '@/lib/shopStatus';

// every tap on "Open WhatsApp" / "Open WeChat" also lands in the Control Room inbox with the page and the message,
// unless a form already sent that same card. Visitors stay anonymous unless they signed in.
// owner (19 Nov): staff see how loyal a visitor is: their website level and points travel with every contact
const lvl = () => { try { const w = window as unknown as { __seLvl?: () => { name: string; xp: number } }; const L = w.__seLvl?.(); return L ? '\n*Website level:* ' + L.name + ' (' + L.xp + ' points)' : ''; } catch { return ''; } };
const logTap = (mode: Mode, text: string) => {
  // owner (R12): every action has its sound: a message or order going out plays the "send" phrase
  import('@/lib/sound').then((m) => m.play('send')).catch(() => {});
  import('@/lib/achievements').then((a) => a.unlock('contact')).catch(() => {});
  if (wasSent(text)) return;
  backend.me().then((u) => backend.send({ name: u?.name || 'Website visitor', email: u?.email || undefined, topic: CH[mode] + ' · ' + location.pathname,
    text: '*Opened ' + CH[mode] + '*\n*Page:* ' + location.href + lvl() + '\n\n' + text })).catch(() => { /* offline: WhatsApp still opens */ });
};

export const WECHAT = { number: '+971 50 342 0015', raw: '971503420015' };
export const WHATSAPP = { number: '+971 50 342 0015', raw: '971503420015' };
type Mode = 'wa' | 'wc' | 'call' | 'mail' | 'web';
const CH: Record<Mode, 'WhatsApp' | 'WeChat' | 'Call' | 'E-mail' | 'Website'> = { wa: 'WhatsApp', wc: 'WeChat', call: 'Call', mail: 'E-mail', web: 'Website' };
const MODES: Mode[] = ['wa', 'wc', 'call', 'mail', 'web'];
// final round (owner 14 Dec): the e-mail choice lives inside the same sheet, as real logos (no separate picker)
const MAILERS: [string, string, (to: string, su: string, body: string) => string][] = [
  ['Gmail', 'gmail', (to, su, b) => 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to) + '&su=' + encodeURIComponent(su) + '&body=' + encodeURIComponent(b)],
  ['Outlook', 'outlook', (to, su, b) => 'https://outlook.live.com/mail/0/deeplink/compose?to=' + encodeURIComponent(to) + '&subject=' + encodeURIComponent(su) + '&body=' + encodeURIComponent(b)],
  ['Yahoo Mail', 'yahoo', (to, su, b) => 'https://compose.mail.yahoo.com/?to=' + encodeURIComponent(to) + '&subject=' + encodeURIComponent(su) + '&body=' + encodeURIComponent(b)],
  ['Mail app', 'mail-app', (to, su, b) => 'mailto:' + to + '?subject=' + encodeURIComponent(su) + '&body=' + encodeURIComponent(b)],
];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hhmm = (x: number) => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
const DEF_MSG = 'Hi Sam Electronics, I have a question.';

export const openContact = (mode: Mode, text?: string) => window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode, text } }));


// Home Hero PDF p.2: the system-message scroll bar appears only while it is being scrolled, then fades away
let scrollTimer = 0;
function flashScroll(e: React.UIEvent<HTMLElement>) {
  const el = e.currentTarget; el.setAttribute('data-scrolling', '');
  window.clearTimeout(scrollTimer); scrollTimer = window.setTimeout(() => el.removeAttribute('data-scrolling'), 900);
}

export default function WeChatSheet() {
  const [sending, setSending] = useState(false), [fail, setFail] = useState(false);
  const [pick, setPick] = useState(false), [now, setNow] = useState(() => Date.now());
  // owner (R18 #5): tap a box (number, message, code, system note) to see it bigger over a blurred sheet
  const [zoom, setZoom] = useState<'' | 'val' | 'note' | 'qr' | 'sys'>('');
  const [open, setOpen] = useState(false), [mode, setMode] = useState<Mode>('wa'), [msg, setMsg] = useState(DEF_MSG), [copied, setCopied] = useState(false), [note, setNote] = useState(''), [mcopied, setMcopied] = useState(false), [mid, setMid] = useState(''), [sent, setSent] = useState(false);
  const dismiss = () => { setOpen(false); play('close'); };
  useEffect(() => {
    const show = (m: Mode, text?: string) => { setSent(false); setFail(false); setCopied(false); setNote(''); setMcopied(false); setMid(messageId()); setMode(m); setMsg(text || DEF_MSG); setOpen(true); play('open'); };
    const onC = (e: Event) => { const d = (e as CustomEvent).detail || {}; show((MODES.includes(d.mode) ? d.mode : 'wa') as Mode, d.text); };
    const onCall = () => show('call');
    const onWc = () => show('wc');
    // any WhatsApp link on the site opens the sheet first (the sheet's own "Open WhatsApp" goes straight through)
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const tel = (e.target as Element | null)?.closest?.('a[href^="tel:"]') as HTMLAnchorElement | null;
      if (tel && !tel.closest('.cx2, [data-direct]') && !location.pathname.startsWith('/staff') && tel.href.replace(/\D/g, '').endsWith(site.contact.storeTel.replace(/\D/g, '').slice(-7))) { e.preventDefault(); show('call'); return; }
      const a = (e.target as Element | null)?.closest?.('a[href*="wa.me/"], a[href*="api.whatsapp.com"]') as HTMLAnchorElement | null;
      if (!a || a.closest('.ct-card, .cx2') || location.pathname.startsWith('/staff')) return;
      e.preventDefault(); let text = DEF_MSG; try { text = new URL(a.href).searchParams.get('text') || DEF_MSG; } catch { /* */ } show('wa', text);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && document.documentElement.hasAttribute('data-contact-open')) { if (document.querySelector('.cx2-zoom')) { setZoom(''); return; } dismiss(); } };
    window.addEventListener('se:contact', onC); window.addEventListener('se:call', onCall); window.addEventListener('se:wechat', onWc); document.addEventListener('click', click, true); document.addEventListener('keydown', esc);
    return () => { window.removeEventListener('se:contact', onC); window.removeEventListener('se:call', onCall); window.removeEventListener('se:wechat', onWc); document.removeEventListener('click', click, true); document.removeEventListener('keydown', esc); };
  }, []);
  useEffect(() => { document.documentElement.toggleAttribute('data-contact-open', open); if (!open) return; setNow(Date.now()); const iv = window.setInterval(() => setNow(Date.now()), 30000); return () => window.clearInterval(iv); }, [open]);
  useEffect(() => { setPick(false); setZoom(''); }, [mode, open]);
  if (!open) return null;
  // owner (16 Nov): preview before sending: the system's details (read-only) + your own note, then one tap
  // owner (R11): the customer writes only their own words; the system details are added by the site, shown in full in
  // every channel (e-mail too) and cannot be edited. Switching channel keeps everything they wrote.
  const sys = msg !== DEF_MSG, full0 = sys ? msg + (note ? '\n\n*' + t('Note') + ':* ' + note : '') : (note || DEF_MSG);
  const has = /\*Message ID:\*|\*SYSTEM DETAILS\*/.test(full0), lock = has ? '' : sysBlock(mode === 'call' ? 'Phone' : CH[mode] as 'WhatsApp' | 'WeChat' | 'E-mail' | 'Website', mid);
  const full = lock ? full0 + '\n\n' + lock : full0;
  const waUrl = 'https://wa.me/' + WHATSAPP.raw + '?text=' + encodeURIComponent(full);
  // only a message the backend accepted counts as sent; a failure says so and offers a retry (never a false "Sent")
  const sendWeb = () => {
    if (sending) return;
    setSending(true); setFail(false);
    const topic = (/^\*Report a problem\*/.test(full) ? 'Report' : 'Website') + ' · ' + location.pathname;
    backend.me().then((u) => backend.send({ name: u?.name || 'Website visitor', email: u?.email || undefined, topic, text: full }))
      .then((r) => { if (r && r.ok) { setSent(true); window.dispatchEvent(new CustomEvent('se:sent', { detail: 'web' })); play('success'); } else { setFail(true); play('error'); } })
      .catch(() => { setFail(true); play('error'); })
      .finally(() => setSending(false));
  };
  const copyMsg = async () => { try { await navigator.clipboard.writeText(full); setMcopied(true); } catch { /* leave the original action available */ } };
  // the system block, shown as a tidy list (labels in the visitor's language); the text the team receives is unchanged
  const KV: Record<string, string> = { 'Customer local time': 'Your local time' };
  const sysView = (x: string) => <span className="cx2-kvl">{x.split('\n').map((ln, i) => { const m = /^\*([^*:]+):\*\s*(.*)$/.exec(ln.trim()); if (!m) return null; const v = m[2].replace(' (guest, this device)', ' · ' + t('Guest, this device')).replace(/^time zone /, ''); return <span key={i} className="cx2-kv"><em>{t(KV[m[1]] || m[1])}</em><b dir="ltr">{v}</b></span>; })}</span>;
  const fmt = (x: string) => x.split('\n').map((ln, i) => ln.trim() ? <span key={i} className="ct-pl">{ln.split(/(\*[^*]+\*)/g).map((p2, j) => p2.length > 2 && p2.startsWith('*') && p2.endsWith('*') ? <b key={j}>{p2.slice(1, -1)}</b> : p2.length > 2 && /^_[^_]+_$/.test(p2.trim()) ? <i key={j}>{p2.trim().slice(1, -1)}</i> : p2)}</span> : <span key={i} className="ct-pg" />);
  // Nov (doc 4): one phone-friendly code on EVERY channel. WhatsApp and e-mail open with the customer's words and the short reference already in the
  // box; WeChat has no public chat link, so its code saves our number; the website code opens the contact page on the phone.
  const shortMsg = ((note.trim() || (sys ? msg.replace(/\*/g, '').split('\n').filter(Boolean).slice(0, 3).join('\n') : DEF_MSG)).slice(0, 200)) + '\n\nRef ' + mid + ' · ' + location.pathname;
  // R18: a short payload keeps the code open and calm (the full message travels with the button, not the code)
  const qrShort = (note.trim() || DEF_MSG).slice(0, 48) + ' · Ref ' + mid;
  void shortMsg;
  void qrShort;
  // the code opens the right chat / app on the phone; the full message rides on the buttons (Copy message / Open …)
  const qrText = mode === 'wa' ? 'https://wa.me/' + WHATSAPP.raw
    : mode === 'mail' ? 'mailto:' + site.contact.email
    : mode === 'wc' ? 'tel:+' + WECHAT.raw : mode === 'call' ? 'tel:' + site.contact.storeTel : location.origin + '/contact';
  const qrNote = mode === 'call' ? 'Calls the store' : mode === 'wa' ? 'Opens our WhatsApp chat' : mode === 'mail' ? 'Opens your e-mail to us' : mode === 'wc' ? 'Saves our number' : 'Opens this form on your phone';
  const telFmt = site.contact.storeTel.replace(/^\+971(\d)(\d{3})(\d{4})$/, '+971 $1 $2 $3');
  const val = mode === 'call' ? { l: 'Store phone', v: telFmt } : mode === 'wc' ? { l: 'WeChat number', v: WECHAT.number } : mode === 'wa' ? { l: 'WhatsApp number', v: WHATSAPP.number } : mode === 'mail' ? { l: 'E-mail', v: site.contact.email } : { l: 'Inquiry ID', v: mid };
  const H = (typeof window !== 'undefined' ? (window as unknown as { SE_DATA?: { hours?: Record<string, number[][]> } }).SE_DATA?.hours : null) || (site as unknown as { hours?: Record<string, number[][]> }).hours || null;
  const st = H ? shopStatus(H, now) : null;
  const subj = 'Sam Electronics · ' + (mid || 'Inquiry'), mailBody = full.replace(/\*([^*\n]+)\*/g, '$1');
  const title = mode === 'wa' ? 'WhatsApp us' : mode === 'wc' ? 'WeChat us' : mode === 'call' ? 'Call the store' : mode === 'mail' ? 'E-mail us' : 'Send it on the website';
  const copyVal = async () => { try { await navigator.clipboard.writeText(val.v); setCopied(true); play('success'); } catch { /* leave the original action available */ } };
  return (
    <div className="wc-veil ct-veil" onClick={(e) => { if (e.target === e.currentTarget) dismiss(); }}>
      <div className={'cx2 lit ' + mode} role="dialog" aria-modal="true" aria-label={t(title)}>
        <div className="cx2-top">
          <span className="ct-switch" role="tablist">{MODES.map((m) => <button key={m} type="button" role="tab" data-no-sound="" aria-label={t(CH[m])} aria-selected={m === mode} className={'ct-swb ' + m + (m === mode ? ' on' : '')} onClick={() => { if (m !== mode) { setMode(m); setSent(false); setCopied(false); setMcopied(false); play('tab'); } }}><BrandLogo k={m} />{t(CH[m])}</button>)}</span>
          <button type="button" className="cx2-x no-fx" data-no-sound="" aria-label={t('Close')} onClick={dismiss}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </div>
        <div className="cx2-main">
          <div className="cx2-heading">
            <span className="cx2-mark" aria-hidden="true"><BrandLogo k={mode} /></span>
            <span className="cx2-ht"><h2 className="cx2-h">{t(title)}</h2></span>
          </div>
            <div className="cx2-destination">
              <div className="cx2-val cx2-zb" onClick={(e) => { if (!(e.target as Element).closest('button')) { setZoom('val'); play('open'); } }}>
                <small>{t(val.l)}</small>
                <b dir="ltr">{mode === 'mail' ? <>{val.v.split('@')[0]}@<wbr />{val.v.split('@')[1]}</> : val.v}</b>
                {mode !== 'web' ? <button type="button" className={'cx2-copy' + (copied ? ' ok' : '')} data-no-sound="" onClick={copyVal}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{copied ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>}</svg>{copied ? t('Copied') : t(mode === 'mail' ? 'Copy address' : 'Copy number')}</button> : null}
              </div>
            </div>
            {mode === 'call' ? <div className="cx2-note cx2-hours"><small>{t('Today')}</small><b>{st ? t(st.open ? 'Open now' : 'Closed now') : ''}</b><span dir="ltr">{H && st ? ((H[st.day] || []).map(([a, b]) => hhmm(a) + '–' + hhmm(b)).join(' · ') || t('Closed')) : ''}</span></div> : <label className="cx2-note cx2-zb" onClick={(e) => { e.preventDefault(); setZoom('note'); play('open'); }}><small>{t(sys ? 'Add a personal note (optional)' : 'Write your message')}</small><textarea rows={3} placeholder={t('Write your message')} value={note} onChange={(e) => setNote(e.target.value)} /></label>}
            <div className="cx2-qr cx2-zb" onClick={() => { setZoom('qr'); play('open'); }}>
              <span className="cx2-qrw"><QrCode text={qrText} logo={<BrandLogo k={mode} />} /></span>
              <span className="cx2-qrt"><b>{t('Scan with your phone')}</b><small>{t(qrNote)}</small></span>
            </div>

            {mode === 'call' ? <div className="cx2-sys cx2-week" aria-label={t('Opening hours')}><small className="cx2-sys-h">{t('Opening hours')} · {t('Dubai time')}</small><div className="cx2-pv">{H ? [1, 2, 3, 4, 5, 6, 0].map((d) => <span key={d} className={'cx2-day' + (st && st.day === d ? ' on' : '')}><em>{t(DAYS[d])}</em><b dir="ltr">{(H[d] || []).map(([a, b]) => hhmm(a) + '–' + hhmm(b)).join(' · ') || t('Closed')}</b></span>) : null}</div></div> : <div className="cx2-sys cx2-zb" aria-label={t('The message our team receives')} onClick={(e) => { if (!(e.target as Element).closest('button, .se-it')) { setZoom('sys'); play('open'); } }}>
              <small className="cx2-sys-h"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>{t('Added automatically')}<InfoTip k="system" side="top" /></small>
              <div className="cx2-pv" onScroll={flashScroll}>{sys ? fmt(msg) : null}{lock ? sysView(lock) : null}</div>
            </div>}
        </div>
        <div className="cx2-acts">
          {mode === 'call' ? <button type="button" className="cx2-b" data-no-sound="" onClick={copyVal}>{copied ? t('Copied') + ' ✓' : t('Copy number')}</button> : <button type="button" className="cx2-b" onClick={copyMsg}>{mcopied ? t('Message copied') + ' ✓' : t('Copy message')}</button>}
          {/* owner (UC1, red): "remove that ugly option of the yahoo gmail outlook… same style like WhatsApp and WeChat": one button that opens the e-mail app with the subject and the whole message */}
          {mode === 'call' ? <a className="cx2-b go call" data-no-sound="" href={'tel:' + site.contact.storeTel} data-direct="" onClick={() => { import('@/lib/sound').then((m) => m.play('send')).catch(() => {}); }}><BrandLogo k="call" />{t('Call the store')}</a>
            : mode === 'mail' ? <span className="cx2-mailgo"><button type="button" className="cx2-b go mail" data-no-sound="" aria-expanded={pick} onClick={() => { setPick((x) => !x); play('tab'); }}><BrandLogo k="mail" />{t('Send the e-mail')}</button>{pick ? <span className="cx2-mails" role="menu">{MAILERS.map(([n, lg, url]) => <a key={lg} role="menuitem" href={url(site.contact.email, subj, mailBody)} target={lg === 'mail-app' ? undefined : '_blank'} rel="noopener noreferrer" data-direct="" onClick={() => { logTap('mail', full); window.dispatchEvent(new CustomEvent('se:sent', { detail: 'mail' })); window.setTimeout(() => setOpen(false), 300); }}><img src={'/assets/mail/' + lg + '.webp'} alt="" aria-hidden="true" /><b>{t(n)}</b></a>)}<a role="menuitem" href={'mailto:' + site.contact.email + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(mailBody)} className="cx2-more" data-direct="" onClick={(e) => { const nv = navigator as Navigator & { share?: (d: { title?: string; text?: string }) => Promise<void> }; if (nv.share) { e.preventDefault(); nv.share({ title: subj, text: site.contact.email + '\n\n' + mailBody }).catch(() => {}); } logTap('mail', full); window.dispatchEvent(new CustomEvent('se:sent', { detail: 'mail' })); }}><i aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2.2" /><circle cx="12" cy="12" r="2.2" /><circle cx="19" cy="12" r="2.2" /></svg></i><b>{t('More options')}</b></a></span> : null}</span>
            : mode === 'web' ? (sent ? <span className="cx2-sent">✓ {t('Sent. Our team will reply soon.')}</span> : <><button type="button" className="cx2-b go web" disabled={sending} onClick={sendWeb}><BrandLogo k="web" />{sending ? t('Sending…') : fail ? t('Try again') : t('Send on the website')}</button>{fail ? <span className="cx2-fail" role="alert">{t('We could not send it. Check your connection and try again, or send it on WhatsApp.')}</span> : null}</>)
            : mode === 'wa' ? <a className="cx2-b go wa" href={waUrl} target="_blank" rel="noopener" onClick={() => { logTap('wa', full); window.dispatchEvent(new CustomEvent('se:sent', { detail: 'wa' })); window.setTimeout(() => setOpen(false), 300); }}><BrandLogo k="wa" />{t('Open WhatsApp')}</a>
            : <a className="cx2-b go wc" href="weixin://" onClick={() => { logTap('wc', full); window.dispatchEvent(new CustomEvent('se:sent', { detail: 'wc' })); copyMsg(); }}><BrandLogo k="wc" />{t('Open WeChat')}</a>}
        </div>
        {zoom ? <div className="cx2-zoom" onClick={(e) => { if (e.target === e.currentTarget) { setZoom(''); play('close'); } }}>
          <div className={'cx2-zc z-' + zoom} role="group" aria-label={t(zoom === 'val' ? val.l : zoom === 'note' ? 'Write your message' : zoom === 'qr' ? 'Scan with your phone' : 'Added automatically · cannot be edited')}>
            <button type="button" className="cx2-zx no-fx" data-no-sound="" aria-label={t('Close')} onClick={() => { setZoom(''); play('close'); }}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            {zoom === 'val' ? <><small>{t(val.l)}</small><b dir="ltr">{val.v}</b>{mode !== 'web' ? <button type="button" className="cx2-b" data-no-sound="" onClick={copyVal}>{copied ? t('Copied') + ' ✓' : t(mode === 'mail' ? 'Copy address' : 'Copy number')}</button> : null}</> : null}
            {zoom === 'note' ? <><small>{t(sys ? 'Add a personal note (optional)' : 'Write your message')}</small><textarea autoFocus rows={7} placeholder={t('Write your message')} value={note} onChange={(e) => setNote(e.target.value)} /><button type="button" className="cx2-b go" data-no-sound="" onClick={() => { setZoom(''); play('close'); }}>{t('Done')}</button></> : null}
            {zoom === 'qr' ? <><small>{t(qrNote)}</small><span className="cx2-qrw big"><QrCode text={qrText} logo={<BrandLogo k={mode} />} /></span></> : null}
            {zoom === 'sys' ? <><small>{t('Added automatically · cannot be edited')}</small><div className="cx2-pv">{sys ? fmt(msg) : null}{lock ? sysView(lock) : null}</div></> : null}
          </div>
        </div> : null}
      </div>
    </div>
  );
}
