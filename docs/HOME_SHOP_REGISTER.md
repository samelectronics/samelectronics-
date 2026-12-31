# Home + Shop working register (Opus pass, started 11 Dec 2026)

Branch `mazen/gracious-dijkstra-pf71o1`, base `d26d6d2` (remote tip, includes `788cdf8`). Nothing pushed.

Sources: **CC** = *Step by Step – Complete Comments (3)(1).pdf*, viewer pages 1–53 (Home pp 1–25, Shop pp 26–53, stop at `END OF SHOP!!!`). **UC** = *Updated Comments in reference to Complete Comments (1).pdf*, all 23 pages. Black = original request, red = later verdict (applied to the request it answers; the rest of the paragraph still counts).
Old IDs kept: `B#` = Home rows and `A#` = Shop rows of `docs/VERIFICATION_REGISTER.md`; `P#` = preamble rows of `docs/COMMENT_REGISTER.md`. Not available in the repo or uploads: the 214-item register, Shop v2/v3, `Models-needing-photos.md`, the Home Hero iPad PDF (asked for in chat).

Status words: **OK** seen meeting the words · **Fix** built but looks/behaves wrong · **Missing** not built · **Redesign** execution falls short, new design proposed · **Open** not yet observed · **Owner** needs an owner decision/asset · **Done** changed in this pass with evidence. Evidence kinds: *obs* (browser, scripted), *code* (source read), *emu* (device emulation), *phys* (real device — none so far).

Baseline observation run: production build of `d26d6d2`, Chromium, 1440×900, returning visitor (language + consent stored), real wheel input, 1 screenshot per ~900 px (`scratchpad/shots/home`, `shots/shop`).

---

## U. Shared rules (apply on Home and Shop)

