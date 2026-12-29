'use client';
// R9 · the visitor's controls, on every page:
//  · the cookie banner on the first visit (Accept all · Deny all · Choose), with the four friendly categories
//  · one Settings panel (event 'se:settings'): sound effects (on/off, volume, pack, preview), privacy choices, display
//    currency and a language shortcut
//  · the site's click sounds: every button and link gives a quiet blip; actions name their own sound with data-sound
//    ("add", "next", "back", "skip", "send"…); adding to the cart plays "add"
// Styles in src/styles/dc-base.css (.sc2-*).
import ChatChoice from './ChatChoice';
import OffscreenPause from './OffscreenPause';
import Toaster, { toast } from './Toaster';
import MedalWatch from '@/components/account/MedalWatch';
import { RequestPartHost } from '@/components/shop/ShareSheets';
import MouseGlow from './MouseGlow';
import CircuitFx from './CircuitFx';
import RootFlags from './RootFlags';
import BrandSelect from './BrandSelect';
import { refreshRates } from '@/lib/prefs';
import LinkPreview from './LinkPreview';
import HeaderFit from './HeaderFit';
import WaLog from './WaLog';
import CmpFull from '@/components/shop/CmpFull';
import WeChatSheet from './WeChatSheet';
import React, { useEffect, useState } from 'react';
import { prefs, setPrefs, type Currency, type Pack, type Prefs } from '@/lib/prefs';
import { play, type Snd } from '@/lib/sound';
import { installBrandSelects } from '@/lib/brandSelect';
import { formatWaUrl, setWaCustomer } from '@/lib/waFormat';
import SoundSettings from './SoundSettings';
import SitePromo from './SitePromo';
import LiveSam from '@/components/samsoom/LiveSam';
import { watchTheme } from '@/lib/theme';

const T = (s: string) => (typeof window !== 'undefined' && window.seI18n ? window.seI18n.t(s) : s);
// R10 B4: familiar phone parts, with the plain legal type and a "Read more" (what it stores, how long, why, an example)
export type Cat = { k: 'core' | 'memory' | 'signal' | 'booster'; n: string; type: string; d: string; what: string; long: string; why: string; ex: string };
export const CATS: Cat[] = [
  { k: 'core', n: 'Battery', type: 'Essential · always on', d: 'Keeps the site running: your cart, language and sign-in.', what: 'Your cart, your language, your sign-in session and these privacy choices.', long: 'Until you clear them (sign-in: until you sign out).', why: 'Without them the cart would empty and the site would forget your language on every page.', ex: 'You add a screen to the cart, open another page, and it is still there.' },
  { k: 'memory', n: 'Memory Chip', type: 'Preferences', d: 'Remembers your preferences, saved searches and recent parts.', what: 'Currency, sounds, recent searches, starred parts and your devices.', long: '12 months, or until you clear them.', why: 'So you do not have to set things up again on every visit.', ex: 'You searched "A54 battery" yesterday; today it is first in your recent searches.' },
  { k: 'signal', n: 'Diagnostics', type: 'Anonymous statistics', d: 'Anonymous visit counts that help us improve the site.', what: 'Which pages are opened and how fast they load. Never your name or contact.', long: '13 months.', why: 'To see which pages are slow or confusing and fix them.', ex: 'We notice the Repair page loads slowly on phones and make it faster.' },
  { k: 'booster', n: 'Antenna', type: 'Marketing and offers', d: 'Offers and ads that match what you look for.', what: 'The kinds of parts you look at, to show matching offers.', long: '6 months.', why: 'So the offers you see are for your phones, not random ones.', ex: 'You look at iPhone 13 screens; the next deal we show you is for that screen.' },
];

