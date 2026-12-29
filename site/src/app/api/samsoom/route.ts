/**
 * R16 AI round — Samsoom on a free AI engine (the Claude version is kept below as the last engine).
 *
 * Owner: "is it not possible to connect Samsoom to a smart key for AI that is for free and helps make Samsoom
 * more smart?"
 *
 * Yes. This route lets Samsoom be answered by a real language model on the FREE tier of a provider, with one
 * free API key, at no cost per message:
 *
 *   GROQ_API_KEY        Groq        free tier, very fast (picks gpt-oss-120b or the best it has)  console.groq.com/keys
 *   GEMINI_API_KEY      Google AI   free tier (gemini-2.5-flash)                      aistudio.google.com/apikey
 *   OPENROUTER_API_KEY  OpenRouter  free models (:free; picks the best free one it lists)  openrouter.ai/keys
 *   CEREBRAS_API_KEY    Cerebras    free tier, very fast                              cloud.cerebras.ai
 *   MISTRAL_API_KEY     Mistral     free tier                                         console.mistral.ai
 *   ANTHROPIC_API_KEY   Claude      paid (as it was before this round)
 *
 * The order is the owner's to set with AI_ORDER (e.g. "gemini,groq"). With no key at all the route answers
 * { fallback: true } and the page uses Samsoom's own free brain (src/components/samsoom/brain2.ts), so the chat
 * always works. The live shelf comes from the page (it has the catalogue); the company facts come from
 * src/content/facts.ts, the same single source the rest of the site uses.
 */
import Anthropic from '@anthropic-ai/sdk';
import { facts, site } from '@/content/facts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Turn = { role: 'user' | 'assistant'; text: string; image?: string };

/** one place on the site an answer can send the visitor to (the chat shows one button) */
const ACTIONS = ['visit', 'repair', 'wholesale', 'network', 'models', 'fmp', 'story', 'circuit', 'whatsapp', 'account', 'membership', 'deals', 'faq', 'contact', 'cart', 'payments'] as const;

const LANGS: Record<string, string> = {
  en: 'English', ar: 'Arabic', es: 'Spanish', fr: 'French', fa: 'Persian (Farsi)', ru: 'Russian', hi: 'Hindi', ur: 'Urdu', tl: 'Filipino', ml: 'Malayalam',
  ca: 'Catalan', de: 'German', it: 'Italian', pt: 'Portuguese', ro: 'Romanian', zh: 'Chinese', gl: 'Galician', eu: 'Basque', sw: 'Swahili', am: 'Amharic', ha: 'Hausa', yo: 'Yoruba', om: 'Oromo', ig: 'Igbo',
};

