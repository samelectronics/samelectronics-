'use client';
// P3 · ASK SAMSOOM (/samsoom): a full-page chat with Samsoom. Conversations on the left (new, open, rename, delete;
// kept on this device in 'se-chats'), the conversation in the middle, and a composer with a photo button, voice typing
// and quick topics. Owner (17 Nov): "the chat looks unprofessional and boring and doesn't have many options".
// Answers come from Samsoom's own brain (brain2: free, no AI service). Photos are read in the browser (free).
// Every answer can be copied, rated and followed up with one tap; a person is always one tap away (WhatsApp, WeChat).
import '@/styles/ask.css';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { search, data, byId, type Product, priceText } from '@/lib/catalog';
import { emoteFor } from './brain';
import { think, unknown, readPhoto, lookup } from './brain2';
// R16 AI round: the awareness layer (site map, live catalogue tools, language matrix, thinking plan, chat id)
import { aware, followUps as awareFollow, autoTitle, chatId } from './aware';
import { store, useStore } from '@/lib/store';
import { backend } from '@/lib/backend';
import { T, flyToCart } from '@/components/site/ui';
import LiveSam from './LiveSam';
import Typed from './Typed';
import ToolPanel, { TOOLS, ToolIcon, cardLine, type ToolKey, type ToolOut } from './SamTools';
import { checkWatches, watchBase } from '@/lib/watch';

type Msg = { cmp?: string[]; mode?: string; t: string; me: boolean; emote?: string | null; own?: boolean; parts?: string[]; img?: string; act?: string; at?: number; sug?: [string, string][]; rate?: 1 | -1; steps?: string[]; ms?: number };
type Chat = { id: string; title: string; named: boolean; msgs: Msg[]; at: number; quote?: { id: string; qty: number }[]; ref?: string };
// owner (18 Nov): "add more useful tools: modes, tones (friendly by default, direct, …), search mode, comparison; settings"
type Tone = 'friendly' | 'direct' | 'detailed';
// compare/quote stay accepted so an old saved setting never breaks, but they are no longer offered
 type Mode = 'chat' | 'search' | 'compare' | 'quote';
