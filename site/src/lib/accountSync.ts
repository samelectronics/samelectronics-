'use client';
// R34 (owner: "home, shop and Samsoom must all work with the real database"). When Supabase is connected and a customer
// is signed in, what they keep on the site follows them to any device:
//  · cart, hearts, saved for later, compare, stock alerts and My devices → table saved_items (one row per thing)
//  · Samsoom chats → table samsoom_chats (one row per chat; the chat itself is kept as JSON, photos left out)
// On sign-in the account and this browser are merged (nothing is lost on either side); after that every change made
// here is written to the account a moment later. Guests and sites without Supabase keep everything on the device only.
// Recent searches, recently viewed and named lists stay on the device (they are personal browsing, not account data).
import { get, store, type Line, type Device } from './store';
import { isEmbed } from './embed';

type Row = { kind: string; ref: string; qty: number };
type Chat = { id: string; title: string; at: number; msgs: { img?: string }[]; binAt?: number } & Record<string, unknown>;
const CHATS = 'se-chats', BIN = 'se-chats-bin';
let started = false, user: string | null = null, pushed = new Map<string, number>(), chatRows = new Map<string, string>(), pulling = false;
const key = (r: Row) => r.kind + '|' + r.ref;
const readJ = <T,>(k: string, d: T): T => { try { const v = JSON.parse(localStorage.getItem(k) || ''); return v ?? d; } catch { return d; } };

function rowsOf(): Row[] {
  const s = get(), out: Row[] = [];
  s.cart.forEach((l) => out.push({ kind: 'cart', ref: l.id, qty: l.qty }));
  s.favs.forEach((id) => out.push({ kind: 'fav', ref: id, qty: 1 }));
  s.saved.forEach((id) => out.push({ kind: 'later', ref: id, qty: 1 }));
  s.compare.forEach((id) => out.push({ kind: 'compare', ref: id, qty: 1 }));
  s.alerts.forEach((id) => out.push({ kind: 'alert', ref: id, qty: 1 }));
  s.devices.forEach((d) => out.push({ kind: 'device', ref: d.model_id, qty: 1 }));
  return out;
}
const modelName = (id: string) => ((window as unknown as { SE_DATA?: { models: { id: string; name: string }[] } }).SE_DATA?.models.find((m) => m.id === id)?.name) || id;

async function sb() { return (await (await import('./backend/supabase')).client()); }

async function pull() {
  if (!user) return; pulling = true;
  try {
    const c = await sb();
    const [{ data: items }, { data: chats }] = await Promise.all([
      c.from('saved_items').select('kind,ref,qty').eq('user_id', user),
      c.from('samsoom_chats').select('id,title,messages,updated_at').eq('user_id', user).order('updated_at', { ascending: false }).limit(30),
    ]);
    // merge saved things: the union of the account and this browser (the cart keeps the larger quantity)
    const s = get(), rows = (items || []) as Row[], of = (k: string) => rows.filter((r) => r.kind === k).map((r) => r.ref);
    const uni = (a: string[], b: string[]) => [...a, ...b.filter((x) => !a.includes(x))];
    const cart: Line[] = [...s.cart];
    rows.filter((r) => r.kind === 'cart').forEach((r) => { const ex = cart.find((l) => l.id === r.ref); if (ex) ex.qty = Math.max(ex.qty, r.qty || 1); else cart.push({ id: r.ref, qty: r.qty || 1, at: Date.now() }); });
    const devices: Device[] = [...s.devices]; of('device').forEach((m) => { if (!devices.some((d) => d.model_id === m)) devices.push({ model_id: m, name: modelName(m) }); });
    pushed = new Map(rows.map((r) => [key(r), r.qty || 1]));
    store.replace({ cart, favs: uni(s.favs, of('fav')), saved: uni(s.saved, of('later')), compare: uni(s.compare, of('compare')).slice(0, 3), alerts: uni(s.alerts, of('alert')), devices: devices.slice(-8) });
    // merge Samsoom chats: chats from the account that this browser does not have are added (unless they were binned here)
    const local = readJ<Chat[]>(CHATS, []), bin = readJ<Chat[]>(BIN, []), binned = new Set(bin.map((x) => x.id));
    chatRows = new Map();
    (chats || []).forEach((r) => { const raw = r.messages as Chat; if (!raw || typeof raw.id !== 'string' || !Array.isArray(raw.msgs) || !raw.msgs.length) return; /* only whole chats */ const ch: Chat = { ...raw, title: raw.title || (r.title as string) || 'Chat', at: raw.at || new Date(r.updated_at as string).getTime() || Date.now() }; chatRows.set(ch.id, r.id as string); if (!binned.has(ch.id) && !local.some((x) => x.id === ch.id)) local.push(ch); });
    local.sort((a, b) => (b.at || 0) - (a.at || 0));
    try { localStorage.setItem(CHATS, JSON.stringify(local.slice(0, 30))); } catch { /* */ }
    window.dispatchEvent(new CustomEvent('se:chats-sync'));
  } catch { /* offline: try again on the next change */ }
  pulling = false;
  void pushItems(); void pushChats();
}

