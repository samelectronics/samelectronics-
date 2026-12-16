'use client';
// R9 · the visitor's own settings on this device, in one place: cookie choices (with friendly names), sound effects and
// the display currency. Stored in localStorage ('se-prefs'); every change fires 'se:prefs'.
//   Core Circuit  · needed for the cart, language and sign-in (always on)
//   Memory Chip   · remembers preferences, saved and recent searches, recently viewed parts
//   Signal Meter  · anonymous visit counts (only once an analytics tool is connected)
//   Booster       · offers and ads that match what you look at
export type Currency = 'AED' | 'USD' | 'EUR';
export type Pack = 'classic' | 'soft' | 'studio';
export type Voice = 'cute' | 'deep' | 'robot';
export type Prefs = { consent: { memory: boolean; signal: boolean; booster: boolean; at: number } | null; sound: { on: boolean; vol: number; pack: Pack; talk?: boolean; voice?: Voice; keys?: boolean }; currency: Currency };
const KEY = 'se-prefs';
const DEF: Prefs = { consent: null, sound: { on: true, vol: 0.35, pack: 'classic', talk: true, voice: 'cute', keys: true }, currency: 'AED' };
// sample rates; the Control Room sets the real ones (Settings › currencies)
export const RATES: Record<Currency, number> = { AED: 1, USD: 0.2723, EUR: 0.2510 };
let cur: Prefs | null = null;
export function prefs(): Prefs {
  if (cur) return cur;
  if (typeof window === 'undefined') return DEF;
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); cur = v ? { ...DEF, ...v, sound: { ...DEF.sound, ...(v.sound || {}) } } : { ...DEF }; } catch { cur = { ...DEF }; }
  return cur!;
}
export function setPrefs(p: Partial<Prefs>) {
  cur = { ...prefs(), ...p };
  try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent('se:prefs', { detail: cur }));
}
/** May this kind of data be kept? Core is always allowed; the rest only after the visitor said yes. */
export const allowed = (k: 'memory' | 'signal' | 'booster') => !!prefs().consent?.[k];

/**
 * R16 · live rates (owner: "AED and Euros for now with live conversion rates, is that possible?"). The fixed rates above stay as the fallback.
 * One request to the European Central Bank's published daily rates (frankfurter.dev, free, no key) fetched at most every 12 hours, remembered in
 * this browser; when it answers, RATES is updated in place and 'se:prefs' fires so every visible price redraws. If the network or the service
 * is unavailable nothing changes. The date of the rates is kept for the small "rates of <date>" note.
 */
export const ratesInfo: { date: string; live: boolean } = { date: '', live: false };
export function refreshRates() {
  if (typeof window === 'undefined') return;
  const K = 'se-rates', now = Date.now();
  const apply = (r: { AED?: number; USD?: number; EUR?: number; date?: string }) => {
    if (!r || !r.USD || !r.EUR) return; RATES.USD = r.USD; RATES.EUR = r.EUR; ratesInfo.date = r.date || ''; ratesInfo.live = true;
    window.dispatchEvent(new CustomEvent('se:prefs', { detail: prefs() }));
  };
  try { const c = JSON.parse(localStorage.getItem(K) || 'null'); if (c && now - c.at < 12 * 36e5) { apply(c.r); return; } } catch { /* */ }
  fetch('https://api.frankfurter.dev/v1/latest?base=AED&symbols=USD,EUR').then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j || !j.rates) return; const r = { USD: j.rates.USD, EUR: j.rates.EUR, date: j.date };
    try { localStorage.setItem(K, JSON.stringify({ at: now, r })); } catch { /* */ } apply(r);
  }).catch(() => { /* offline: the fixed rates stand */ });
}
