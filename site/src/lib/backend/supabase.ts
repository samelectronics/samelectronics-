'use client';
// P1 · The Supabase backend. Used automatically when NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set
// (Vercel → Project → Settings → Environment Variables). Tables, row-level security and triggers: supabase/schema.sql.
// Sign-up sends a real confirmation code by e-mail (Supabase Auth, "Email OTP"; SMTP through Resend — supabase/README.md).
// Staff are normal Supabase users with a row in `staff`; what they can do is enforced by the security rules, not the page.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Application, Audit, Backend, Company, Message, Order, Result, Review, Staff, StockMove, Thread, User } from './types';

// speed: the Supabase library is fetched the first time it is needed, not with every page
let sbP: Promise<SupabaseClient> | null = null;
const db = () => (sbP = sbP || import('@supabase/supabase-js').then((m) => m.createClient(process.env.NEXT_PUBLIC_SUPABASE_URL as string, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string, { auth: { persistSession: true, autoRefreshToken: true } })));
const ok = <T,>(data: T): Result<T> => ({ ok: true, data });
const no = <T,>(error: string): Result<T> => ({ ok: false, error });
const ts = (s?: string | null) => (s ? new Date(s).getTime() : 0);

// rows → app shapes
type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const toUser = (p: Row): User => ({ id: p.id, email: p.email, name: p.name || '', phone: p.phone || undefined, verified: !!p.verified, createdAt: ts(p.created_at), kind: p.kind || 'customer', tradeApproved: !!p.trade_approved, points: p.points || 0, card: p.card_kind ? { kind: p.card_kind, no: p.card_no, level: p.card_level || 0 } : null, avatar: p.avatar || undefined, country: p.country || undefined, city: p.city || undefined, lang: p.lang || undefined, contactEmail: p.contact_email || undefined });
// the server keeps the short grade code (AQ); people read the name (AAA)
type OrderLineRow = Order['lines'][number];
const gradeWord = (g: string) => (typeof window === 'undefined' ? null : (window as unknown as { SE_DATA?: { gradeNames?: Record<string, string> } }).SE_DATA?.gradeNames?.[g]) || g;
const toOrder = (o: Row): Order => ({ pending: !!o.pending, id: o.id, no: o.no || '', user: o.user_id || undefined, email: o.email || '', name: o.name || '', phone: o.phone || '', lines: Array.isArray(o.lines) ? o.lines.map((l: OrderLineRow) => ({ ...l, grade: gradeWord(l.grade) })) : [], sub: +o.sub, vat: +o.vat, ship: +o.ship, total: +o.total, delivery: o.delivery, address: o.address || undefined, country: o.country || undefined, note: o.note || undefined, status: o.status, pay: o.pay, company: o.company_id || undefined, createdAt: ts(o.created_at), history: o.history || [] });
const toStaff = (s: Row): Staff => ({ id: s.id, email: s.email, name: s.name, role: s.role, title: s.title || '', photo: s.photo || undefined, phone: s.phone || undefined, branch: s.branch || 'Dubai · Deira', active: !!s.active, perms: s.perms || [], joined: ts(s.created_at), lastSeen: ts(s.last_seen) || undefined });
const toCompany = (c: Row): Company => ({ id: c.id, owner: c.owner, name: c.name, tradeLicence: c.trade_licence || undefined, trn: c.trn || undefined, kind: c.kind, phone: c.phone || undefined, email: c.email || undefined, website: c.website || undefined, locations: c.locations || [], approved: !!c.approved, note: c.note || undefined, createdAt: ts(c.created_at) });
const uid = async () => (await (await db()).auth.getUser()).data.user?.id || null;

