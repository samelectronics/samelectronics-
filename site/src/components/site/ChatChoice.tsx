'use client';
// Owner (16 Nov): "Chat with us" always lets the visitor choose: Samsoom (instant answers, any time) or a real person
// from the shop, right here on the website (the live chat; every message lands in the staff inbox with the full history).
// Opened by the 'se:chatwith' event from every "Chat with us" button.
import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { stay } from '@/lib/stay';
import { T } from '@/components/site/ui';
import { play } from '@/lib/sound';
import LiveSam from '@/components/samsoom/LiveSam';
import { site } from '@/content/facts';
import StageCard from '@/components/site/StageCard';
import { BADGE } from '@/components/site/BadgeIcons';
import BrandLogo from '@/components/site/BrandLogo';

const LiveChat = dynamic(stay(() => import('@/components/info/ContactPage').then((m) => m.LiveChat)), { ssr: false }) as React.ComponentType<{ initial?: string }>;
/** text (optional): a ready message (e.g. a bulk list) carried into whichever way the visitor picks */
export const openChatChoice = (text?: string, subject?: string) => window.dispatchEvent(new CustomEvent('se:chatwith', { detail: { text, subject } }));
/** Owner (16 Nov): ONE button to reach a real person; it opens every way to reach us. */
export const openPerson = () => window.dispatchEvent(new CustomEvent('se:person'));

/** owner (18 Nov): picking WhatsApp or WeChat shows a system message (what the team needs to know) and a place to add
 *  your own words. On the Samsoom page it carries the conversation; elsewhere the page and language you are on. */
const context = () => {
  const w = window as unknown as { seChatContext?: () => string; seI18n?: { lang: () => string } };
  const own = w.seChatContext ? w.seChatContext() : '';
  if (own) return own;
  return '*' + T('Website enquiry') + '*\n' + T('Page') + ': ' + (document.title.split('·')[0].trim() || location.pathname) + ' (' + location.pathname + ')\n' + T('Language') + ': ' + (w.seI18n ? w.seI18n.lang() : 'en');
};

type Row = { k: string; b: string; s: string; ic: React.ReactNode; href?: string; ltr?: boolean };
// R36 E9 (owner: "the Contact us option icons were never updated"): every way in shows its real app icon (the website chat
// tile, the mail apps, the phone, Google Maps), the same icons as the share and contact sheets
const ROWS: Row[] = [
  { k: 'sam', b: 'Samsoom', s: 'Instant answers, any time of day', ic: <LiveSam size={34} pose="idle" /> },
  { k: 'wa', b: 'WhatsApp', s: 'A person replies', ic: <BrandLogo k="wa" /> },
  { k: 'wc', b: 'WeChat', s: 'A person replies', ic: <BrandLogo k="wc" /> },
  { k: 'here', b: 'A person, here', s: 'Live chat on the website', ic: <BrandLogo k="web" /> },
  { k: 'mail', b: 'E-mail', s: 'Usually the same day', ic: <BrandLogo k="mail" /> },
  { k: 'tel', b: 'Call the shop', s: '+971 4 273 3031', ltr: true, href: 'tel:' + site.contact.storeTel, ic: <BrandLogo k="call" /> },
  { k: 'map', b: 'Visit us', s: 'Al Murar, Deira, Dubai', href: site.contact.mapsLink, ic: <img src="/icons/google-maps.svg" alt="" /> },
];

export default function ChatChoice() {
  const [open, setOpen] = useState(false), [mode, setMode] = useState<'' | 'person'>(''), [pre, setPre] = useState<{ text?: string; subject?: string }>({});
  useEffect(() => {
    const on = (e: Event) => { setPre(((e as CustomEvent).detail as { text?: string; subject?: string }) || {}); setMode(''); setOpen(true); play('open'); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const onP = () => { setPre({}); setMode(''); setOpen(true); play('open'); };
    // owner (19 Nov): "Website chat" picked on a part opens the live chat straight away, with the part already written
    const onL = (e: Event) => { setPre(((e as CustomEvent).detail as { text?: string }) || {}); setMode('person'); setOpen(true); play('open'); };
    window.addEventListener('se:livechat', onL);
    window.addEventListener('se:chatwith', on); window.addEventListener('se:person', onP); document.addEventListener('keydown', esc);
    return () => { window.removeEventListener('se:livechat', onL); window.removeEventListener('se:chatwith', on); window.removeEventListener('se:person', onP); document.removeEventListener('keydown', esc); };
  }, []);
  const go = (k: string) => {
    if (k === 'sam') { setOpen(false); if (location.pathname.startsWith('/samsoom')) { document.querySelector<HTMLTextAreaElement>('.ak-in textarea')?.focus(); return; } window.dispatchEvent(new CustomEvent('se:chat', { detail: {} })); return; }
    if (k === 'here') { setMode('person'); return; }
    if (k === 'wa' || k === 'wc' || k === 'mail') { setOpen(false); window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: k, text: pre.text || context() } })); }
  };
  if (!open) return null;
  const rows = ROWS.map((r, k) => {
    const inner = (<><span className={'sgc-i ' + r.k}>{r.ic}</span><span className="sgc-t"><b>{r.k === 'wa' ? 'WhatsApp' : r.k === 'wc' ? 'WeChat' : T(r.b)}</b><small dir={r.ltr ? 'ltr' : undefined}>{r.ltr ? r.s : T(r.s)}</small></span><svg className="sgc-a" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></>);
    const st = { ['--k' as string]: k } as React.CSSProperties;
    return r.href
      ? <a key={r.k} className={'sgc k-' + r.k} style={st} href={r.href} target={r.k === 'map' ? '_blank' : undefined} rel="noopener noreferrer" onClick={() => setOpen(false)}>{inner}</a>
      : <button key={r.k} type="button" className={'sgc k-' + r.k} style={st} onClick={() => go(r.k)}>{inner}</button>;
  });
  // R40 H40 / H54 (owner: "in 'how would you like to contact us' Samsoom is too zoomed in, his full body isn't showing";
  // "pop-ups must share rules"): the same stage card as welcome, language and currency; he stands full-body on his stage
  if (mode !== 'person') return (
    <StageCard wide label={T('Chat with us')} closeLabel={T('Close')} onClose={() => { setOpen(false); play('close'); }} sam={<LiveSam size={150} mood="idle" play="wave" />} badge={BADGE.chat} title={T('How would you like to reach us?')}>
      <p className="sgp-p sgc-p">{T('Pick any way. A person from the shop replies, Samsoom answers straight away.')}</p>
      <span className="sgc-g">{rows}</span>
    </StageCard>
  );
  return (
    <div className="wc-veil ct-veil cc-veil" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="cc-card wide" role="dialog" aria-modal="true" aria-label={T('Chat with us')}>
        <button type="button" className="wc-x" aria-label={T('Close')} onClick={() => setOpen(false)}>✕</button>
        <button type="button" className="cc-back" onClick={() => setMode('')}>← {T('Back')}</button>
        <LiveChat initial={pre.text ? pre.text.replace(/\*/g, '') : ''} />
      </div>
    </div>
  );
}
