'use client';
// Owner (R10, a standing rule): nothing sends a visitor off the website without a preview first. Every phone call, map,
// e-mail, social-media and outside link opens this white pop-up: what it is, a live preview where possible (a real
// Google map you can move, the number, the address, the profile), a one-tap Copy, and only then "Open" (in a new tab,
// or the phone / e-mail app). WhatsApp and WeChat keep their own contact sheet (WeChatSheet). Staff pages are skipped.
import React, { useEffect, useState } from 'react';
import QrCode from '@/components/site/QrCode';
import { play } from '@/lib/sound';
import { T as t } from '@/components/site/ui';
import { site } from '@/content/facts';
import { REVIEWS, RATING, COUNT } from '@/content/reviews';
import BrandLogo from '@/components/site/BrandLogo';

type Kind = 'map' | 'tel' | 'mail' | 'social' | 'web' | 'review';
type P = { kind: Kind; href: string; label: string; net?: string };
const SOC: [RegExp, string][] = [[/instagram\.com/i, 'Instagram'], [/facebook\.com|fb\.com/i, 'Facebook'], [/tiktok\.com/i, 'TikTok'], [/youtube\.com|youtu\.be/i, 'YouTube'], [/(^|\.)x\.com|twitter\.com/i, 'X'], [/snapchat\.com/i, 'Snapchat'], [/linkedin\.com/i, 'LinkedIn']];
const isMap = (u: URL) => /maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.|google\.[a-z.]+\/maps|maps\.apple\.com/i.test(u.href);

const enc = encodeURIComponent;
// owner (U.7m): the e-mail pop-up offers the real providers as branded tiles, like the WhatsApp / WeChat sheet, instead of a bare address
const MAILERS: [string, string, (to: string, su: string) => string][] = [
  ['Gmail', 'gmail', (to, su) => 'https://mail.google.com/mail/?view=cm&fs=1&to=' + enc(to) + (su ? '&su=' + enc(su) : '')],
  ['Outlook', 'outlook', (to, su) => 'https://outlook.live.com/mail/0/deeplink/compose?to=' + enc(to) + (su ? '&subject=' + enc(su) : '')],
  ['Yahoo Mail', 'yahoo', (to, su) => 'https://compose.mail.yahoo.com/?to=' + enc(to) + (su ? '&subject=' + enc(su) : '')],
  ['Mail app', 'mail-app', (to, su) => 'mailto:' + to + (su ? '?subject=' + enc(su) : '')],
];


export const previewLink = (href: string) => window.dispatchEvent(new CustomEvent('se:preview', { detail: { href } }));

function classify(href: string): P | null {
  if (/^tel:/i.test(href)) return { kind: 'tel', href, label: decodeURIComponent(href.slice(4)) };
  if (/^mailto:/i.test(href)) return { kind: 'mail', href, label: decodeURIComponent(href.slice(7).split('?')[0]) };
  let u: URL; try { u = new URL(href, location.href); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || u.host === location.host) return null;
  if (/wa\.me|whatsapp\.com|weixin/i.test(u.host)) return null; // WhatsApp / WeChat have their own sheet
  if (/writereview|\/local\/reviews|g\.page\/r\/|review/i.test(u.href) && /google|g\.page/i.test(u.host)) return { kind: 'review', href: u.href, label: 'Google' };
  if (isMap(u)) return { kind: 'map', href: u.href, label: 'Google Maps' };
  for (const [rx, n] of SOC) if (rx.test(u.host)) return { kind: 'social', href: u.href, label: u.pathname.replace(/\/$/, '').split('/').filter(Boolean).pop() || u.host, net: n };
  return { kind: 'web', href: u.href, label: u.host.replace(/^www\./, '') };
}