export const supabase: Backend = {
  mode: 'supabase',
  async me() { const id = await uid(); if (!id) return null; const { data } = await (await db()).from('profiles').select('*').eq('id', id).single(); return data ? toUser(data) : null; },
  async signUp(i) {
    const { data: su, error } = await (await db()).auth.signUp({ email: i.email.trim(), password: i.password, options: { emailRedirectTo: location.origin + '/account?verified=1', data: { name: i.name, phone: i.phone || null, kind: i.kind || 'customer' } } });
    if (error) return no(error.message);
    // Supabase answers a sign-up for an existing e-mail with a user that has no identities and sends nothing
    if (su?.user && Array.isArray(su.user.identities) && su.user.identities.length === 0) return no('already registered');
    return ok({ needsVerify: true });
  },
  async verify(email, code) { const { error } = await (await db()).auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'signup' }); if (error) return no(error.message); const u = await this.me(); return u ? ok(u) : no('Signed in, but the profile is missing.'); },
  async resend(email) { const { error } = await (await db()).auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: location.origin + '/account?verified=1' } }); return error ? no(error.message) : ok({}); },
  async signIn(email, password) { const { error } = await (await db()).auth.signInWithPassword({ email: email.trim(), password }); if (error) return no(error.message); const u = await this.me(); return u ? ok(u) : no('Profile missing.'); },
  // R35: the social sign-ins switched on in Supabase (Authentication → Sign In / Providers). The buttons appear by
  // themselves once a provider is on; nothing to change in the code.
  async socialProviders() {
    try {
      const r = await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + '/auth/v1/settings', { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string } });
      const j = (await r.json()) as { external?: Record<string, boolean> };
      return ['google', 'azure', 'facebook', 'apple'].filter((k) => j.external?.[k]);
    } catch { return []; }
  },
  async socialSignIn(provider) {
    const { error } = await (await db()).auth.signInWithOAuth({ provider: provider as 'google' | 'apple' | 'facebook' | 'azure', options: { redirectTo: location.origin + '/account', ...(provider === 'azure' ? { scopes: 'email' } : {}) } });
    return error ? no(error.message) : ok(null);
  },
  async signOut() { await (await db()).auth.signOut(); },
  async resetPassword(email) { const { error } = await (await db()).auth.resetPasswordForEmail(email.trim(), { redirectTo: location.origin + '/account?reset=1' }); return error ? no(error.message) : ok({}); },
  async updateMe(p) {
    const id = await uid(); if (!id) return no('Please sign in.');
    const { data, error } = await (await db()).from('profiles').update({ name: p.name, phone: p.phone, avatar: p.avatar, country: p.country, city: p.city, lang: p.lang, contact_email: p.contactEmail }).eq('id', id).select().single();
    return error ? no(error.message) : ok(toUser(data));
  },
  async linkCard(kind, no_) { const { data, error } = await (await db()).rpc('link_card', { p_kind: kind, p_no: no_.trim().toUpperCase() }); return error ? no(error.message) : ok(toUser(data)); },
  async companies() { const { data } = await (await db()).from('companies').select('*').order('created_at'); return (data || []).map(toCompany); },
  async saveCompany(c) {
    const id = await uid(); if (!id) return no('Please sign in.');
    const row = { owner: id, name: c.name, trade_licence: c.tradeLicence, trn: c.trn, kind: c.kind || 'repair-shop', phone: c.phone, email: c.email, website: c.website, locations: c.locations || [], note: c.note };
    const q = c.id ? (await db()).from('companies').update(row).eq('id', c.id) : (await db()).from('companies').insert(row);
    const { data, error } = await q.select().single(); return error ? no(error.message) : ok(toCompany(data));
  },
  async removeCompany(id) { await (await db()).from('companies').delete().eq('id', id); },
  async placeOrder(o) {
    // prices and VAT are re-checked on the server (function place_order) — the page's numbers are never trusted
    const { data, error } = await (await db()).rpc('place_order', { p: { lines: o.lines.map((l) => ({ id: l.id, qty: l.qty })), email: o.email, name: o.name, phone: o.phone, delivery: o.delivery, address: o.address, country: o.country, note: o.note, pay: o.pay, company_id: o.company, coupon: o.coupon || null, pending: !!o.pending } });
    return error ? no(error.message) : ok(toOrder(data));
  },
  async myOrders() { const { data } = await (await db()).from('orders').select('*').order('created_at', { ascending: false }); return (data || []).map(toOrder); },
  async reviews(product) { const { data } = await (await db()).from('reviews').select('*').eq('product_id', product).order('created_at', { ascending: false }); return (data || []).map((r: Row): Review => ({ id: r.id, product: r.product_id, user: r.user_id, name: r.name, stars: r.stars, title: r.title, text: r.text, verified: r.verified, at: ts(r.created_at) })); },
  async addReview(r) { const { data, error } = await (await db()).from('reviews').insert({ product_id: r.product, stars: r.stars, title: r.title, text: r.text }).select().single(); return error ? no(error.message) : ok({ id: data.id, product: data.product_id, user: data.user_id, name: data.name, stars: data.stars, title: data.title, text: data.text, verified: data.verified, at: ts(data.created_at) }); },
  async claimGuest() { let ids: string[] = []; try { ids = JSON.parse(localStorage.getItem('se-guest-threads') || '[]'); } catch { /* */ } if (!ids.length || !(await uid())) return 0; const { data, error } = await (await db()).rpc('claim_threads', { p_ids: ids }); if (error) return 0; try { localStorage.removeItem('se-guest-threads'); } catch { /* */ } return Number(data) || 0; },
  async threads() { const { data } = await (await db()).from('threads').select('*').order('updated_at', { ascending: false }); return (data || []).map((t: Row): Thread => ({ id: t.id, user: t.user_id || undefined, name: t.name || 'Visitor', email: t.email || undefined, topic: t.topic || 'Website chat', status: t.status, at: ts(t.updated_at), last: t.last || '', unread: t.unread || 0, assigned: t.assigned || undefined })); },
  async messages(thread) { const { data } = await (await db()).from('messages').select('*').eq('thread_id', thread).order('created_at'); return (data || []).map((m: Row): Message => ({ id: m.id, thread: m.thread_id, from: m.sender, name: m.name, text: m.text, at: ts(m.created_at), read: m.read })); },
  async send(i) { const { data, error } = await (await db()).rpc('send_message', { p_thread: i.thread || null, p_name: i.name, p_email: i.email || null, p_topic: i.topic || 'Website chat', p_text: i.text, p_from: i.from || 'visitor' }); return error ? no(error.message) : ok({ thread: data as string }); },
  async apply(a) { const id = crypto.randomUUID(); /* visitors may insert but not read applications (RLS), so no .select() */ const { error } = await (await db()).from('applications').insert({ id, type: a.type, name: a.name, email: a.email, phone: a.phone, data: a.data }); return error ? no(error.message) : ok({ ...a, id, status: 'new', at: Date.now() } as Application); },
  async staffMe() { const id = await uid(); if (!id) return null; const { data } = await (await db()).from('staff').select('*').eq('id', id).maybeSingle(); return data ? toStaff(data) : null; },
  async staffSignIn(email, password) { const { error } = await (await db()).auth.signInWithPassword({ email: email.trim(), password }); if (error) return no(error.message); await (await db()).rpc('claim_staff_invite').then(() => 0, () => 0); /* R10 S5: an invited, confirmed e-mail becomes staff here */ const s = await this.staffMe(); if (!s || !s.active) { await (await db()).auth.signOut(); return no('This account is not a staff account.'); } await (await db()).from('staff').update({ last_seen: new Date().toISOString() }).eq('id', s.id); return ok(s); },
  async staffSignOut() { await (await db()).auth.signOut(); },
  async staffList() { const { data } = await (await db()).from('staff').select('*').order('created_at'); return (data || []).map(toStaff); },
  async saveStaff(s) { const me = await uid(); if (s.id && s.id === me) { const { data, error } = await (await db()).from('staff').update({ name: s.name, title: s.title, phone: s.phone, photo: s.photo }).eq('id', me).select().single(); if (!error) return ok(toStaff(data)); } const { data, error } = await (await db()).rpc('save_staff', { p: s }); return error ? no(error.message) : ok(toStaff(data)); },
  async allOrders() { const { data } = await (await db()).from('orders').select('*').order('created_at', { ascending: false }).limit(500); return (data || []).map(toOrder); },
  async setOrderStatus(id, status) { const { data, error } = await (await db()).rpc('set_order_status', { p_id: id, p_status: status }); return error ? no(error.message) : ok(toOrder(data)); },
  async customers() { const { data } = await (await db()).from('profiles').select('*').order('created_at', { ascending: false }).limit(1000); return (data || []).map(toUser); },
  async approveTrade(userId, yes) { const { data, error } = await (await db()).from('profiles').update({ trade_approved: yes, kind: yes ? 'wholesale' : 'customer' }).eq('id', userId).select().single(); return error ? no(error.message) : ok(toUser(data)); },
  async applications() { const { data } = await (await db()).from('applications').select('*').order('created_at', { ascending: false }); return (data || []).map((a: Row): Application => ({ id: a.id, type: a.type, name: a.name, email: a.email, phone: a.phone, data: a.data, status: a.status, at: ts(a.created_at) })); },
  async setApplication(id, status) { await (await db()).from('applications').update({ status }).eq('id', id); },
  async audit() { const { data } = await (await db()).from('audit_log').select('*').order('created_at', { ascending: false }).limit(500); return (data || []).map((l: Row): Audit => ({ id: l.id, staff: l.staff_name || 'System', action: l.action || '', target: l.target || '', detail: l.detail || '', at: ts(l.created_at) })); },
  async log(action, target, detail) { await (await db()).from('audit_log').insert({ action, target, detail }); },
  async saveProduct(id, patch) { const { data, error } = await (await db()).from('products').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id).select('id'); if (error) return no(error.message); if (!data || !data.length) return no('Not in the database yet.'); await this.log('product.save', id, Object.keys(patch).join(', ')); return ok(true as const); },
  async addProduct(p) { const { error } = await (await db()).from('products').insert(p); if (error) return no(error.message); await this.log('product.add', p.id); return ok(true as const); },
  async stockMove(id, delta, reason, ref) { const { error } = await (await db()).rpc('stock_move', { p_id: id, p_delta: delta, p_reason: reason, p_ref: ref || null }); return error ? no(error.message) : ok(true as const); },
  async stockMoves() { const { data } = await (await db()).from('stock_moves').select('*').order('created_at', { ascending: false }).limit(2000); return (data || []).map((m: Row): StockMove => ({ id: m.id, product: m.product_id, delta: m.delta, reason: m.reason, ref: m.ref || undefined, staff: m.staff_name || '', at: ts(m.created_at) })); },
  async setting(key, fallback) { const { data } = await (await db()).from('settings').select('value').eq('key', key).maybeSingle(); return (data ? data.value : fallback) as typeof fallback; },
  async saveSetting(key, value) { await (await db()).from('settings').upsert({ key, value }); },
};

