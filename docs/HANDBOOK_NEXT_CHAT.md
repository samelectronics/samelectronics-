# Sam Electronics — handbook for the next coding chat
*Written 6 December 2026. Attach this file to the first message. It adds to `docs/HANDOVER.md` (29 Nov); read that too.*

## 0. FIRST JOB OF THE NEW CHAT (before any code)
1. Build and serve the site, then **look at the whole website yourself with real screenshots**: every page, on laptop, tablet and phone, in English and Arabic (Playwright Chromium is preinstalled; `deviceScaleFactor: 2` for shots Mazen will see). Include Home, Shop, product popup, Samsoom chat, Brands, Repair, Wholesale, Worldwide, Our Story, Sam Circuit, My Bench, Contact and the Control Room login.
2. Judge the **design**, not just function: alignment, cut-off text, dead space, colours (graphite not black), glow, jitter, consistent sizes, premium and bold look. Compare against `docs/COMMENT_REGISTER.md`.
3. Report to Mazen: what looks right, what is broken, what is still missing, with the screenshots, per register ID. Do not claim anything is done or approved. Then wait for his go.
4. Also check `reference/brand-models/` (raw model zips; see its README).

## 1. Who is who
- **Mazen** (the user): the owner's son. Directs the work page by page with screenshots and long, fast, typo-heavy messages. Read for intent. He is picky, wants premium / bold / techy / smooth work, hates "cheap", and says "nothing is approved" until he says so.
- **Tarek Alchoumari**: founder/owner of **Sam Electronics L.L.C.** (phone spare parts, repairs, wholesale; Al Murar, Deira, Dubai; since 2003 as "Syria Tell"; Madrid branch "ALLO MADRID" coming). Facts live in `site/src/content/facts.ts`.
- **You**: Claude Code acting as Mazen's full-stack developer and designer *and partner*: proactively suggest ideas, never say "perfect/done" without proof (screenshots, tests). Be honest about what was not checked.

## 2. Repo and workflow
- Repo `samelectronics/samelectronics-`, site in `site/` (Next.js 16 App Router, React 19, TS; static scripts in `site/public/`).
- Work branch: `mazen/gracious-dijkstra-pf71o1` (draft PR #1). Vercel **previews only**. **Never push to `main` without asking.** No paid services. Keep private data private. Mazen's own account also pushes to this branch: `git fetch origin <branch> && git merge --ff-only FETCH_HEAD` before working.
- GitHub through `gh api` REST only. Commit trailers: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and the session link.
- Every new visible text must be translated into **all 23 language files** via `site/scripts/i18n-add.mjs` (JSON `{ "English text": { "ar": "...", ... } }`). Native review still pending for am/ha/yo/om/ig/sw/eu/gl.

## 3. Brand
- Yellow `#F7C032`, graphite `#26282B` (**never pure black**), white. Backgrounds alternate graphite / yellow / white. Fonts: Space Grotesk 800 (titles), JetBrains Mono (labels). Slogan "Quality · Warranty · Price".
- Real shop tag styles: Original (graphite, yellow text), OLED Soft (yellow), OLED Big (violet gradient), Incell (light grey), AAA (white, yellow ring).
- Brand colours are allowed only on that brand's own card.

## 4. Mazen's standing rules (universal)
Graphite not black · no mouse glow in work areas (Shop, Samsoom chat, filters, My Bench, Control Room) · same small-eyebrow size everywhere, **no green dot** on titles · one universal (i) info system · buttons and sounds universal, unique sound per button, instant response · no graphite buttons with grey text (use yellow with graphite text or graphite with yellow text) · custom scrollbars and dropdowns (never native) · Samsoom in circle frames: always animated, centred, not touching the frame · yellow circuits are smooth energy glow, never white/orange/2D, all running, staggered · entry animations must never leave a blank page · every non-Home section needs its own look (not copied from Home) but Home's textures/colours, the Shop-style header, **no time/status bar** in headers · one e-mail button with chooser (conflict: see register U1/S33) · model photos like the parts pictures (user sends back/front files; `site/scripts/modelpose/compose.py`).
**Protocol (his order):** 1 read & understand, 2 review plan, 3 suggest, 4 double-check, research, 5 propose, 6 plan again, 7 build; finish laptop, revise, check every language, review again; then tablet (same order); then phone; one final review on all devices; deploy laptop alone, then tablet, then phone (three sequential previews); re-deploy if changes. Do Home and Shop first, then other sections, then admin/Control Room.

## 5. What happened in this chat
- Built/fixed batches: sign-in code (6–8 digits), sign-up names all missing fields, Samsoom hand-over/hours/topic reset/reply language, removed "sample" labels, one source for site numbers, circuits pass, phone/tablet bar, language-picker Samsoom, contact sheet, teardown sound/dust, shop checklist S1–S39 (`docs/SHOP_CHECKLIST.md`).
- **Home hero iPad ad** (`site/public/se-ipad-ad.js`, host `site/src/components/home/HeroIpadAd.tsx`, video `public/assets/film/shop-clips.mp4`): canvas ad ≈81 s; rounds 1–4 implemented, **none approved**. Round 3 (IP1–IP14 in the register) **not implemented**: glowing circle-field background, no progress bars/confetti, zoom-out safe margins, redesigned grade/maker scenes, Samsoom multilingual bubbles, new ending/shatter, wholesale-vs-retail price clip, camera-island realism. File contains dead legacy code (marker `// ===== R16 · storyboard v2`) to clean.
- Last task: read every comment in the three PDFs and produced **`docs/COMMENT_REGISTER.md`** (272 numbered items, IDs P/A/B/…/U/IP, with quotes, requirements, status). It is the master to-do list; statuses are from earlier checklists, not re-tested.

## 6. Open items, in suggested order
1. **MB11 security**: login accepted an account never signed in with. Audit auth first.
2. Items Mazen marked still wrong in red (register U-items): Vercel build warnings (npmrc `cache-dir`, tesseract allowScripts), phone/tablet bar, breadcrumb, (i) pop-up, Shop ads, report pop-up, sticky search bar, teardown music gone, circuits, Samsoom green dot glow.
3. Home hero ad round 3 (IP1–IP14), then real-time recording check, other languages, tablet/phone.
4. Contact pop-up redesign; WhatsApp/WeChat as one family; resolve e-mail chooser conflict.
5. Shop: model specs (sourced facts only), Brands & Models page, 3–4 images per product, part taxonomy (no motherboards/logic boards, accessories family), currency AED/EUR, ads rules.
6. Rebuild pages Mazen called horrible: Wholesale, Worldwide, Our Story, Sam Circuit (and better names), My Bench (better name), Repair Lab, Contact; Control Room as separate platform (large project; own plan).
7. Unanswered: hover/tap control of the iPad video, iPad frame realism, GRC site feedback (do nothing until he decides).

## 7. Test harness (scratchpad, may be gone)
`restart.sh [build]` (serve :3200), `_ad.cjs <times>`, `_adl.cjs` (env `LNG`), `sheet.py`. Rebuild if missing: serve `site/` build, Playwright Chromium is preinstalled.
