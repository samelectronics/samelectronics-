'use client';
// R6 §01 · the browser tab: "Sam Electronics - <page>" in the visitor's language. While the visitor is on another tab it
// reads "Sam Electronics - Your part is waiting" and the favicon's ring dims; both come back when they return.
import { useEffect } from 'react';

type L = 'en' | 'ar' | 'es' | 'fr' | 'fa' | 'ru' | 'hi' | 'ur';
const NAME: Record<L, string> = { en: 'Sam Electronics', ar: 'سام للإلكترونيات', es: 'Sam Electronics', fr: 'Sam Electronics', fa: 'Sam Electronics', ru: 'Sam Electronics', hi: 'Sam Electronics', ur: 'Sam Electronics' };
const WAIT: Record<L, string> = { en: 'Your part is waiting', ar: 'قطعتك بانتظارك', es: 'Tu pieza te espera', fr: 'Votre pièce vous attend', fa: 'قطعهٔ شما منتظر است', ru: 'Ваша деталь ждёт вас', hi: 'आपका पार्ट इंतज़ार कर रहा है', ur: 'آپ کا پرزہ انتظار کر رہا ہے' };

export default function TabTitle({ page, ar }: { page: string; ar: string }) {
  useEffect(() => {
    let cur: L = (['ar', 'es', 'fr', 'fa', 'ru', 'hi', 'ur'].includes(document.documentElement.lang) ? document.documentElement.lang : 'en') as L;
    const set = (e?: Event) => { const d = e && (e as CustomEvent).detail; if (d && d in NAME) cur = d; else { const L = window.seI18n && window.seI18n.lang(); cur = (L && L in NAME ? L : "en") as L; } const l = cur; document.title = NAME[l] + ' - ' + (document.hidden ? WAIT[l] : l === 'ar' ? ar : l === 'en' || !window.seI18n ? page : window.seI18n.t(page)); };
    const icons = () => [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')];
    // owner R18 #37: the icon in use is remembered each time the tab is left (not once forever), so coming back never
    // restores an old snapshot
    const dim = () => icons().forEach((l) => { if (document.hidden) { if (!l.href.includes('favicon-dim')) l.dataset.on = l.href; l.href = '/favicon-dim-32.png'; } else if (l.dataset.on) l.href = l.dataset.on; });
    const vis = () => { set(); dim(); };
    set(); const t0 = window.setTimeout(() => set(), 600); // after the language layer is up
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('se:lang', set);
    return () => { window.clearTimeout(t0); document.removeEventListener('visibilitychange', vis); window.removeEventListener('se:lang', set); };
  }, [page, ar]);
  return null;
}
