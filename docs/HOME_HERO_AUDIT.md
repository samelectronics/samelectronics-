# Home Hero — audit, suggestions and plan (protocol steps 1–6, no building yet)

Built from branch `mazen/gracious-dijkstra-pf71o1` merged into this branch (latest code), `next build` + `next start`, Chromium 1440×900 (laptop), English. IDs refer to `docs/COMMENT_REGISTER_FULL.md`. **Nothing is approved.** Screenshots: `docs/audit/home-hero/`.
Legend: ✅ looks right in this pass · ❌ broken / not done · ⚠ partly · ❓ not checked yet (reason given).

## 1. What I saw, per register item
| ID | Finding | Evidence |
|---|---|---|
| P1.6, A1.1 | ✅ "Al Murrar, Deira" is gone from the header and the eyebrow now ends inside the headline width (eyebrow ≈563 px, "Every model." ≈565 px). | 01 |
| P2.x, U4.3, U8.1 | ❌ Language icon is a ~30 px ring with tiny flat letters ("AF+"), unreadable, not on a sphere, only 2–3 glyphs. | 05 |
| U4.2 | ❌ Top-right buttons are not one family: language = ringed circle, bell/help/user/cart = bare icons, menu = boxed square. | 05 |
| U8.2/U8.3 | ✅ no black outline on the notification badge; ⚠ size is small — you said "can be better sized". | 05 |
| P15.1, P15.3 | ✅ Hours pill: flat red dot, no light spread, text sits centred. ❌ Samsoom launcher dot is a small flat green dot (U4.4 wants the same wave-glow as open/closed). | 01, 07 |
| A1.4 | ❌ Launcher dot has no rule set yet (yellow=new, grey=idle, …). | 07 |
| P5, U7 | ✅ Hero search: max 4 rows, results use shop tags/prices, brand first with logo, "Did you mean huawei?" works for "huawai". ❓ Find-my-part search not tested yet. | 03, 04 |
| P6, U1 | ⚠ WhatsApp/WeChat/E-mail/Website are one tab strip and the rows are aligned (number box + note box; QR + auto-message). ❌ Header is a dark green, not WhatsApp/WeChat green (U1.3). ❌ The "Added automatically" box clips its text mid-line. ❓ Sounds (din-din) cannot be heard in this environment. | 07 |
| P7, B7, U10 | ❓ The "?" button opens the Samsoom menu ("You called me?"), not the (i) explainer; I still have to find and test the real (i) popups. | 07 |
| P9 | ✅ soft yellow glow follows the mouse in the hero. | 07 |
| P10 | ✅ Launcher opens a mini popup (Show me this page · Chat with me · Talk to a person · Change language), not a page navigation. ❓ "Chat with me" result not opened yet. | 07 |
| P13, U3.3 | ❌ Welcome popup: antenna tip touches the top of the circle. ⚠ "You called me?": antenna very close to the edge. ⚠ Language picker: Samsoom small in a big panel (this is your "distant" = too small). | 01, 02, 07 |
| U3.1 | ⚠ Hands are circuit cables (accepted, DONE); the "cuter tiny baby hands" request is not done. | 02 |
| P4, U6 | ⚠ Yellow pulses exist and are visible on the wires, but only 1–2 at a time and small. Stills cannot judge shine or collisions → needs a recorded motion test. | 06 |
| A1.3 | ⚠ Side phone/tablet ads render. ❌ The iPad ad still has confetti squares, progress bars and a grey circle behind logos (IP5, IP6); brand scenes use full brand colours (Nokia = blue; IP4 said cheap). ❓ the idle dark-grey straight-line shadow (A1.3d) needs a zoomed idle capture; ❓ what the ads advertise vs what we have now. | 01, 03, 04 |
| NEW | ⚠ Cookie banner and the Samsoom launcher pill touch each other at the bottom right. | 03, 04 |
| P11, P12, P14, P16 | ❓ Square focus frame, click effect, VPN popup and sounds: not tested yet (need interaction/audio checks). | — |
| U2.3 | ❓ Performance ("website heavy"): not measured yet. | — |

