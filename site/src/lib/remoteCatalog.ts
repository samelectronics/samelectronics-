'use client';
// P5 · When Supabase is connected, the catalogue (products, prices, stock) is read from the database instead of the
// bundled sample file, so every change made in the Control Room shows on the site at once. Without Supabase, nothing happens.
import { invalidate } from './catalog';

let done = false;
export async function loadRemoteCatalog() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (done || !url || !key || typeof window === 'undefined') return; done = true;
  try {
    const { createClient } = await import('@supabase/supabase-js');
    const sb = createClient(url, key);
    const { data, error } = await sb.from('products_public').select('*').limit(20000);
    const w = window as unknown as { SE_DATA?: { products: unknown[]; deals: unknown[] } };
    if (error || !data || !data.length || !w.SE_DATA) return; // an empty or missing table keeps the bundled catalogue
    // R34: the database only shows trade prices to approved trade accounts. Sample products keep their sample trade
    // price (it already ships in the bundled file) so the Wholesale page's examples and calculator still work; real
    // products added by the shop keep their trade price hidden from everyone else.
    const sampleW = new Map((w.SE_DATA.products as { id: string; sample?: boolean; wholesale_price?: number }[]).filter((p) => p.sample).map((p) => [p.id, p.wholesale_price || 0]));
    w.SE_DATA.products = data.map((p) => ({ ...p, retail_price: +p.retail_price, wholesale_price: p.wholesale_price != null ? +p.wholesale_price : p.sample ? sampleW.get(p.id) || 0 : 0, badges: p.badges || [] }));
    // R34: offers come from the deals table as soon as the shop has added any (until then the sample offers stay)
    const { data: deals } = await sb.from('deals').select('id,product_id,discount,starts,ends,label');
    if (deals && deals.length) w.SE_DATA.deals = deals.map((d) => ({ ...d, starts: new Date(d.starts).getTime(), ends: new Date(d.ends).getTime() }));
    invalidate();
  } catch { /* keep the bundled catalogue */ }
}
