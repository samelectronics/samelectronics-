// R36 K7 (owner: "can Samsoom help you and pinpoint live activity and stuff?"): Samsoom answers from what is really
// happening for this visitor right now (their cart, their messages with the team and whether anyone replied, their
// orders and repairs, the shop's open/closed state, their unread notifications) and can point at any button in the
// header: it scrolls to it, rings it in yellow and says what it does. Everything is read live; nothing is made up.
import { get as storeGet } from '@/lib/store';
import { backend } from '@/lib/backend';
import { byId, priceText } from '@/lib/catalog';
import { notes } from '@/lib/notes';
import { shopStatus } from '@/lib/shopStatus';

export type LiveAnswer = { t: string; act?: [string, string]; pin?: string; emote?: string };
type Tr = (s: string) => string;

// header buttons he can point at, found by stable attributes (never by translated labels)
const PINS: [RegExp, string, string][] = [
  [/\b(cart|basket|bag)\b|السلة|سلة/i, '[data-tour="cart"]', 'This is your cart. Tap it to see what is in it and place the order.'],
  [/\b(bell|notification|notifications|alerts?)\b|الإشعارات|التنبيهات/i, '.nb-btn', 'This bell holds your notifications: replies from the team, orders and alerts.'],
  [/\b(language|translate|arabic|english)\b|اللغة/i, '.se-lm-btn', 'This button changes the language of the whole site.'],
  [/\b(account|sign in|log ?in|my bench|profile)\b|حسابي|تسجيل الدخول/i, '.se-nav-bench', 'This opens My Bench: sign in, your orders, saved parts and messages.'],
  [/\b(find my part|search bar|search box|search)\b|ابحث/i, 'button:has(.se-fmp-t)', 'This is Find My Part. Type a model or a part and it finds it in seconds.'],
  [/\b(hours|open|opening|closing)\b|ساعات/i, '[data-tour="hours"]', 'This shows if we are open right now, and when we open or close.'],
  [/\b(menu|site map|all pages)\b|القائمة/i, '[data-tour="menu"]', 'This menu opens every page of the site.'],
  [/\b(help)\b|مساعدة/i, '.se-help', 'This help button opens me, Samsoom, from any page.'],
];

export function pinpoint(sel: string): boolean {
  const all = Array.from(document.querySelectorAll<HTMLElement>(sel)).filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  const el = all[0]; if (!el) return false;
  el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  document.querySelectorAll('.se-pin').forEach((x) => x.classList.remove('se-pin'));
  el.classList.add('se-pin');
  window.setTimeout(() => el.classList.remove('se-pin'), 4200);
  return true;
}

const has = (q: string, re: RegExp) => re.test(' ' + q.toLowerCase() + ' ');