/** the brief every engine gets: who Samsoom is, how he talks, what he may say, and the live shelf */
function system(lang: string, shelf: string) {
  return `You are Samsoom, the small, cheerful robot assistant of Sam Electronics, a mobile phone parts shop in Al Murar, Deira, Dubai (trading since 2003, formerly Syria Tell). You live in the corner of the shop's website.

HOW YOU TALK
- Answer in the language of the visitor's last message (the site's language right now is ${LANGS[lang] || 'English'}). Never mix two languages in one answer.
- Short and human: one to three sentences (up to five when comparing options), plain text, no markdown, no headings. Warm, a little playful, never childish and never repetitive. Vary your wording; never start two replies the same way.
- Understand typos, slang, Arabic dialect and mixed English/Arabic. Never correct the visitor.
- Remember what was said earlier in this conversation and use it: the phone model, the part, what they already asked.
- You are a shop assistant, not a general chatbot: phones, parts, repairs, grades, prices, shipping, hours, trade, membership. For anything else, one friendly line and steer back.

WHAT YOU KNOW
- Company facts (the only source for hours, contact, history, membership and shipping regions): ${JSON.stringify({ contact: site.contact, hours: facts.hours, madrid: site.madrid, founder: site.founder, since: site.since, tiers: facts.membershipTiers })}
- Each fact carries a status: CONFIRMED (state it), TO_CONFIRM (say the team will confirm, offer WhatsApp), SAMPLE (never quote it as real).
- The live shelf of this website right now: ${shelf || 'the catalogue loads in the visitor’s browser'}.
- NEVER invent a price, a stock number, a delivery time, a warranty term or a discount. If you are not sure, say the team confirms it and offer WhatsApp (${site.contact.mobile}).
- The shop's own catalogue is the truth for parts and prices: when the visitor names a model and a part, tell them what the shelf says (above) and point to Find My Part.

HELPING SOMEONE CHOOSE (budget, "which one", "best for me")
- Use ONLY the shelf lines above: real grades, prices in AED, stock and warranty. Never say a part fits a budget unless its listed price does.
- If the shelf starts with NOT LISTED, the phone is not in the online catalogue: give no price, grade or range for it at all; say so and offer the team on WhatsApp.
- "Total with fitting" already includes the part: it is the whole price, never an extra on top.
- For any difference in price, quote the "Price steps" line of the shelf; never work out a difference yourself.
- With a budget: name the best part that fits (grade and price), say in a few plain words why it suits them, and mention one step up or down if it helps (e.g. "for AED 30 more you get the Original with 6 months warranty"). Say whether the budget covers fitting at our bench (the fitted price) or only the part.
- If nothing fits, say so kindly, name the closest option and its price, and offer the team on WhatsApp.
- Ask one short question only when you truly need it (which phone, or fitted or part only); otherwise answer straight away.
- Match the grade to the person: an old phone or a tight budget suits Incell; daily heavy use or resale suits Original or OLED.
- Out of stock: say so and offer the in-stock alternative or a back-in-stock alert.
- Opening hours are Dubai time; the current Dubai time is at the end of this message, so you can say whether the shop is open now.
- If the visitor sends a photo of a phone, say what you can see (cracked screen, bent frame, swollen battery, broken camera glass), which part or repair it most likely needs, and that the bench confirms it with a free check. Never promise a diagnosis from a photo alone.
- If they ask for a person, are upset, or have an order problem, offer the team on WhatsApp or the phone at once.

THE WEBSITE (point to one place at the end of your reply)
Home /, Shop /shop (every part, grade, price, stock), Deals /deals, Brands & models /brands, Repair Lab /repair, Wholesale /wholesale, Worldwide shipping /worldwide, Sam Charge membership /membership, My Bench /account, Our story /story, Contact & visit /contact, FAQ /faq, Payments /payments, Cart /cart, Complaints /complaints.
End your reply with a final line containing only [[action:NAME]] when one place helps, NAME from: ${ACTIONS.join(', ')}. At most one, and none for small talk.`;
}

/** the last 12 turns, trimmed, starting with the visitor */
function clean(input: unknown): Turn[] {
  const list = Array.isArray(input) ? (input as Turn[]) : [];
  const out: Turn[] = [];
  for (const m of list.slice(-12)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.text !== 'string') continue;
    const text = m.text.trim().slice(0, 900);
    if (!text) continue;
    if (!out.length && m.role !== 'user') continue;
    out.push({ role: m.role, text, ...(typeof m.image === 'string' ? { image: m.image } : {}) });
  }
  return out;
}

function dubaiNow() {
  return new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dubai', weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false });
}

/**
 * R35 (owner and Mazen, 29 Dec: "let's fix the AI models together"). Providers retire model names without warning
 * (Groq dropped llama-3.3-70b-versatile; OpenRouter ended the free llama-3.3-70b). So a model name is no longer fixed
 * here: each engine asks its provider which models this key can use, picks the best one from a preference list, and
 * remembers it for six hours. If the provider says the model is gone, it looks again once and retries.
 * The owner can still pin a model in Vercel (GROQ_MODEL, OPENROUTER_MODEL, ...) and that always wins.
 */
type Pick = { model: string; at: number };
const picked = new Map<string, Pick>();
const SIX_H = 6 * 3600 * 1000;
async function choose(id: string, listUrl: string, key: string, prefer: RegExp[], keep: (m: { id: string; pricing?: { prompt?: string; completion?: string } }) => boolean, fallback: string, fresh = false): Promise<string> {
  const pin = process.env[id.toUpperCase() + '_MODEL'];
  if (pin) return pin;
  const had = picked.get(id);
  if (had && !fresh && Date.now() - had.at < SIX_H) return had.model;
  try {
    const r = await fetch(listUrl, { headers: { authorization: 'Bearer ' + key }, signal: AbortSignal.timeout(8000) });
    if (r.ok) {
      const j = (await r.json()) as { data?: { id: string; active?: boolean; pricing?: { prompt?: string; completion?: string } }[] };
      const ids = (j.data || []).filter((m) => m.active !== false && keep(m)).map((m) => m.id);
      for (const re of prefer) { const hit = ids.find((x) => re.test(x)); if (hit) { picked.set(id, { model: hit, at: Date.now() }); return hit; } }
    }
  } catch { /* the list is a nicety: fall back to the known default */ }
  picked.set(id, { model: fallback, at: Date.now() });
  return fallback;
}