## 2. What I suggest (step 3 — your "tell me what if")
1. **Language icon**: a real 3-D-looking globe (SVG with latitude/longitude curvature) carrying 8 glyphs from different scripts (ع A 中 अ Я Ω 한 ก) bent around the sphere, slowly turning, same ring and size as the other buttons.
2. **One button family** for the whole top-right bar: identical 40 px glass circles, one hover glow, one press effect, badge 16 px with no outline.
3. **One status-light component** (open / closed / Samsoom): wave rings that expand and fade, no outline, no 3-D. Same component on the clock pill and the launcher. Dot rules: yellow = new message, grey = idle, green = Samsoom online, red = needs attention.
4. **One Samsoom avatar rule**: figure fills ~86% of the frame, centred, never closer than ~6% to any edge, antenna included — applied to every circular frame, plus an automatic screenshot check that measures the clearance on all frames.
5. **Press effect**: replace the bounce with a thin yellow ring that expands from the pointer and a 1.5% scale dip (techy, not playful).
6. **Contact popups**: WhatsApp #25D366 / WeChat #07C160 headers, auto-message box with an inner scroll and a fade instead of clipped text; keep the one tab strip.
7. **Circuits**: one scheduler that keeps 4–6 pulses alive at staggered times, equal lengths, yellow and graphite only, a flash on the end node when the pulse arrives; verified by a recorded 20-second sequence, not stills.
8. **Cookie banner / launcher**: shared safe-area so they never touch.
9. **iPad ad (IP1–IP17)** is a separate big batch; I propose doing it after the hero fixes, reviewed from recorded frames.

## 3. Plan (step 6) — each batch stops for your review
- **H1 (static fixes)**: language icon, button family, status light + launcher dot rules, Samsoom frame fit + check script, contact greens and clipping, cookie/launcher spacing.
- **H2 (motion)**: circuits scheduler + recorded proof, press effect, idle shadow on side ads.
- **H3 (iPad ad round 3)**: IP1–IP17 in order.
- After each batch: laptop → all 23 languages → tablet → phone → one final review → three sequential previews (laptop, tablet, phone).
- Still to find and test before H1: the real (i) info popups, VPN popup, sounds latency (by code), square-focus-frame, performance trace.

## 4. Questions
1. Do you approve this batch order (H1 → H2 → H3)?
2. Dot rules in suggestion 3: are yellow/grey/green/red right for you?
3. The model zips are in `reference/brand-models/` (18 files). I'll use them when we reach Shop/Brands; Redmi/POCO are not confirmed inside the Xiaomi zip.

## 5. H1 progress (6 Dec 2026, laptop 1440px only)
| Item | Status |
|---|---|
| Language icon | DONE — standard globe, still at rest, meridian sweep on hover (`audit/h1/01`) |
| Top-right button family | CHECKED — already one family: 34px, 10px radius; only the menu button is outlined (owner approved) — no change needed |
| Status light | DONE — states new/idle/online/attn added to `.se-led`; launcher stays green (online). Nothing drives new/idle/attn yet (no unread signal) |
| Samsoom in frames | PARTIAL — launcher, language coins, chat bubbles OK; chat header avatar enlarged. Automatic clearance script NOT written yet |
| Cookie banner vs chat/launcher | DONE for ≥1100px (`audit/h1/02`); 760–1100px goes in the tablet pass |
| Contact popup | DONE — #25D366 / #07C160 with graphite text, softer fade (`audit/h1/03`, `04`) |
| (i) info popup | CHECKED OK (`audit/h1/05`) |
| Square focus frame | DONE — rounded (`audit/h1/06`). Offline notice checked OK (`audit/h1/07`) |
| Samsoom clearance check | DONE — `site/scripts/samsoom-fit-check.cjs` photographs every Samsoom circle with/without him and measures drawn pixels (animation frozen). Launcher 88% fill / 4% clearance; chat avatar 84% / 4.5%. Rule: fill ≥ 70%, clearance ≥ 4%. Run it again for each new page |
| Sound latency (by code) | OK — sounds are synthesised in the browser (no files to load); the audio is woken on pointerdown in the capture phase and each sound starts 5 ms after the press |
| Find-my-part | OK — brand list, model search, did-you-mean checked in the first audit (`audit/home-hero/03`, `04`) |
| VPN popup | OPEN QUESTION — the code only has the offline/slow notice (checked OK); waiting for the owner to say what VPN popup means |
| Performance trace (U2.3 "heavy") | BASELINE MEASURED, nothing fixed yet. Home on a sandbox browser with no GPU (so timings are pessimistic): load 1.3 s, 222 requests, 306 images, 9,176 DOM nodes, JS heap 60 MB; **main thread about 40% busy while the page sits idle**, 48 long tasks (>50 ms) in one visit incl. one 478 ms and one 4.1 s (probably the first-visit language choice translating the whole page — to confirm). Biggest files are small (three.js 164 KB, scripts ≤ 72 KB), so the weight is animation and DOM, not downloads. Plan: find the idle CPU hogs in H2 together with the circuits scheduler (circuits, mouse glow, hero ad loop, canvases), pause everything off-screen, and re-measure on a real device |
| 23 languages (laptop) | DONE — automatic overflow check on header + contact popup (WhatsApp and E-mail tabs) in all 24 entries: no clipping, nothing off screen. Found 6 untranslated popup strings in all 23 files and added them (`audit/h1/08`). New low-resource translations (am, ha, yo, om, ig, sw, ml) are best effort and need a native review |
| Tablet (820×1180, 1180×820) | DONE — found launcher hidden under the cookie banner and chat input covered; both now lift above the banner (`audit/h1/09`). Languages (24 entries): no clipped header/banner text, launcher never under the banner, banner never off screen |
| Phone (320, 360, 375, 390) | DONE — chat above banner (`audit/h1/11`); name no longer cut to "SAM ELECTRONI…" (`audit/h1/10`). Languages (24 entries) same result (`audit/h1/12`, Arabic mirrored) |
| Seen, not fixed (for H2) | circuit lines run through the trust row text on tablet ("Tested before it ships") |

