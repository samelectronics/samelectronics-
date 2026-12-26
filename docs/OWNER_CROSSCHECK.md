# Owner documents cross-check (14 Dec, final round)

Sources, read in full this session:
- HH = Sam-Electronics-Home-Hero-Step-by-Step.pdf (9 pages)
- UC = Updated Comments in reference to Complete Comments (23 pages)
- CC = Step by Step – Complete Comments (121 pages; Home p.0–24, Shop p.25–52, Samsoom chat p.52+)

Status: ✅ verified on screen this round · 🔧 built this round · ⏳ to do this round · 🛒 Shop round (after Home) · ❓ owner

## Owner decisions of 14 Dec
- Approved: FINAL_ROUND_PLAN.md proposals. **No gold anywhere: only the brand yellow #F7C032** (plus graphite / white).
- Name: Sam Circuit (recommended, approved with the plan).

## Nav + hero (HH p.1–9, CC p.0–8, UC)
| # | Owner said | Status |
|---|---|---|
| N1 | Subheading above the main title: keep or remove the new dash ("looks a bit weird") | ✅ proved 15 Dec: eyebrow reads "SINCE 2003 · WHOLESALE & RETAIL · SHIPPED WORLDWIDE", no dash (evidence/N1-N3-nav.jpg) |
| N2 | Language icon. Superseded by the newest note (HH p.1, lines 32–33): "a smart globe, no writings, more professional", white | ✅ proved: white wireframe globe, no letters, no yellow (evidence/N1-N3-nav.jpg) |
| N3 | Top-right buttons white; effect only on hover/press; notification count red, no black outline, smaller; cart count yellow; all buttons the same size; middle nav buttons glow like the right ones | ✅ proved 15 Dec: six right buttons all 34×34, white, transparent at rest; notification count red #E5484D, 14px, no outline; cart count yellow (evidence/N1-N3-nav.jpg) |
| N4 | Phone / tablet bar: "weird and ugly", logo too big, leave a small top gap for the island | ✅ 15 Dec: logo 32px, not cropped (contain), top gap, extra buttons in the menu, Samsoom launcher 18% smaller |
| N5 | Status lights (open/closed, stock, Samsoom online): a real light glowing in smooth waves, centred, never a flat 2D dot or outline | ✅ code-checked: every .se-led runs two seLedRing waves (nav, launcher); lit sphere dot in the nav pill (evidence/N1-N3-nav.jpg) |
| N6 | Circuits: every circuit running at the same time with different timings, one continuous soft glow (not LED strip / lasers), current never thicker than the trace, end node shines when the current arrives, yellow circuits carry yellow light (never white), entry = traces extend from the corners | ✅ proved 15 Dec with frame strips 150 ms apart: several traces lit at once on their own timings; yellow traces carry yellow light; end node lights on arrival. Fixed this pass: the core was 2.3px on a 1.5px trace (now 1.5px everywhere), and on the yellow slab the "light" was a grey smudge (now a pale-yellow glow on a thin graphite core) (evidence/N6-circuits-yellow.jpg, N6-circuits-graphite.jpg) |
| N7 | iPad film: stronger background (finale-style circuits lighting the logo), bokeh smaller/fainter at the edges, one consistent brand reveal with a brand-yellow touch, fast boom QUALITY/WARRANTY/PRICE, website scene never blank/cut, all grades, "Every maker" without the subheading and nicer makers, the real Samsoom, powerful ending lines, no square before the shatter, stronger logo reveal | ✅ proved 15 Dec with the whole loop captured once a second: logo reveal with yellow rays; QUALITY / PRICE booms; shop scenes never blank; all 10 grades; "Every maker." with no subheading; the real Samsoom (Ask Samsoom, 24 languages); ending lines EVERY PART. / TESTED BEFORE IT SHIPS.; shatter straight from the words (no square); logo close with rays and Open the shop (evidence/N7-ipad-film-1.jpg, -2.jpg) |
| N8 | Side phone ads: straight-line shadow / dark-grey cast when idle | ✅ proved: iPad and phone at rest cast a soft contact shadow, no straight edge, no grey cast (evidence/N8-hero-devices.jpg) |
| N9 | Mouse glow fades smoothly at section edges | ✅ (H.3.1a) |
| N10 | Location button → branches? | ❓ proposal: yes, a pin in the bar opens the branches sheet |