type Cfg = { tone: Tone; mode: Mode; voice: boolean; speak: boolean; sugs: boolean; big: boolean; enter: boolean; rate: number; pitch: number };
const CFG_KEY = 'se-sam-cfg';
const CFG0: Cfg = { tone: 'friendly', mode: 'chat', voice: true, speak: false, sugs: true, big: false, enter: true, rate: 1, pitch: 1.15 }; // owner (18 Nov): suggestions off by default
const readCfg = (): Cfg => { try { const v = JSON.parse(localStorage.getItem(CFG_KEY) || '{}'); return { ...CFG0, ...v }; } catch { return CFG0; } };
const MICON: Record<string, string> = {"chat": "<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\" />", "search": "<circle cx=\"11\" cy=\"11\" r=\"7\" /><path d=\"M20 20l-3.5-3.5\" />", "compare": "<path d=\"M4 6h7v12H4zM13 6h7v12h-7z\" />", "quote": "<path d=\"M7 3h10v18l-5-3-5 3z\" /><path d=\"M10 8h4M10 12h4\" />"};
// R16 (owner: "why this mix? fun and friendly are similar, and are Compare and Quote actually different?"):
// three tones that really differ, and two modes that really behave differently — everything else he does anyway.
const TONES: [Tone, string, string][] = [['friendly', 'Friendly', 'Warm, short and clear (default)'], ['direct', 'Direct', 'One line, straight to the point'], ['detailed', 'Detailed', 'With the reasons and a tip']];
const MODES: [Mode, string, string][] = [['chat', 'Chat', 'Answers from what he knows: parts, prices, hours, repairs'], ['search', 'Search', 'Looks through the live catalogue as you type and shows what is in stock']];
const TIPS: Record<string, string> = { fmp: 'Tip: Original and Service Pack match the factory screen; OLED is the closest copy; Incell is the budget choice.', whatsapp: 'Tip: send the team a photo of the label on the old part and they will match it for you.', visit: 'Tip: the shop is busiest in the early evening; mornings are quieter.', repair: 'Tip: bring the phone with the battery above 20% so the team can test it straight away.', wholesale: 'Tip: trade accounts see trade prices on every part once approved.' };
function styled(a: { t: string; act?: string; emote?: string; parts?: string[] }, tone: Tone) {
  let t = String(a.t || '');
  if (tone === 'direct') {
    t = t.replace(/^[^.!?\n:]{1,32}[!,]\s+/, '');
    const lines = t.split('\n'); if (lines.length > 6) t = lines.slice(0, 6).join('\n');
    t = t.replace(/\s*[^.!?\n]*\?\s*$/, (m) => (t.length - m.length > 20 ? '' : m));
  } else if (tone === 'detailed') { const tip = TIPS[a.act || ''] || (a.parts?.length ? TIPS.fmp : ''); if (tip) t += '\n\n' + T(tip); }
  return { ...a, t };
}
const KEY = 'se-chats';
const read = (): Chat[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const write = (l: Chat[]) => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(0, 30))); } catch { /* */ } };
const START: [string, string, string][] = [
  ['01', 'Find my part', 'Do you have the Galaxy A54 screen in Service Pack?'],
  ['02', 'Which grade?', 'What is the difference between Original, OLED and Incell?'],
  ['03', 'Repair price', 'How much to fit an iPhone 13 battery?'],
  ['04', 'Are you open?', 'Are you open right now?'],
  ['05', 'Shipping', 'Do you ship to Nigeria?'],
  ['06', 'My phone won’t charge', 'My phone is not charging, what should I do?'],
];
const TOPICS: [string, string][] = [['Find a part', 'iPhone 13 screen'], ['Opening hours', 'Are you open right now?'], ['Repair price', 'How much to fit an iPhone 13 battery?'], ['Shipping', 'Do you ship worldwide?'], ['Grades', 'What is the difference between the grades?'], ['Wholesale', 'How do I get trade prices?']];
const shrink = (f: File, max: number, q = 0.82): Promise<string> => new Promise((res, rej) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', q)); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('bad image')); }; im.src = u; });
const CODES: [string, string][] = [['iPhone', 'Settings → General → About → Model Number. Tap it once to see the A-number (e.g. A2633). Or read it on the SIM tray slot.'], ['Samsung', 'Settings → About phone → Model number (SM-A546B…). Also on the box label.'], ['Xiaomi / Redmi / POCO', 'Settings → About phone → All specs → Model.'], ['Huawei / Honor', 'Settings → About phone → Model.'], ['Google Pixel', 'Settings → About phone → Model (e.g. GD1YQ).'], ['Any phone', 'Dial *#06# for the IMEI and send it to us: we find the exact model.']];
const ACT: Record<string, [string, string]> = { visit: ['Opening hours & directions', '/contact#visit'], repair: ['Repair Lab', '/repair'], wholesale: ['Wholesale', '/wholesale'], network: ['Worldwide shipping', '/worldwide'], models: ['Brands & grades', '/brands'], fmp: ['Open the shop', '/shop'], story: ['Our story', '/story'], circuit: ['Sam Charge', '/membership'], whatsapp: ['WhatsApp the team', 'https://wa.me/971503420015'], person: ['Talk to a person', '#person'] };
/** one-tap follow-ups that fit the answer */
function followUps(a: { act?: string; parts?: string[] }, q?: string): [string, string][] {
  // R16 AI round: when the visitor asked about a model, the chips are about THAT phone, not generic ones
  if (q) {
    const lk = lookup(q), f = awareFollow(lk.model, lk.cat, 'en');
    if (lk.model && f.length) return f.slice(0, 3).map((x) => [x, x] as [string, string]);
  }
  if (a.parts && a.parts.length) return [['Fitting price', 'How much with fitting?'], ['The cheapest one', 'Which is the cheapest?'], ['Compare the grades', 'What is the difference between the grades?']];
  switch (a.act) {
    case 'visit': return [['Where are you?', 'Where is the shop?'], ['Open on Friday?', 'Are you open on Friday?'], ['Call the shop', 'How can I contact you?']];
    case 'network': return [['Find my part', 'iPhone 13 screen'], ['Trade prices', 'How do I get trade prices?']];
    case 'repair': return [['iPhone 13 screen fitted', 'iPhone 13 screen repair price'], ['Are you open now?', 'Are you open right now?']];
    case 'whatsapp': return [['Find my part', 'Galaxy A54 screen'], ['Opening hours', 'Are you open right now?']];
    case 'models': return [['iPhone 13 screen', 'iPhone 13 screen'], ['Galaxy A54 battery', 'Galaxy A54 battery']];
    default: return [['Find my part', 'iPhone 13 screen'], ['Are you open now?', 'Are you open right now?'], ['Tell me a joke', 'Tell me a joke']];
  }
}
const hhmm = (t?: number) => (t ? new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '');

/** an answer laid out like a receipt: a title line, then rows (label · value), then the closing line */
function Rich({ text }: { text: string }) {
  const lines = text.split('\n').filter(Boolean);
  return (
    <div className="ak-rich">
      {lines.map((l, i) => {
        if (l.startsWith('• ')) { const k = l.slice(2).indexOf(': '); return k > 0 ? <div key={i} className="ak-row" style={{ animationDelay: i * 70 + 'ms' }}><b>{l.slice(2, 2 + k)}</b><span>{l.slice(4 + k)}</span></div> : <div key={i} className="ak-row one" style={{ animationDelay: i * 70 + 'ms' }}><span>{l.slice(2)}</span></div>; }
        if (i === 0 && /:$/.test(l)) return <strong key={i} className="ak-rh">{l.slice(0, -1)}</strong>;
        return <p key={i} style={{ animationDelay: i * 70 + 'ms' }}>{l}</p>;
      })}
    </div>
  );
}

/** R16: dialogs live at the body level, so no ancestor's position/filter can drag them off centre.
 *  Mounted flag starts true and is only read on the client, so there is no post-mount state update. */
function Portal({ children }: { children: React.ReactNode }) {
  return createPortal(children, document.body);
}

export default function AskPage() {
  const [chats, setChats] = useState<Chat[]>([]), [id, setId] = useState<string | null>(null), [q, setQ] = useState(''), [typing, setTyping] = useState<false | 'think' | 'photo'>(false), [mood, setMood] = useState<string | undefined>('wave');
  const [ren, setRen] = useState<string | null>(null), [rname, setRname] = useState(''), [side, setSide] = useState(false), [img, setImg] = useState<{ big: string; small: string } | null>(null), [codes, setCodes] = useState(false);
  const [cfg, setCfgS] = useState<Cfg>(CFG0), [menu, setMenu] = useState<'' | 'contact' | 'settings'>('');
  const setCfg = (c: Partial<Cfg>) => setCfgS((o) => { const n = { ...o, ...c }; try { localStorage.setItem(CFG_KEY, JSON.stringify(n)); } catch { /* */ } return n; });
  // owner (18 Nov): report an answer with a quick 'why?'; the team gets it in the Control Room inbox as a complaint
  const [who, setWho] = useState<{ name: string; plan: string; lv: number; kind: string; level: number; email?: string; phone?: string } | null>(null);
  const [toneOpen, setToneOpen] = useState(false), [tool, setTool] = useState<ToolKey | null>(null), [tmenu, setTmenu] = useState(false), [news, setNews] = useState<{ id: string; what: 'back' | 'drop'; from?: number; to?: number }[]>([]);
  useEffect(() => { const t = setTimeout(() => { try { setNews(checkWatches()); } catch { /* catalogue not ready */ } }, 1200); return () => clearTimeout(t); }, []);
  useEffect(() => { backend.me().then((u) => { if (!u) return; const c = (u as unknown as { card?: { kind: string; level: number } }).card; const kinds: Record<string, [string, string[]]> = { circuit: ['Sam Charge', ['Connected', 'Charged', 'Supercharged', 'Fully Charged', 'Lightning']], grid: ['Sam Supply', ['Node', 'Hub', 'Network', 'Backbone', 'Mainframe']], circle: ['Sam Partner', ['Member']] }; const k = c && kinds[c.kind]; setWho({ kind: c?.kind || '', level: c?.level || 0, email: u.email, phone: (u as { phone?: string }).phone, name: u.name || u.email, plan: k ? k[0] + ' · ' + T(k[1][Math.min(c!.level || 0, k[1].length - 1)]) : T('No card yet'), lv: c?.level || 0 }); }).catch(() => {}); }, []);
  const [find, setFind] = useState(''), [rep, setRep] = useState<number | null>(null), [why, setWhy] = useState(''), [repTxt, setRepTxt] = useState(''), [repDone, setRepDone] = useState<number[]>([]);
  const report = async (i: number) => {
    const m = msgs[i], prev = [...msgs.slice(0, i)].reverse().find((x) => x.me);
    const me = await backend.me().catch(() => null);
    await backend.send({ name: me?.name || T('Website visitor'), email: me?.email || undefined, topic: 'Complaint · Samsoom answer', text: '[' + (why || 'Other') + ']\n' + (repTxt.trim() ? repTxt.trim() + '\n\n' : '') + 'Q: ' + (prev?.t || '') + '\nA: ' + m.t + '\nPage: /samsoom' }).catch(() => null);
    setRepDone((l) => [...l, i]); setRep(null); setWhy(''); setRepTxt('');
  };
  const [listening, setListening] = useState(false), [canTalk, setCanTalk] = useState(false), [copied, setCopied] = useState<number | null>(null), [playing, setPlaying] = useState<number | null>(null);
  // R16 (owner): deleting a chat asks properly ("are you sure?") and it waits in the bin for 14 days; a chat is a
  // branded PDF report, not a .txt file; every chat carries a reference the visitor can quote to the team
  const [confirmDel, setConfirmDel] = useState<{ what: string } | null>(null);
  const [bin, setBin] = useState<Chat[]>(() => { try { const v = JSON.parse(localStorage.getItem('se-chats-bin') || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } });
  const binWrite = (l: Chat[]) => { const keep = l.filter((c) => Date.now() - (c.at || 0) < 14 * 864e5); setBin(keep); try { localStorage.setItem('se-chats-bin', JSON.stringify(keep.slice(0, 40))); } catch { /* */ } };
  const toBin = (ids: string[]) => { const gone = read().filter((c) => ids.includes(c.id)); binWrite([...gone, ...bin]); write(read().filter((c) => !ids.includes(c.id))); setChats(read()); setConfirmDel(null); if (ids.includes(String(id))) fresh(); };
  const restore = (cid: string) => { const back = bin.find((c) => c.id === cid); if (!back) return; write([back, ...read()]); binWrite(bin.filter((c) => c.id !== cid)); };
  /** a branded chat report: the shop's header, the chat's reference, who, when it started and ended, then the turns */
  const downloadPdf = () => {
    const esc = (x: string) => x.replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch] || ch));
    const ref = (c: Chat) => c.ref || ('SMC-' + c.id.replace(/^c/, '').toUpperCase().slice(-6));
    const rows = chats.map((c) => {
      const first = c.msgs[0]?.at, last = c.msgs[c.msgs.length - 1]?.at;
      const when = (t?: number) => (t ? new Date(t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
      return '<section class="c"><h2>' + esc(c.title) + '</h2><dl>'
        + '<dt>Reference</dt><dd>' + esc(ref(c)) + '</dd>'
        + '<dt>Visitor</dt><dd>' + esc(who ? who.name + (who.plan ? ' · ' + who.plan : '') : 'Guest') + '</dd>'
        + '<dt>First message</dt><dd>' + when(first) + '</dd><dt>Last message</dt><dd>' + when(last) + '</dd>'
        + '<dt>Messages</dt><dd>' + c.msgs.length + '</dd><dt>Exported</dt><dd>' + when(Date.now()) + '</dd></dl>'
        + c.msgs.map((m) => '<p class="' + (m.me ? 'me' : 'sam') + '"><b>' + (m.me ? 'Visitor' : 'Samsoom') + '</b> <i>' + when(m.at) + '</i><br>' + esc(m.t).replace(/\n/g, '<br>') + '</p>').join('')
        + '</section>';
    }).join('');
    const html = '<!doctype html><meta charset="utf-8"><title>Sam Electronics · Samsoom chat history</title><style>'
      + '*{box-sizing:border-box}body{font:13px/1.6 Inter,Arial,sans-serif;color:#3D3E3F;margin:0;padding:32px 40px}'
      + 'header{border-bottom:3px solid #F7C032;padding-bottom:12px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:flex-end}'
      + 'header b{font:700 22px "Space Grotesk",Arial,sans-serif;color:#26282B}header small{color:#8C9096}'
      + '.c{page-break-inside:avoid;margin:0 0 26px;border:1px solid #E6E8EA;border-radius:12px;padding:16px 18px}'
      + '.c h2{font:600 15px "Space Grotesk",Arial,sans-serif;margin:0 0 10px;color:#26282B}'
      + 'dl{display:grid;grid-template-columns:120px 1fr;gap:2px 12px;margin:0 0 12px;font-size:11.5px}dt{color:#8C9096}dd{margin:0}'
      + 'p{margin:0 0 8px;padding:8px 10px;border-radius:8px;background:#F2F3F4}p.me{background:#FFF7E0}p b{font:600 11.5px Inter,sans-serif;color:#26282B}p i{color:#8C9096;font-style:normal;font-size:10.5px}'
      + 'footer{margin-top:18px;color:#8C9096;font-size:10.5px;border-top:1px solid #E6E8EA;padding-top:10px}'
      + '</style><header><span><b>SAM ELECTRONICS</b><br><small>Samsoom · chat history</small></span><small>Al Murar, Deira, Dubai · samelectronics.ae</small></header>'
      + rows + '<footer>Prices and stock are confirmed by the team. Samsoom can make mistakes; this report is a copy of the conversation on the visitor\'s device.</footer>';
    const w = window.open('', '_blank');
    if (!w) { downloadTxt(); return; }
    w.document.write(html); w.document.close();
    w.setTimeout(() => { w.focus(); w.print(); }, 350);
  };
  const downloadTxt = () => {
    const txt = chats.map((c) => '# ' + c.title + ' · ' + (c.ref || '') + '\n' + c.msgs.map((m) => (m.me ? T('You') : 'Samsoom') + ': ' + m.t).join('\n')).join('\n\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = 'samsoom-chats.txt'; a.click();
  };
  const file = useRef<HTMLInputElement>(null), rec = useRef<{ stop: () => void } | null>(null);
  const pickImg = async (f?: File | null) => { if (!f || !/^image\//.test(f.type)) return; try { setImg({ big: await shrink(f, 1400), small: await shrink(f, 220, 0.7) }); } catch { /* unreadable */ } };
  const box = useRef<HTMLDivElement>(null), inp = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { askRef.current = (t: string) => { void ask(t); }; });
  useEffect(() => {
    setCfgS(readCfg()); const l = read(); setChats(l); const c = new URLSearchParams(location.search).get('c'); if (c && l.some((x) => x.id === c)) setId(c);
    { const q0 = new URLSearchParams(location.search).get('q'); if (q0) { history.replaceState(null, '', location.pathname); window.setTimeout(() => { askRef.current?.(q0); }, 600); } }
    { const tq = new URLSearchParams(location.search).get('tool'); if (tq === 'photo') setTmenu(true); else if (tq && ['fit', 'track', 'stock', 'price', 'book', 'trade'].includes(tq)) setTool(tq as ToolKey); }
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }; setCanTalk(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
    document.documentElement.classList.add('ak-page'); return () => document.documentElement.classList.remove('ak-page');
  }, []);
  const cur = chats.find((c) => c.id === id) || null, msgs = cur ? cur.msgs : [];
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [msgs.length, typing]);
  const save = (fn: (l: Chat[]) => Chat[]) => { const next = fn(read()); write(next); setChats(next); };
  const local = (text: string): { t: string; act?: string; emote?: string; parts?: string[] } => {
    const found = search(text).filter((p) => p.stock_qty > 0).slice(0, 4);
    if (found.length && /\d|screen|battery|lcd|flex|camera|cover|frame|شاش|بطار/i.test(text)) return { t: T('Here is what I found in stock') + ':', parts: found.map((p) => p.id), emote: 'found', act: 'fmp' };
    void data; return unknown(text, { history: (read().find((c) => c.id === id)?.msgs || []).filter((m) => m.me).map((m) => m.t), tr: (s: string) => T(s) });
  };
  const askRef = useRef<((t: string) => void) | null>(null);
  const ask = async (text: string) => {
    text = text.trim(); const pic = img; if (!text && !pic) return; if (!text) text = T('Here is a photo of my phone. What does it need?'); setQ(''); setImg(null);
    let cid = id;
    if (!cid) { cid = 'c' + Date.now().toString(36); const c: Chat = { id: cid, title: autoTitle(text), named: false, msgs: [], at: Date.now(), ref: chatId() }; save((l) => [c, ...l]); setId(cid); history.replaceState(null, '', '/samsoom?c=' + cid); }
    const t0 = Date.now();
    // R16 AI round: he reads the message first (language, the model, the page, what the shelf holds) and shows his steps
    const aw = aware(text, (window.seI18n && window.seI18n.lang()) || 'en', !!pic);
    const me: Msg = { t: text, me: true, at: Date.now(), ...(pic ? { img: pic.small } : {}) };
    save((l) => l.map((c) => (c.id === cid ? { ...c, msgs: [...c.msgs.map((m) => ({ ...m, sug: undefined })), me], at: Date.now() } : c)));
    setTyping(pic ? 'photo' : 'think'); setMood('think');
    const intent: ToolKey | null = pic ? null
      : /\b(track|where('?s| is)? my order|order status|my order)\b|طلبي|تتبع/i.test(text) ? 'track'
      : /\b(book|appointment|reserve|booking)\b.*\b(repair|fix|slot|time)?|حجز|موعد/i.test(text) ? 'book'
      : /\b(back in stock|notify me|alert me|tell me when)\b/i.test(text) ? 'stock'
      : /\b(price (drop|watch|alert)|cheaper|watch the price)\b/i.test(text) ? 'price'
      : /\b(does it fit|will it fit|fit check|fits my|compatible)\b|يناسب/i.test(text) ? 'fit'
      : /\b(trade list|bulk (list|order)|parts list)\b/i.test(text) ? 'trade' : null;
    if (intent) {
      await new Promise((r) => setTimeout(r, 380));
      const L: Record<string, string> = { track: 'Sure, let us find your order. I opened the order tracker below.', book: 'Happy to book you in. Pick the problem, a day and a time below.', stock: 'I can watch that for you. Find the part below and I will ring the bell when it is back.', price: 'I can watch the price for you. Find the part below.', fit: 'Let us check what fits. Tell me your phone below.', trade: 'Paste your parts list below, one part per line.' };
      setTyping(false); setMood('happy'); setTool(intent);
      const bot: Msg = { t: T(L[intent]), me: false, emote: 'happy', own: true, at: Date.now(), steps: aw.plan.map((s) => s.label), ms: Date.now() - t0 };
      save((l) => l.map((c) => (c.id === cid ? { ...c, msgs: [...c.msgs, bot], at: Date.now() } : c)));
      return;
    }
    const hist: { role: string; text: string; image?: string }[] = [...(read().find((c) => c.id === cid)?.msgs || [])].map((m) => ({ role: m.me ? 'user' : 'assistant', text: m.t })).slice(-12);
    let ans: { t: string; act?: string; emote?: string; parts?: string[] };
    // R16 (owner: "I asked in Arabic and he answered in English"): a message written in Arabic is answered in Arabic,
    // whatever language the site is set to (Persian and Urdu letters are left to the site's own language)
    let trFn = (x: string) => T(x);
    const siteLang = (window.seI18n && window.seI18n.lang()) || 'en';
    const lang = aw.lang;
    if (lang === 'ar') { try { const m = await import('@/i18n/translate'); trFn = (x: string) => m.tr(x); } catch { /* keep the site language */ } }
    else if (lang && lang !== 'en') { try { const m = await import('@/i18n/multi'); await m.loadDict(lang as Parameters<typeof m.loadDict>[0]); trFn = (x: string) => m.trOther(lang as Parameters<typeof m.trOther>[0], T(x)); } catch { /* keep the site language */ } }
    const ctx = { history: hist.filter((h) => h.role === 'user').slice(0, -1).map((h) => h.text), tr: trFn };
    const own = pic ? await readPhoto(pic.big, ctx, text === T('Here is a photo of my phone. What does it need?') ? '' : text) : think(text, ctx);
    if (own) { ans = own; } else try {
      const r = await fetch('/api/samsoom', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: hist, lang: window.seI18n ? window.seI18n.lang() : 'en' }) });
      const j = r.ok ? await r.json() : { fallback: true };
      const lk = local(text);
      ans = j && !j.fallback && j.text ? (lk.parts ? { ...lk, t: j.text } : { t: j.text, act: j.action, emote: emoteFor(text, j.text) || 'happy' }) : lk;
    } catch { ans = local(text); }
    ans = styled(ans, cfg.tone);
    // modes: search shows the catalogue for every message, compare lines the grades up, quote collects a price list
    let cmp: string[] | undefined;
    if (!pic && cfg.mode !== 'chat') {
      const lk = lookup(text);
      if (cfg.mode === 'search') { if (lk.list.length) ans = { ...ans, t: (lk.model ? lk.model + ' · ' : '') + lk.list.length + ' ' + T('matching parts') + '. ' + T('Here are the best ones') + ':', parts: lk.list.slice(0, 8).map((p) => p.id), emote: 'found' }; }
      else if (cfg.mode === 'compare') { if (lk.list.length > 1) { cmp = lk.list.slice(0, 8).map((p) => p.id); ans = { ...ans, t: (lk.model || '') + ' · ' + T('every grade side by side') + ':', parts: undefined, emote: 'found' }; } else ans = { ...ans, t: T('Tell me a model and a part to compare, for example: iPhone 13 screen.'), parts: undefined }; }
      else if (cfg.mode === 'quote') { const pick = lk.list.find((p) => p.stock_qty > 0) || lk.list[0]; if (pick) { save((l) => l.map((c) => (c.id === cid ? { ...c, quote: [...(c.quote || []).filter((x) => x.id !== pick.id), { id: pick.id, qty: ((c.quote || []).find((x) => x.id === pick.id)?.qty || 0) + 1 }] } : c))); ans = { ...ans, t: T('Added to your quote') + ': ' + pick.modelName + ' · ' + pick.gradeName + '. ' + T('Ask for the next part, or send the quote below.'), parts: lk.list.slice(0, 3).map((p) => p.id), emote: 'happy' }; } else ans = { ...ans, t: T('Tell me the model and the part to add, for example: Galaxy A54 battery.'), parts: undefined }; }
    }
    await new Promise((r) => setTimeout(r, 450));
    setTyping(false); setMood(ans.emote || 'happy'); if (cfg.voice) import('@/lib/voice').then((m) => m.babble(String(ans.t || ''))).catch(() => {});
    // R16 (owner: "the voice reader is awful — can Samsoom read it with HIS cute voice, with feelings, in every language?")
    if (cfg.speak) import('@/lib/voice').then((m) => m.samSpeak(String(ans.t || ''), { rate: cfg.rate, pitch: cfg.pitch })).catch(() => { /* silent */ });
    const bot: Msg = { ...(cmp ? { cmp } : {}), mode: cfg.mode, t: ans.t, me: false, emote: ans.emote || null, own: true, parts: ans.parts, at: Date.now(), sug: followUps(ans, text), steps: aw.plan.map((s) => s.label), ms: Date.now() - t0, ...(ans.act ? { act: ans.act } : {}) };
    save((l) => l.map((c) => (c.id === cid ? { ...c, msgs: [...c.msgs, bot], at: Date.now() } : c)));
    if (ans.act === 'person') window.setTimeout(() => window.dispatchEvent(new CustomEvent('se:person')), 700); // R16: the hand-over opens the contact window by itself
  };
  /** a tool's result lands in the chat as Samsoom's answer (a new chat is opened when none is) */
  const toolOut = (o: ToolOut, title: string) => {
    let cid = id;
    if (!cid) { cid = 'c' + Date.now().toString(36); const c: Chat = { id: cid, title, named: false, msgs: [], at: Date.now() }; save((l) => [c, ...l]); setId(cid); history.replaceState(null, '', '/samsoom?c=' + cid); }
    const bot: Msg = { t: o.t, me: false, emote: o.emote || 'happy', own: true, parts: o.parts, at: Date.now(), sug: followUps(o), mode: 'tool', ...(o.act ? { act: o.act } : {}) };
    const me: Msg = { t: title, me: true, at: Date.now() };
    save((l) => l.map((c) => (c.id === cid ? { ...c, msgs: [...c.msgs.map((m) => ({ ...m, sug: undefined })), me, bot], at: Date.now() } : c)));
    setMood(o.emote || 'happy'); if (cfg.voice) import('@/lib/voice').then((m) => m.babble(o.t)).catch(() => {});
    if (o.emote !== 'celebrate' || tool !== 'book') setTool(null);
  };
  const openTool = (k: ToolKey) => { setTmenu(false); if (k === 'photo') { file.current?.click(); return; } setTool(k); };
  const fresh = () => { setId(null); setMood('wave'); history.replaceState(null, '', '/samsoom'); inp.current?.focus(); setSide(false); };
  const rate = (i: number, v: 1 | -1) => save((l) => l.map((c) => (c.id === id ? { ...c, msgs: c.msgs.map((m, k) => (k === i ? { ...m, rate: m.rate === v ? undefined : v } : m)) } : c)));
  const copy = (i: number, t: string) => { navigator.clipboard?.writeText(t).then(() => { setCopied(i); setTimeout(() => setCopied(null), 1400); }).catch(() => {}); };
  const talk = () => {
    if (listening) { rec.current?.stop(); return; }
    const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    type SR = { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void; stop: () => void };
    const C = w.SpeechRecognition || w.webkitSpeechRecognition; if (!C) return;
    const r = new C(); r.lang = window.seI18n ? window.seI18n.lang() : 'en'; r.interimResults = true;
    r.onresult = (e) => { let s = ''; for (let k = 0; k < e.results.length; k++) s += e.results[k][0].transcript; setQ(s); };
    r.onend = () => setListening(false); r.onerror = () => setListening(false);
    rec.current = r; setListening(true); try { r.start(); } catch { setListening(false); }
  };
  const person = () => window.dispatchEvent(new CustomEvent('se:person'));
  const contact = (mode: 'wa' | 'wc') => window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode, text: msgs.length ? msgs.slice(-6).map((m) => (m.me ? 'Me: ' : 'Samsoom: ') + m.t).join('\n') : '' } }));
  const info = (data() as unknown as { contact?: { phone?: string; email?: string } } | null)?.contact || {};
  const chatRef = (() => { const c = chats.find((x) => x.id === id); return c ? c.ref || ('SMC-' + c.id.replace(/^c/, '').toUpperCase().slice(-6)) : ''; })();
  const CONTACT: [string, string, () => void][] = [
    ['Live chat with the team', 'A real person, right on the website', () => { location.href = '/contact#chat'; }],
    ['WhatsApp', 'Fastest for stock, prices and orders', () => contact('wa')],
    ['WeChat', 'Add our number and send a message', () => contact('wc')],
    ['Call the shop', info.phone || '+971 4 273 3031', () => { location.href = 'tel:' + String(info.phone || '+97142733031').replace(/\s/g, ''); }],
    ['E-mail', info.email || 'samelectronics.uae@gmail.com', () => { location.href = 'mailto:' + (info.email || 'samelectronics.uae@gmail.com'); }],
    ['Visit the counter', 'Al Murar, Deira, Dubai', () => { location.href = '/contact#visit'; }],
  ];
  const cq = cur?.quote || [], qItems = cq.map((x) => ({ ...x, p: byId(x.id) })).filter((x) => x.p) as { id: string; qty: number; p: Product }[];
  const qTotal = qItems.reduce((a, x) => a + x.p.price * x.qty, 0);
  const setQty = (pid: string, d: number) => save((l) => l.map((c) => (c.id === id ? { ...c, quote: (c.quote || []).map((x) => (x.id === pid ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0) } : c)));
  const sendQuote = () => window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: 'wa', text: T('Quote request') + ':\n' + qItems.map((x) => '• ' + x.qty + ' × ' + x.p.modelName + ' ' + x.p.catName + ' (' + x.p.gradeName + ') · ' + priceText(x.p.price)).join('\n') + '\n' + T('Total') + ': ' + priceText(qTotal) } }));
  // the "Chat with us" sheet carries this conversation as its system message
  useEffect(() => { const w = window as unknown as { seChatContext?: () => string }; w.seChatContext = () => (msgs.length ? '*' + T('From my chat with Samsoom') + '*\n' + msgs.slice(-6).map((m) => (m.me ? T('Me') : 'Samsoom') + ': ' + m.t.split('\n')[0].slice(0, 160)).join('\n') : ''); return () => { delete w.seChatContext; }; }, [msgs]);
  const lastBot = msgs.length && !msgs[msgs.length - 1].me ? msgs.length - 1 : -1;

  return (
    <div className={'ak' + (cfg.big ? ' big' : '')}>
      <aside className={'ak-side' + (side ? ' open' : '')}>
        <button type="button" className="ak-new" onClick={fresh}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M12 5v14M5 12h14" /></svg>{T('New chat')}</button>
        <label className="ak-find"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg><input value={find} onChange={(e) => setFind(e.target.value)} placeholder={T('Search chats')} aria-label={T('Search chats')} /></label>
        <span className="ak-h">{T('Recents')}</span>
        <div className="ak-list">
          {chats.length ? chats.filter((c) => !find.trim() || (c.title + ' ' + c.msgs.map((m) => m.t).join(' ')).toLowerCase().includes(find.trim().toLowerCase())).map((c) => (
            <div key={c.id} className={'ak-it' + (c.id === id ? ' on' : '')}>
              {ren === c.id ? (
                <form onSubmit={(e) => { e.preventDefault(); save((l) => l.map((x) => (x.id === c.id ? { ...x, title: rname.trim() || x.title, named: true } : x))); setRen(null); }}><input autoFocus value={rname} onChange={(e) => setRname(e.target.value)} onBlur={() => setRen(null)} /></form>
              ) : (
                <button type="button" className="ak-open" onClick={() => { setId(c.id); setSide(false); history.replaceState(null, '', '/samsoom?c=' + c.id); }}><b>{c.title}</b><small>{new Date(c.at).toLocaleDateString()} · {c.msgs.length} {T('messages')}</small></button>
              )}
              <span className="ak-tools">
                <button type="button" onClick={() => { setRen(c.id); setRname(c.title); }} aria-label={T('Rename')} title={T('Rename')}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg></button>
                <button type="button" onClick={() => { save((l) => l.filter((x) => x.id !== c.id)); if (id === c.id) fresh(); }} aria-label={T('Delete')} title={T('Delete')}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg></button>
              </span>
            </div>
          )) : <small className="ak-none">{T('Your conversations will appear here.')}</small>}
        </div>
        <div className="ak-people">
          <span className="ak-h">{T('Prefer a person?')}</span>
          <button type="button" className="ak-contact" onClick={() => { setMenu(''); window.dispatchEvent(new CustomEvent('se:chatwith')); }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.4c4.8 0 8.6 3.2 8.6 7.3s-3.8 7.3-8.6 7.3c-.95 0-1.85-.13-2.7-.38L5.2 20.4l.85-3.6C4.5 15.4 3.4 13.2 3.4 10.7 3.4 6.6 7.2 3.4 12 3.4z" /><circle cx="9.3" cy="10.7" r="1.15" fill="currentColor" stroke="none" /><circle cx="14.7" cy="10.7" r="1.15" fill="currentColor" stroke="none" /></svg>{T('Chat with us')}</button>
          <div className="ak-acct">
            <a href="/account" className="ak-me"><span className={'ak-me-av lv' + (who?.lv || 0)}>{who ? who.name.trim().charAt(0).toUpperCase() : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>}</span><span><b>{who ? who.name : T('Guest')}</b><small>{who ? who.plan : T('Sign in for your card perks')}</small></span></a>
            <button type="button" className="ak-me-set" onClick={() => setMenu(menu === 'settings' ? '' : 'settings')} aria-label={T('Samsoom settings')} title={T('Samsoom settings')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg></button>
          </div>
        </div>
      </aside>

      <section className="ak-main">
        <header className="ak-top">
          <button type="button" className="ak-menu" onClick={() => setSide(!side)} aria-label={T('Chats')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h10" /></svg></button>
          <span className="ak-who"><span className="ak-av" data-sam-talk=""><LiveSam fit size={42} mood="idle" /></span><span><b>Samsoom</b><small><i />{typing ? (typing === 'photo' ? T('Reading your photo…') : T('Typing…')) : T('Online · replies instantly')}</small></span></span>
          <span className="ak-title">{cur ? cur.title : T('New chat')}</span>
          <span className="ak-acts">
            {/* R16: ONE way to reach a person. The person button is the only one in the bar; settings lives in the sidebar */}
            <button type="button" className="ak-human" onClick={() => { setMenu(''); window.dispatchEvent(new CustomEvent('se:chatwith')); }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.4c4.8 0 8.6 3.2 8.6 7.3s-3.8 7.3-8.6 7.3c-.95 0-1.85-.13-2.7-.38L5.2 20.4l.85-3.6C4.5 15.4 3.4 13.2 3.4 10.7 3.4 6.6 7.2 3.4 12 3.4z" /><circle cx="9.3" cy="10.7" r="1.15" fill="currentColor" stroke="none" /><circle cx="14.7" cy="10.7" r="1.15" fill="currentColor" stroke="none" /></svg><span>{T('Talk to a person')}</span></button>
          </span>
        </header>
        {menu ? <button type="button" className="ak-veil" aria-label={T('Close')} data-close="" onClick={() => setMenu('')} /> : null}
        {menu === 'contact' ? (
          <div className="ak-pop" role="dialog" aria-label={T('Chat with us')}>
            <b className="ak-pop-h">{T('Chat with us')}</b><small className="ak-pop-s">{T('Reach the team the way you like. Your chat with Samsoom can come along.')}</small>
            {CONTACT.map(([l, d, go], k) => <button key={l} type="button" className="ak-pop-i" onClick={() => { setMenu(''); go(); }}><em>{String(k + 1).padStart(2, '0')}</em><span><b>{T(l)}</b><small>{l === 'Call the shop' || l === 'E-mail' ? d : T(d)}</small></span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg></button>)}
          </div>
        ) : null}
        {confirmDel ? (
          <Portal>
          <span className="ak-scrim" aria-hidden="true" onClick={() => setConfirmDel(null)} />
          <div className="ak-pop ak-del" role="dialog" aria-modal="true" aria-label={T('Delete a chat?')}>
            <span className="ak-del-av"><LiveSam fit size={52} mood="think" /></span>
            <b className="ak-pop-h">{T('Move this to the bin?')}</b>
            <small className="ak-pop-s">{T('You can bring it back from the bin for 14 days. After that it is gone for good.')}</small>
            <span className="ak-set-a">
              <button type="button" className="ak-set-b" onClick={() => setConfirmDel(null)}>{T('Keep it')}</button>
              <button type="button" className="ak-set-b y" onClick={() => toBin(confirmDel.what === 'all' ? chats.map((c) => c.id) : [confirmDel.what])}>{T('Yes, move it to the bin')}</button>
            </span>
          </div>
          </Portal>
        ) : null}
        {menu === 'settings' ? (
          <Portal><span className="ak-scrim" aria-hidden="true" onClick={() => setMenu('')} />
          <div className="ak-pop wide ak-set" role="dialog" aria-modal="true" aria-label={T('Samsoom settings')}>
            <span className="ak-set-h"><b>{T('Samsoom settings')}</b><button type="button" className="ak-set-x" onClick={() => setMenu('')} aria-label={T('Close')} data-close="">×</button></span>
            <section><span className="ak-pop-l">{T('Answers')}</span>
              <small className="ak-set-d">{T('How Samsoom talks to you')}</small>
              <div className="ak-seg">{TONES.map(([k, l, d]) => <button key={k} type="button" className={cfg.tone === k ? 'on' : ''} onClick={() => setCfg({ tone: k })} aria-pressed={cfg.tone === k}><b>{T(l)}</b><small>{T(d)}</small></button>)}</div>
              <small className="ak-set-d">{T('Mode for new messages')}</small>
              <div className="ak-seg">{MODES.map(([k, l, d]) => <button key={k} type="button" className={cfg.mode === k ? 'on' : ''} onClick={() => setCfg({ mode: k })} aria-pressed={cfg.mode === k}><b>{T(l)}</b><small>{T(d)}</small></button>)}</div>
            </section>
            <section><span className="ak-pop-l">{T('His voice')}</span>
              <label className="ak-sw"><span><b>{T('Samsoom talks while he answers')}</b><small>{T('His little robot voice, in step with the text')}</small></span><input type="checkbox" checked={cfg.voice} onChange={(e) => setCfg({ voice: e.target.checked })} /><i /></label>
              <label className="ak-sw"><span><b>{T('Read answers aloud')}</b><small>{T('In Samsoom’s own voice, in every language')}</small></span><input type="checkbox" checked={cfg.speak} onChange={(e) => { setCfg({ speak: e.target.checked }); if (!e.target.checked) import('@/lib/voice').then((m) => m.stopSpeak()).catch(() => { /* */ }); }} /><i /></label>
              <span className="ak-range"><span><b>{T('Reading speed')}</b><small>{T('Calm')} · {T('Brisk')}</small></span><input type="range" min={0.6} max={1.4} step={0.05} value={cfg.rate} onChange={(e) => setCfg({ rate: Number(e.target.value) })} aria-label={T('Reading speed')} /></span>
              <span className="ak-range"><span><b>{T('His pitch')}</b><small>{T('Low')} · {T('Cute')}</small></span><input type="range" min={0.8} max={1.4} step={0.05} value={cfg.pitch} onChange={(e) => setCfg({ pitch: Number(e.target.value) })} aria-label={T('His pitch')} /></span>
              <button type="button" className="ak-set-b" onClick={() => { setCfg({ speak: true }); import('@/lib/voice').then((m) => m.samSpeak(T('Hi! I am Samsoom. Tell me your phone model and I will find the part.'), { rate: cfg.rate, pitch: cfg.pitch })).catch(() => { /* */ }); }}>{T('Hear his voice')}</button>
            </section>
            <section><span className="ak-pop-l">{T('Chat')}</span>
              <label className="ak-sw"><span><b>{T('Show related questions')}</b><small>{T('Under each answer')}</small></span><input type="checkbox" checked={cfg.sugs} onChange={(e) => setCfg({ sugs: e.target.checked })} /><i /></label>
              <label className="ak-sw"><span><b>{T('Larger text')}</b><small>{T('Easier to read')}</small></span><input type="checkbox" checked={cfg.big} onChange={(e) => setCfg({ big: e.target.checked })} /><i /></label>
              <label className="ak-sw"><span><b>{T('Enter sends the message')}</b><small>{T('Off: Enter adds a new line')}</small></span><input type="checkbox" checked={cfg.enter} onChange={(e) => setCfg({ enter: e.target.checked })} /><i /></label>
            </section>
            <section><span className="ak-pop-l">{T('Your data')}</span>
              <small className="ak-set-d">{T('Chats are kept only on this device.')}</small>
              <span className="ak-set-a">
                <button type="button" className="ak-set-b" disabled={!chats.length} onClick={downloadPdf}>{T('Download my chats (PDF)')}</button>
                <button type="button" className="ak-set-b" disabled={!chats.length} onClick={downloadTxt}>{T('Download as text')}</button>
                <button type="button" className="ak-pop-del" disabled={!chats.length} onClick={() => setConfirmDel({ what: 'all' })}>{T('Move all chats to the bin')}</button>
              </span>
            </section>
          </div></Portal>
        ) : null}
        <div className="ak-msgs" ref={box}>
          {!msgs.length ? (
            <div className="ak-hello">
              <div className="ak-card">
                <span className="ak-big"><LiveSam size={140} mood="idle" play={mood} /></span>
                <div>
                  <span className="ak-kick">{T('Samsoom · Sam Electronics assistant')}</span>
                  <h1 className="sp-h2">{who ? T('Hi') + ', ' + who.name.split(' ')[0] + '.' : T('Hello. What can I find for you?')}</h1>
                  <p className="sp-p">{T('A part, a price, a repair — or just say hello.')}</p>
                </div>
              </div>
              {news.length ? <div className="ak-news" role="status"><b>{T('Good news on your alerts')}</b>{news.map((n) => { const p = byId(n.id); return p ? <a key={n.id + n.what} href={'/shop?p=' + p.id}><span>{p.modelName} · {T(p.catName)} · {p.gradeName}</span><em>{n.what === 'back' ? T('Back in stock') : priceText(n.from || 0) + ' → ' + priceText(n.to || 0)}</em></a> : null; })}</div> : null}
              <span className="ak-sub">{T('Start with one of these')}</span>
              <div className="ak-start">{START.slice(0, 4).map(([n, t, qq]) => <button key={t} type="button" onClick={() => ask(T(qq))}><em>{n}</em><span><b>{T(t)}</b><small>{T(qq)}</small></span></button>)}</div>
              <button type="button" className="ak-codebtn" onClick={() => setCodes(!codes)} aria-expanded={codes}>{T('Where do I find my model code?')}</button>
              {codes ? <div className="ak-codes">{CODES.map(([b, d]) => <div key={b}><b>{b}</b><span>{T(d)}</span></div>)}<button type="button" className="sp-btn sm" onClick={() => { setCodes(false); file.current?.click(); }}>{T('Send Samsoom a screenshot')}</button></div> : null}
            </div>
          ) : msgs.map((m, i) => (
            <div key={i} className={'ak-m' + (m.me ? ' me' : '')}>
              {!m.me ? <span className="ak-mav" data-sam-talk=""><LiveSam fit size={34} mood="idle" play={i === msgs.length - 1 ? m.emote || undefined : undefined} /></span> : null}
              <div className="ak-col">
                <span className="ak-meta">{m.me ? T('You') : 'Samsoom'}{m.at ? ' · ' + hhmm(m.at) : ''}{!m.me && m.ms ? ' · ' + Math.max(1, Math.round(m.ms / 100) / 10) + 's' : ''}</span>
                {!m.me && m.steps && m.steps.length && !m.own ? (
                  <details className="ak-plan">
                    <summary><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>{T('Worked through')} {m.steps.length} {T('steps')}</summary>
                    <ol>{m.steps.map((s) => <li key={s}>{T(s)}</li>)}</ol>
                  </details>
                ) : null}
                <div className="ak-bub">
                  {m.img ? <img className="ak-img" src={m.img} alt={T('Your photo')} /> : null}
                  {m.me ? <p>{m.t}</p> : /\n•/.test(m.t) ? <Rich text={m.t} /> : <p>{i === msgs.length - 1 && m.own ? <Typed text={m.t} /> : m.t}</p>}
                  {m.cmp ? <div className="ak-cmp" role="table">{[['Grade', 'Maker', 'Warranty', 'Stock', 'Price']].map((h) => <div key="h" className="ak-cmp-r h" role="row">{h.map((x) => <span key={x} role="columnheader">{T(x)}</span>)}<span /></div>)}{m.cmp.map((pid) => { const p = byId(pid); return p ? <div key={pid} className="ak-cmp-r" role="row"><span><b>{p.gradeName}</b></span><span>{p.makerName}</span><span>{T(p.warranty || '')}</span><span className={p.stock_qty > 0 ? 'in' : 'out'}>{p.stock_qty > 0 ? T('in stock') : T('ask us')}</span><span><b>{priceText(p.price)}</b></span><button type="button" onClick={(e) => flyToCart(null, p.id, e)} aria-label={T('Add to cart')}>+</button></div> : null; })}</div> : null}
                  {m.parts ? <div className="ak-parts">{m.parts.map((pid) => { const p = byId(pid); return p ? <PartCard key={pid} p={p} line={cardLine(p.price, who)} /> : null; })}</div> : null}
                  {m.act === 'person' ? <button type="button" className="ak-go" onClick={person}>{T(ACT.person[0])}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button> : m.act && ACT[m.act] ? <a className={'ak-go' + (m.act === 'whatsapp' ? ' wa' : '')} href={ACT[m.act][1] + (m.act === 'whatsapp' ? '?text=' + encodeURIComponent('Hello Sam Electronics, I was chatting with Samsoom (ref ' + chatRef + '). ') : '')} target={ACT[m.act][1].startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{T(ACT[m.act][0])}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a> : null}
                </div>
                {!m.me ? (
                  <span className="ak-tools2">
                    <button type="button" className={playing === i ? 'on' : ''} onClick={() => { if (playing === i) { import('@/lib/voice').then((v) => v.stopSpeak()).catch(() => { /* */ }); setPlaying(null); return; } setPlaying(i); import('@/lib/voice').then((v) => v.samSpeak(m.t, { rate: cfg.rate, pitch: cfg.pitch, onEnd: () => setPlaying(null) })).catch(() => setPlaying(null)); }} aria-label={playing === i ? T('Stop reading') : T('Read it aloud')} title={playing === i ? T('Stop reading') : T('Read it aloud')}>{playing === i ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none" /></svg> : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></svg>}</button>
                    <button type="button" onClick={() => copy(i, m.t)} aria-label={T('Copy')} title={T('Copy')}>{copied === i ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12l5 5 9-10" /></svg> : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>}</button>
                    <button type="button" className={m.rate === 1 ? 'on' : ''} onClick={() => rate(i, 1)} aria-label={T('Helpful')} title={T('Helpful')}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v10H4V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 1H7" /></svg></button>
                    <button type="button" className={m.rate === -1 ? 'on' : ''} onClick={() => { rate(i, -1); if (m.rate !== -1) setRep(i); }} aria-label={T('Not helpful')} title={T('Not helpful')}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'scaleY(-1)' }}><path d="M7 10v10H4V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 1H7" /></svg></button>
                    <button type="button" className={rep === i || repDone.includes(i) ? 'on' : ''} disabled={repDone.includes(i)} onClick={() => setRep(rep === i ? null : i)} aria-label={T('Report this answer')} title={T('Report this answer')}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 21V4h11l-1.5 4L16 12H5" /></svg></button>
                  </span>
                ) : null}
                {rep === i ? (
                  <form className="ak-rep" onSubmit={(e) => { e.preventDefault(); report(i); }}>
                    <b>{T('What went wrong?')}</b>
                    <span className="ak-rep-c">{['Wrong answer', 'Wrong price or stock', 'Did not understand me', 'Not helpful', 'Something else'].map((r) => <button key={r} type="button" className={why === r ? 'on' : ''} onClick={() => setWhy(r)}>{T(r)}</button>)}</span>
                    <textarea rows={2} value={repTxt} onChange={(e) => setRepTxt(e.target.value)} placeholder={T('Tell us more (optional)')} />
                    <span className="ak-rep-a"><button type="button" onClick={() => setRep(null)}>{T('Cancel')}</button><button type="submit" className="y" disabled={!why}>{T('Send report')}</button></span>
                  </form>
                ) : repDone.includes(i) ? <small className="ak-rep-ok">{T('Thanks. The team has your report and will look at it.')}</small> : null}
                {cfg.sugs && i === lastBot && m.sug && !typing ? <div className="ak-rel"><span className="ak-rel-h"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h16M4 12h10M4 18h7" /></svg>{T('Related')}</span>{m.sug.map(([l, qq]) => <button key={l} type="button" onClick={() => ask(T(qq))}><span>{T(qq)}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></button>)}</div> : null}
              </div>
            </div>
          ))}
          {typing ? <div className="ak-m"><span className="ak-mav"><LiveSam fit size={34} mood="think" /></span><div className="ak-col"><span className="ak-meta">Samsoom</span><div className="ak-bub ak-typing">{typing === 'photo' ? <span className="ak-reading">{T('Reading your photo…')}</span> : null}<i /><i /><i /></div></div></div> : null}
        </div>
        <div className="ak-dock">
          {cfg.mode === 'quote' && qItems.length ? (
            <div className="ak-quote">
              <span className="ak-quote-h"><b>{T('Your quote')}</b><small>{qItems.length} {T('items')} · {T('Total')} <strong>{priceText(qTotal)}</strong></small></span>
              <div className="ak-quote-l">{qItems.map((x) => <span key={x.id}><em>{x.p.modelName} · {T(x.p.catName)} · {x.p.gradeName}</em><i><button type="button" onClick={() => setQty(x.id, -1)} aria-label="-">−</button>{x.qty}<button type="button" onClick={() => setQty(x.id, 1)} aria-label="+">+</button></i><b>{priceText(x.p.price * x.qty)}</b></span>)}</div>
              <span className="ak-quote-a"><button type="button" onClick={() => { qItems.forEach((x) => store.add(x.id, x.qty)); window.dispatchEvent(new CustomEvent('se:cart', { detail: { id: qItems[0].id } })); }}>{T('Add all to cart')}</button><button type="button" className="y" onClick={sendQuote}>{T('Send the quote on WhatsApp')}</button></span>
            </div>
          ) : null}

          
          {tmenu ? <><button type="button" className="ak-tveil" aria-label={T('Close')} data-close="" onClick={() => setTmenu(false)} /><div className="ak-tmenu" role="menu">{TOOLS.map(([k, l, d]) => <button key={k} type="button" role="menuitem" onClick={() => openTool(k)} className={k === 'trade' && who?.kind !== 'grid' ? 'lk' : ''}><span className="ak-tmi"><ToolIcon k={k} /></span><span><b>{T(l)}</b><small>{T(d)}</small></span>{k === 'trade' && who?.kind !== 'grid' ? <em>{T('Sam Supply')}</em> : null}</button>)}</div></> : null}
          {tool ? <ToolPanel key={tool} k={tool} who={who} close={() => setTool(null)} setMood={setMood} out={(o) => toolOut(o, T(TOOLS.find((x) => x[0] === tool)?.[1] || ''))} /> : null}
          {img ? <div className="ak-att"><img src={img.small} alt="" /><span>{T('Photo ready: Samsoom will read the model on it')}</span><button type="button" onClick={() => setImg(null)} aria-label={T('Remove the photo')}>×</button></div> : null}
          <form className="ak-in" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { pickImg(e.target.files?.[0]); e.target.value = ''; }} />
            <textarea ref={inp} rows={1} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && cfg.enter) { e.preventDefault(); ask(q); } }} placeholder={listening ? T('Listening…') : cfg.mode === 'search' ? T('Search the catalogue: model and part…') : cfg.mode === 'compare' ? T('Compare grades: model and part…') : cfg.mode === 'quote' ? T('Add to the quote: model and part…') : T('Message Samsoom…')} aria-label={T('Message Samsoom')} />
            <div className="ak-bar">
              <button type="button" className={'ak-plus' + (tmenu ? ' on' : '')} onClick={() => setTmenu(!tmenu)} aria-expanded={tmenu} aria-label={T('Tools')} title={T('Tools')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></button>
              <span className="ak-seg2" role="tablist" aria-label={T('Mode')}>{MODES.map(([k, l, d]) => <button key={k} type="button" role="tab" aria-selected={cfg.mode === k} className={cfg.mode === k ? 'on' : ''} title={T(d)} onClick={() => setCfg({ mode: k })}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: MICON[k] }} /><span>{T(l)}</span></button>)}</span>
              <span className="ak-bar-r">
                <span className="ak-pick">
                  <button type="button" className={'ak-pick-b' + (toneOpen ? ' on' : '')} onClick={() => setToneOpen(!toneOpen)} aria-haspopup="listbox" aria-expanded={toneOpen} aria-label={T('Tone')}>{T(TONES.find(([k]) => k === cfg.tone)?.[1] || 'Friendly')}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg></button>
                  {toneOpen ? <><button type="button" className="ak-tveil" aria-label={T('Close')} onClick={() => setToneOpen(false)} /><span className="ak-pick-l" role="listbox" aria-label={T('Tone')}>{TONES.map(([k, l, d]) => <button key={k} type="button" role="option" aria-selected={cfg.tone === k} className={cfg.tone === k ? 'on' : ''} onClick={() => { setCfg({ tone: k }); setToneOpen(false); }}><b>{T(l)}</b><small>{T(d)}</small><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M5 12l5 5 9-10" /></svg></button>)}</span></> : null}
                </span>
                {canTalk ? <button type="button" className={'ak-clip' + (listening ? ' rec' : '')} onClick={talk} aria-label={T('Speak your question')} title={T('Speak your question')}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg></button> : null}
                <button type="submit" className="ak-send" disabled={(!q.trim() && !img) || !!typing} aria-label={T('Send')}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
              </span>
            </div>
          </form>
          {/* R16: not just WhatsApp any more — it opens the contact window (call, WhatsApp, WeChat, e-mail) */}
          <button type="button" className="ak-note ak-note-b" onClick={() => setMenu('contact')}>{T('Samsoom can make mistakes. Prices and stock are confirmed by the team.')} <u>{T('Check with us')}</u></button>
        </div>
      </section>
    </div>
  );
}

function PartCard({ p, line }: { p: Product; line?: string }) {
  const img = useRef<HTMLImageElement>(null), st = useStore(), on = st.alerts.includes(p.id);
  return (
    <div className="ak-part">
      <a href={'/shop?p=' + p.id}><img ref={img} src={p.img} alt="" /></a>
      <span><a href={'/shop?p=' + p.id}><b>{T(((data()?.categories || []) as { id: string; one?: string }[]).find((c) => c.id === p.category)?.one || p.catName) + ' ' + p.modelName}</b></a><small>{p.gradeName} · {p.makerName} · {p.stock_qty > 0 ? T('in stock') : T('ask us')}</small><b className="ak-pr">{priceText(p.price)}</b>{line ? <small className="ak-pts">{line}</small> : null}</span>
      <button type="button" className={'ak-bell' + (on ? ' on' : '')} onClick={() => { if (!on) watchBase(p.id, p.stock_qty > 0 ? 'price' : 'stock'); store.alert(p.id); }} aria-pressed={on} aria-label={p.stock_qty > 0 ? T('Watch the price') : T('Tell me when it is back')} title={on ? T('Alert on') : p.stock_qty > 0 ? T('Watch the price') : T('Tell me when it is back')}><svg width="16" height="16" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></svg></button>
      <button type="button" className="ak-add" onClick={(e) => flyToCart(img.current, p.id, e)} aria-label={T('Add to cart')} title={T('Add to cart')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></button>
    </div>
  );
}