| ID | Owner words (source) | Requirement / sub-items | Where | Check | Status · evidence |
|---|---|---|---|---|---|
| U.1a (P5,B53) | "every circuit work at same time almost… not one grey and one yellow" CC2 red; "ALL CIRCUITS TO BE WORKING… NOT JUST 2 AT A TIME" UC6 red | Every circuit carries current; staggered, some frequent, some rare | all circuit SVGs | count active pulses over 10 s per section | Verified (code+obs) — every trace runs its own loop at once, each with its own speed/rest (energy.ts); 4 frames show pulses on many traces |
| U.1b | "more natural glow… not LED strap… not multiple laser lights" CC2 red | One continuous soft glow per pulse, no segmented streaks | CircuitField, StoryCircuits | frame zoom | Verified (code+obs) — one soft gradient comet per pulse (halo + thin core), no segmented streaks |
| U.1c | "circles at end… shine when the current reach them… now weird faded wave frozen" UC6 red | Pad flashes when current arrives; no frozen halo | pads | frame sequence | Verified (code) — endpoint swells with a soft light that eases out when the pulse arrives; no ring |
| U.1d | "currents… not too bold and bigger than the circuit" UC6 red | Pulse width ≤ trace width + soft halo | pulses | zoom measure | Verified (code) — core 1.9–2.3 px with a soft halo |
| U.1e | "circuits just appear… extending from corner like real circuits" UC5 | Entry: traces draw on from their origin | all | entry frames | Verified (code) — traces extend from their origin at 520 px/s on entry |
| U.1f | "yellow circuits can't have a white light" CC12; "no orange" UC6 | Yellow-only energy on yellow traces; graphite shine on graphite traces | all | colour sample | Verified (code) — yellow traces carry warm yellow light, graphite traces on yellow carry graphite light; no white/orange |
| U.2a (B53) | "bar progress bar… bland colour… electricity" CC12 | Nav progress line glows like energy | NavR2 | obs | OK (obs: glowing line + pad) |
| U.3a (P18) | "green circle shine… cheap… spread of light" CC5; "glow… waves… smooth" UC4 | Status dots: spotless glow with slow waves, no outline | nav hours chip | 4× zoom | Verified (obs 2× zoom) — status dot is a soft glow with no outline |
| U.3b | "SAMSOOM'S GREEN CIRCLE IS NOT MATCHING… 2D" UC4 red | Samsoom launcher online dot uses same wave glow | launcher | zoom | Verified (obs) — launcher online dot uses the same glow |
| U.3c | "hours time box… not even centered" CC5 | Hours chip text centred | nav | measure | OK (obs) |
| U.4a | "all buttons to right top must be white" CC1 red | Top-right icons white at rest | nav | obs | OK (obs) |
| U.4b | "notification… red… yellow for cart" CC1 red | Bell badge red, cart badge yellow | nav | obs | OK (obs red badge) |
| U.4c | "ugly black outline to the notification count… number circle so big" UC8; "made it smaller… can be better sized" UC8 red | Badge: no dark outline, balanced size | nav | 4× zoom | Verified — badge 14 px, no outline, soft red glow (measured) |
| U.4d | "none of the buttons are same size" UC4, UC8 | Equal hit size/weight for nav icons | nav | measure | Verified — all nav icon buttons 34×34, radius 10 (measured 1440) |
| U.4e | "buttons in middle… plain yellow not the cool glow" UC8 | Find My Part/Shop/Repair links share the glow hover | nav | hover obs | Verified (obs hover) — nav links turn yellow with the soft glow |
| U.5a (B?) | "language icon… calligraphy… letters on half a SPHERE" UC8; earlier "smart globe" CC1 red | Language icon: globe with many scripts wrapped on a hemisphere; premium | nav, footer | zoom | Redesign (obs: plain outline globe) |
| U.6a | "phones/tablet bar… logo huge… make bar longer, components smaller… gap at top for the island" UC5; "NOT CONFIRMED… WEIRD AND UGLY" UC5 red | Compact mobile/tablet bar, safe-area gap | nav ≤1024 | emu 390/820 | Needs device check — safe-area padding + viewport-fit cover in place; emulated iPhone 14 Pro / iPad bar is compact (47 px logo) |
| U.7a (P7,A50) | "contact pop ups… preview of system message and a place to write" CC2 | Sheet: preview + note box | ContactSheet | obs | **Verified** · note box + locked system preview on every channel (obs 1440) |
| U.7b | "QR… huge… doesn't scan… only WhatsApp shows a QR" CC2 | Scannable QR on every channel tab | ContactSheet | decode QR | **Verified** · QR on all four channels (wa.me with message, mailto, tel for WeChat, contact page) (obs) |
| U.7c | "green… much darker… real brand… logo and title white, header right green" CC2 red; "green isn't that dark" UC1 | WhatsApp #25D366 / WeChat #07C160 headers, white logo+title | ContactSheet | colour sample | **Verified** · #25D366 / #07C160 headers and buttons, white logo + title (obs) |
| U.7d | "boxes at different levels… message & copy number same level, QR & system message same level" UC1 | Balanced 2×2 grid, same style on every channel | ContactSheet | layout | **Verified** · 2×2: number box level with note box, QR level with system message (obs 1440) |
| U.7e | "text under title keep it simple" UC1 | One short line under title | ContactSheet | copy | **Verified** · title only ("WhatsApp us"), no extra line (obs) |
| U.7f | "remove that ugly option of the yahoo gmail outlook" UC1 (overrides CC44 idea) | One E-mail action, provider logos inside, plus Other (handoff wording) | email tab | obs | **Fixed** · provider picker removed from the sheet (UC1 red overrides the handoff idea): one "Open my e-mail app" button, subject + whole message prefilled (href checked) |
| U.7g | "website and email… same style… no difference" UC1 | Email + Website tabs identical layout | ContactSheet | obs | **Verified** · Website tab uses the identical 2×2 layout (obs) |
| U.7h | "scroll bar for the system message… bulky… only appear when scrolling" CC2-3 red | Thin brand scrollbar, auto-hide | ContactSheet | obs | Fixed — inner scrollbars 6 px, rounded, hidden until hover/focus, yellow on drag |
| U.7i | "website chat icon… 3 different designs… unique and strong" CC2 | One custom website-chat icon everywhere | icons | grep + obs | Fixed — one custom website-chat bubble (with dots) on Home, Contact choice and the Shop share/report sheets |
| U.7j | "selected app receives exact subject and edited message incl. line breaks" handoff 4.6 | mailto/wa/wechat payload = preview text | all send flows | URL decode test | Verified (code) — wa/mail/wechat carry the edited text + locked system block, encodeURIComponent keeps line breaks |
| U.8a (P11) | "sounds so slow to respond" CC3 | Sound < 30 ms after press | sound lib | timing probe | Verified — sound plays on press (mouse/pen), engine pre-woken; press→tone 14–27 ms measured (emulation) |
| U.8b | "din din sound… x should always be different from the click" UC1; "repeats the same sound twice" CC5 red | One sound per action; distinct close; no double on open/close/switch | sheets | event log | **Fixed** · open = one warm note (was a rising pair = "din din"), tab switch = own short tick (contact sheet had none), close = falling note; one tone per action, no doubles (oscillator log) |
| U.8c | "unique sounds for heart, report… matching current" UC1 | Heart and Report own cues | product actions | code | Fixed — own "heart" (lifting double beat) and "report" (calm low two-step) tones on cards, product page and search preview |
| U.9a (P10,B57) | "info button… Samsoom… read more… safe side" CC2; "STILL CHEAP… title barely taking space… button below cheap" UC9 red | Info card redesign: full use of space, strong title, proper Read more | InfoTip | obs + flip test near edges | Redesign |
| U.9b | "i infos same size as the text" CC11 | (i) scales with adjacent text | InfoTip | measure | Verified (code) — (i) is 1.2em, scales with its text |
| U.10a (P16) | "Samsoom… every circle sized differently… bulb into frame… tiny" CC4 red; "STILL AN ISSUE SAMSOOM IS DISTANT" UC4 red | One framing rule: centred, top/bottom clear, large | all Samsoom circles | measure every frame | Verified (obs) — notice, level-up and launcher circles: Samsoom centred, large, bulb and shadow clear (LiveSam fit rule) |
| U.10b | "ALWAYS MOVING… ACTIVE NOT PASSIVE" CC24 | Idle float in every circle | all | obs | Verified — float+tilt measured moving in the notice circle (transform sampled 5× over 3 s) |
| U.10c | "hate that emote… hand behind his back… mouth 3 dots" UC3 | Remove that emote | samsoom emotes | code | Fixed — thinking pose keeps both arms in front, no 3-dot mouth (obs slow notice) |
| U.10d | "cuter tiny baby hands" UC3 red | Smaller rounder hands | Samsoom art | obs | Needs owner eye — CuteHand (smaller round hands) from an earlier round is in place |
| U.10e | "reducing the black outline just a tiny bit… same for green" CC41 | Slightly thinner outlines | Samsoom art | compare | Needs owner eye — outline weights unchanged this round |
| U.10f | "same limited emotes every time" CC41 | Wider emote rotation | samsoom | code | Verified (code) — 13 playful emotes in rotation, never the same twice |
| U.11a | "rule for all pop ups (screenshot, wifi, no wifi, slow, vpn)… frame not altered… small circle bottom-right with moving icon… same sizing… read more same boldness" CC9 red | Shared notice template | NetNotice etc | obs each | Verified — one SysNote template for offline/slow/back/VPN/screenshot; badge bottom-right of the frame (obs) |
| U.11b | "timer under each pop up… part of the pop up" CC24 red | Timer is a yellow energy strip attached to the card | notices | obs | Fixed — the card's own lit bottom rim (follows the rounded corners), burns down like a fuse end→start, never to the middle; RTL mirrored (obs 1440 EN/AR, 390) |
| U.11c | "wifi icon… inside the frame of Samsoom cut" CC24 | Badge never clipped | notices | obs | Verified — badge sits on the frame's bottom-right edge, fully drawn (obs offline/slow/back) |
| U.11d (A1) | "slow wifi… no warning" CC24 | Slow-connection notice fires | NetNotice | emulate slow | Fixed — first reading at 5 s, a slow page load counts as one reading; fires under emulated slow 3G (emulation) |
| U.12a | "click bounce too fun" CC3 → "great job" red | Keep current press effect | buttons | — | OK (owner) |
| U.13a | "rich depth… mouse glow… some pages don't work" CC3 | Soft yellow cursor glow on Home sections | MouseGlow | obs | Verified (code) — MouseGlow on every non-work page, edge fade |
| U.13b (A30) | "remove the mouse glow… serious place" CC39, CC36 | No cursor glow anywhere in Shop/product/filters | MouseGlow | obs | Verified (code) — MouseGlow off on /shop, /p/, /cart, /account, /checkout, /deals, /samsoom and in dialogs |
| U.13c (B26) | "mouse glow… smoothly continue or fade before being cut" CC12, CC17 | Glow fades at section seams | MouseGlow | obs | Verified (code) — glow fades near each section top/bottom |
| U.14a | "small titles before the big titles… same font size" CC20 | One eyebrow size site-wide | all | computed style | Verified on Home — all 16 eyebrows 12 px / 700 / .18em (measured eb.mjs); Shop audit with Shop |
| U.14b | "no more green circle (title placer)" CC13 | No dot on eyebrows | eyebrows | obs | Fix (obs: Live Board "LIVE" dot belongs to board panel, eyebrow ok — recheck) |
| U.14c | "graphite not BLACK" CC13, CC14, CC15 | No #000-ish text/panels | all | colour sample | Verified (scan 1440) — only near-black boxes are the iPad/phone screen glass in the hero |
| U.14d | "no buttons graphite with grey text" UC23 | Yellow/graphite text or graphite/yellow text only | all buttons | scan | Verified (scan 1440) — no graphite button with grey text on Home |
| U.15a | "entry animations… page just blank" CC18 | Content visible when scrolled to, even fast | all | fast-scroll test | **Done** (obs 14 Dec, fast jump to Wholesale, Repair, Worldwide, Membership, Story, Social, Visit, Reviews, Finale: every section has content at 300 ms, finale fully drawn at 700 ms; the Google count climbs 0→128 by design) |
| U.16a | "scrollbars… one colour… not Windows default" CC37; "sharp edges" UC19 | One rounded brand scrollbar, all scroll areas | global CSS | obs | Fixed — one rounded brand scrollbar everywhere; inner ones auto-hide |
| U.17a | "cookies pop up… sizing" UC4 → DONE red | Keep | cookie bar | — | OK (owner) |
| U.18a | "3 errors… in vercel… STILL SHOWING" CC4 red, UC3 red | Clean Vercel build log (npm cache-dir warn, tesseract install-scripts) | build | build log | Fix staged — Vercel log (dpl_ECtdye…, read-only) shows 3 warnings: "cache-dir" ×2 (set by the build image, not a project variable) and tesseract.js postinstall. vercel.json now unsets that variable for install/build; package.json allowScripts denies tesseract.js's banner-only postinstall. Confirm on the next preview build |
| U.19a | "speed… engineer how the website loads… remove duplicates… reduce sizes" CC3 red; "freezing… heavy… look at google" UC2 | See P.1–P.7 | perf | trace | Open |
| U.20a | "location button → branches?" CC9 red (question) | Answer: proposal | nav | — | Owner question |
| U.21a | "colours feel more premium… natural shines across… not everything… some background… pop-up headers, WhatsApp, Instagram, TikTok" (owner, 14 Dec) | A slow natural light sweep on chosen surfaces only: contact-sheet headers, selected section backgrounds; never on everything | sheets, chosen bgs | obs | Partly — shine on pop-up headers only; site-wide material system proposed in FINAL_ROUND_PLAN.md §1 |
| U.7k | "pop-ups for Instagram and social media use the logo of the brand, same structure and build as the WhatsApp one" (owner, 14 Dec) | Instagram + TikTok sheets: brand header colour, real logo, same layout as WhatsApp | ContactSheet family | obs | Partly — same build + brand header; logos still one-colour, full-colour marks in FINAL_ROUND_PLAN.md §2 |
| U.7l | "Google Maps and Google Reviews… use the logos I gave… map preview you can move… smooth fade gradient… same build as WhatsApp/WeChat" (owner, 14 Dec) | Maps sheet with draggable map preview fading into the sheet; Reviews sheet; real lockups (`assets/google/*-lockup.webp`); no Call tab | Visit, footer | obs | Partly — lockups used, white reviews header, map fades at edges; live drag only checkable on the real site |
| U.7m | "the pop-up that asks which email is cheap and doesn't match branding" (owner, 14 Dec) | Email picker rebuilt in the sheet family: provider logos inside one Email action + Other | email | obs | Partly — provider tiles + picker restyled; owner: still not matching → merge into the sheet (FINAL_ROUND_PLAN.md §2) |
| U.22a | "any suggestions for the pop-ups… buttons" (owner, 14 Dec) | Proposal list | — | — | Owner question |