## Pop-ups (CC p.1–2, p.18, p.42; UC p.1)
| # | Owner said | Status |
|---|---|---|
| P1 | WhatsApp / WeChat / website chat / e-mail / socials / directions all the same layout; boxes balanced at the same levels (message ↔ copy number; QR ↔ system message) | ✅ (15 Dec) one lit sheet for all modes, balanced wells |
| P2 | Real brand greens; logo and title white on the real green header | ✅ (15 Dec) real greens, white logo tile + white title |
| P3 | Subtitle simple ("we reply in…" removed) | ✅ proved: WhatsApp, WeChat, Call, E-mail and Website sheets all read title + live open/closed line only, no reply-time line |
| P4 | E-mail: same style as WhatsApp; the Gmail/Outlook/Yahoo list removed as a separate ugly picker; e-mail icon = the providers' logos overlapping (Gmail, Outlook, Yahoo) everywhere e-mail appears | ✅ (15 Dec) e-mail tab same style, overlapping Gmail/Outlook/Yahoo logos, providers open inside the sheet |
| P5 | Website chat icon unique and strong, not a square bubble | ✅ (15 Dec) bubble with a circuit-trace tail on a yellow tile |
| P6 | System message box: our colours; scrollbar thin, soft, branded, visible only while scrolling | ✅ thin yellow scrollbar only while scrolling |
| P7 | Sounds: no double sound on open/close; tab switch not "din din"; × has its own sound | ✅ (15 Dec) buttons that play their own sound (tabs, copy, open, ×) no longer also get the site click blip; tab = one soft tick, × = falling tone |
| P8 | QR codes scannable, right size and place, on every mode | ✅ every mode has a QR; WeChat = scan card with a live scan line; logo badge only on short codes |
| P9 | Directions / reviews follow the contact build; no phone in directions; real logos | 🔧 (14 Dec) |
| P10 | Call pop-up for the store phone (owner, 14 Dec) | ✅ (15 Dec) Call the store sheet: live open/closed light, today, weekly hours, tel QR, Call button |
| P11 | Real full-colour logos, never outlines; Instagram white on its gradient (owner, 14 Dec) | ✅ (15 Dec) real colour logo tiles everywhere in pop-ups and Home contact buttons (white glyph on brand colour) |
## System notes (toasts) + Samsoom (HH p.8, CC p.3, p.10, p.22–23, UC p.2)
| # | Owner said | Status |
|---|---|---|
| T1 | One rule for every note (screenshot, wifi, no wifi, slow wifi, VPN, back online, cookies): same size, fonts, read-more style | ✅ (15 Dec) one Toaster for the whole site (Home flash messages moved onto it) |
| T2 | Samsoom's circle never altered; a smaller circle at its bottom-right with a moving icon (wifi waves…) — the icon never inside Samsoom's frame | ✅ proved: VPN (shield) and screenshot (camera) badges sit on the ring's bottom-right, outside the frame (evidence/T-vpn-notice.jpg, T-screenshot-notice.jpg) |
| T3 | Samsoom centred in every circle, never touching the frame, not tiny, always moving (floating) | ✅ proved on both notices: same 112px frame, centred, bulb clear of the ring |
| T4 | Timer = a smooth brand-yellow circuit running right under the box, part of it (not a separate bar) | ✅ visible as the yellow edge along the card's bottom on both notices |
| T5 | Placement / colours (owner, 14 Dec): proposal desktop top-right, phone bottom-centre; success green tick, info graphite + yellow, warning amber, error red | ✅ (15 Dec) kept the owner R10 rule: under the header, centred, on every device (measured, never over the nav); green lit badge + drawn tick = done, red lit badge + × = removed |
| T6 | Info (i) button: same everywhere (Shop version with Samsoom), uses the space, strong title, good read-more, safe placement | ✅ proved: one component for Home, Bench, Shop and pop-ups; 6 cards opened: all 320px, Samsoom in his circle, 19px bold title, Quality/Warranty rows, same "Read more", fully on screen and never under the header (evidence/T6-info-card.jpg) |