## H2 / H3 progress (this session)

| Item | Status |
|---|---|
| Loader | DONE: ring is clock-driven, always reaches 100% before the overlay leaves, hard stop at the time cap. Normal run: overlay gone at 3.6 s, ring at 100%. |
| Globe icon | DONE: white at rest, yellow only on hover/open (proof `docs/audit/h1/` globe_rest / globe_hover). |
| Circuits scheduler | DONE: hero sides start pulses evenly spaced round one cycle (never two on one trace). Recorded 20 s, 80 samples: 2-7 alive, average 4.5 (target 4-6). |
| Press effect | DONE: no bounce; a thin yellow ring leaves the button and fades (`sePressRing`). |
| Side ads idle shadow | DONE: soft all-round shadow instead of the straight line. |
| Idle CPU | PARTIAL: iPad ad is drawn at 30 fps; the biggest idle cost is that ad's canvas (about 6 ms a frame). The sandbox has no GPU so the 40-50% idle figure is pessimistic and cannot be confirmed here; needs a real device. |
| iPad ad IP1-IP9, IP15 | DONE: QUALITY / WARRANTY / PRICE as bold words with drawn lines (no yellow box); brand cards on graphite with the brand's glow and line (no confetti, no bars, no dots, no full colour fills); the wall uses graphite tiles with a brand line; captions no longer overlap. |
| iPad ad IP10-IP14, IP16, IP17 | NOT DONE: zoom-out website, qualities/makers redesign, multilingual Samsoom background, glass-break/CTA strengthening, wholesale-vs-retail clip, imagery quality, realistic camera island. |

### Update (same day, later)
- iPad ad: makers scene redesigned as one ring (each maker an arc, centre counts the parts, legend with live counts; no flip tiles, no hazard tape). Samsoom scene has a full-screen faded multilingual greeting background. Ending: rings leave the Open-the-shop button on repeat and a shine runs over SHOP NOW. Retail and wholesale unlock scene added.
- Notification pop-ups: state badge on the right of Samsoom's frame, icon animated; VPN / copyright / compare-full popups use it too. The "VPN popup" is `Guard.tsx` ("Hey! Is that a VPN?").
- Launcher light lit like the clock pill's.
- STILL OPEN on the iPad ad: zoom-out of the website with safe margin (IP10), bubbles looking around Samsoom (IP12 part), imagery quality (IP16), realistic camera island (IP17). Not yet done: the 23-language pass on the new ad scenes, tablet and phone passes of the ad, the three sequential previews.

### Final pass (6 Dec)
- Circuits: faster currents (440 px/s), about 6-7 alive on average (4-10 over 20 s), each trace turned so it runs towards the nearest pad.
- iPad: realistic front camera (lens with reflection, ambient sensor, pinhole). Ad clips zoom out into a safe frame. Quality ladder with price fills.
- 23-language pass on the hero (laptop + phone): no sideways scroll; one Arabic side-ad eyebrow was wider than its card and is fixed. Tablet: no sideways scroll. The only remaining flag is a false positive (an inline style tag).
- Contact popups white on green; launcher light = clock-pill light.
- Still open: Samsoom bubbles looking around (IP12), imagery quality (IP16), the "soulless" feel (needs Mazen's direction), idle CPU on a real device.

## Rest of Home pass (7 Dec)
Sections reviewed on laptop (screenshots of all 17: teardown, families, board, quality, deals, wholesale, repair, network, circuit, story, team, samsoom, social, visit, reviews, finale, footer):
- Rule scan over the whole page (computed styles, after scrolling every section): no black text on green, no pure-black backgrounds, only the three brand fonts (Space Grotesk, Inter, JetBrains Mono). One break found and fixed: grey text on the graphite live-board filter chips (now white).
- 8 languages (en, ar, de, ru, zh, ml, am, sw) x laptop / tablet / phone, whole page: no sideways scroll anywhere. Long-translation buttons in the visit and contact blocks now wrap instead of spilling.
- Not done: section-by-section visual redesign. Waiting for Mazen's written comments for these sections; no new items invented.