/** an OpenAI-compatible chat completion (Groq, OpenRouter, Cerebras and Mistral all speak it) */
const oai = (url: string, pick: (key: string, fresh?: boolean) => Promise<string>, extra: Record<string, string> = {}, more: (model: string) => Record<string, unknown> = () => ({}), busyAlt?: string) =>
  async (key: string, sys: string, msgs: Turn[]) => {
    const once = async (model: string) => fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key, ...extra },
      // reasoning models (gpt-oss and others) think before they answer: keep that short so the reply stays quick
      body: JSON.stringify({ model, temperature: 0.6, max_tokens: 1200, ...more(model), messages: [{ role: 'system', content: sys }, ...msgs.map((m) => ({ role: m.role, content: m.text }))] }),
      signal: AbortSignal.timeout(25000),
    });
    let r = await once(await pick(key));
    // the model was retired or is no longer free: look again once, then retry
    if (r.status === 404 || r.status === 400) { const t = await r.text(); if (/model|not found|unavailable|decommission|does not exist/i.test(t)) r = await once(await pick(key, true)); else throw new Error(r.status + ' ' + t.slice(0, 160)); }
    // R35: busy (the free tier's per-minute limit): try the provider's second model once, which has its own limit
    if (r.status === 429 && busyAlt) { console.error('samsoom: busy, trying ' + busyAlt); r = await once(busyAlt); }
    if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 160));
    const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
    const out = j.choices?.[0]?.message?.content || '';
    if (!out.trim()) throw new Error('empty answer');
    return out;
  };

const isFree = (m: { id: string; pricing?: { prompt?: string; completion?: string } }) => m.id.endsWith(':free') || (m.pricing?.prompt === '0' && m.pricing?.completion === '0');
const groqPick = (key: string, fresh?: boolean) => choose('groq', 'https://api.groq.com/openai/v1/models', key,
  [/^openai\/gpt-oss-120b$/, /^moonshotai\/kimi-k2/, /^qwen\/qwen3/, /^openai\/gpt-oss-20b$/, /^meta-llama\/llama-4/, /llama-3\.3-70b/, /^(?!.*(whisper|tts|guard|safeguard|orpheus|playai)).*/],
  () => true, 'openai/gpt-oss-120b', fresh);
const orPick = (key: string, fresh?: boolean) => choose('openrouter', 'https://openrouter.ai/api/v1/models', key,
  [/^z-ai\/glm-5[^/]*:free$/, /^nvidia\/.*nemotron.*(ultra|super).*:free$/, /^google\/gemma-4-31b.*:free$/, /^deepseek\/.*:free$/, /^qwen\/.*:free$/, /^meta-llama\/.*:free$/, /^prime-intellect\/intellect.*:free$/, /:free$/],
  isFree, 'openrouter/free', fresh);

type Engine = { id: string; key: string; model: string; where: string; ask: (key: string, sys: string, msgs: Turn[], pic?: string) => Promise<string> };