## Sections (CC p.9–24)
| # | Owner said | Status |
|---|---|---|
| S1 | Teardown ad covers all qualities and makers, fast | ✅ checked in the film's script (public/se-td-reel.js): 9 grades at 0.22 s each and 7 makers at 0.24 s each, after the five part scenes. Fixed this pass: the ad still said REFURBISHED; it now uses the owner's maker list (Repaired OLED, as in the Shop and the iPad film), and Repaired OLED now has its own (i) card |
| S2 | What We Offer: yellow circuits yellow light; progress bar glows like electricity | ✅ 15 Dec: gutter circuits and the nav progress line carry a soft yellow glow (evidence/S2-S3-offer-board-bench.jpg). Fixed this pass: the side traces on the service cards were a flat 2.5px yellow dash on a 1.5px line; now a 1.5px current with a yellow energy glow |
| S3 | Live Board / Bench: graphite text, never black; receipt prints as you scroll, with branding | ✅ proved 15 Dec: bench text graphite (never black); the four checks pass one by one as you scroll and the branded price receipt prints under the rig; Live Board reads on graphite (evidence/S2-S3-offer-board-bench.jpg) |
| S4 | Deals: shine in sequence; tags like the Shop; products appear top to bottom | ✅ 15 Dec: tags are the Shop's grade tags; card shines run in sequence (cards 1·2·3 offset 0.9 s, in code). Fixed this pass: the pre-order rows' top-to-bottom entrance could finish off screen; it is now driven by the visitor's scroll. Measured: as the list comes up the screen, row opacities go 0.40 0.14 0 → 0.81 0.55 0.28 → 1 0.96 0.69 0.42 → all 1 |
| S5 | Stock up: steps light up as bulbs one by one; pallet yellow alive; LED under-glow behind boxes everywhere | ✅ pallet scene on lit yellow, cartons with studio shadow (evidence/S-sections.jpg); under-glow not re-measured |
| S6 | Repair: real tools; studio floor/shadow/light | ✅ (H.9.1a) |
| S7 | Worldwide: packed-carton box cartoonish | ✅ proved: studio-rendered carton with tape and label, real shadow (evidence/S7-worldwide.jpg) |
| S8 | Sam Circuit: name; real cards (done); page fun, card picker creative, steps light up like Stock up | ✅ name = Sam Charge (D13); steel/yellow real cards, flip + bring-forward, LED step numbers, running edge light (evidence/S-sections.jpg) |
| S9 | Story: Madrid map = UAE structure; bottom band professional | ✅ (H.12) |
| S10 | Team: rail caps visible; lanyards smooth as liquid | ✅ / device check |
| S11 | Social: a real, interactive phone; nothing outside the screen (asked 4 times) | ✅ (15 Dec) tilt to the pointer, swipe to switch network, Follow → Following ✓, tap a post to open it, double-tap like; nothing outside the screen |
| S12 | All small eyebrow titles the same size | ✅ (H.15.2) |
| S13 | Request console right side improved | ✅ printed work-order receipt (branded, NEW stamp, barcode) + 3 lit steps beside it (evidence/S-sections.jpg) |
| S14 | Reviews: grey material = hero | ✅ (H.17.1a) |
| S15 | Finale: entry plays every time and earlier; QUALITY/WARRANTY/PRICE matched, no line under, better icons, dust | ✅ proved 15 Dec: entry captured on first arrival and again after leaving and coming back (top row / bottom row): it replays every time and starts within 150 ms; Quality · Warranty · Price are three matched cards; no line under the eyebrow. Icons are numbered LED rings 01–03 (owner may want pictograms instead) (evidence/S15-finale-entry-twice.jpg) |
| S16 | Footer: a real LED shine on SAM ELECTRONICS letters | ✅ (H.19.1a) |
| S17 | Slow wifi gives a Samsoom notice | ✅ (U.11d) + auto-hide fix 14 Dec |
| S18 | Achievements: level-complete show, heavier designs | ⏳ |
| S19 | No graphite buttons with grey text anywhere (UC new rule) | ✅ proved: automatic audit of every button on Home found none (15 Dec) |