/** R9 · the signed-in user's access token, for server routes that check staff (e.g. /api/daftra) */
export async function accessToken(): Promise<string | null> { const { data } = await (await db()).auth.getSession(); return data.session?.access_token || null; }

/** R9 · insert rows that are not there yet (existing rows are left exactly as they are). Staff permissions apply (RLS). */
export async function insertMissing(table: 'products' | 'models', rows: Record<string, unknown>[]): Promise<{ ok: number; error?: string }> {
  let n = 0;
  for (let i = 0; i < rows.length; i += 100) {
    const { error, data } = await (await db()).from(table).upsert(rows.slice(i, i + 100), { onConflict: 'id', ignoreDuplicates: true }).select('id');
    if (error) return { ok: n, error: error.message }; n += (data || []).length;
  }
  return { ok: n };
}

// ---------- R10 S4 · lock 3 of 3: the personal 6-digit code (Supabase MFA, TOTP) ----------
export type MfaState = { level: 'aal1' | 'aal2' | null; enrolled: boolean; factorId: string | null };
export async function mfaState(): Promise<MfaState> {
  const { data: a } = await (await db()).auth.mfa.getAuthenticatorAssuranceLevel();
  const { data: f } = await (await db()).auth.mfa.listFactors();
  const t = (f?.totp || []).find((x) => x.status === 'verified') || null;
  return { level: (a?.currentLevel as 'aal1' | 'aal2') || null, enrolled: !!t, factorId: t ? t.id : null };
}
/** start enrolling an authenticator app: returns the QR code (SVG) and the secret to type in by hand */
export async function mfaEnroll(): Promise<{ id: string; qr: string; secret: string } | { error: string }> {
  // clear half-finished enrolments from an earlier attempt first
  const { data: f } = await (await db()).auth.mfa.listFactors();
  for (const x of f?.all || []) if (x.status !== 'verified') await (await db()).auth.mfa.unenroll({ factorId: x.id });
  const { data, error } = await (await db()).auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Sam Electronics Control Room ' + new Date().toISOString().slice(0, 10) });
  if (error || !data) return { error: error ? error.message : 'Could not start.' };
  return { id: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}
export async function mfaVerify(factorId: string, code: string): Promise<string | null> {
  const { error } = await (await db()).auth.mfa.challengeAndVerify({ factorId, code: code.replace(/\s/g, '') });
  return error ? (/invalid|expired/i.test(error.message) ? 'That code is not right or has expired. Use the newest code in your app.' : error.message) : null;
}
/** sign this account out on every device */
export async function signOutEverywhere() { await (await db()).auth.signOut({ scope: 'global' }); }
/** R10 S5: invite a staff member by e-mail (they become staff once they sign up with it and confirm it) */
export async function inviteStaff(p: Record<string, unknown>): Promise<{ ok: boolean; result?: string; error?: string }> {
  const { data, error } = await (await db()).rpc('invite_staff', { p }); return error ? { ok: false, error: error.message } : { ok: true, result: data as string };
}
export async function staffInvites(): Promise<{ email: string; name: string | null; role: string; created_at: string }[]> {
  const { data } = await (await db()).from('staff_invites').select('email, name, role, created_at').order('created_at', { ascending: false }); return data || [];
}
export async function cancelInvite(email: string) { await (await db()).from('staff_invites').delete().eq('email', email); }
/** R10 S7: the owner resets someone's two-step; they set it up again at their next sign-in */
export async function resetStaffMfa(id: string): Promise<string | null> { const { error } = await (await db()).rpc('reset_staff_mfa', { p_id: id }); return error ? error.message : null; }
export async function staffPasswordReset(email: string): Promise<string | null> { const { error } = await (await db()).auth.resetPasswordForEmail(email.trim(), { redirectTo: location.origin + '/staff?reset=1' }); return error ? error.message : null; }
/** R12: accounts with an authenticator must confirm the 6-digit code before a new password can be saved (Supabase AAL2).
 *  Returns null on success, 'MFA_REQUIRED' when the code is needed, or a readable message. */
export async function needsMfaForPassword(): Promise<boolean> { try { const s = await mfaState(); return s.enrolled && s.level !== 'aal2'; } catch { return false; } }
export async function setNewPassword(pw: string, code?: string): Promise<string | null> {
  const s = await mfaState().catch(() => null);
  if (s && s.enrolled && s.level !== 'aal2') { if (!code) return 'MFA_REQUIRED'; const m = await mfaVerify(s.factorId!, code); if (m) return /invalid|expired/i.test(m) ? 'That code did not work. Use the newest 6-digit code from your authenticator app.' : m; }
  const { error } = await (await db()).auth.updateUser({ password: pw });
  if (!error) return null;
  if (/AAL2/i.test(error.message)) return 'MFA_REQUIRED';
  if (/different from the old|same password/i.test(error.message)) return 'Choose a password you have not used before.';
  if (/session|expired|missing/i.test(error.message)) return 'This reset link has expired. Ask for a new one from the sign-in page.';
  return error.message;
}
/** R34: the shared client, for the account sync (src/lib/accountSync.ts) */
export const client = db;
