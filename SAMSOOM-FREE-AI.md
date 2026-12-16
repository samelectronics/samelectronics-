# Samsoom on a free AI key — the switch (R16 AI round)

**Short answer to the owner:** yes. Samsoom can be answered by a real, smart language model **on a free
tier**, with one free key, and it costs nothing per message. No card, no billing account.

Right now the site already works with **no key at all**: Samsoom answers from his own brain
(`src/components/samsoom/brain2.ts`), which reads the live catalogue, the grades, prices, stock, hours,
shipping countries and the 24 site languages. That never stops working. A key only makes him **think
better**, not "work".

## What was built this round (already in the code, no key needed)

| File | What it does |
|---|---|
| `src/components/samsoom/aware.ts` | **new** — Samsoom's awareness layer: an 18-page **site map** (so he can point anywhere, not 9 places), **live catalogue tools** he runs himself (`modelParts`, `bestValue`, `compareGrades`), a **language matrix** for all 24 site languages, the **thinking plan** shown in the chat, and a **chat reference** (SMC-xxxxx) the visitor can quote to the team |
| `src/components/samsoom/AskPage.tsx` | uses all of the above: he now detects the visitor's language (Arabic, Spanish, French, Persian, Russian, Hindi, Urdu, Tagalog, Malayalam, Chinese, German, Italian, Portuguese, Romanian, Catalan, Galician, Basque, Swahili, Amharic, Hausa, Yoruba, Oromo, Igbo), shows the steps he took with the real time, and the follow-up chips are about **the phone the visitor actually asked about** |
| `src/styles/ask.css` | the small "Worked through N steps" line under his answer |
| `src/app/api/samsoom/route.free.ts` | **new** — the multi-engine route: one file, five free providers + Claude, in the owner's order, each with a real fallback to the next. It also answers `GET /api/samsoom` with which engine is live and where each key comes from |

## The free keys (pick one; more than one is fine, they are tried in order)

| Provider | Environment variable | Free model used | Where the key comes from |
|---|---|---|---|
| **Groq** (fastest, recommended first) | `GROQ_API_KEY` | `llama-3.3-70b-versatile` | https://console.groq.com/keys |
| **Google AI Studio** | `GEMINI_API_KEY` | `gemini-2.5-flash` | https://aistudio.google.com/apikey |
| **OpenRouter** | `OPENROUTER_API_KEY` | `meta-llama/llama-3.3-70b-instruct:free` | https://openrouter.ai/keys |
| **Cerebras** | `CEREBRAS_API_KEY` | `llama-3.3-70b` | https://cloud.cerebras.ai |
| **Mistral** | `MISTRAL_API_KEY` | `mistral-small-latest` | https://console.mistral.ai |
| Claude (paid, optional) | `ANTHROPIC_API_KEY` | `claude-opus-5-5` | https://console.anthropic.com |

Order: `AI_ORDER=gemini,groq,openrouter` (comma separated). Unset = the order in the table.

## How to switch it on (two ways)

**A. On Vercel (production / preview):** Project → Settings → Environment Variables → add `GROQ_API_KEY`
(and any others) → Redeploy. Nothing else changes.

**B. Locally:** put the key in `site/.env.local`:

```
GROQ_API_KEY=gsk_...
```

then restart `npm run dev`.

**To make the free route the live one**, replace the current file with the new one:

```
cp site/src/app/api/samsoom/route.free.ts site/src/app/api/samsoom/route.ts
```

That is the only switch. The page needs no change: it already calls `/api/samsoom` and, when the route
answers `{ fallback: true }` (no key, or every engine failed), it answers with Samsoom's own brain. The
Claude version is kept inside the new file as the last engine, so nothing is lost.

## What the owner can check

- `GET /api/samsoom` in the browser → `{ engine: "groq · llama-3.3-70b-versatile", answering: [...], keys: [...] }`
  or `{ engine: "own brain (no key set)" }` when no key is set.
- Chat on `/samsoom` in Arabic → he answers in Arabic, whatever the site language is.
- Chat "Galaxy A54 screen" → the answer is about the A54 and the follow-up chips are about the A54.
- Chat "متى تفتحون؟" → Arabic hours, from the real schedule.
- Every answer shows "Worked through N steps" — tap it to see what he actually did.

## The honest limits of a free tier

- Free tiers have a **rate limit** (requests per minute/day). The route tries the next key when one is
  refused, and falls back to his own brain after that, so the chat never goes dead.
- A free model is smaller than Claude: excellent at language, still told to treat the site's catalogue and
  `src/content/facts.ts` as the only truth for prices, stock and hours.
- No photo reading on Groq/OpenRouter/Cerebras/Mistral (text only); **Gemini** reads photos. Samsoom's own
  brain reads photos in the browser for free, so photos keep working with no key.

## What is still open (owner's call)

1. Which key to use (Groq is the fastest to get: no card, one minute).
2. Whether to keep the paid Claude engine in the list at all.
3. The PDF feedback (89 pages, 3 files) is still waiting in batches; the AI part was taken first, as asked.