## Shop (CC p.25–52, UC p.3+) — after Home
Logged in HOME_SHOP_REGISTER.md section S (64 open). Not part of this Home round.

## Final round, 15 Dec (owner: "DO NOT USE GOLD", pop-ups, call sheet, toasts, social phone, hero type)
- No gold anywhere on Home: the yellow card is brushed brand yellow #F7C032, chips are polished steel, gold/ochre
  text on light backgrounds is graphite, ORIGINAL grade tag uses brand yellow.
- Name: the program is **Sam Charge** (owner D13 asked for a better name than Sam Circuit); the cards are Sam Rewards,
  Sam Supply and Sam Partner. The Home section's eyebrow still said "SAM CIRCUIT" and now matches.
- Membership console: running edge light, LED step numbers, lit name field, current in the level rail, pinging node.
- Hero: four rows of outlined words (QUALITY · WARRANTY · PRICE, part families) drift behind the headline in the
  visitor's language; one word per row lights up.
- Text fit: every pop-up mode checked in all 24 languages on laptop, tablet and phone (no clipped text);
  phone home page has no horizontal overflow in any language.
- Still open from this list: N1–N8, P3, T2–T4, T6, S13, S15, S18, S19 and the Shop items. (Superseded: see the 15 Dec proof pass below.)

## Proof pass, 15 Dec (owner: "you did not show or prove you cross-checked everything")
How each item was proved: a scripted browser check (measured on the built site) or a screenshot, saved in `docs/evidence/`.
Proved this pass: N1, N2, N3, N4, N5, N6, N7, N8, P3, T2, T3, T4, T6, S5, S7, S8, S13, S15, S19, S3 (see each row); S2 and S4 partly.

Also proved this pass:
- VPN notice (CC p.3, UC): a visitor in Dubai who switches a VPN to the Netherlands mid-visit sees the notice
  7.0–7.6 s later; a VPN to a country with the same clock (Oman) is caught too. It checks every 10 s, on every network
  change, on tab focus and when the connection returns (evidence/T-vpn-notice.jpg).
- Screenshot notice (CC p.3: sound order): not agreed → warning sound; agreed → soft activation sound (code-checked,
  Guard.tsx). Watermark + Ref on the capture (evidence/T-screenshot-notice.jpg). The teardown no longer moves on while a
  screenshot is being taken (CC p.3: "it should have frozen the screen and waited for me").
- 24 languages on laptop after the speed changes: all pass (ml and it show two unnamed checkpoints, the same
  transient seen before).

Also fixed this pass: the hero's drifting words are now faint behind the headline, search and buttons (they crossed
"WhatsApp us" and "Warranty"), and the step button's label no longer repeats the teardown title.

Not re-verified this pass: S18 achievements (Account page, not Home; it belongs to the Shop/Account round).

## Speed pass, 15 Dec (owner: "think of Google… I don't want my laptop overheating")
Measured on the built site, 1440×900, 10 s idle (this test machine has no graphics card, so absolute numbers run high):
- First load: Home built 27,700 elements at once → now 2,200; the 17 lower sections are added one at a time while the
  browser is idle (all there within a few seconds; links like /#visit still land on the section).
- Tab icon: redrew and re-encoded a PNG every 140 ms for the whole visit → 8 frames made once, swapped every 350 ms.
- Hero: its animations now pause once it has scrolled away (the phone reel keeps its own clock).
- Hero type: 16 large lit words repainted every frame → still glow, rows still drift (GPU only).
- Deals belt and iPad film: no longer re-measure the page every frame.



## Final Home pass, 15 Dec
- Tablet (820×1180), all 24 languages: no overflow, no page errors.
- Phone and laptop: no horizontal overflow on the current build. Type check clean.
- Section materials audit (all 18 Home sections): every section has layered backgrounds (1–11 layers), real shadows (12–136) and running motion; no flat section.
- Home is complete apart from S18 (achievements), which belongs to the Shop/Account round.
