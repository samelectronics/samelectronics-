'use client';
import InfoTip from '@/components/site/InfoTip';
// Owner (16 Nov): every WhatsApp or WeChat button on the site opens the same contact sheet, over a blurred page:
// - WhatsApp: open it on this device, or scan the code with your phone, and the number with a one-tap copy
// - WeChat: open WeChat, and the number to add with a one-tap copy (WeChat has no public chat link by number)
// owner (19 Nov): each opens on its own (no switching); the all-contacts list is ChatChoice. Any link to wa.me anywhere on the site lands here first.
import React, { useEffect, useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { play } from '@/lib/sound';
import { T as t } from '@/components/site/ui';
import { backend, wasSent } from '@/lib/backend';
import { messageId, withSys, sysBlock } from '@/lib/ids';
import { site } from '@/content/facts';
import { MailChoices } from '@/components/site/MailChoices';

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
type Mode = 'wa' | 'wc' | 'mail' | 'web';
const CH: Record<Mode, 'WhatsApp' | 'WeChat' | 'E-mail' | 'Website'> = { wa: 'WhatsApp', wc: 'WeChat', mail: 'E-mail', web: 'Website' };
const DEF_MSG = 'Hi Sam Electronics, I have a question.';

export const openContact = (mode: Mode, text?: string) => window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode, text } }));