export default function LinkPreview() {
  const [p, setP] = useState<P | null>(null), [copied, setCopied] = useState(false);
  useEffect(() => {
    if (location.pathname.startsWith('/staff')) return;
    const digits = (v: string) => v.replace(/\D/g, '').slice(-7);
    // final round: the store phone and the store e-mail open the contact sheet's own Call / E-mail tabs (one build, owner CC p.18)
    const show = (x: P) => { if (x.kind === 'tel' && digits(x.label) === digits(site.contact.storeTel)) { window.dispatchEvent(new CustomEvent('se:call')); return; } if (x.kind === 'mail' && x.label.toLowerCase() === String(site.contact.email).toLowerCase()) { window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: 'mail' } })); return; } setCopied(false); setP(x); play('open'); };
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.closest('.lp2, .lpv-card, [data-direct]')) return;
      const x = classify(a.getAttribute('href') || ''); if (!x) return;
      e.preventDefault(); e.stopPropagation(); show(x);
    };
    const on = (e: Event) => { const h = (e as CustomEvent).detail?.href; const x = h && classify(h); if (x) show(x); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setP(null); };
    document.addEventListener('click', click, true); window.addEventListener('se:preview', on); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', click, true); window.removeEventListener('se:preview', on); document.removeEventListener('keydown', esc); };
  }, []);
  useEffect(() => { document.documentElement.toggleAttribute('data-preview-open', !!p); }, [p]);
  if (!p) return null;
  const close = () => setP(null);
  // owner (R12): "Follow, Google Maps, directions and reviews should open like the WhatsApp sheet: a bar on top to switch to
  // the others, with their logos and names". Places: directions · reviews · call. Social: Instagram · TikTok · Facebook.
  const revHref = (Array.from(document.querySelectorAll('a[href]')) as HTMLAnchorElement[]).find((a) => /google/i.test(a.href) && /review/i.test(a.href + a.textContent))?.href || 'https://search.google.com/local/writereview?placeid=';
  const PLACE: P[] = [{ kind: 'map', href: site.contact.mapsLink, label: 'Google Maps' }, { kind: 'review', href: revHref, label: 'Google' }, ...(p.kind === 'tel' ? [{ kind: 'tel' as Kind, href: 'tel:' + site.contact.storeTel, label: site.contact.storeTel }] : [])]; // owner (CC 24): the phone belongs to the Contact one, not the directions pop-up
  const SOCIAL: P[] = [['Instagram', 'https://instagram.com/samelectronics.uae'], ['TikTok', 'https://www.tiktok.com/@samelectronics.uae'], ['Facebook', 'https://facebook.com/samelectronics.uae']].map(([n, h]) => ({ kind: 'social' as Kind, href: h, label: 'samelectronics.uae', net: n }));
  const group = p.kind === 'social' ? SOCIAL : ['map', 'review', 'tel'].includes(p.kind) ? PLACE : null;
  const tabName = (x: P) => x.kind === 'social' ? x.net || '' : x.kind === 'map' ? 'Google Maps' : x.kind === 'review' ? t('Google reviews') : t('Call');
  const tabOn = (x: P) => x.kind === p.kind && (x.kind !== 'social' || x.net === p.net);
  const copyTxt = p.kind === 'tel' || p.kind === 'mail' ? p.label : p.href;
  const copy = async () => { try { await navigator.clipboard.writeText(copyTxt); } catch { /* */ } setCopied(true); play('success'); };
  const open = () => { play('link'); if (p.kind === 'tel' || p.kind === 'mail') location.href = p.href; else window.open(p.href, '_blank', 'noopener'); window.setTimeout(close, 250); };
  const head = { review: t('Review Sam Electronics on Google'), map: t('Directions to Sam Electronics'), tel: t('Call Sam Electronics'), mail: t('E-mail Sam Electronics'), social: p.net || '', /* R23 #18 (owner): the title is the page's network only, no username */ web: t('You are leaving Sam Electronics') }[p.kind];
  const go = { review: t('Write a review'), map: t('Open in Google Maps'), tel: t('Call now'), mail: t('Open my e-mail app'), social: t('Open') + ' ' + (p.net || ''), web: t('Open the page') }[p.kind];
  const subj = p.kind === 'mail' ? new URLSearchParams(p.href.split('?')[1] || '').get('subject') || '' : '';
  // owner (CC19-20): "directions and Google review must follow the updated contact sheet… the icons and logos aren't right".
  // Every preview now wears the contact sheet's own frame: the same tab bar, a brand-colour header with the real logo in a
  // white disc, the value with its Copy on the left, a scannable code under it, the live preview on the right, and the
  // same two buttons at the bottom. No phone tab here: the phone lives in the contact sheet.
  const logo = p.kind === 'social' ? '/icons/' + (p.net || '').toLowerCase() + '.svg' : p.kind === 'map' ? '/icons/google-maps.svg' : p.kind === 'review' ? '/assets/google/reviews-stars.webp' : ''; // owner R18 #26: Google review = the owner's Google wordmark with five stars, never the G
  const tabLogo = (x: P) => x.kind === 'social' ? '/icons/' + (x.net || '').toLowerCase() + '.svg' : x.kind === 'map' ? '/icons/google-maps.svg' : x.kind === 'review' ? '/assets/google/reviews-stars.webp' : '/icons/google.svg';
  const val = { map: { l: t('Address'), v: site.contact.address + ' · ' + site.contact.plusCode }, review: { l: t('Google reviews'), v: 'Sam Electronics · Al Murar, Deira' }, tel: { l: t('Phone'), v: p.label.replace(/^\+971(\d)(\d{3})(\d{4})$/, '+971 $1 $2 $3') }, mail: { l: t('E-mail'), v: p.label }, social: { l: p.net || t('Link'), v: '@' + p.label.replace(/^@/, '') }, web: { l: t('Link'), v: p.label } }[p.kind];
  const qrNote = { map: 'Scan for directions on your phone', review: 'Scan to write a review on your phone', tel: 'Scan to call from your phone', mail: 'Scan to open on your phone', social: 'Scan to open on your phone', web: 'Scan to open on your phone' }[p.kind];
  const known = ['Instagram', 'TikTok', 'Facebook'].includes(p.net || '');
  return (
    <div className="wc-veil ct-veil lp2-veil" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className={'cx2 lit lp2 k-' + p.kind + (p.net ? ' n-' + p.net.toLowerCase() : '')} role="dialog" aria-modal="true" aria-label={head}>
        <div className="cx2-top">
          {group ? <span className="ct-switch" role="tablist">{group.map((x) => <button key={x.kind + (x.net || '')} type="button" role="tab" data-no-sound="" aria-selected={tabOn(x)} className={'ct-swb' + (tabOn(x) ? ' on' : '')} onClick={() => { if (!tabOn(x)) { setCopied(false); setP(x); play('tab'); } }}>{x.kind === 'tel' ? <BrandLogo k="call" /> : x.kind === 'social' ? <BrandLogo k={(x.net || '').toLowerCase()} /> : <img className="lp2-ti" src={tabLogo(x)} alt="" aria-hidden="true" />}{tabName(x)}</button>)}</span> : <span />}
          <button type="button" className="cx2-x no-fx" aria-label={t('Close')} onClick={close}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </div>
        <div className="cx2-main lp2-main">
          <div className="cx2-heading">
            <span className="cx2-mark lp2-mark" aria-hidden="true">{p.kind === 'social' && known ? <BrandLogo k={(p.net || '').toLowerCase()} /> : logo ? <img src={logo} alt="" /> : p.kind === 'tel' ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg> : <i className={'ct-ic ' + (p.kind === 'mail' ? 'mail' : 'web')} />}</span>
            <h2 className="cx2-h" dir="auto">{head}</h2>
          </div>
          <div className="cx2-destination">
            <div className="cx2-val">
              <small>{val.l}</small>
              <b dir={p.kind === 'map' || p.kind === 'review' ? 'auto' : 'ltr'}>{val.v}</b>
              {subj ? <small dir="auto">{t('Subject')}: {subj}</small> : null}
              <button type="button" className="cx2-copy" data-no-sound="" onClick={copy}>{copied ? t('Copied') + ' ✓' : p.kind === 'tel' ? t('Copy number') : p.kind === 'mail' ? t('Copy address') : t('Copy link')}</button>
            </div>
          </div>
          <div className="lp2-view">
            {p.kind === 'map' ? <><svg className="lp2-street" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="260" fill="#F1F3F4" /><path d="M-10 214c60-14 120-6 170 18s120 30 250 2v40H-10z" fill="#AADAFF" /><g fill="#E6E8EB"><rect x="24" y="30" width="78" height="54" rx="4" /><rect x="128" y="24" width="96" height="40" rx="4" /><rect x="250" y="34" width="70" height="66" rx="4" /><rect x="40" y="112" width="64" height="58" rx="4" /><rect x="268" y="128" width="92" height="44" rx="4" /><rect x="150" y="150" width="70" height="30" rx="4" /></g><rect x="128" y="86" width="96" height="44" rx="4" fill="#CEEAD6" /><g stroke="#fff" strokeLinecap="round" fill="none"><path d="M-10 98h420" strokeWidth="14" /><path d="M116 -10v240" strokeWidth="12" /><path d="M238 -10l-12 220" strokeWidth="10" /><path d="M-10 190c80-10 160-6 230 0s130 2 190-8" strokeWidth="9" /><path d="M330 -10v200" strokeWidth="7" /><path d="M10 14h390" strokeWidth="6" /></g><path d="M-10 98h420" stroke="#FDE293" strokeWidth="6" /><g transform="translate(176 104)"><ellipse cx="0" cy="26" rx="8" ry="3" fill="rgba(0,0,0,.25)" /><path d="M0 26C-4 16-13 8-13-2a13 13 0 0 1 26 0C13 8 4 16 0 26z" fill="#EA4335" /><circle r="4.6" cy="-2" fill="#A50E0E" /></g></svg><iframe title="Map" src={'https://www.google.com/maps?q=' + site.contact.mapsQuery + '&z=17&output=embed'} loading="lazy" referrerPolicy="no-referrer-when-downgrade" onLoad={(e) => { const f = e.currentTarget; window.setTimeout(() => f.classList.add('ld'), 600); }} /><span className="lp2-pin"><img className="lp2-lock" src="/assets/google/maps-lockup.webp" alt="Google Maps" /><span><b>Sam Electronics</b><small>Al Murar, Deira</small></span></span></> : null}
            {p.kind === 'review' ? <span className="lp2-revs"><img className="lp2-rlock" src="/assets/google/reviews-stars.webp" alt="Google Reviews" /><span className="lp2-rate"><b>{RATING}</b><span className="st" aria-hidden="true">★★★★★</span><small>{COUNT} {t('Google reviews')}</small></span><span className="lp2-rlist">{REVIEWS.filter((r) => r[0] && r[0].length > 40).slice(0, 4).map(([txt, who, when]) => <span key={who} className="lp2-rc"><span className="lp2-rh"><i aria-hidden="true">{who.slice(0, 1).toUpperCase()}</i><span><b>{who}</b><small><em aria-hidden="true">★★★★★</em> {when}</small></span></span><q dir="auto">{txt}</q></span>)}</span></span> : null}
            {p.kind === 'tel' ? <span className="lp2-big" dir="ltr">{val.v}</span> : null}
            {p.kind === 'mail' ? <span className="lp2-mail"><small>{t('Write with')}</small>{MAILERS.map(([n, logo, url]) => <a key={n} className="lp2-mt" href={url(p.label, subj)} target={logo === 'mail-app' ? undefined : '_blank'} rel="noopener noreferrer" data-direct="" onClick={() => { play('link'); window.setTimeout(close, 250); }}><img src={'/assets/mail/' + logo + '.webp'} alt="" aria-hidden="true" /><b>{t(n)}</b><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></a>)}</span> : null}
            {p.kind === 'social' || p.kind === 'web' ? <span className="lp2-prof">{known ? <BrandLogo k={(p.net || '').toLowerCase()} className="lp2-pnet" /> : <i className="lp2-pweb" aria-hidden="true">{(p.net || p.label).slice(0, 1).toUpperCase()}</i>}<span className="lp2-pava"><img src="/assets/se-logo-128.webp" alt="" aria-hidden="true" /></span><b>Sam Electronics</b><small dir="ltr">{p.href.replace(/^https?:\/\//, '').replace(/^www\./, '').slice(0, 48)}</small></span> : null}
          </div>
          <div className="cx2-qr"><span className="cx2-qrw"><QrCode text={p.href} logo={p.kind === 'social' && known ? <BrandLogo k={(p.net || '').toLowerCase()} /> : p.kind === 'map' ? <img src="/icons/google-maps.svg" alt="" /> : p.kind === 'review' ? <img src="/icons/google.svg" alt="" /> /* R36 E8: the Google Reviews code carries Google's G, not the website-chat icon */ : <BrandLogo k="web" />} /></span><small>{t(qrNote)}</small></div>
        </div>
        <div className="cx2-acts">
          <button type="button" className="cx2-b" data-no-sound="" onClick={copy}>{copied ? t('Copied') + ' ✓' : p.kind === 'tel' ? t('Copy number') : p.kind === 'mail' ? t('Copy address') : t('Copy link')}</button>
          <button type="button" className="cx2-b go" data-no-sound="" onClick={open}>{go} <span aria-hidden="true">↗</span></button>
        </div>
      </div>
    </div>
  );
}