let tI = 0, tC = 0;
async function pushItems() {
  if (!user || pulling) return;
  const want = rowsOf(), wantK = new Map(want.map((r) => [key(r), r.qty]));
  const up = want.filter((r) => pushed.get(key(r)) !== r.qty), gone = [...pushed.keys()].filter((k) => !wantK.has(k));
  if (!up.length && !gone.length) return;
  try {
    const c = await sb();
    if (up.length) { const { error } = await c.from('saved_items').upsert(up.map((r) => ({ user_id: user, ...r })), { onConflict: 'user_id,kind,ref' }); if (error) return; }
    for (const k of gone) { const [kind, ref] = k.split('|'); const { error } = await c.from('saved_items').delete().eq('user_id', user).eq('kind', kind).eq('ref', ref); if (error) return; }
    pushed = wantK;
  } catch { /* offline */ }
}
async function pushChats() {
  if (!user || pulling) return;
  const local = readJ<Chat[]>(CHATS, []), ids = new Set(local.map((x) => x.id));
  try {
    const c = await sb();
    for (const ch of local.slice(0, 30)) {
      // photos stay on the device (they are large); everything else of the chat is kept
      const body = { ...ch, msgs: (ch.msgs || []).map(({ img, ...m }) => (img ? { ...m, hadImg: true } : m)) };
      const sig = JSON.stringify(body), was = sent.get(ch.id); if (was === sig) continue;
      const rid = chatRows.get(ch.id);
      if (rid) { const { error } = await c.from('samsoom_chats').update({ title: ch.title, messages: body, updated_at: new Date(ch.at || Date.now()).toISOString() }).eq('id', rid); if (error) return; }
      else { const { data, error } = await c.from('samsoom_chats').insert({ user_id: user, title: ch.title, messages: body, updated_at: new Date(ch.at || Date.now()).toISOString() }).select('id').single(); if (error || !data) return; chatRows.set(ch.id, data.id as string); }
      sent.set(ch.id, sig);
    }
    for (const [cid, rid] of [...chatRows]) if (!ids.has(cid)) { const { error } = await c.from('samsoom_chats').delete().eq('id', rid); if (!error) { chatRows.delete(cid); sent.delete(cid); } }
  } catch { /* offline */ }
}
const sent = new Map<string, string>();

export async function startAccountSync() {
  if (started || typeof window === 'undefined' || isEmbed() /* the home page's demo iPad never touches the account */ || !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) return; started = true;
  window.addEventListener('se:store', () => { window.clearTimeout(tI); tI = window.setTimeout(pushItems, 900); });
  window.addEventListener('se:chats-w', () => { window.clearTimeout(tC); tC = window.setTimeout(pushChats, 1500); });
  try {
    const c = await sb();
    const on = (id: string | null) => { if (id === user) return; user = id; pushed = new Map(); chatRows = new Map(); sent.clear(); if (id) void pull(); };
    const { data } = await c.auth.getSession(); on(data.session?.user?.id || null);
    c.auth.onAuthStateChange((e, s) => {
      // signing out leaves nothing of the account on this device (it is all kept safely in the account)
      if (e === 'SIGNED_OUT' && user) { user = null; store.replace({ cart: [], favs: [], saved: [], compare: [], alerts: [], devices: [] }); try { localStorage.removeItem(CHATS); localStorage.removeItem(BIN); } catch { /* */ } window.dispatchEvent(new CustomEvent('se:chats-sync')); return; }
      on(s?.user?.id || null);
    });
  } catch { /* the site keeps working on the device */ }
}
