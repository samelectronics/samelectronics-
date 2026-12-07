'use client';
// Page headers (owner, 16 Nov: "techy, readable, our own idea").
//  · Slam-in title (18 Nov, replaces the scan reveal).
//  · Live readout: a slim instrument line under the title with real, live numbers: Deira time (ticking), the shop's open
//    status, the parts online (counting up) and one true fact for that page.
import React, { useEffect, useState } from 'react';
import { shopStatus } from '@/lib/shopStatus';
import { facts } from '@/content/facts';
import { products } from '@/lib/catalog';

const tr = (s: string) => (typeof window !== 'undefined' && (window as unknown as { seI18n?: { t: (x: string) => string } }).seI18n?.t(s)) || s;

// owner (18 Nov): "cancel that cheap entry where a straight LED line runs across the header and then everything appears".
// No scan line any more. The title slams in word by word like the teardown ads (big and blurred → sharp, with a small
// impact shake); the yellow line keeps a light running inside its letters and flickers once when it lands.
export function HeroTitle({ a, b, className = 'sp-h1' }: { a: string; b?: string; className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setOn(true), 60); return () => window.clearTimeout(t); }, []);
  const words = (t: string, off: number) => t.split(/\s+/).filter(Boolean).map((w, k) => <span key={k} className="ht4-w" style={{ ['--i' as string]: off + k } as React.CSSProperties}><span>{w}</span></span>);
  const na = a.split(/\s+/).filter(Boolean).length;
  return (
    <h1 className={className + ' ht4' + (on ? ' on' : '')} aria-label={a + (b ? ' ' + b : '')}>
      <span className="ht4-l a" aria-hidden="true">{words(a, 0)}</span>
      {b ? <span className="ht4-l b" aria-hidden="true" data-t={b}>{words(b, na)}</span> : null}
    </h1>
  );
}

/** (the old scanning light is gone; kept as an empty export so pages that place it need no change) */
export function HeroBack(_: { word: string }) { return null; }

const EXTRA: Record<string, string> = {
  repair: 'WARRANTY ON EVERY FIX', wholesale: 'TRADE PRICE ON EVERY PART', worldwide: 'SHIPS EVERY WEEK', membership: 'AED 1 = 1 POINT',
  contact: 'WHATSAPP · WECHAT · CALL', brands: 'EVERY GRADE, EVERY BRAND', shop: 'TESTED BEFORE IT SHIPS', deals: 'NEW STOCK EVERY WEEK', story: 'SAME FAMILY, SAME STREET',
};

// R16 (owner, doc 2: "DO NOT INCLUDE THAT UGLY BAR WITH TIME AND STUFF, we have the bar showing the timing and everything"):
// the page headers no longer carry a clock / open-status / parts-online strip. The export stays so pages that place it need no change.
export function HeroReadout() { return null; }
