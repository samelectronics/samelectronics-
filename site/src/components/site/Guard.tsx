'use client';
// Owner (17 Nov):
//  1. VPN: if the connection's time zone and the device's clock disagree by 2 hours or more, the visitor is most likely on
//     a VPN. Samsoom pops in, blows his whistle and tells them (once per visit). Travellers can carry on with one tap.
//  2. Screenshots: browsers can only see the screenshot keys on computers (Print Screen, ⌘⇧3/4/5, Win+Shift+S), not
//     the phone buttons. When we see one, a copyright notice appears and the team gets a note in the inbox (at most
//     one a minute). Works on the website and in the Control Room.
import { flushSync } from 'react-dom';
import React, { useEffect, useState } from 'react';
import { isEmbed } from '@/lib/embed';
import { prefs } from '@/lib/prefs';
import SysNote from './SysNote';
import LiveSam from '@/components/samsoom/LiveSam';
import { logWarning } from '@/lib/warnings';

const tr = (s: string) => (typeof window !== 'undefined' && (window as unknown as { seI18n?: { t: (x: string) => string } }).seI18n?.t(s)) || s;

/** R16: the VPN notice's sound, the site's polite "attention" chime (it was a referee's whistle). Follows Sounds on/off. */
function whistle() {
  if (prefs().sound.on) import('@/lib/sound').then((m) => m.play('notice', true)).catch(() => {});
}