## H. Home (page order)

### H.1 Hero, first visit, iPad film
| ID | Owner words (source) | Sub-items | Status · evidence |
|---|---|---|---|
| H.1.1a (B1,P2) | "remove al murrar deira… keep est" CC1 | Eyebrow without Al Murar | OK (obs "SINCE 2003 WHOLESALE & RETAIL · SHIPPED WORLDWIDE") |
| H.1.1b | "keep that new dash… looks a bit weird" CC1 red | Remove/replace the dash | OK (code: dash removed in Hero.tsx; obs 1440 none) — iPad/phone check in final sweep |
| H.1.2a (B2) | "preserve the bubble… looks cheap and 2D" UC2 | Bubble richer, still a bubble | OK — UC2 red: "DONE" |
| H.1.2b | "sharp shape that smoothly turns into the bubble" UC2 red | Morph animation | OK — UC2 red: "DONE" |
| H.1.2d | "would be nice if we replace samsoom's hands with cuter tiny baby hands" UC2 red | Language-picker Samsoom with tiny baby hands | Open · needs new Samsoom art (asset) |
| H.1.2c (B3) | "spams them quickly… freezing" UC2 | Even cadence, no burst | Done earlier (B3 evidence) — recheck |
| H.1.3a (B4) | "search… max 3-4 then scroll" UC7 → DONE | Keep | OK (owner) — recheck no overlap with cookie bar |
| H.1.3b (B5,P6) | "home search = shop search… iphone 14 screen" CC2 | Same engine/results | OK (code review: HeroSearch and ShopSearch both call catalog.suggest) — runtime check in final sweep |
| H.1.4a (B6) | "THE AD NEEDS FULL REDESIGN" CC5-6 | iPad film rebuilt | Partly (prior rebuild) |
| H.1.4b (B11) | "light ray diagonally… shine… all at same time" CC5 | No competing diagonal flashes | **Done** (code + emulation frames: one circuit light at a time, handed trace to trace; shock rings removed) |
| H.1.4c (B52) | "TURTLE SPEED and effects RABBIT SPEED" CC5 | Fast cuts, controlled effects | Needs owner eye — obs full loop (53 frames / 150 s): ~80 s film, quick cuts, brand reveals, Shop footage scenes |
| H.1.4d | "bold text behind, tinted/different colours in words, strong filling, moving stuff" CC5 | Kinetic type system | Partly (ending beats use tinted type wall + slam + accent fill; earlier word scenes unchanged) |
| H.1.4e (B8) | "show the shop… features… dives in details" CC5; handoff: Compare, wholesale pricing, Customize, Add a device, Ask Samsoom | Real shop features in use | OK (emulation: Search, Compare + cart, Trade prices, Customize, Add a device, Ask Samsoom scenes all present) |
| H.1.4f (B7) | "keep playing until language is picked… first time start with logo then show; returning play immediately" CC5 | Boot order rule | OK (obs first visit 1440: film holds on the logo while the language picker is open) |
| H.1.4g | "shop playing… not resized… crashed into edges… tinted space below for captions horrible… font" CC5-6 | Shop footage fits safe margins; native captions | Needs owner eye — obs: footage sits inside the iPad frame with margins, caption block with step dots under it (no crash into edges) |
| H.1.4h (B10) | "mouse like Google's iconic one not fat circle" CC6 | Arrow cursor | OK earlier (B10) — recheck |
| H.1.4i | "background… a bit cheap… circles look cheap like bubbles… take idea from the page before the footer" CC6-7 red | Finale-style circuit background, faded small bokeh | **Done** (emulation 376×532: outline rings replaced by soft drifting specks; brand/slogan/count shock rings removed) |
| H.1.4j | "brand reveals… follow a similar effect… special touch of the brand colour" CC7 red | One reveal pattern, brand-colour accent | OK (emulation: one reveal for all 15, brand-colour bloom + hairline) |
| H.1.4k | "boom pam silenced… quality warranty price" CC7 red | Hard-hitting QWP beats | **Done** (emulation 3.0–5.3 s: each word slams in over its own tinted, drifting type wall) |
| H.1.4l | "website part… sometimes blank graphite box… cut… not aligned… a bit empty" CC7 red | Footage always loaded, framed, fuller | Verified (code+obs) — poster frame or last good frame is drawn whenever the video is not ready, so no blank graphite box; full loop of 53 frames shows every Shop scene filled and inside its frame |
| H.1.4m | "grades show… not all grades" CC7 red | All 10 grades | OK (emulation: all 10 tags shown, 2 columns, inside the frame) |
| H.1.4n | "every maker… subheading irrelevant… design not professional" CC7 red | Makers scene redesign | **Done** (emulation: one centred column of all 7 maker tags, whole, inside safe margins; no drifting lanes, no subheading; light walks down) |
| H.1.4o | "ask samsoom… weird scary samsoom… slide improved" CC7 red | Correct Samsoom art + chat in use | Verified (obs) — Ask Samsoom scene uses the real Samsoom artwork with multilingual bubbles |
| H.1.4p | "ending messages… not powerful" CC7 red | Stronger closers | **Done** (emulation 79.7–83.2 s: three slammed beats EVERY PART./MODEL./GRADE. on yellow/graphite/white with tinted type wall, then the statement; flood rim and ring removed) |
| H.1.4q | "screen shatter shows a weird square" CC7 red | Clean shatter | **Done** (emulation frames 81.8–84.4 s: cracks from one impact, irregular shards fall away under gravity; no split band/box) |
| H.1.4r | "logo reveal weak… much stronger" CC7 red | Strong logo reveal | Fixed — impact when the ring closes: screen flash, two shock rings racing out, slow-turning light rays behind the logo for the rest of the scene (obs frames 1440) · owner eye |
| H.1.4s | handoff 4.2: brand colours, camera island, safe margins, all brands same scale with time, native-script typography | Film spec | Partly: brands now one optical size (emulation). Rest Owner: iPad PDF not attached |
| H.1.5a (B12) | "phone ads… improvements… what we advertise" CC8 | Review reel content | Owner input — which products the phone ads should advertise now |
| H.1.5b (B13) | "shadow… straight line… 25% cartoon dark grey" CC8; "still an issue" red | Fix reel product shadow | **Done (rendering)** — cause: pose renderer used PCFSoftShadowMap, which ignores radius → hard flat grey slab. Now VSM, radius 36, floor 20%. Before/after checked on part-frm + part-cam; all 477 pose images re-rendering |
| H.1.6a (B15) | "notification yellow/grey… rules… should we use different colours?" CC8 red | Rule proposal | Owner question (proposal pending) |
| H.1.7a (B14) | ticker "moving live news" UC5/8/9 | Keep | OK (B14) |
| H.1.8a | handoff: loader ring completes, "All set", smooth hand-off; P.2 | Boot | OK (obs: ring → "Inspecting every part…" → "Waking Samsoom up…" → "All set" → page at 3.8 s unthrottled) — throttled timing in P.2 |
| H.1.9a | Shop button distinct brands/grades/makers transitions (handoff) | "Open the shop" roller | **Done** (code: roller said "15 makers" over phone-brand logos → now "15 brands"; grade chips now use the Shop's own tag colours/gradient) — visual check after rebuild |

### H.2 Teardown (CC 9–12, UC 9)
| ID | Owner words | Sub-items | Status |
|---|---|---|---|
| H.2.1a (B16) | "vacuum… drum… repeating" CC9; "waves hitting the beach… bell… whale" UC9; "NO DISTANT SUSPENSE BACKGROUND MUSIC ANYMORE?" UC9 red | Dramatic entry cue once; distant suspense music after the phone opens; no repeating hits | **Done (code review only — needs your ear)**: entry cue once (unchanged); bed rewritten: noise wash (the "waves"), metallic ring (the "bell") and sub swell (the "whale") removed; quiet distant minor pad Dm–B♭–Gm–A, low root, muted far pulse |
| H.2.1b | "why does it stop when u leave website" UC9 | (praised as great) keep stop-on-leave | OK |
| H.2.2a (B17) | "title weird in other languages… not centred… y cut" CC9 | All 24 languages centred, no descender clip | **Done** (final sweep 14 Dec: all 24 languages on phone 390 and laptop 1440, hero titles centred, no clipped descenders, no text past the screen edge, no page errors) |
| H.2.3a (B18) | "screenshot… final call already… should freeze" CC10 | Pause on blur/screenshot | OK (B18) |
| H.2.4a (B19) | "start with the first highlight… not blank" CC10 | Step 01 filled immediately | OK (obs: Screen panel filled) |
| H.2.4b | "any improvements… creativity?" CC10 | Proposal | Owner question |
| H.2.5a (B20) | "dust… realive… circles… different fade spots moving" CC10; "dust too shiny" UC9 | Living soft dust, not shiny | Verified (code+obs) — three depths of dull warm motes drifting, soft discs without outlines |
| H.2.5b | "yellowish circles appearing before the transition… dust turn into them at final call" UC9 | Bokeh only at final call | **Done** — cause: TdAtmosphere drew 9 lights + 16 outlined rings on every step (from CC10) and the dust had ringed specks; UC9 (later) wins: in the Teardown both follow the final stand (window.__tdStand), ringed specks removed, rings now soft discs. Obs: intro + steps clean |
| H.2.6a (B21) | "sliding sound and a beep… real moving air" CC11 | Physical sounds | Verified (code) — each step: latch tick, low thud, breath of moved air; no slide, no beep (TdAmbience) |
| H.2.7a (B22) | "background… depth, light… quality" CC11 | Studio realism | Needs owner eye — obs steps 1/6/7: graphite studio with vignette and soft depth |
| H.2.8a (B24) | "teardown ad independent… don't slow… all qualities & manufacturers… fast boom pam" CC11 | Grade + maker coverage per step | **Done (boards)** — obs 1440 after rebuild: step 04 = "Audio & sensors · ON REQUEST · 5 named parts · Ask for a part" (opens the request sheet, not WhatsApp), 3D layer now has earpiece + grille, proximity/light sensors and microphone with matching callouts; final-call chip "Audio & sensors · On request" with the audio pose; teardown ad montage BOARDS→SENSORS. Grade/maker coverage in the ad still Open |
| H.2.9a (B25) | "phone closes… quality… no kicking me down… scroll gently" CC12 | Smooth close/exit | **Done** (obs 14 Dec, 1440: all 8 layers step in order, Back glass → the phone closes into one piece → final call; counts roll in; the exit glide from H.2.11a) |
| H.2.9b | "blurred moving yellow circles not like the shop header… barely moving" CC12 | Same living bokeh as Shop header | Verified (obs) — soft yellow bokeh drifting behind the Families stage after the teardown |
| H.2.10a (B23) | "phone going up… lags… jumping up and down" UC9 | No vertical jitter | Open — trace (headless, 165 frames): during the 3 s opening scroll stays 1030 and p stays 0.15 (nothing fights the rise; it is clock-driven); headless runs ~20 fps so the jitter can't be reproduced here → recheck on iPad step / owner device |
| H.2.11a (P.6) | handoff: Teardown returns scroll control promptly | Scroll hold | **Done (exit)** — measured: one gesture = one step (495 px, all 10 steps); exit after final call was a 1,240 px throw → now the held stretch is skipped invisibly and the page glides 0.33 screen (≈300 px visible). Entry 990 px = the opening (by design) |

### H.3 Teardown → What We Offer (CC 12)
| H.3.1a (B26) | "smooth fade… mouse glow cut in an ugly way" CC12 | Glow fades | **Done** (code: section pointer shine + grain now fade out over the last 220 px of every section instead of a hard cut) — visual on device in sweep |
| H.3.1b | handoff: no seam, no oversized spacer | Transition | **Done** (obs: the 340 px empty graphite→white band below the teardown is now a 160 px fade; mobile 96 px) |

### H.4 What We Offer (CC 12–13)
| H.4.1a | "bland… cover more details… suggestions" CC12 | Richer section | **Done** (obs 14 Dec: 8 family cards with stock, models, grade chips, from-price and a direct action, plus 3 service cards Repair / Wholesale / Worldwide, each with its own material and figure) |
| H.4.1b (B27) | "black not graphite… no details, shadows, depth, studio background" CC12 | Graphite studio cards | OK (obs 1440: graphite cards on studio floor with shadow; repair/wholesale/worldwide each its own material) |
| H.4.2a (B28) | "none may go outside that frame" CC12 | Contained animations | Verified — see H.3.2a (stages contained, obs) |
| H.4.2b | "backgrounds… studio ground disappears into shade" CC12 | Studio floor | Verified — see H.4.1b (studio floor with shadow, obs) |
| H.4.2c | "phone centred… not the same placement as others" CC12 | Consistent placement | OK (obs: repair phone, pallet, globe all centred on the same stage line) |
| H.4.2d (B29) | "tools… cheap" CC12 | Better tools | OK — tools card no longer shown (families follow the Shop; Tools = Shop 'coming soon') |
| H.4.2e | "white could combine yellow and graphite" CC13 | Mixed palettes | OK (obs: graphite/yellow/white trio) |
| H.4.3a | S-cat: families must follow 6 families + Accessories, no logic boards | Home family grid | **Done** — obs 1440 after rebuild: Display · Power & charging · Housing · Cameras · Audio & sensors (on request, 5 named parts, Ask for a part) · Flex & small parts · Accessories (on request, Screen protectors) · Every named part (30 · 7 families → Find My Part); grade/maker chips are the Shop's own tags; buttons never wrap; intro copy 'Six part families and accessories…' in 24 languages |

| H.4.4a (new, obs) | handoff: "remove sample claims" | Service cards show 24h same-day repairs · 10 units trade minimum · 29+ countries from sample serviceStats | **Owner** — confirm or remove each figure |
| H.4.4b (new, obs) | round-3 §0: one data source | Teardown/What We Offer count raw SE_DATA (Display 3,369) while the Shop uses the filtered catalogue | Open · resolves with the real SKU list |

| H.3.2a (new, obs) | "none of them may go outside of that frame" CC12 | What We Offer stages | **Done** (obs: full carton stack cut by the stage top → pallet smaller and lower; a stale 2 px border drew a hard horizon through all three stages and across the globe → removed) |

### H.5 Live Board (CC 13)
| H.5.1a | "no more green circle" CC13 | Eyebrow dot removed | OK (obs) |
| H.5.1b (new, obs) | CC12 universal circuit rule ("smooth yellow, like an energy light with shine") + U.1a–f | Live Board side circuits | OK (obs 1440, 6 frames × 500 ms: yellow comet heads with soft halo on several traces at staggered times; pads light on arrival; no white or orange light) — site-wide U.1 still checked per section |
| H.5.1c (new, obs) | "feel real" (handoff: realistic, not cheap) | Live feed timestamps | **Done** (obs: each row keeps the second it landed; before, every new row re-timed the rows below it and the board ended with six rows at the same minute) |
| H.5.1d (new, obs) | "I don't see details in the presentation of products" CC12 | Part thumbnails in rows | **Done** (obs: 34 px studio tile, part cropped to fill it; before, a dark part on a dark 34 px box was unreadable) |
| H.5.1e (new, obs) | catalogue accuracy | "S24 ULTRA Screen" casing comes from sample product titles | Open · real SKU list |

### H.6 Bench test (CC 13–14)
| H.6.1a (B30) | "rig real from the top… shadow" CC13 | Top shading | **Done** (obs zoom: lit 5 px top face + machined highlight + top-lit gradient; deeper base + contact shadow on the wall) |
| H.6.1b | "where is the ad play… before you scroll… glitches… shuts off… ad plays stronger" CC13 | Intro ad → test → outro ad | **Done** (obs, timed frames: ad plays on arrival — grade, brands, 15-brand grid — then on the first scroll it glitches off for the test; after the warranty sticker the phone boots (logo + loading bar) and the ad returns faster with a sweeping sheen. Root cause: the ad only ran below p 0.04 while the rig arrives at p 0.1, so the screen was black; the touch trace and test grid also stayed over the ending ad) |
| H.6.1c (B32) | "slow down the scroll" CC13 | Section length | OK (B32) |
| H.6.1d (B33) | "receipt prints as user scrolls… branding… all receipts" CC13-14 | Scroll-printed receipt | OK (obs) |
| H.6.1e | "graphite not black text" CC13 | Text colour | OK (computed: every text node in #quality is #26282B / #3D3E3F graphite, white or brand; no black) |

### H.7 Deals & arrivals (CC 14)
| H.7.1a (B34) | "shine… no sequence" CC14 | Ordered sweep | OK (code: one light band crosses the whole row on one clock, replacing 26 per-card shines at random delays) |
| H.7.1b | "background… realistic" CC14 | Studio backdrop | OK (obs: key light from above, cyclorama sweep and floor shadow behind every part) |
| H.7.1c (B35) | "boxes appear top to bottom" CC14 | Ordered entry | OK (code: pre-order rows enter in order top → bottom, 0.15–0.8 s) |
| H.7.1d | "tags must resemble our shop" CC14 | Shared grade tag component | **Done** (obs: the Shop GradeTag on the spotlight and every card; plus the drifting row now fades at both edges instead of cutting a card through its text) |

### H.8 Wholesale / Stock up (CC 14–15)
| H.8.1a (B36) | "light up as a bulb… then all off" CC15 | Bulb sequence | **Done** (obs, 6 timed frames: all off → 1 → wire fills edge to edge → 2 → 3 → all off together; no ring. Fixed: the wire light stopped ⅔ along and a lit stub showed with every bulb off — a pathLength dash on a stretched non-scaling SVG; now a clip reveal, RTL mirrored) |
| H.8.1b (B37) | "yellow in the pallet builder dead and cheap" CC15 | Pallet stage lighting | **Done** (obs before/after: a soft beam from the key light now lands on the pallet and a pool of light sits on the floor where it stands; no horizon line, per the earlier owner note; three stacked earlier overrides found — the live one is hero-final.css) · owner to judge on device |
| H.8.1c (B54) | "flow behind them… yellow LED… everywhere" CC15 | Under-glow on boxes site-wide | Partly (Wholesale: LED strip along the floor with light running through it; applied per section as I reach them — tracked under each section) |
| H.8.1d | entry visible on fast scroll | — | **Done** (obs: fast jump — headline rising at 100 ms, in place by 300 ms; the pallet now fades in 0.25 s after the section is seen instead of 1.1 s, so the stage is never an empty yellow wall) |

### H.9 Repair Lab (CC 15)
| H.9.1a (B38) | "improvements… tools placement… graphite… studio floor/shadow/light" CC15 | Repair stage | OK (obs 1440: graphite set with top light; phone mid-repair, screwdriver and suction cup on the floor) + **Done** in What We Offer: the repair film was cut by its own 560 px canvas (the open screen half showed as a clipped black slab); canvas now spans the stage, every frame inside the frame |

### H.10 Worldwide (CC 16)
| H.10.1a (B39) | "carton being packed is cartoonish" CC16 | Realistic packing | **Done** (obs, 7 timed frames: the drawn SVG box with stripes is gone; the real branded carton render lands, settles and a band of light runs along its seal) |
| H.10.1b | "check all boxes… improvements" CC16 | Four boxes | OK (obs: Tracked globe + status list, Quoted receipt, Regions globe; one card size, one stage, one type scale) |
| H.10.1c | handoff: route map incl. Somalia | Map | OK (obs label "SOMALIA") |

### H.11 Membership (CC 16)
| H.11.1a | "better name" CC16 | Name | Fix (obs: "SAM CIRCUIT · MEMBERSHIP" eyebrow + "Sam Charge" in footer + "SAM REWARDS" card — three names) · Owner |
| H.11.1b | "cards not the same… colourful logo… heavy logo" CC16 | Same logo treatment | OK (obs, each card in front: one recessed ring emblem on all three, toned to the card material) · minor: the patch beside the chip is a foil on graphite but a flat "SE" box on yellow/white — Open |
| H.11.1c (B40) | "logo dug in… Citibank layers" CC16 | Recessed emblem | OK (obs: ring bevel + inner shadow reads as set into the card) |
| H.11.1d | "pattern strength not constant" CC16 | Equal pattern contrast | OK (obs: guilloche visible at a similar strength on graphite, yellow and white) |
| H.11.1e | "material… real card" CC16 | Real card material | Needs owner eye — cards already carry brushed metal, guilloche, chip and recessed emblem; picker mini-cards now match each material |
| H.11.1f (B41) | "select your card buttons cheap" CC16 | Picker redesign | Fixed — each choice is a mini real card (material, chip, emblem) on a glass tile; chosen tile gets the LED edge + check and its card tilts up; text never cut (obs 1440 EN, 390 EN/AR) |
| H.11.1g | "steps like stock up bulbs" CC16 | Bulbs | **Done** (obs, timed frames: 1 → 2 → 3 → all off; fixed at 3× zoom: the lit wire was painted over the bulbs and ran through every number — now behind them; step titles balanced, no orphan "it") |
| H.11.1h | "whole page not fun… just boxes" CC16 | Section redesign | Done (obs 1440/820/390: build-your-card showcase, routed etched tracks, silver recessed logos, level path on back; owner approved direction 14 Dec) |

### H.12 Our Story (CC 16–17)
| H.12.1a | "mouse glow cut off" CC16 | Seam fade | **Done** (code: the pointer shine fades over the last 220 px of every section, H.3 fix, site-wide) |
| H.12.1b (B42) | "Madrid map not same structure as UAE" CC17 | Same card | OK (obs: Dubai + Madrid same card) |
| H.12.1c | "bottom after them… more professional" CC17 | Stats/footer band | OK (obs: ruled stats row + closing line) + **Done** "Open in Maps" no longer reads as a disabled chip |

### H.13 Team (CC 18)
| H.13.1a (B43) | "metal thing on sides cut off" CC18 | Rail caps visible | OK (obs 1440: both end caps inside the frame) |
| H.13.1b | "lanyards boxy… jump left… smooth as liquid" CC18 | Physics swing | Code review: damped pendulum (~2 s, settles by itself, late-frame capped) · needs a real-device check (headless runs ~20 fps) |

### H.14 Meet Samsoom (between Team and Feed) — no owner comment in CC; shared Samsoom rules U.10 apply.

### H.15 Social feed (CC 18–19)
| H.15.1a (B44) | "phone some 2D game… screen broken… contents outside the phone… 4th time" CC18 | Real phone, content clipped inside | **Fixed** · floating post wall removed; one titanium phone with side edge and bezel, turned toward the text; IG / TikTok / Facebook profile scrolls under fixed app and tab bars, new post drops into tile 1, hearts rise and fade inside the glass. obs 1440/820/390 · EN/AR(RTL)/DE; 24 languages × 3 widths: no text past its row (script) |
| H.15.2 (universal, CC18) | "ALL SMALL TITLES BEFORE THE BIG TITLES… SAME FONT SIZE" | One eyebrow style | **Fixed** · What We Offer was 13px/600, Teardown labels 600 → all Home eyebrows now 12px / 700 / .18em (measured on all 16). Shop/inner pages checked in S-pass |

### H.16 Request console + Visit (CC 19–20)
| H.16.1a (B45,B55) | "right side… can be improved" CC19 | Visit panel redesign | **Fixed** · Visit panel is the console's graphite twin; week grouped Mon–Thu / Fri / Sat / Sun with today lit; map fills the free height with the address card on it; one action row (Directions, Contact us, WhatsApp/WeChat brand squares); height matches the console. Also: "Opens tomorrow at 10:30" was left in English in every language (pattern lacked "at") → fixed in AR + 22 others. obs 1440 EN · 820 ML · 390 AR |
| H.16.1b (B46) | "directions pop up and google review… follow contact sheet… why phone here… logos" CC19-20 | Same sheet; no Call tab; real Maps/Reviews logos | **Fixed** · Maps, Google reviews, social, call, e-mail and outside-link previews now use the WhatsApp/WeChat sheet frame: logos in the top tab bar, brand header, value + copy and QR on the left, live view on the right (street-map fallback under the live Google map; real customer reviews instead of a logo), same two buttons. No phone tab. obs 1440 EN · 390 AR. Rating 4.9/128 is the Reviews section's placeholder → owner to confirm (sample claims) |

### H.17 Reviews (CC 21)
| H.17.1a (B47,B56) | "material for grey not right… compare home hero" CC21 | Hero graphite material | **Fixed** · Reviews now uses the hero's exact layers (135° base, 6 px carbon weave fading from the start side, 28° sheen band, warm top-corner light); 4 px scanlines and full-width weave removed; RTL mirrored. obs 1440 side by side with hero |

### H.18 Finale (CC 21–22)
| H.18.1a (B48) | "entry animation always works not just once… a bit late… spotlights" CC21-22 | Replays, earlier trigger | **Fixed** · replays on every re-entry (checked: leave → off, return → plays); the one-time entrance now runs 1.7× (loops untouched) so circuits, spotlights and the lit logo land as the visitor arrives (lit ≈1 s after arrival at a brisk scroll; was still dark). obs frames 0/0.5/1/1.8/2.8/4.2 s |
| H.18.1b (B49) | "QUALITY WARRANTY PRICE don't match… weird line… icons cheap… add dust" CC22 | QWP band redesign | **Fixed** · full-width 1 px horizon hairline through the paragraph removed; eyebrow dashes removed; ghost logo reflection behind the eyebrow removed; promises are three equal centred glass tiles with a lit number ring (no icons, no underline) matching the centred headline and stats; dust already present (TdAtmosphere). obs 1440 |

### H.19 Footer (CC 22)
| H.19.1a (B50) | "shine… cheap blurred light… smooth LED real shine on the letters… cinematic" CC22 | Light travels across letterforms | Fixed — one crisp white-gold band clipped to the letters, no blur; faint LED rim on every letter edge; base glint stopped so only one light moves (obs 1440, frames) |

### H.20 Achievements (CC 25)
| H.20.1a (B51) | "pop ups messy… each achievement not heavy… plan levels" CC25 | Medal design + levels | Fixed — coins gain a milled edge (thickness), bevel ring and tier pips; the six levels shown as a circuit rail in the level-up show (obs 1440 EN, 820 ML, 390 AR) |
| H.20.1b | "collect all of a level → huge show… each flies in… music… buttons and x at end… quick" CC25 | Level-up show | Fixed — graphite stage with LED edge, tokens fly in from both sides with a tick each, rail lights the new level, X and buttons appear only at 1.9 s; whole show about 2 s (obs frames 0.3/1/1.5/2.6 s) |

## S. Shop (page order, CC 26–53)

| ID | Owner words (source) | Sub-items | Status |
|---|---|---|---|
| S.1a (A2) | "each model the real look… instead of cheap drawn ones in Find My Part and my device list" CC26 | Real model photos in FMP + My devices | Partly (712/801 per branch) |
| S.1b (A6) | "backcover behind then front screen to the right and in front… same as the parts" CC26-27 | Tilted pair pose | Open |
| S.1c (A5) | "phone tablet watch icons remade according to real looks" CC26 | Device-type art | Open |
| S.1d | handoff: dedupe by model/variant; report exact gaps | Missing-photo list | Open |
| S.2a (A7) | "no proper entry animations… where the crazy bold entry" CC27 | Shop entry | Open |
| S.3a (A8) | "part showing where you are… circle not relevant" CC27; "box… cheap… too much space… smaller, simple text" UC10 red | Compact text breadcrumb | OK? (obs "‹ Home / Shop" small text) — check other routes + phone |
| S.4a (A9) | "my devices / add a device… edges, frames, cuts… redesign" CC28 | Redesign | Open |
| S.4b | "Add my device… as big as search… fit button squared in a frame" UC22 | Smaller; fit toggle unframed | Open (obs: fit toggle absent until a device is saved) |
| S.5a (A10) | "click x… takes me to shop" CC28 | Clear stays put outside Shop | Open |
| S.5b (A11) | "white extension… broken… two parts stuck together… share border" CC28 | One outline | Open |
| S.5c (A12) | "shine… not a race… constant… random" CC28 | Slow random shine | Open |
| S.5d (A13) | "huawei… brand first, then models, then parts" CC29 | Ranking | Open |
| S.5e (A14) | "did you mean" CC29 | Typo suggestions | Open |
| S.5f (A15) | "report button… for any search results" CC29 | Report in results | Open |
| S.5g | "full continue pop up for full details" CC29 | Continue to results | Open |
| S.5h (A16) | "quick view… confusion" CC30 | Quick view redesign | Open |
| S.5i (A17) | "shows original twice" CC31 | No duplicate tags | **Fix** (obs grid: "Other · Other" on SIM trays) |
| S.5j (A18) | "hover… yellowish word… ugly" CC31 | Clean hover | Open |
| S.6a (A19) | "big ad wrong colour (cyan)" CC32, UC11 | Brand colours only | Open |
| S.6b (A20) | "ugly tag icons middle east africa" CC32 | Remove | Open |
| S.6c (A21) | "different qualities ad… bland white… title position… diagonal light… progress bar" CC32; UC11 "every grade… touching progress… doesn't cover all qualities… creative" | Grades ad redesign | Open |
| S.6d (A22) | "rules: same title place, same safe distance, same animations, bold techy" CC32, UC11 | Ad system | Open |
| S.6e (A23) | "side ads always grey… diversify… tag bigger than title" CC33; UC11 "tags huge, applet empty" | Side ads | Open |
| S.6f (A24) | "components uneven size… fill the space… see all ads first" CC34 | Consistent art scale; show full inventory | Open |
| S.6g | "ALL ADS SIMILAR STYLE, BOLD WORDS BEHIND, MOVEMENT" CC34 red | Unified style | Open |
| S.6h (A25) | "limit 3 max or 5 max" UC11 | Cap | Owner (3 vs 5) |
| S.6i (A26) | "stop including motherboards' ads" UC11 | No board art | Open (obs: Ask Samsoom side ad showed a board in UC12; recheck) |
| S.6j | "ads between products… mouse… become blackish" UC11 | Hover stability | Open |
| S.6k | "animations slow… come in effectively not element by element" UC11 | Fast unified entry | Open |
| S.7a (A27) | "sort… two frames… native options" CC33-34 | Custom dropdown | Open |
| S.8a (A28) | "Customize Everything… where… graphite top… results yellow circle cheap… tags black… stats below cheap… live data" CC35 | Customize panel redesign | Open |
| S.8b (A31,A32) | "quick filters useful? parts types… collapse sidebar" CC51 | Useful quick filters; collapse | Open |
| S.8c (A33,A56) | "part above products empty… sort highlighted too boldly" UC19 | Above-results area | Open (obs scope card present) |
| S.9a (A34) | "scrollbars… rounded… remove useless tab scroller… hide website scrollbar while product open" UC19-20 | — | Open |
| S.10a (A35) | "dedicated place per product… model info, specs, learn more, brands page" CC38 | Model info | Open |
| S.10b (A36) | "request it / order now… add to cart" CC38 | Buttons | Open |
| S.10c | "educational… what other stuff" CC38 | Proposal | Owner question |
| S.10d (A37) | "Samsung icon placement… empty space below" CC39 | Fix | Open |
| S.10e (A38) | "where's the email and website chat icon" CC39 | Icons | Open |
| S.10f (A39) | "you may also need… trackpad sideways" CC40 | Horizontal wheel | Open |
| S.10g (A42) | "click a related product… must scroll to top" CC41 | Scroll to top | Open |
| S.10h | "related products relevant to what you searched" CC41 | Relevance | Open |
| S.10i (A43) | "scan QR codes, promotions… nicer design" CC41 | Promo/QR | Open |
| S.10j (A44,A53) | "price note… AED not tax… change currency… AED + Euros live… tick show all prices in…" CC42 | Currency | Open (USD also per handoff) |
| S.10k (A45,A46,A54) | "heart vs save… save → list with optional icon/title/description, default name list 1 + date" CC42; UC21 | Favorite vs Save | Open |
| S.10l (A47,A55) | "send/share… one consistent sheet… 'hey look what I have browsed…'" CC43 | Share sheet | Open |
| S.10m (A49) | "compare icon… scale everywhere" CC45 | Icon | Open |
| S.10n (A51,A57) | "button twitching on hover" UC21 | No twitch | Open |
| S.10o (A50) | "report… same-sized pop-up… website chat preferred" UC13-14 | Report sheet | Open |
| S.10p | "mouse leaves glow in the product selected" CC39 | No glow | Open |
| S.11a (A40) | "tags OLED soft/Original colours differ… better ideas" CC40 | One tag system | Open |
| S.11b (A64) | "quality colours planned… different family for makers" CC50 | Colour plan | Open |
| S.12a (A41) | "sticky bar not always showing… no smooth animation… boxy… send icon not aligned… cut white extension… buttons not working" CC40-41; "STILL BROKEN… doesn't open" UC22 | Sticky dock | Open |
| S.13a (A58) | "components more real and 3D… cartons… broken edges" CC46 | Part art | Open |
| S.13b (A59) | "blue incell only iPhone incell" CC46 | Packaging rule | Open |
| S.13c | "GX black only GX; GX only Apple" CC46 | Rule | Open |
| S.13d | "Apple only Original, GX, Incell" CC46 | Assortment | **Fix** (obs grid: iPhone 14 Pro Screen "OLED Soft · YK", iPhone 16 Pro Max Screen "OLED Big · Repaired OLED", iPhone 14 Pro Screen "Original · Service Pack") — validate against Products.xlsx before relabelling |
| S.13e | "other parts… no GX, service pack, incell — only for screens" CC46 | Screen-only labels | **Fix** (obs grid: batteries/backs "Compatible · Taiwan", flex "AA · YK") |
| S.13f (A60) | 6 families + every named sub-part, stock / on request CC46-47 | Catalogue | Partly (obs: family tiles present) |
| S.13g | "designed realistic part for each with carton… generic per category" CC47 | Art per family | Open |
| S.13h | "remove sample saying… real info based on research" CC47 | No "sample" | Open |
| S.13i (A61) | "remove logic boards" CC47 | No boards | **Fix** on Home (families + teardown) |
| S.13j | "screen protector… accessories own family… update website and ads… admin" CC47 red | Accessories everywhere | Partly (Shop tile "Accessories · On request") |
| S.13k (A62) | "3-4 images per product… angles" CC47 | 4 angles | Open |
| S.13l | "change looks by year?" CC47-48 | Proposal | Owner question |
| S.13m | "improve Sam Electronics packaging… cooler, more professional" CC48 | Carton | Open |
| S.14a (B59,A63) | Find My Part "organisation horrible… colours… light must be default not dark… quick drop needs fixing… easy and quick" CC48 | FMP full + quick | Open |
| S.15a (A52) | "questions & answers cheap… limit min/max… read more… creative" CC48 | FAQ | Open |
| S.16a | "FOR THE OTHER SECTIONS…" CC51-52 | Out of scope for this pass (later sections) | Deferred by owner |

## P. Performance (handoff §5)
| ID | Lead | Status |
|---|---|---|
| P.1 | Home client-only; no `<h1>` in prerender | Open |
| P.2 | BootIntro readiness waits on globe/parts/images | Open |
| P.3 | 41 global stylesheets + 6 beforeInteractive scripts | Open |
| P.4 | HomeRest mounts all below-fold scenes at once | Open |
| P.5 | Offscreen rAF loops (Team, WhatWeOffer, Story, iPad, ShopReel) | Open |
| P.6 | Teardown/Showcase wheel interception | Fix (obs: multi-section jumps) |
| P.7 | catalog.apply() fuzzy + 10× facets; remote `select('*').limit(20000)` | Open |

### Final Home sweep (14 Dec)
- Devices: phone 390, tablet 820, laptop 1440, real wheel scroll top to bottom: every section draws; fixed the Our Story heading painted as a black box on phone/tablet (nav-bar rule hit every `<header>`), a Finale update error, and the slow-connection notice that stayed until closed.
- Languages: 24 × phone + laptop, hero + full scroll: no overflow, no errors (two one-off timing errors in de/yo did not repeat).
- Still needs a real device: H.2.10a teardown rise jitter, H.13.1b lanyard swing (headless runs ~20 fps).