function Qr({ text }: { text: string }) {
  const svg = useMemo(() => { const q = qrcode(0, text.length > 90 ? 'M' : 'Q'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 5, margin: 0, scalable: true }); }, [text]);
  return <span className="ct-qr" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export default function WeChatSheet() {
  const [open, setOpen] = useState(false), [mode, setMode] = useState<Mode>('wa'), [msg, setMsg] = useState(DEF_MSG), [copied, setCopied] = useState(false), [note, setNote] = useState(''), [mcopied, setMcopied] = useState(false), [mid, setMid] = useState(''), [sent, setSent] = useState(false);
  useEffect(() => {
    const show = (m: Mode, text?: string) => { setSent(false); setCopied(false); setNote(''); setMcopied(false); setMid(messageId()); setMode(m); setMsg(text || DEF_MSG); setOpen(true); play('open'); };
    const onC = (e: Event) => { const d = (e as CustomEvent).detail || {}; show((['wa', 'wc', 'mail', 'web'].includes(d.mode) ? d.mode : 'wa') as Mode, d.text); };
    const onWc = () => show('wc');
    // any WhatsApp link on the site opens the sheet first (the sheet's own "Open WhatsApp" goes straight through)
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href*="wa.me/"], a[href*="api.whatsapp.com"]') as HTMLAnchorElement | null;
      if (!a || a.closest('.ct-card') || location.pathname.startsWith('/staff')) return;
      e.preventDefault(); let text = DEF_MSG; try { text = new URL(a.href).searchParams.get('text') || DEF_MSG; } catch { /* */ } show('wa', text);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('se:contact', onC); window.addEventListener('se:wechat', onWc); document.addEventListener('click', click, true); document.addEventListener('keydown', esc);
    return () => { window.removeEventListener('se:contact', onC); window.removeEventListener('se:wechat', onWc); document.removeEventListener('click', click, true); document.removeEventListener('keydown', esc); };
  }, []);
  useEffect(() => { document.documentElement.toggleAttribute('data-contact-open', open); }, [open]);
  if (!open) return null;
  // owner (16 Nov): preview before sending: the system's details (read-only) + your own note, then one tap
  // owner (R11): the customer writes only their own words; the system details are added by the site, shown in full in
  // every channel (e-mail too) and cannot be edited. Switching channel keeps everything they wrote.
  const sys = msg !== DEF_MSG, full0 = sys ? msg + (note.trim() ? '\n\n*' + t('Note') + ':* ' + note.trim() : '') : (note.trim() || DEF_MSG);
  const has = /\*Message ID:\*|\*SYSTEM DETAILS\*/.test(full0), lock = has ? '' : sysBlock(CH[mode], mid);
  const full = has ? full0 : withSys(full0, CH[mode], mid);
  const C = mode === 'wc' ? WECHAT : WHATSAPP, waUrl = 'https://wa.me/' + WHATSAPP.raw + '?text=' + encodeURIComponent(full);
  const mailUrl = 'mailto:' + site.contact.email + '?subject=' + encodeURIComponent('Sam Electronics · ' + (mid || 'Inquiry')) + '&body=' + encodeURIComponent(full.replace(/\*/g, ''));
  const sendWeb = () => { backend.me().then((u) => backend.send({ name: u?.name || 'Website visitor', email: u?.email || undefined, topic: 'Website · ' + location.pathname, text: full })).catch(() => { /* offline */ }).finally(() => { setSent(true); play('success'); }); };
  const copyMsg = async () => { try { await navigator.clipboard.writeText(full); } catch { /* */ } setMcopied(true); };
  const fmt = (x: string) => x.split('\n').map((ln, i) => ln.trim() ? <span key={i} className="ct-pl">{ln.split(/(\*[^*]+\*)/g).map((p2, j) => p2.length > 2 && p2.startsWith('*') && p2.endsWith('*') ? <b key={j}>{p2.slice(1, -1)}</b> : p2.length > 2 && /^_[^_]+_$/.test(p2.trim()) ? <i key={j}>{p2.trim().slice(1, -1)}</i> : p2)}</span> : <span key={i} className="ct-pg" />);
  const copy = async () => { try { await navigator.clipboard.writeText(C.number); } catch { /* */ } setCopied(true); play('success'); };
  // Nov (doc 4): one phone-friendly code on EVERY channel. WhatsApp and e-mail open with the customer's words and the short reference already in the
  // box; WeChat has no public chat link, so its code saves our number; the website code opens the contact page on the phone.
  const shortMsg = ((note.trim() || (sys ? msg.replace(/\*/g, '').split('\n').filter(Boolean).slice(0, 3).join('\n') : DEF_MSG)).slice(0, 200)) + '\n\nRef ' + mid + ' · ' + location.pathname;
  const qrText = mode === 'wa' ? 'https://wa.me/' + WHATSAPP.raw + '?text=' + encodeURIComponent(shortMsg)
    : mode === 'mail' ? 'mailto:' + site.contact.email + '?subject=' + encodeURIComponent('Sam Electronics · ' + mid) + '&body=' + encodeURIComponent(shortMsg)
    : mode === 'wc' ? 'tel:+' + WECHAT.raw : location.origin + '/contact';
  const qrNote = mode === 'wa' ? 'Scan: opens WhatsApp with your message' : mode === 'mail' ? 'Scan: opens your e-mail with your message' : mode === 'wc' ? 'Scan to save our number' : 'Scan to open this form on your phone';
  const val = mode === 'wc' ? { l: 'WeChat number', v: WECHAT.number } : mode === 'wa' ? { l: 'WhatsApp number', v: WHATSAPP.number } : mode === 'mail' ? { l: 'E-mail', v: site.contact.email } : { l: 'Inquiry ID', v: mid };
  const copyVal = async () => { try { await navigator.clipboard.writeText(val.v); } catch { /* */ } setCopied(true); play('success'); };
  return (
    <div className="wc-veil ct-veil" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className={'cx2 ' + mode} role="dialog" aria-modal="true" aria-label={t(mode === 'wa' ? 'WhatsApp us' : mode === 'wc' ? 'WeChat us' : mode === 'mail' ? 'E-mail us' : 'Send it on the website')}>
        <div className="cx2-top">
          <span className="ct-switch" role="tablist">{(['wa', 'wc', 'mail', 'web'] as Mode[]).map((m) => <button key={m} type="button" role="tab" aria-label={t(CH[m])} aria-selected={m === mode} className={'ct-swb ' + m + (m === mode ? ' on' : '')} onClick={() => { if (m !== mode) { setMode(m); setSent(false); setCopied(false); setMcopied(false); play('tab'); } }}><i className={'ct-ic ' + m} />{t(CH[m])}</button>)}</span>
          <button type="button" className="cx2-x" aria-label={t('Close')} onClick={() => setOpen(false)}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </div>
        <div className="cx2-main">
          <section className="cx2-l">
            <b className="cx2-h">{t(mode === 'wa' ? 'WhatsApp us' : mode === 'wc' ? 'WeChat us' : mode === 'mail' ? 'E-mail us' : 'Send it on the website')}</b>
            <p className="cx2-p">{t(mode === 'wa' ? 'Chat with our team on WhatsApp.' : mode === 'wc' ? 'Add our number in WeChat. We reply in Arabic, English and Chinese.' : mode === 'mail' ? 'We reply to every e-mail, usually the same day.' : 'It goes straight to our team’s inbox.')}</p>
            <span className="cx2-qr"><Qr text={qrText} /><small>{t(qrNote)}</small></span>
            <span className="cx2-val"><small>{t(val.l)}</small><b dir="ltr">{val.v}</b>{mode !== 'web' ? <button type="button" className="cx2-copy" onClick={copyVal}>{copied ? t('Copied') + ' ✓' : t(mode === 'mail' ? 'Copy address' : 'Copy number')}</button> : <em>{t('given when sent')}</em>}</span>
          </section>
          <section className="cx2-r">
            <label className="cx2-note"><small>{t(sys ? 'Add a personal note (optional)' : 'Write your message')}</small><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <div className="cx2-sys" aria-label={t('The message our team receives')}>
              <small className="cx2-sys-h"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>{t('Added automatically · cannot be edited')}<InfoTip k="system" side="top" /></small>
              <span className="cx2-chips"><em>{t(CH[mode])}</em><em dir="ltr">{mid}</em><em dir="ltr">{location.pathname}</em></span>
              <div className="cx2-pv">{sys ? fmt(msg) : null}{sys && lock ? <span className="ct-pg" /> : null}{lock ? fmt(lock) : null}</div>
            </div>
          </section>
        </div>
        <div className="cx2-acts">
          <button type="button" className="cx2-b" onClick={copyMsg}>{mcopied ? t('Message copied') + ' ✓' : t('Copy message')}</button>
          {mode === 'mail' ? <a className="cx2-b go mail" href={mailUrl} data-direct="" onClick={() => { logTap('mail', full); }}><i className="ct-ic mail" />{t('Open my e-mail app')}</a>
            : mode === 'web' ? (sent ? <span className="cx2-sent">✓ {t('Sent. Our team will reply soon.')}</span> : <button type="button" className="cx2-b go web" onClick={sendWeb}><i className="ct-ic web" />{t('Send on the website')}</button>)
            : mode === 'wa' ? <a className="cx2-b go wa" href={waUrl} target="_blank" rel="noopener" onClick={() => { logTap('wa', full); window.setTimeout(() => setOpen(false), 300); }}><i className="ct-ic wa" />{t('Open WhatsApp')}</a>
            : <a className="cx2-b go wc" href="weixin://" onClick={() => { logTap('wc', full); copyMsg(); }}><i className="ct-ic wc" />{t('Open WeChat')}</a>}
        </div>
        {/* owner (doc 1): the same e-mail choices wherever e-mail is offered: Gmail, Outlook, Yahoo or the mail app */}
        {mode === 'mail' ? <MailChoices subject={'Sam Electronics · ' + (mid || 'Inquiry')} body={full.replace(/\*/g, '')} to={site.contact.email} onDone={() => logTap('mail', full)} /> : null}
      </div>
    </div>
  );
}