const TERMS_V = 1;
const readOk = (): { ref: string; at: number } | null => { try { const v = JSON.parse(localStorage.getItem('se-shot-ok') || 'null'); return v && v.ref && v.tv === TERMS_V ? v : null; } catch { return null; } };
export default function Guard() {
  const [vpn, setVpn] = useState(false), [shot, setShot] = useState(false), [terms, setTerms] = useState(false), [agree, setAgree] = useState(false);
  // owner (18 Nov night): screenshots can be allowed once the visitor agrees to the terms; from then on the page carries a
  // faint watermark (© Sam Electronics, all rights reserved, the date and the agreement number) on every screenshot
  const [wm, setWm] = useState<{ ref: string; at: number } | null>(null), [refId, setRefId] = useState('');
  const [now, setNow] = useState('');
  useEffect(() => { import('@/lib/ids').then((m) => setRefId(m.customerId())).catch(() => {}); const tick = () => setNow(new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })); tick(); const iv = window.setInterval(tick, 30000); return () => window.clearInterval(iv); }, []);
  useEffect(() => { const v = readOk(); if (v) setWm(v); }, []);
  useEffect(() => { const id = window.setTimeout(() => { import('@/i18n/lang').then((m) => m.markHydrated()); }, 0); return () => window.clearTimeout(id); }, []);
  // owner (R10): the agreement lasts 10 minutes; after that the next screenshot asks for it again (one tap)
  // owner (R12): "once they agreed they should never get that notice again, unless we changed our terms". The agreement is
  // kept on the device and tied to the terms version (TERMS_V); bump TERMS_V when the screenshot terms change.
  const okNow = () => !!readOk();
  const allow = () => { const ref = 'SC-' + Date.now().toString(36).toUpperCase().slice(-6); const v = { ref, at: Date.now() }; try { localStorage.setItem('se-shot-ok', JSON.stringify({ ...v, tv: TERMS_V })); } catch { /* */ } setWm(v); setTerms(false); setAgree(false); logWarning('screenshot', 'screenshot terms accepted · agreement ' + ref); import('./Toaster').then((m) => m.toast(tr('Screenshots allowed. Each one carries our watermark.'))).catch(() => {}); };
  useEffect(() => {
    if (isEmbed()) return;
    // 1. VPN check (owner, 19 Nov: "not detected, not instantly and not even after a long wait"). It runs ~1s after load,
    //    again whenever the visitor comes back to the tab, the network changes or the connection returns, and every 10s, so switching a VPN
    //    on mid-visit is caught too. Any real gap of an hour or more between the connection's time zone and the device's
    //    clock counts. One notice per detected location; "I am travelling" silences it for the visit. Never in the Control Room.
    let vpnTimer = 0, busy = false, tzcc: Record<string, string> | null = null;
    // R22 #18: the public address the browser's WebRTC route reports (via a public STUN server). Read once, re-read on network change.
    let rtcIp = '', splitN = 0; const rtcSet = new Set<string>(); /* R23: a different route must show on two checks in a row */
    const readRtc = () => { try { const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }); pc.createDataChannel('x');
      pc.onicecandidate = (e) => { const c = e.candidate && e.candidate.candidate; if (!c) return; const m = c.match(/ ([0-9a-f.:]+) \d+ typ srflx/i); if (m) { rtcSet.add(m[1]); rtcIp = [...rtcSet].join(','); } };
      pc.createOffer().then((o) => pc.setLocalDescription(o)).catch(() => pc.close()); window.setTimeout(() => { try { pc.close(); } catch { /* */ } }, 4000); } catch { /* WebRTC off or blocked */ } };
    readRtc(); (navigator as Navigator & { connection?: EventTarget }).connection?.addEventListener?.('change', () => { rtcSet.clear(); rtcIp = ''; readRtc(); }); window.addEventListener('online', () => { rtcSet.clear(); rtcIp = ''; readRtc(); });
    import('@/lib/tzcc').then((m) => { tzcc = m.TZ_CC; }).catch(() => {});
    const offAt = (tz: string) => { try { const v = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(new Date()).find((x) => x.type === 'timeZoneName')?.value || ''; if (v === 'GMT') return 0; const m = v.match(/GMT([+-]\d+)(?::(\d+))?/); return m ? +m[1] + (m[2] ? Math.sign(+m[1]) * +m[2] / 60 : 0) : null; } catch { return null; } };
    const check = () => {
      if (busy || location.pathname.startsWith('/staff') || document.visibilityState === 'hidden') return;
      let quiet = false; try { quiet = sessionStorage.getItem('se-vpn-ok') === '1'; } catch { /* */ } if (quiet) return;
      busy = true;
      fetch('/api/geo' + (rtcIp ? '?r=' + encodeURIComponent(rtcIp) : ''), { cache: 'no-store' }).then((r) => r.json()).then((g: { tz: string | null; cc?: string | null; net?: string | null; split?: boolean | null }) => {
        if (!g) return;
        // R22 #18: the browser's own route reports a different public address than the page's: a VPN / proxy extension
        if (g.split) splitN++; else splitN = 0;
        // R24 #1 (owner on an iPhone, no VPN: "Samsoom still greets me with a VPN notice"): Safari's iCloud Private Relay also gives
        // the page a different address than the phone's own route, but it stays in the visitor's country. A different route
        // only counts when it ALSO leads to another country than the device clock's.
        const devCC0 = (() => { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return (tzcc && tzcc[z]) || ''; } catch { return ''; } })();
        // R25 #2 (owner in Spain, no VPN, greeted on entry): Windows names one zone for several countries ("Brussels, Copenhagen,
        // Madrid, Paris" all read Europe/Paris), so a different COUNTRY on the same clock proves nothing. Only a different clock counts.
        const clockGap = (() => { const o = g.tz ? offAt(g.tz) : null; return o == null ? false : Math.abs(o - -new Date().getTimezoneOffset() / 60) >= 1; })();
        // R27b (owner, on an iPhone on 5G, no VPN, still greeted on entry): on phones and tablets the carrier (roaming routes
        // through the home country, mobile address pools, iCloud Private Relay) breaks every clue except one: the connection
        // changing country mid-visit AND the clock no longer matching. On touch devices only that counts.
        const touch = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch { return false; } })();
        if (touch) { splitN = 0; let f0: { cc?: string | null } | null = null; try { f0 = JSON.parse(sessionStorage.getItem('se-net0') || 'null'); } catch { /* */ }
          if (!f0) { try { sessionStorage.setItem('se-net0', JSON.stringify({ cc: g.cc, net: g.net })); } catch { /* */ } return; }
          if (g.cc && f0.cc && g.cc !== f0.cc && clockGap) { const key = 'cc:' + g.cc; let l2 = ''; try { l2 = sessionStorage.getItem('se-vpn-tz') || ''; } catch { /* */ } if (l2 !== key) { try { sessionStorage.setItem('se-vpn-tz', key); } catch { /* */ } setVpn(true); whistle(); logWarning('vpn', 'touch: connection moved ' + f0.cc + ' → ' + g.cc + ' and the clock differs'); } }
          return; }
        if (splitN >= 2 && !(devCC0 && g.cc && devCC0 !== g.cc.toUpperCase() && clockGap)) splitN = 0;
        if (splitN >= 2) { const key = 'rtc'; let l1 = ''; try { l1 = sessionStorage.getItem('se-vpn-tz') || ''; } catch { /* */ } if (l1 !== key) { try { sessionStorage.setItem('se-vpn-tz', key); } catch { /* */ } setVpn(true); whistle(); logWarning('vpn', 'browser route and page route differ (proxy / VPN extension)'); } return; }
        if (!g.tz) return; const here = Intl.DateTimeFormat().resolvedOptions().timeZone;
        // owner (15 Dec): the moment a VPN is switched on, the connection's COUNTRY changes mid-visit: that alone is enough,
        // even when the VPN server sits in a time zone with the same clock (a neighbouring country)
        let first: { cc?: string | null; net?: string | null } | null = null; try { first = JSON.parse(sessionStorage.getItem('se-net0') || 'null'); } catch { /* */ }
        if (!first) { try { sessionStorage.setItem('se-net0', JSON.stringify({ cc: g.cc, net: g.net })); } catch { /* */ } }
        else if (g.cc && first.cc && g.cc !== first.cc) {
          const key = 'cc:' + g.cc; let last0 = ''; try { last0 = sessionStorage.getItem('se-vpn-tz') || ''; } catch { /* */ }
          if (last0 !== key) { try { sessionStorage.setItem('se-vpn-tz', key); } catch { /* */ } setVpn(true); whistle(); logWarning('vpn', 'connection moved ' + first.cc + ' → ' + g.cc + ' mid-visit'); }
          return;
        }
        // R22 (owner: "VPN not detected"): a VPN that is already on when the page opens, through a country with the same
        // clock, slipped through. The device's own time zone belongs to one country (zone.tab); a connection from another
        // country is the VPN's tell (phones and laptops set their zone automatically when you really travel)
        if (here && g.cc) {
          const devCC = tzcc && tzcc[here];
          if (devCC && devCC !== g.cc.toUpperCase() && clockGap) { // R25 #2: same clock = a neighbour on a shared Windows zone, not a VPN
            const key = 'cc0:' + g.cc; let l0 = ''; try { l0 = sessionStorage.getItem('se-vpn-tz') || ''; } catch { /* */ }
            if (l0 !== key) { try { sessionStorage.setItem('se-vpn-tz', key); } catch { /* */ } setVpn(true); whistle(); logWarning('vpn', 'connection from ' + g.cc + ' · device clock ' + here + ' (' + devCC + ')'); }
            return;
          }
        }
        if (!here || here === g.tz) return;
        const ipOff = offAt(g.tz), dev = -new Date().getTimezoneOffset() / 60; if (ipOff == null) return;
        if (Math.abs(ipOff - dev) < 1) return; // same clock, a neighbouring zone name: not a VPN
        let last = ''; try { last = sessionStorage.getItem('se-vpn-tz') || ''; } catch { /* */ } if (last === g.tz) return;
        try { sessionStorage.setItem('se-vpn-tz', g.tz); } catch { /* */ }
        setVpn(true); whistle(); logWarning('vpn', 'connection ' + g.tz + (g.cc ? ' (' + g.cc + ')' : '') + ' · device ' + here + ' · gap ' + Math.abs(ipOff - dev) + 'h');
      }).catch(() => { /* offline or not on Vercel */ }).finally(() => { busy = false; });
    };
    const vis = () => { if (document.visibilityState === 'visible') check(); };
    const nc = (navigator as unknown as { connection?: EventTarget }).connection;
    if (!location.pathname.startsWith('/staff')) {
      window.setTimeout(check, 6000); /* R27b: never on the first second of a visit */ vpnTimer = window.setInterval(check, 10000); /* every 10 s while the tab is visible (a tiny edge reply) */
      nc?.addEventListener?.('change', check);
      document.addEventListener('visibilitychange', vis); window.addEventListener('online', check); window.addEventListener('focus', check);
    }
    // 2. screenshot keys
    // owner (19 Nov): once screenshots are allowed the watermark is NOT on screen all the time; it appears only when a
    // screenshot is being taken. The moment the screenshot shortcut starts (Cmd+Shift on a Mac, Win+Shift on Windows) it
    // is already showing, before the capture key; a snipping tool taking focus shows it too. It fades after a few seconds.
    // owner (R10): the watermark must ALWAYS be on the capture. It is always in the page (allowed or not) and switches on
    // synchronously in the very first key handler (a class on <html>, no React render in between); a "hang tight" card
    // covers the page for a moment while it settles, and the warning sound always plays.
    // owner (R11): "the hang-tight card should only be a back-up, now it appears all the time and the laptop freezes on it".
    // The watermark (always in the page) switches on instantly and alone; the covering card only appears when the
    // visitor has NOT agreed to the screenshot terms (it protects the page), and it always clears itself.
    let ft = 0, ht = 0, holdAt = 0;
    const clearHold = (e?: Event) => { if (e && performance.now() - holdAt < 450) return; document.documentElement.classList.remove('shot-hold'); window.clearTimeout(ht); };
    const wmReady = () => { const f = document.querySelector('.shot-wm .foot'); return !!(f && f.textContent && /\d/.test(f.textContent)); };
    const flashWm = (hold = false) => { const h = document.documentElement; h.classList.add('shot-on'); if (hold && !wmReady()) { holdAt = performance.now(); h.classList.add('shot-hold'); window.clearTimeout(ht); ht = window.setTimeout(clearHold, 900); } window.clearTimeout(ft); ft = window.setTimeout(() => h.classList.remove('shot-on'), 5000); };
    const pre = (e: KeyboardEvent) => { if ((e.metaKey && e.shiftKey && (e.key === 'Meta' || e.key === 'Shift' || /^[345s]$/i.test(e.key))) || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') || e.key === 'PrintScreen' || e.code === 'PrintScreen') flashWm(true); };
    ['pointermove', 'focus', 'keyup'].forEach((ev) => window.addEventListener(ev, clearHold, { passive: true }));
    // owner (R11): "I took two screenshots and nothing showed". On Windows, Win+Shift+S opens the snipping tool, which takes
    // the focus before the page ever sees the S. So: the shortcut's first keys (Win/⌘ + Shift), then the page losing focus
    // within 1.5 s, IS a screenshot. A plain window switch (no shortcut keys first) never counts.
    let combo = 0;
    // owner R18 #16 ("the screenshot pop-up is really slow; it used to interrupt immediately, with the warning sound, before you
    // can even take it"): macOS keeps ⌘⇧3/4/5 for itself, so the page never sees the number key. The warning now fires the
    // instant ⌘ / Win + Shift are held together, and the sound module is loaded in advance (it used to load on the spot).
    const arm = (e: KeyboardEvent) => { if ((e.metaKey || e.key === 'Meta' || e.key === 'OS') && (e.shiftKey || e.key === 'Shift')) { combo = performance.now(); if (!e.repeat) seen(); } };
    const lost = () => { if (combo && performance.now() - combo < 1500) { combo = 0; seen(); } };
    window.addEventListener('keydown', arm, true); window.addEventListener('blur', lost);
    window.addEventListener('keydown', pre, true);
    let lastSeen = 0, snd: { play: (k: string, f?: boolean) => void } | null = null;
    import('@/lib/sound').then((m) => { snd = m as unknown as typeof snd; }).catch(() => {});
    const seen = () => {
      const now = performance.now(); if (now - lastSeen < 1500) { flashWm(true); return; } lastSeen = now; // one warning per screenshot
      flashWm(true); const agreed = okNow(); if (snd) snd.play(agreed ? 'activate' : 'warn', true); else import('@/lib/sound').then((m) => m.play(agreed ? 'activate' : 'warn', true)).catch(() => {});
      if (agreed) { logWarning('screenshot', 'screenshot taken under the screenshot terms'); return; }
      // R22 (owner: "the screenshot pop-up isn't fast enough sometimes"): painted in the same frame, not on React's next tick
      flushSync(() => setShot(true));
      logWarning('screenshot', 'keys pressed on ' + (navigator.platform || 'computer'));
    };
    const down = (e: KeyboardEvent) => { if (e.key === 'Escape') { setShot(false); setVpn(false); return; } const k = e.key.toLowerCase(); if (e.key === 'PrintScreen' || e.code === 'PrintScreen') { seen(); return; } if ((e.metaKey && e.shiftKey && ['3', '4', '5', 's'].includes(k)) || (e.ctrlKey && e.shiftKey && k === 's' && navigator.platform.startsWith('Win'))) seen(); };
    const up = (e: KeyboardEvent) => { if (e.key === 'PrintScreen' || e.code === 'PrintScreen') seen(); };
    window.addEventListener('keydown', down, true); window.addEventListener('keyup', up, true);
    return () => { window.removeEventListener('keydown', pre, true); ['pointermove', 'focus', 'keyup'].forEach((ev) => window.removeEventListener(ev, clearHold)); window.removeEventListener('keydown', arm, true); window.removeEventListener('blur', lost); window.clearTimeout(ft); window.clearTimeout(ht); window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up, true); window.clearInterval(vpnTimer); document.removeEventListener('visibilitychange', vis); window.removeEventListener('online', check); window.removeEventListener('focus', check); nc?.removeEventListener?.('change', check); };
  }, []);
  return (
    <>
      {vpn ? <SysNote tone="warn" snd="none" role="alert" sam={{ mood: 'stop', badge: 'shield' }} kicker={tr('SAMSOOM · HOLD ON')} title={tr('Hey! Is that a VPN?')} text={tr('Prices and delivery depend on where you really are. Please switch the VPN off.')} ms={20000} onClose={() => setVpn(false)}
        acts={[{ label: tr('Switch it off'), primary: true }, { label: tr("I'm travelling"), on: () => { try { sessionStorage.setItem('se-vpn-ok', '1'); } catch { /* */ } } }, { label: tr('Why am I seeing this?'), href: '/notices#vpn', link: true }]} /> : null}
      {/* R25 #5 (owner): while the copyright notice is up, the page behind is blurred, so a second device can't photograph it */}
      {shot ? <div className="shot-veil" aria-hidden="true" /> : null}
      {shot ? <SysNote tone="stop" role="alert" sam={{ mood: 'nono', badge: 'camera' }} kicker={tr('COPYRIGHT NOTICE')} title={tr('This content is protected.')} text={tr('Keeping it for yourself is fine; sharing or publishing it needs our permission.')} ms={30000} onClose={() => setShot(false)}
        acts={[{ label: tr('I understand'), primary: true }, { label: tr('Allow screenshots'), on: () => setTerms(true) }, { label: tr('Read the full notice'), href: '/notices#copyright', link: true }]} /> : null}
      {terms ? (
        <div className="sn2-veil" onClick={(e) => { if (e.target === e.currentTarget) setTerms(false); }}>
          <div className="sn2 sn2-warn shot-terms" role="dialog" aria-modal="true" aria-label={tr('Screenshot terms')}>
            <span className="sn2-sam" aria-hidden="true"><LiveSam fit size={92} pose="think" /></span><i className="sn2-sb t-warn" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.4" /></svg></i>
            <b className="sn2-h">{tr('Screenshot terms')}</b>
            {/* owner (19 Nov): a short overview; the full terms are one small yellow link away */}
            <p className="sn2-p st-sum">{tr('Screenshots are for your own use, and every one carries our watermark. Sharing or publishing them needs our permission.')} <a className="sn2-ln" href="/notices#copyright" target="_blank" rel="noopener">{tr('Read the full terms')}</a></p>
            <label className="st-agree"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>{tr('I agree to the screenshot terms')}</span></label>
            <span className="sn2-acts"><button type="button" className="sn2-b y" disabled={!agree} onClick={allow}>{tr('Allow screenshots')}</button><button type="button" className="sn2-b" onClick={() => setTerms(false)}>{tr('Cancel')}</button></span>
          </div>
        </div>
      ) : null}
      {/* always in the page; shown only while a screenshot is being taken (html.shot-on) */}
      <div className="shot-wm" aria-hidden="true" data-no-i18n="">
        <span className="tile" style={{ backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='360' height='200'><text x='20' y='110' transform='rotate(-24 180 100)' font-family='Inter,Arial' font-size='16' font-weight='700' fill='%23808080'>© Sam Electronics</text></svg>`).replace(/%2523/g, '%23')}")` }} />
        <span className="foot"><img src="/assets/se-logo-metal-128.webp" alt="" /><b>© 2003–{new Date().getFullYear()} Sam Electronics</b><span>{tr('All rights reserved')} · {tr('Captured on')} {now}</span><em>{wm ? tr('Agreement') + ' ' + wm.ref : tr('Not agreed')}</em><em>Ref {refId}</em></span>
      </div>
      <div className="shot-holdc" aria-hidden="true"><span className="shc"><span className="lg"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100" /></svg><img src="/assets/se-logo-metal-128.webp" alt="" /></span><small className="k">{tr('COPYRIGHT NOTICE')}</small><b>{tr('One second…')}</b><small>{tr('Our watermark is still loading. Try your screenshot again.')}</small><i className="bar" /></span></div>
    </>
  );
}
