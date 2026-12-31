'use client';
// R6 §01 · the browser tab: "Sam Electronics - <page>" in the visitor's language. While the visitor is on another tab it
// swaps between "Sam Electronics – <page>" and "⚡ Your part is waiting · Sam Electronics" (R23) and the icon blinks; both settle when they return.
import { useEffect } from 'react';

type L = 'en' | 'ar' | 'es' | 'fr' | 'fa' | 'ru' | 'hi' | 'ur';
const NAME: Record<L, string> = { en: 'Sam Electronics', ar: 'سام للإلكترونيات', es: 'Sam Electronics', fr: 'Sam Electronics', fa: 'Sam Electronics', ru: 'Sam Electronics', hi: 'Sam Electronics', ur: 'Sam Electronics' };
const WAIT: Record<L, string> = { en: 'Your part is waiting', ar: 'قطعتك بانتظارك', es: 'Tu pieza te espera', fr: 'Votre pièce vous attend', fa: 'قطعهٔ شما منتظر است', ru: 'Ваша деталь ждёт вас', hi: 'आपका पार्ट इंतज़ार कर रहा है', ur: 'آپ کا پرزہ انتظار کر رہا ہے' };

export default function TabTitle({ page, ar }: { page: string; ar: string }) {
  useEffect(() => {
    let cur: L = (['ar', 'es', 'fr', 'fa', 'ru', 'hi', 'ur'].includes(document.documentElement.lang) ? document.documentElement.lang : 'en') as L;
    const set = (e?: Event) => { const d = e && (e as CustomEvent).detail; if (d && d in NAME) cur = d; else { const L = window.seI18n && window.seI18n.lang(); cur = (L && L in NAME ? L : "en") as L; } const l = cur; document.title = NAME[l] + ' – ' + here(l); };
    const here = (l: L) => (l === 'ar' ? ar : l === 'en' || !window.seI18n ? page : window.seI18n.t(page));
    // owner R20 #9: the icon no longer dims while away (lib/notes.ts makes it blink and shine instead) and the title
    // alternates between the page and "Your part is waiting" so the tab catches the eye
    let blink = 0, on = false;
    const vis = () => { set(); window.clearInterval(blink); if (document.hidden) blink = window.setInterval(() => { on = !on; const l = cur; document.title = on ? '⚡ ' + WAIT[l] + ' · ' + NAME[l] : NAME[l] + ' – ' + here(l); }, 1600); /* R23 #4: away it keeps "Sam Electronics – <where you are>" and swaps with the waiting line, one bolt emoji */ };
    set(); const t0 = window.setTimeout(() => set(), 600); // after the language layer is up
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('se:lang', set);
    return () => { window.clearTimeout(t0); window.clearInterval(blink); document.removeEventListener('visibilitychange', vis); window.removeEventListener('se:lang', set); };
  }, [page, ar]);
  return null;
}