export function CatIcon({ k }: { k: Cat['k'] }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return <svg viewBox="0 0 24 24" width="22" height="22">{k === 'core' ? <><rect x="3" y="7" width="16" height="10" rx="2" {...p} /><path d="M21 10.5v3M11.5 9 9.5 12h3l-2 3" {...p} /></> : k === 'memory' ? <><rect x="6" y="6" width="12" height="12" rx="2" {...p} /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" {...p} /></> : k === 'signal' ? <><path d="M3 12h4l2-5 4 10 2-5h6" {...p} /></> : <><path d="M12 13v8M8 21h8M12 13a2 2 0 1 0 0-.01M7.5 8.5a6.4 6.4 0 0 1 9 0M4.6 5.6a10.5 10.5 0 0 1 14.8 0" {...p} /></>}</svg>;
}
/** a real-looking cookie with a bite out of it and crumbs that fall once */
// R10 (owner, 3 Nov): one calm mark, not two characters: a yellow line cookie with a bite, in a graphite circle
// R11 (owner: "the cookie icon looks orange and doesn't match"): our own colours: a yellow cookie with a bite, graphite
// chips laid out like solder points, a soft top light, sitting in a graphite disc with the logo's yellow LED ring
function CookieBite() {
  return (
    <svg className="sc2-ck" viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
      <defs>
        <radialGradient id="ckBody" cx="38%" cy="30%" r="75%"><stop offset="0" stopColor="#FFE08A" /><stop offset=".55" stopColor="#F7C032" /><stop offset="1" stopColor="#E9B12A" /></radialGradient>
      </defs>
      <path d="M24 5a19 19 0 1 0 19 19 5.4 5.4 0 0 1-6.2-5.4 5.4 5.4 0 0 1-6.3-6A5.4 5.4 0 0 1 24 5z" fill="url(#ckBody)" />
      <path d="M24 5a19 19 0 1 0 19 19" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1" strokeDasharray="3 60" strokeLinecap="round" />
      {([[17, 20, 2.3], [26, 31, 2.1], [17, 31, 1.7], [31, 24, 1.5], [23, 15, 1.4]] as const).map(([x, y, r], k) => <g key={k}><circle cx={x} cy={y} r={r} fill="#3D3E3F" /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="rgba(255,255,255,.35)" /></g>)}
      <circle className="crumb" cx="40" cy="9" r="1.6" fill="#F7C032" />
    </svg>
  );
}

function Switch({ on, set, label, locked }: { on: boolean; set?: (v: boolean) => void; label: string; locked?: boolean }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={'sc2-sw' + (on ? ' on' : '') + (locked ? ' lock' : '')} data-sound="toggle" onClick={() => !locked && set && set(!on)}><i /></button>;
}

export default function SiteControls() {
  const [p, setP] = useState<Prefs | null>(null), [banner, setBanner] = useState(false), [panel, setPanel] = useState<false | 'all' | 'privacy'>(false), [, force] = useState(0);
  const [inst, setInst] = useState<null | { prompt: () => void }>(null);
  const [draft, setDraft] = useState({ memory: true, signal: false, booster: false });
  // Samsoom's stock alerts and price watches: compare with the live catalogue once the page settles (rings the bell)
  useEffect(() => { refreshRates(); }, []);
  // The cookie banner reports its height, so the Samsoom button and the Hero films make room for it instead of sitting behind it.
  useEffect(() => {
    const h = document.documentElement;
    if (!banner || panel) { h.classList.remove('se-ck-on'); h.style.removeProperty('--se-ck-h'); return; }
    let ro: ResizeObserver | null = null;
    const raf = requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>('.sc2-banner'); if (!el) return;
      const set = () => { h.style.setProperty('--se-ck-h', Math.round(el.getBoundingClientRect().height + 16) + 'px'); h.classList.add('se-ck-on'); };
      set(); if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(set); ro.observe(el); }
    });
    return () => { cancelAnimationFrame(raf); ro && ro.disconnect(); h.classList.remove('se-ck-on'); h.style.removeProperty('--se-ck-h'); };
  }, [banner, panel]);
  useEffect(() => { const t = window.setTimeout(() => { import('@/lib/watch').then((m) => m.checkWatches()).catch(() => {}); }, 5000); return () => window.clearTimeout(t); }, []);
  useEffect(() => {
    installBrandSelects();
    const cur = prefs(); setP(cur); let iv = 0; if (!cur.consent) {
      // A4: loader → welcome/language → fully closed → only then the cookie banner. Never overlap.
      let calm = 0; iv = window.setInterval(() => {
        const tourOn = (window as unknown as { __seTourIdle?: boolean }).__seTourIdle === false && !(() => { try { return !!localStorage.getItem('se-tour2'); } catch { return true; } })();
        const busy = tourOn || !!document.querySelector('.st-walk, .st-hello') || document.documentElement.classList.contains('se-boot') || document.querySelector('.se-bootv, .st-veil, .lp, .se-net-veil, .sc2-veil, .rp-full, .vs-full');
        calm = busy ? 0 : calm + 1; if (calm >= 3) { window.clearInterval(iv); setBanner(true); }
      }, 400);
    }
    const onP = (e: Event) => setP({ ...(e as CustomEvent).detail });
    const onOpen = (e: Event) => { const d = (e as CustomEvent).detail; setPanel(d === 'privacy' ? 'privacy' : 'all'); const c = prefs().consent; setDraft(c ? { memory: c.memory, signal: c.signal, booster: c.booster } : { memory: true, signal: false, booster: false }); play('open'); };
    const onLang = () => force((n) => n + 1);
    const unTheme = watchTheme();
    // PWA: the service worker (production only) and the install offer shown in Settings
    // owner (R18: "the phone and tablet are stuck on a very old version"): the worker is fetched past every cache, checked
    // again whenever the tab comes back, and when a new one takes over the page reloads once so the visitor sees the new site
    if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
      const had = !!navigator.serviceWorker.controller; let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded) { reloaded = true; location.reload(); } });
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then((reg) => {
        reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
      }).catch(() => {});
    }
    const bip = (e: Event) => { e.preventDefault(); setInst(e as unknown as { prompt: () => void }); }; window.addEventListener('beforeinstallprompt', bip);
    // every click gives its own quiet sound (buttons and links; the element can name one with data-sound)
    // R16 rule 11 (owner: "the sounds take time before playing"): with a mouse or pen the sound plays the moment the
    // button is PRESSED, not when it is released; touch keeps the click (a finger that starts a scroll must stay silent)
    let pressed: Element | null = null, pressedAt = 0;
    const press = (e: PointerEvent) => { if (e.pointerType === 'touch' || e.button !== 0) return; const el = (e.target as Element | null)?.closest?.('button, a, [role="button"], [role="tab"], [role="option"]'); if (!el) return; pressed = el; pressedAt = performance.now(); click(e as unknown as MouseEvent, true); };
    const click = (e: MouseEvent, early = false) => { const el = (e.target as Element | null)?.closest?.('button, a, [role="button"], [role="tab"], [role="option"]') as HTMLElement | null; if (!el || el.closest('[data-no-sound]')) return;
      if (!early && el === pressed && performance.now() - pressedAt < 1500) { pressed = null; return; } // already played on press
      const s = (el.closest('[data-sound]') as HTMLElement | null)?.dataset.sound as Snd | undefined;
      // owner (16 Nov): one family, each function its own touch
      const lbl = ((el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('title') || '') + ' ' + el.className.toString() + ' ' + (el.dataset.en || '')).toLowerCase(), txt = (el.textContent || '').trim();
      // owner (18 Nov): closing has its own tone (a soft falling pair), not the same click as opening
      const isClose = /(^|[\s_-])(close|dismiss|cancel|x-btn|xbtn|sn-x|cls)([\s_-]|$)|\bclose\b|إغلاق/.test(lbl) || /^[×✕✖]$/.test(txt) || !!el.closest('[data-close]');
      const auto: Snd = isClose ? 'close' : el.closest('.nb, [aria-label*="otification"]') ? 'bell' : el.closest('[data-tour="cart"]') ? 'cart' : el.closest('[data-tour="menu"], .se-lm-btn') ? 'menu' : el.getAttribute('role') === 'tab' ? 'tab' : el.tagName === 'A' ? 'link' : 'click';
      play(s || auto); };
    // R11b: every WhatsApp message a visitor starts from the website is also saved in the Control Room inbox (topic
    // "WhatsApp"), with the page it came from, so the team keeps each customer's requests and history in one place
    const waLog = (e: MouseEvent) => { const a = (e.target as Element | null)?.closest?.('a[href*="wa.me/"]') as HTMLAnchorElement | null; if (!a || location.pathname.startsWith('/staff')) return;
      try { a.href = formatWaUrl(a.href); /* R12: neat, laid-out message; the contact sheet logs the tap to the inbox once */ } catch { /* */ } };
    document.addEventListener('click', waLog, true);
    // R12: messages opened from code (cart orders, forms) are laid out too, and the signed-in customer is named in them
    const W = window as unknown as { __seWaOpen?: boolean }; if (!W.__seWaOpen) { W.__seWaOpen = true; const op = window.open.bind(window); window.open = ((url?: string | URL, ...rest: unknown[]) => op(typeof url === 'string' && !location.pathname.startsWith('/staff') ? formatWaUrl(url) : url, ...(rest as [string?, string?]))) as typeof window.open; }
    let signed = false; try { signed = Object.keys(localStorage).some((k) => /^sb-.*-auth-token$/.test(k)) || /"session":"[^"]/.test(localStorage.getItem('se-db') || ''); } catch { /* */ }
    if (signed) import('@/lib/backend').then(async ({ backend }) => { const me = await backend.me().catch(() => null); setWaCustomer(me ? { name: me.name, email: me.email, phone: (me as { phone?: string }).phone } : null); }).catch(() => {});
    const cart = () => play('add');
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setPanel(false); }; document.addEventListener('keydown', esc);
    window.addEventListener('se:prefs', onP); window.addEventListener('se:settings', onOpen); window.addEventListener('se:lang', onLang); document.addEventListener('click', click as (e: MouseEvent) => void, true); document.addEventListener('pointerdown', press, true); window.addEventListener('se:cart', cart);
    return () => { unTheme(); window.clearInterval(iv); window.removeEventListener('se:prefs', onP); window.removeEventListener('se:settings', onOpen); window.removeEventListener('se:lang', onLang); document.removeEventListener('click', click as (e: MouseEvent) => void, true); document.removeEventListener('pointerdown', press, true); document.removeEventListener('click', waLog, true); window.removeEventListener('se:cart', cart); window.removeEventListener('beforeinstallprompt', bip); document.removeEventListener('keydown', esc); };
  }, []);
  if (!p) return null;
  const save = (c: { memory: boolean; signal: boolean; booster: boolean }) => { setPrefs({ consent: { ...c, at: Date.now() } }); setBanner(false); };
  const snd = p.sound;
  return (
    <>
      <SitePromo />
      <WeChatSheet />
      <ChatChoice />
      <OffscreenPause />
      <Toaster />
      <WaLog />
      <MedalWatch />
      <RequestPartHost />
      <MouseGlow />
      <CircuitFx />
      <RootFlags />
      <BrandSelect />
      <LinkPreview />
      <HeaderFit />
      <CmpFull />
      {banner && !panel ? (
        <div className="sc2-banner" role="dialog" aria-label={T('Your privacy, your choice')}>
          <span className="sc2-cookie" aria-hidden="true"><CookieBite /></span>
          <div className="sc2-btxt"><b>{T('Your privacy, your choice')}</b><span>{T('We use a few small files to make the site work. Pick what you allow.')} <a href="/cookies">{T('Cookies')}</a></span></div>
          <div className="sc2-bacts">
            <button type="button" className="st-btn st-grey" onClick={() => save({ memory: false, signal: false, booster: false })}>{T('Deny all')}</button>
            <button type="button" className="st-btn st-dark" onClick={() => window.dispatchEvent(new CustomEvent('se:settings', { detail: 'privacy' }))}>{T('Customize')}</button>{/* R36 E7 (owner: "'Choose': is that really the best?"): the usual consent wording, the button opens the per-kind switches */}
            <button type="button" className="st-btn st-go" data-sound="success" onClick={() => save({ memory: true, signal: true, booster: true })}>{T('Accept all')}</button>
          </div>
        </div>
      ) : null}
      {panel ? (
        <div className="sc2-veil" onClick={(e) => { if (e.target === e.currentTarget) { setPanel(false); play('close'); } }}>
          <div className="sc2-panel" role="dialog" aria-modal="true" aria-label={T('Settings')}>
            <header><b>{T('Settings')}</b><button type="button" className="st-x" data-sound="close" onClick={() => setPanel(false)}>{T('Close')} ✕</button></header>
            {panel === 'all' ? (
              <section>
                <h4>{T('Sound effects')}</h4>
                <SoundSettings currency={false} />
              </section>
            ) : null}
            <section>
              <h4 className="sc2-h4"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z" /></svg>{T('Your privacy, your choice')}<em className="sc2-sum">{1 + (draft.memory ? 1 : 0) + (draft.signal ? 1 : 0) + (draft.booster ? 1 : 0)} / 4 {T('on')}</em></h4>
              {CATS.map((c) => (
                <details key={c.k} className="sc2-cat sc2-cat2">
                  <summary>
                    <span className="sc2-cic" aria-hidden="true"><CatIcon k={c.k} /></span>
                    <span className="sc2-ct"><b>{T(c.n)}</b><em>{T(c.type)}</em><small>{T(c.d)}</small><u>{T('Read more')}</u></span>
                    <span onClick={(e) => e.preventDefault()}>{c.k === 'core' ? <Switch on locked label={T(c.n)} /> : <Switch on={draft[c.k as 'memory']} label={T(c.n)} set={(v) => setDraft({ ...draft, [c.k]: v })} />}</span>
                  </summary>
                  <dl><dt>{T('What it stores')}</dt><dd>{T(c.what)}</dd><dt>{T('How long')}</dt><dd>{T(c.long)}</dd><dt>{T('Why')}</dt><dd>{T(c.why)}</dd><dt>{T('Example')}</dt><dd>{T(c.ex)}</dd></dl>
                </details>
              ))}
              <a className="sc2-more" href="/cookies">{T('The full cookies page')} →</a>
              <div className="sc2-pacts"><button type="button" className="st-btn st-grey" onClick={() => { save({ memory: false, signal: false, booster: false }); setPanel(false); toast(T('Saved: only essential files are on'), 'off'); }}>{T('Deny all')}</button><button type="button" className="st-btn st-go" data-sound="success" onClick={() => { save(draft); setPanel(false); toast(T('Your choice is saved')); }}>{T('Save my choice')}</button></div>
            </section>
            {panel === 'all' ? (
              <section>
                <h4>{T('Price')}</h4>
                <div className="sc2-row"><span>AED · USD · EUR</span><span className="sc2-seg">{(['AED', 'USD', 'EUR'] as Currency[]).map((c) => <button key={c} type="button" className={p.currency === c ? 'on' : ''} onClick={() => { setPrefs({ currency: c }); window.dispatchEvent(new CustomEvent('se:catalog')); }}>{c}</button>)}</span></div>
                <div className="sc2-row"><span>{T('Language')}</span><button type="button" className="st-btn st-dark sc2-small" onClick={() => { setPanel(false); (window as unknown as { seTour?: () => void }).seTour?.(); }}>{T('Change language')}</button></div>
                <div className="sc2-row"><span>{T('More settings')}</span><a className="st-btn st-go sc2-small" href="/account#profile">{T('Open My Bench')}</a></div>
                {inst ? <div className="sc2-row"><span>{T('Install the app')}</span><button type="button" className="st-btn st-go sc2-small" onClick={() => { inst.prompt(); setInst(null); }}>{T('Install')}</button></div> : null}
              </section>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
