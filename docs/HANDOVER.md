# Sam Electronics website: full handover for the new coding chat

*Written 29 November 2026. Attach this file to the first message of the new chat.*

---

## 0. Read this first (for the new coding assistant)

You are taking over the **Sam Electronics website** (and the staff **Control Room**) from a previous chat that grew too long. The site is live and deployed. Your job is to keep improving it with the owner, **Mazen** (the owner's son, who runs the project), working through his review comments section by section.

**Before you write any code:**
1. Read, in the repo, in this order:
   - `docs/CLAUDE.md` (project memory; older rounds)
   - `docs/PROGRESS.md` (every round up to R11)
   - `docs/IMPLEMENTATION_NOTES.md`
   - `site/README.md`
   - `site/AGENTS.md`
   - `docs/PLAN_R9.md` and `docs/PLAN_R10.md`
   - this file
2. Then run `git log --oneline | head -20`. R12–R15 (14–21 Nov) are only described in commit messages; see section 9.
3. Then reply to Mazen with:
   - a short summary of what the site is and how it's built,
   - the open items in section 10,
   - questions if anything is unclear.

   Don't start changing things until he says go.

**How Mazen works:**
- He writes fast and informally, often with typos. Read for intent, and ask one short question if a request is truly unclear.
- He sends review comments with screenshots, page by page.
- He wants **premium, bold, techy, smooth** work, "not cheap". He notices small details: alignment, glow colours, cut-off text, dead space, jumpy animations.
- Show results with real screenshots (desktop, tablet and phone) before saying something is done.
- Be honest about what wasn't checked.
- Work in batches. After each batch, list every point from his message with done / not done.

---

## 1. Who we are (the business)

- **Sam Electronics L.L.C.**: mobile-phone **spare parts, repairs and wholesale**, at **Al Murar, Deira, Dubai (UAE)**.
- **History (use only this):**
  - **2003:** opened as "Syria Tell" in Deira.
  - **2011:** moved to the current, bigger shop in Al Murar.
  - **2015–2019:** a third branch inside the market.
  - **2020:** renamed Sam Electronics, same management.
  - **Now:** opening a branch in **Madrid, Spain**, called **ALLO MADRID**.
- Say "**more than 20 years**". Same management from day one. The founder and owner is **Tarek Alchoumari** (Mazen's father).
- **What we sell:** screens (LCD/OLED), batteries, flex cables, charging ports, back covers, frames/housings, cameras, speakers, small parts, repair tools. 14+ brands, hundreds of models.
- **Brands:** Apple · Samsung · Xiaomi · Redmi · POCO · Realme · Oppo · Vivo · Huawei · Honor · Google · Sony · Tecno · Infinix.
- **Honest grading:**
  - Every part shows its quality grade (Original, OLED, Incell, AAA, AA, Compatible, Standard, Service Pack, High Copy…) and its manufacturer type (Service Pack, OEM, Refurbished…).
  - Use full grade names, never abbreviations.
- **Every part is tested on the bench** before it leaves.
- **Customers:** repair shops (core), traders and bulk buyers, everyday people. Ships worldwide.
- **Slogan:** "Quality · Warranty · Price".
- **Personality:** expert, honest, direct, technical but warm. Premium and serious, never a cheap accessory stall.
- **Contact details:** they live in `site/src/content/facts.ts` (single source; never hard-code them). Main line +971 4 273 3031. WhatsApp and WeChat use the same number, +971 50 342 0015, and are always shown together in WhatsApp green. Instagram @samelectronics.uae. Plus Code 78G4+3H2.
- **Facts status:** facts are marked CONFIRMED / TO_CONFIRM / SAMPLE in `facts.ts`, and `openQuestions()` lists what the owner still has to confirm. **Prices, stock, ratings and follower counts are samples** until the owner sends real data.

---

## 2. Brand look (rules that apply everywhere)

**Colours:**
| Token | Value | Use |
|---|---|---|
| Logo yellow | **#F7C032** | Full strength, never dimmed or muddy. Glow #FFDB6E |
| Graphite | **#3D3E3F / #26282B / #1A1B1D** | Dark surfaces. **Never pure black.** Avoid heavy black blocks |
| White / fog | #FFFFFF / #F2F3F4 | Light sections, panels |

- **Never** gold, amber, orange, cyan, or random colours.
- Yellow is for light, glows, highlights and buttons. On light backgrounds, small titles are graphite chips with yellow text.
- Neighbouring sections never share the same colour or environment. Rotate yellow, graphite, white and fog, and give each section its own material (brushed aluminium, diamond plate with a drifting LED glow, dark glass, blueprint, studio stage…).

**Type:**
- Space Grotesk for headings.
- Inter for body text.
- JetBrains Mono for data, codes and tags.
- IBM Plex Sans Arabic for Arabic.
- Wordmark "SAM ELECTRONICS": Space Grotesk 600, tracked .16em.

**Logo:** the round Sam Electronics logo (`assets/se-logo.png`) is never altered. In the nav, tab icon and app icons it has one glowing LED ring and a steel frame.

**Visual language:**
- **Circuits:** live circuit traces with 45° bends and pads at the ends, light streaks running along them. Calm buses away from section edges. Circuits must never cross text or buttons (24 px clearance).
- **Moving glow line** along the top edge of each section.
- **Teardown:** an exploded phone, and studio "cinematic stage" page titles with each page's own giant outlined word.
- **Products and devices:** realistic 3D renders, studio-real.
- **Motion:**
  - entry animations replay on re-entry;
  - smooth, 60 fps, transform and opacity only;
  - springy hover and a press ring on every button;
  - quiet synthesized click and typing sounds (they follow the Sounds setting and never play in the Control Room).

**Banned:** decorative floating parts, fake stars or reviews, "sample" labels on the public site, long dashes in text, airport/travel metaphors (use Packed · Dispatched · In transit · Customs · Delivered), "AED 0" (show "Request it" or "Ask on WhatsApp" instead).

**Samsoom (mascot and assistant):**
- Looks: a friendly phone-shaped robot with a graphite body, a yellow LED dot-matrix face with big glowing eyes, cable arms and hands, and an antenna.
- **Launcher:** the round launcher bottom corner, plus a full chat page `/samsoom`.
- **Chat:** history menu, photo reading (free OCR via tesseract.js), model-code helper, hand-over to a person.
- **Voice and tour:** a Web Audio voice with the mouth in sync, and a first-visit tour (language first, then a walk through the page; `window.seTour()` replays it).

**Spelling:** American spelling in the shop (Customize, color).

---

## 3. The website: what it is

- **Stack:**
  - **Next.js 16** (App Router, React 19, TypeScript), app in **`site/`**.
  - Read `site/AGENTS.md`: this Next.js version has breaking changes, so check `node_modules/next/dist/docs/` before using an API.
- **The home page:**
  - It started as a Claude Design prototype (`design/project/Sam Electronics Home v3.dc.html`) converted into React by a generator.
  - It is client-only, because the design code reads `window`.
  - Generated code lives in `src/components/dc/`, `src/components/home/sections/`, `src/styles/dc.generated.css` and `src/dc/head.generated.ts`, built by `scripts/dc-codegen.mjs` (`npm run dc:build`, `npm run dc:check`).
  - Many sections have since been **hand-edited**. Check whether a file is still generated before running the generator, or you will overwrite work.
- **3D and engines** in `site/public/`:
  - `se-teardown-3d.js`: three.js teardown
  - `se-parts-lib.js`: the shared parts render library; every part image on the site comes from it
  - `se-td-ad.js`: teardown ad
  - `se-3d.js`, `se-globe-data.js`
  - `SE World Map.html`
- **Pages (`site/src/app`):**
  - `/` home
  - shopping: `/shop`, `/deals`, `/cart`, `/p/[slug]` (part pages, SEO), `/m` and `/m/[slug]` (model pages, SEO), `/brands`
  - services: `/repair`, `/wholesale`, `/worldwide`, `/membership`
  - customer: `/account` (My Bench), `/samsoom`
  - info: `/story`, `/contact`, `/faq`, `/payments`
  - legal: `/legal`, `/cookies`, `/notices`, `/complaints`
  - staff: **`/staff` (Control Room)** and `/devsam`
- **Home sections, in order:**
  1. Hero
  2. Brand stock bar
  3. Teardown
  4. What we offer (the three boxes)
  5. Live parts board
  6. Bench test (rig)
  7. Showcase (screens by quality)
  8. Deals & arrivals / pre-orders
  9. Repair Lab
  10. Wholesale & trade
  11. Worldwide network
  12. Story
  13. Team (staff badges on lanyards)
  14. Who are you? (visitor types)
  15. Sam Circuit / membership cards
  16. Meet Samsoom
  17. Social feed
  18. Reviews
  19. Request console + Visit us
  20. Finale (LED ring, spotlights, promises)
  21. Footer

  The hero is the benchmark for quality. It has:
  - the search
  - a realistic **iPad** playing a cinematic shop film
  - a **phone** ad reel
  - the 2×2 buttons
  - live circuits
- **Shop:** docked search that morphs from the header, Customize filter panel, device picker, grade and maker tags with real brand logos, ads between product rows, product view with grade comparison, named lists, and a send sheet (WhatsApp / WeChat / e-mail / website) with a locked order block.
- **Languages:**
  - **24:** en, ar, es, fr, fa, ru, hi, ur, tl, ml, ca, de, it, pt, ro, zh, gl, eu, sw, am, ha, yo, om, ig.
  - **Right to left with a full mirror:** Arabic, Persian and Urdu.
  - **Loading:** dictionaries live in `src/i18n/<lang>.ts`. Only English loads with the page; Arabic, Spanish and French preload when idle; the rest load when picked.
  - **Review needed:** am, ha, yo, om and ig are machine-quality and need a native review. Some older strings are still English in the newer languages.
  - **Rule:** every new visible text must be added in all languages.
- **Devices:** everything must work and look premium on **laptop/desktop, tablet (iPad) and phone**, in portrait and landscape. Animations follow the scroll-stop rules on phone and tablet, and nothing may scroll sideways.
- **Other systems:** cookie banner, settings (sounds, privacy, currency AED/USD/EUR, language, install the app), PWA, notification bell, page tours, a screenshot guard with a watermark, connection notices (offline / VPN / slow), FAQs on every page, sitemap and structured data.

---

## 4. Backend, data and the Control Room

- **Data layer:**
  - `src/lib/catalog.ts`, `store.ts`, backend contract `src/lib/backend/types.ts`.
  - It uses a local adapter by default and switches to **Supabase** automatically when its environment variables are set.
  - The SQL lives in `site/supabase/`: schema, row-level security, seed, functions and update scripts.
  - **Check with Mazen** whether `update-r10.sql` has been applied before relying on it.
- **Product catalogue:** imported from the owner's Excel (`docs/Products.xlsx`).
- **Control Room (`/staff`):**
  - **Roles:** owner, manager, sales, technician.
  - **Three-lock sign-in:** a server key `CONTROL_ROOM_KEY`, a personal password and a 6-digit authenticator code (aal2).
  - **Modules (sidebar grouped like Daftra):**
    - dashboard with charts
    - products and stock, warehouse
    - orders, invoices, repairs board, job cards with QR, claims
    - customers and credit, approvals, inbox
    - site editor / visual editor with drafts, publish and history
    - ads, pop-ups and events
    - pricing and coupons, shipments
    - Brand Studio, reminders and campaigns
    - reports, Activity Center, QR and labels, phone scanner, walk-in queue and shop TV, tasks
    - staff Samsoom, command palette (Ctrl+K)
    - team and security, audit log, settings (payment methods etc.)
  - **Languages:** English and Arabic only.
- **Daftra** (the owner's accounting system): the bridge reads products, clients, quotations, invoices and payments, and can send quotations or draft invoices once `DAFTRA_ALLOW_WRITE=1`. The key lives only in Vercel environment variables.
- **Payments page:** 38 methods; the owner switches them on in Settings.

---

## 5. Hosting and connections

| Service | Details |
|---|---|
| **GitHub** | `samelectronics/samelectronics-`. Working branch **`feat/nextjs-site`**; **`main`** is production. Recent rounds were pushed to **both** (same commit), so main deploys to production and the branch gets a preview. Ask Mazen before pushing to main. |
| **Vercel** | Team **sam-electronics**, project **samelectronics**, Root Directory `site/`. Every push deploys automatically (main = production). Env vars are set in Vercel: Supabase URL/key, `CONTROL_ROOM_KEY`, `DAFTRA_API_KEY`, `DAFTRA_SUBDOMAIN`, `NEXT_PUBLIC_SITE_URL`, etc. **Never ask Mazen to paste keys in chat.** |
| **Supabase** | Project **samelectronics**, region eu-west-1. Ask before any schema change or migration. |

Check deploys with the Vercel tools: `get_runtime_errors` first, then `get_runtime_logs`.

---

## 6. Rules the previous chat followed (keep them)

- Never use pure black, gold or amber.
- **No real Daftra data** (customer names, prices, invoices) in code, the repo or chat.
- Never ask the user to paste API keys or passwords.
- Don't put Mazen's e-mail or personal details in any outside request.
- No AI model names in commit messages.
- Prices and stock stay samples until real data arrives. The public site never says "sample"; it simply uses the data.
- Be efficient with credits:
  - test with small preview pages or single sections rather than the whole heavy home page;
  - take screenshots at 1440 desktop, about 820 tablet and 390 phone;
  - mark the result done only after you've looked at it.
- **Before saying something is done:** check it in English **and** Arabic (right to left), on desktop, tablet and phone, with no console errors and no sideways scroll.

---

## 7. ALLO MADRID (the Madrid branch, related project)

- The Madrid branch and sister brand. Descriptor "MOBILE PARTS & REPAIRS", slogan "**Hello again.**" Location: Plaza Mayor, Madrid.
- **Same colours as Sam Electronics:**
  - graphite #26282B
  - LED yellow #F7C032, used only as light
  - white
  - natural oak for accents
- **Logos:**
  - **AM circuit symbol:** white A and yellow M joined by a circuit trace.
  - **ALLO MADRID wordmark:** **always on one straight line** on the shop facade.
- The store design, the exterior plan (Issue 04, for the lawyer), the logos and the image prompts are in **`ALLO_MADRID_FINAL_PACK_v8.zip`**, which is handled in a separate ChatGPT design chat.
- On the Sam Electronics website, Madrid appears as "coming soon" in the Story section and the facts. Its date and label are still TO CONFIRM.

---

## 8. Where things stood before R12 (docs)

`docs/PROGRESS.md` covers everything up to **R11 (3 Nov)**. In short, everything below was built and deployed:
- the home page (all sections)
- all detail pages
- 24 languages
- Control Room v2 (big parts)
- security
- Daftra read and write
- SEO pages
- PWA
- sounds
- the Samsoom voice and tour

---

## 9. R12–R15 (14–21 Nov): only in commit messages

- **R12:**
  - screenshot watermark with a lasting agreement
  - flat LED pop-up timer, one pop-up type scale
  - bigger Samsoom in frames
  - hover spring on every button
  - shop button ticker
  - iPad film tells the shop story
  - all 9 grades in the ads
  - one WhatsApp/WeChat green
  - full-width cookie banner
  - footer glow
  - automatic copyright years
- **R13:** compact shop send window with pinned buttons and a locked yellow order block, ads that keep loading while scrolling, bigger ads, a header-to-search morph, "Good to know" as a graphite chapter, typing sound setting.
- **Home round:** finale entrance show (LED ring, spotlights), the rig phone plays its own reel, cinematic teardown score, story stat instruments and era maps, the social profile phone, contact chooser, membership hero cards.
- **R14:**
  - lanyards move in real time
  - feed wall, phone and toast
  - reviews in the hero material
  - chooser and preview restyle
  - sounds always on
  - new language icon
  - finale ring
  - customize logos
  - LED on the device search
- **R15 (latest, 21 Nov):**
  - contact sheets as one locked block with uncrowded tabs and real logos, and the chooser order
  - iPad film re-recorded sharp
  - ad-blocker-safe banner names
  - realistic 3D device renders
  - info bubbles
  - typing sounds and vibration
  - a suspense sound for the teardown
  - card, team, feed, story, finale, footer and review fixes

---

## 10. Open work (pick up from here)

**In progress or still open from the last rounds:**
1. **Home sections (R15 B):**
   - smooth language icon, including the Arabic version
   - shop button ticker glitch
   - pop-up timer line should sit under the shape
   - teardown suspense sound effect
   - yellow blob in the network notice
   - circuit glow colours must match
   - cards: picker, medallion, chips
   - story: scroll lock, stats styled like wholesale, side circuits
   - team: rail caps, quality, settling physics
   - social phone in 3D, remove the toast, mouse glow
   - reviews material
   - finale: circuits run to the outer ring, underline, count-up
   - footer running glow
   - section entry animations
2. **Home (R14 list):**
   - the rig ad boots up after the test and glitches off
   - teardown end-of-scroll jump, plus a cinematic score (entry, builds with scroll, fades out)
   - pre-orders use real shop products
   - membership picker buttons, and a softer ring with grey patterns
   - story boxes styled like stock-up, map with a soft fade
   - team lanyards freeze
   - feed wall stalls, phone placement in 3D, bottom belt looks bad
   - finale: fully lit ring, realistic spotlights, visible promise icons
   - footer: SAM ELECTRONICS bold, dark and techy
3. **Shop (R14 + R15 D):**
   - dock bar (search plus the grey bar and buttons)
   - Customize page: header, blank white area, brand colours, mouse glow
   - search inputs: replace the inner rectangle with a flowing LED outline
   - Add-device pop-up: premium look, model icons like the teardown parts
   - ads: top-of-shop ads while scrolling, video ads in the grid, bigger parts in brand ads, no clashes
   - entry animations
   - realistic device picker
   - info bubbles
   - dock search morph, dropdown outline and shine
   - typing / delete / space sounds that vary, plus vibration
   - manufacturer tag glow lower
   - restore the wholesale sticker
   - shop filters with the new tags and logos, connected to the header search dropdown
4. **Site-wide:**
   - **Universal look rules:** ghost reflections, black titles, pop-over theme, circuit dots, status glow, info buttons, shadows, pages open at the top, WhatsApp message format, click sound, help pop-over colours, repeated items in the settings menu.
   - **Phone and tablet:** rebuild the phone view (mobile nav and layouts), then do a tablet and phone pass on every page, every language checked, animations locked.
   - **Speed:** voice timing, and the global CSS (about 600 KB) is still one file.
   - **Membership card:** more realism, and the membership page.
5. **Control Room:** POS/cashier, staff IDs with QR, invoices with QR, permissions, activity, WhatsApp log, e-mails, print studio, quotation follow-up (convert to invoice). Automatic e-mail/WhatsApp/SMS need outside providers.
6. **Owner set-up still pending:**
   - real prices, stock, ratings and follower counts
   - the facts TO CONFIRM list
   - the Supabase e-mail settings (Site URL, e-mail template code, own SMTP sender)
   - one live Daftra write test
   - the final domain in `NEXT_PUBLIC_SITE_URL`
   - native review of 5 languages
   - brand logo SVGs and real photos

Older owner lists from 16–18 Nov may be partly done. If Mazen mentions one, check the current site first.

---

## 11. Suggested way to start

1. Read the docs listed in section 0. Run `cd site && npm install && npm run dev`, and take screenshots of the home page and the shop (desktop and phone).
2. Ask Mazen which section he wants first.
3. He sends his comments in batches of about 10–15 pages, one section at a time.
4. For each batch, follow this loop:
   1. fix
   2. screenshot on desktop, tablet and phone, in English and Arabic
   3. list every point as done / not done
   4. commit with a clear message
   5. push (ask whether to push to main)
   6. check the Vercel deploy
