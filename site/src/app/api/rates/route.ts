// R25 #10 (owner: "the conversion number looks random: use the real rates, updated once a month, keep it lean").
// The European Central Bank's published reference rates (via frankfurter.dev, free, no key), fetched by the SERVER at most
// once a month and served from the cache to every visitor: no per-visitor call to an outside service. If the service is
// down, the last good answer (or the fixed fallback) stands.
import { NextResponse } from 'next/server';
export const revalidate = 2592000; // 30 days
const FALLBACK = { USD: 0.2723, EUR: 0.251, date: '' };
export async function GET() {
  let r = FALLBACK;
  try {
    const j = await fetch('https://api.frankfurter.dev/v1/latest?base=AED&symbols=USD,EUR', { next: { revalidate } }).then((x) => (x.ok ? x.json() : null));
    if (j && j.rates && j.rates.USD && j.rates.EUR) r = { USD: j.rates.USD, EUR: j.rates.EUR, date: j.date || '' };
  } catch { /* fallback */ }
  return NextResponse.json(r, { headers: { 'Cache-Control': 'public, s-maxage=2592000, stale-while-revalidate=86400' } });
}