export async function liveAnswer(text: string, T: Tr): Promise<LiveAnswer | null> {
  const q = text.trim();
  // 1. "where is the … button" / "show me the …": point at it
  if (has(q, /\b(where('s| is| are| can i find)?|show me|point (to|at)|which button|how do i open|can't find|cannot find)\b|أين|وين|فين/i)) {
    for (const [re, sel, say] of PINS) if (re.test(q) && !/\bmy (order|repair|message)/i.test(q)) {
      const ok = pinpoint(sel);
      return ok ? { t: T(say) + ' ' + T('I lit it up in yellow for you.'), pin: sel, emote: 'point' } : { t: T(say), emote: 'happy' };
    }
  }
  // 2. replies from the team
  if (has(q, /\b(my messages?|reply|replied|answered|anyone (reply|answer)|did (you|they) (reply|answer|see)|my chat with)\b|رسالتي|رسائلي|رد علي|ردوا/i)) {
    const ts = await backend.threads().catch(() => []);
    if (!ts.length) return { t: T('I don’t see any message from you to the team yet. Tap “Talk to a person” and a real person from the shop answers.'), act: ['Talk to a person', '#person'] };
    const t = ts.slice().sort((a, b) => b.at - a.at)[0];
    const ms = await backend.messages(t.id).catch(() => []);
    const staff = ms.filter((m) => m.from === 'staff');
    const last = staff[staff.length - 1];
    const when = (at: number) => new Date(at).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    return last
      ? { t: T('Yes! The team replied ({when}):').replace('{when}', when(last.at)) + ' “' + last.text.slice(0, 160) + (last.text.length > 160 ? '…' : '') + '”', act: ['Open in My Bench', '/account#messages'], emote: 'happy' }
      : { t: T('Your message is with the team (sent {when}).').replace('{when}', when(t.at)) + ' ' + T('No reply yet: we usually answer within the hour while we are open. I will ring the bell when they do.'), act: ['Open in My Bench', '/account#messages'] };
  }
  // 3. the cart
  if (has(q, /\b(my cart|in (my|the) cart|my basket|what('s| is) in (my )?(cart|basket)|cart total)\b|سلتي|في السلة/i)) {
    const lines = storeGet().cart.map((l) => ({ l, p: byId(l.id) })).filter((x) => x.p);
    pinpoint('[data-tour="cart"]');
    if (!lines.length) return { t: T('Your cart is empty right now. Tell me a model and a part and I will find it.'), pin: '[data-tour="cart"]' };
    const n = lines.reduce((a, x) => a + x.l.qty, 0);
    const list = lines.slice(0, 4).map((x) => '• ' + x.l.qty + ' × ' + (x.p!.modelName + ' ' + T(x.p!.catName)) + ' · ' + x.p!.gradeName).join('\n');
    const sum = lines.reduce((a, x) => a + (x.p!.price || 0) * x.l.qty, 0);
    return { t: T(n === 1 ? 'You have 1 part in your cart:' : 'You have {n} parts in your cart:').replace('{n}', String(n)) + '\n' + list + (lines.length > 4 ? '\n• …' : '') + '\n' + T('Total') + ': ' + priceText(sum), act: ['Open the cart', '#cart'], pin: '[data-tour="cart"]', emote: 'found' };
  }
  // 4. orders and repairs
  const rep = has(q, /\b(my repair|repair status|is my phone (ready|fixed|done)|phone ready)\b|إصلاحي|تصليح جوالي/i);
  if (rep || has(q, /\b(my orders?|order status|where('s| is) my (order|parcel|package)|track(ing)?)\b|طلبي|طلباتي/i)) {
    const me = await backend.me().catch(() => null);
    if (!me) return { t: T(rep ? 'Sign in and I can see your repairs and tell you where each one is.' : 'Sign in and I can see your orders and tell you where each one is.'), act: ['Sign in', '/account'] };
    const os = await backend.myOrders().catch(() => []);
    if (!os.length) return rep ? { t: T('I don’t see a repair on your account yet. Book one and I will follow it with you.'), act: ['Repair Lab', '/repair'] } : { t: T('No orders on your account yet. When you order, I will follow it here, step by step.'), act: ['Open the shop', '/shop'] };
    const o = os.slice().sort((a, b) => (b as unknown as { createdAt: number }).createdAt - (a as unknown as { createdAt: number }).createdAt)[0] as unknown as { no?: string; status?: string };
    return { t: T('Your latest order:') + (o.no ? ' ' + o.no : '') + ' · ' + T(String(o.status || 'New')) + '. ' + T('Every step is in My Bench › Orders.'), act: ['Open in My Bench', rep ? '/account#repairs' : '/account#orders'], emote: 'happy' };
  }
  // 5. "what's happening right now?"
  if (has(q, /\b(right now|happening|what'?s new|any news|live|busy now|today in the shop)\b|الآن|ماذا يحدث/i)) {
    const H = (window as unknown as { SE_DATA?: { hours?: Record<number, [number, number][]> } }).SE_DATA?.hours;
    const st = H ? (shopStatus(H, Date.now()) as { short: string; open: boolean }) : null;
    const n = notes().filter((x) => !x.read).length, cart = storeGet().cart.reduce((a, l) => a + l.qty, 0);
    const ts = await backend.threads().catch(() => []);
    const N = (one: string, many: string, k: number) => T(k === 1 ? one : many).replace('{n}', String(k));
    const bits = [st ? T('Shop right now:') + ' ' + T(st.short) + '.' : '', n ? N('You have 1 unread notification.', 'You have {n} unread notifications.', n) : T('No unread notifications.'), cart ? N('Your cart holds 1 part.', 'Your cart holds {n} parts.', cart) : '', ts.length ? N('You have 1 conversation with the team.', 'You have {n} conversations with the team.', ts.length) : ''].filter(Boolean);
    if (n) pinpoint('.nb-btn');
    return { t: bits.join(' '), act: n ? ['Open notifications', '/account#notifications'] : st && !st.open ? ['Opening hours & directions', '/contact#visit'] : ['Open the shop', '/shop'], pin: n ? '.nb-btn' : undefined };
  }
  return null;
}
