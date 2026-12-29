'use client';
// R32 (owner): phone and tablet users holding the device upright get one Samsoom notice, the same card as the Wi-Fi
// ones (Samsoom in his circle, the small badge circle at the bottom right, here a phone turning sideways): turn the
// device sideways for the full laptop layout. It comes ~4 s after the welcome, the language choice and the tour are
// over and nothing else is open; once per visit; it leaves by itself, on ×, or as soon as the device is turned.
import React, { useEffect, useState } from 'react';
import SysNote from '@/components/site/SysNote';

const T = (s: string) => { const w = window as unknown as { seI18n?: { t: (x: string) => string } }; return w.seI18n ? w.seI18n.t(s) : s; };
const busy = () => !!document.querySelector('.st-veil, .st-walk, .st-menu, .wc-veil, [aria-modal="true"], .ckn, .sgp-veil, .sc2-veil, .st-offer2, .sn2, [role="dialog"]') || document.hidden;
const upright = () => window.matchMedia('(orientation: portrait) and (max-width: 1239px)').matches && window.matchMedia('(pointer: coarse)').matches;
const ls = (k: string) => { try { return localStorage.getItem(k); } catch { return '1'; } };
const ss = (k: string, v?: string) => { try { if (v != null) sessionStorage.setItem(k, v); return sessionStorage.getItem(k); } catch { return '1'; } };

export default function RotateNotice() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (ss('se-rot-seen')) return;
    let calm = 0, iv = 0;
    // every second: the welcome, language and tour must be done, the device upright and nothing else open, for 4 s in a row
    iv = window.setInterval(() => {
      const ready = !!ls('se-booted') && !!ls('se-lang-asked') && !!ls('se-tour2') && upright() && !busy();
      calm = ready ? calm + 1 : 0;
      if (calm >= 4) { window.clearInterval(iv); ss('se-rot-seen', '1'); setOn(true); }
    }, 1000);
    const turn = () => { if (!upright()) setOn(false); };
    window.addEventListener('resize', turn); window.addEventListener('orientationchange', turn);
    return () => { window.clearInterval(iv); window.removeEventListener('resize', turn); window.removeEventListener('orientationchange', turn); };
  }, []);
  if (!on) return null;
  // Samsoom suggests, he does not order: a tip, and upright stays fine
  const tab = Math.min(window.innerWidth, window.innerHeight) > 720;
  return <SysNote tone="info" icon="rotate" sam={{ mood: 'idle' }} kicker={T('TIP')} title={T('Samsoom’s tip')} text={T(tab ? 'For the full layout, try your tablet sideways. Upright works fine too.' : 'For the full layout, try your phone sideways. Upright works fine too.')} onClose={() => setOn(false)} ms={10000} snd="none" />;
}