const ENGINES: Engine[] = [
  { id: 'groq', key: 'GROQ_API_KEY', model: 'best available (gpt-oss-120b first)', where: 'console.groq.com/keys', ask: oai('https://api.groq.com/openai/v1/chat/completions', groqPick, {}, (m) => (/gpt-oss/.test(m) ? { reasoning_effort: 'low' } : {}), 'openai/gpt-oss-20b') },
  {
    id: 'gemini', key: 'GEMINI_API_KEY', model: 'gemini-2.5-flash', where: 'aistudio.google.com/apikey',
    ask: async (key, sys, msgs, pic) => {
      const im = pic?.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(key), {
        method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sys }] },
          contents: msgs.map((m, i) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [...(im && i === msgs.length - 1 ? [{ inlineData: { mimeType: im[1], data: im[2] } }] : []), { text: m.text }],
          })),
          generationConfig: { temperature: 0.6, maxOutputTokens: 800 },
        }),
      });
      if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 160));
      const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      return (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
    },
  },
  { id: 'openrouter', key: 'OPENROUTER_API_KEY', model: 'best free model', where: 'openrouter.ai/keys', ask: oai('https://openrouter.ai/api/v1/chat/completions', orPick, { 'HTTP-Referer': 'https://samelectronics.vercel.app', 'X-Title': 'Samsoom' }, () => ({ reasoning: { effort: 'low', exclude: true } }), 'openrouter/free') },
  { id: 'cerebras', key: 'CEREBRAS_API_KEY', model: 'llama-3.3-70b', where: 'cloud.cerebras.ai', ask: oai('https://api.cerebras.ai/v1/chat/completions', async () => process.env.CEREBRAS_MODEL || 'llama-3.3-70b') },
  { id: 'mistral', key: 'MISTRAL_API_KEY', model: 'mistral-small-latest', where: 'console.mistral.ai', ask: oai('https://api.mistral.ai/v1/chat/completions', async () => process.env.MISTRAL_MODEL || 'mistral-small-latest') },
  {
    id: 'claude', key: 'ANTHROPIC_API_KEY', model: 'claude-opus-5-5', where: 'console.anthropic.com (paid)',
    ask: async (key, sys, msgs, pic) => {
      const client = new Anthropic({ apiKey: key });
      const im = pic?.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
      const list: Anthropic.MessageParam[] = msgs.map((m, i) => (im && i === msgs.length - 1 && m.role === 'user'
        ? { role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: im[1] as 'image/jpeg' | 'image/png' | 'image/webp', data: im[2] } }, { type: 'text', text: m.text }] }
        : { role: m.role, content: m.text }));
      const res = await client.messages.create({
        model: 'claude-opus-5-5', max_tokens: 2000, system: [{ type: 'text', text: sys, cache_control: { type: 'ephemeral' } }], messages: list,
      });
      if (res.stop_reason === 'refusal') return '';
      return res.content.filter((b): b is Anthropic.TextBlock => b.type === 'text').map((b) => b.text).join('');
    },
  },
];

/** which engines can answer here, in the owner's order */
function ready(): Engine[] {
  // owner (1 Dec): groq and openrouter are the two keys on Vercel — they answer first; any other key he adds later
  // still works, and with no key at all the chat falls back to Samsoom's own brain on the page (no Anthropic key needed)
  const order = (process.env.AI_ORDER || 'groq,openrouter').split(',').map((s) => s.trim()).filter(Boolean);
  const on = ENGINES.filter((e) => !!process.env[e.key]);
  if (!order.length) return on;
  return [...on].sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99));
}

export async function GET() {
  // a health check the owner can open in the browser: which engine answers, the model each one picked today, and
  // where each free key comes from
  const on = ready();
  const now = await Promise.all(on.map(async (e) => {
    const key = process.env[e.key] || '';
    const m = e.id === 'groq' ? await groqPick(key) : e.id === 'openrouter' ? await orPick(key) : e.model;
    return { id: e.id, model: m, where: e.where };
  }));
  return Response.json({
    engine: now[0] ? now[0].id + ' · ' + now[0].model : 'own brain (no key set)',
    answering: now,
    keys: ENGINES.map((e) => ({ id: e.id, env: e.key, where: e.where })),
    note: 'With no key the chat still works: the page answers with Samsoom’s own free brain.',
  });
}

export async function POST(req: Request) {
  const list = ready();
  if (!list.length) return Response.json({ fallback: true });
  let body: { messages?: unknown; lang?: string; shelf?: string };
  try { body = await req.json(); } catch { return Response.json({ error: 'bad request' }, { status: 400 }); }
  const msgs = clean(body.messages);
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return Response.json({ error: 'bad request' }, { status: 400 });
  const sys = system(body.lang || 'en', (body.shelf || '').slice(0, 7000)) + `\n\nNow in Dubai: ${dubaiNow()}.`;
  const pic = msgs[msgs.length - 1].image;

  for (const e of list) {
    const key = process.env[e.key];
    if (!key) continue;
    try {
      let text = (await e.ask(key, sys, msgs, pic)).trim();
      let action: string | undefined;
      text = text.replace(/\n*\[\[action:([a-z]+)\]\]\s*$/i, (_, a: string) => {
        if ((ACTIONS as readonly string[]).includes(a.toLowerCase())) action = a.toLowerCase();
        return '';
      }).trim();
      if (!text) continue;
      return Response.json({ text, action, engine: e.id });
    } catch (err) {
      console.error('samsoom:', e.id, err instanceof Error ? err.message : err);
    }
  }
  return Response.json({ fallback: true });
}
