# Home Hero — reconciliation and proposed plan (7 Dec 2026)

Status: **PROPOSAL. Nothing has been edited. Nothing is approved.**
Branch read: `mazen/gracious-dijkstra-pf71o1` @ `6579f5e` (136 commits ahead of `main`). Local `next build` passes with no warnings in the log.
Abbreviations: CC = Complete Comments (126 pp), UC = Updated Comments (23 pp), IP = Home Hero iPad (4 pp). Page numbers are PDF viewer pages.

## 0. What I opened

| File | Result |
|---|---|
| README.txt | read |
| Complete Comments (1).pdf | opened, 126 pp. Text of all pages extracted. Page images of pp. 1–13 viewed. Pp. 14–126 are not needed for Hero and were not viewed. |
| Updated Comments….pdf | opened, 23 pp. Full text read. Page images of pp. 1–9 viewed. Pp. 10–23 (Teardown, Shop) text only. |
| Home Hero Ipad (1).pdf | opened, 4 pp. Full text read, all 4 page images viewed. |
| Handoff .md | opened, 4165 lines, 97 checklist IDs. Read §0, A.1, C, the amendment table, all of §2 (later comments), §3, and CC pp. 1–15 wording. Other sections (Shop, Samsoom chat, etc.) not read yet. |
| Handoff .docx | opens (2088 paragraphs). Not read separately. I treated it as a copy of the .md as the README says. |

Nothing was missing or unreadable.
Not checked yet, so nothing below claims otherwise: sound (headless browser has no ear; needs timing measurement + your ear), 24 languages, tablet, phone, real-device notch, Vercel preview, second-device QR scan.

## 1. Conflicts between sources (both excerpts shown, my proposed resolution)

| # | Excerpt A | Excerpt B | Proposal |
|---|---|---|---|
| X1 | UC 1: "For email option horrible pls remove that ugly optionof the yahoop gmail outlook etc … for all website and email i want the same style pls pls loiek watsppa dn wechat no difference." | Later chat (handoff CH04): "on emeail button once clicked on u get the otpions fo whivh compny" / "for emails pop up allow the option for other" / "the exact info enetered and shown to the selected app" | Later wins. One **Email** action in the same shell as WhatsApp/WeChat; provider choices + Other appear *after* the click, with the same preview. Please confirm this reading. |
| X2 | CC 5–6: "reconsdifering giving him maybe idk circular hands alike a circuit not ahnad with five fingers" | UC 3 (red): "DONE, JUST WOULD BE NICE IF WE REPLACE SMASOOMS HANDS WITH CUTER TINY BABY HANDS." | Later wins: cuter tiny baby hands. Five-finger and circuit hands retired. |
| X3 | Handoff CH06: "cancel that ipad play claudes doing it if he runs out of limit ill aks u to polish it" | Today: "You own the iPad pass." | Today wins. I need to confirm no other session is editing `se-ipad-ad.js`; the branch tip has no pending iPad work from another chat. |
| X4 | CC 58: "DEPLOY LAPTOP ALONE", then tablet, then phone as three previews | Today: verify laptop → tablet → phone, then push the complete Hero once and check its Vercel preview | Today wins (handoff C28 says the same). One Hero push, one preview. |
| X5 | UC 8: "DONE." under the Home-search row cap | Handoff B4: an earlier run showed six rows | Re-test; the done marker is regression-checked, not trusted. |
| X6 | IP p. 2 (round 2): "take the full screen" "size like laptop" | IP p. 3 (round 3): "zoom it out a bit … safe distanc" | Both kept: laptop-style full-bleed shop frame, scaled to leave a visible safe margin, with a smooth graphite fade at the bottom for the caption. |
| X7 | IP p. 1 (superseded by p. 2): "how many parts in stock and it must auto update" | IP p. 3: "the yellow showing the count of brands is nicer" | p. 1 is history. I keep the yellow brand count and drive every number in the film from the live catalog data so it still updates itself. Per-brand stock facts: your call (D4). |

## 2. Reconciliation rows

Legend for "Shows now": what I saw in the local build of the branch tip, 1440×900, English, first visit. "Not yet checked" is exactly that.

### 2.1 Hero page and header

| # | ID | Exact quote | Source | Later change | Shows now | Verify by |
|---|---|---|---|---|---|---|
| 1 | B1, B58 | "remove al murrar deira" / "its posotiong there is just long and outside the like area of the actuall title it self" | CC 1, 9, 10 | none | Eyebrow reads "SINCE 2003 · WHOLESALE & RETAIL · SHIPPED WORLDWIDE"; Al Murar/Deira gone. Eyebrow line runs a little past "Every part." (x≈563 vs ≈495). Not measured against the headline block. | Measure eyebrow vs headline box in 24 languages, three widths. |
| 2 | B4, UC36–38 | "it must maybe show max 3-4 and then ability to scroll down manually or with mouse pad" | CC 2–3, UC 7 | UC 8 "DONE." | Not yet checked (my test script timed out at this step). | Type a query, count visible rows, wheel + trackpad scroll, no overlap with the Open-the-shop buttons. |
| 3 | B5 | "why the hell in home hero is the searhc not like the one of shop? … iphone 14 screen and ntohign right aepars" | CC 2–3 | not marked done anywhere | Not yet checked. | Search "iphone 14 screen" in Hero and Find My Part; compare ranking with Shop; confirm model+part hand-off. |
| 4 | B15 | "yellow if u have notification and like grey if nothing" | CC 13 | none | Not yet checked. | Unread → yellow, after opening the feed → grey, across route changes. |
| 5 | B53 | "bar progress bar" | CC 17 | none | Not yet checked. | Compare scroll-progress light with circuit material. |
| 6 | CC-004.03 (not in list) | "home hero felt richer … the grey the yellow felt richer and mroe deep in color … the mouse effect of glowing liek the light of yellowness faded and blrured in background was much moe cooler" | CC 4 | none | Not yet checked. **Flagged: no checklist ID covers Hero depth / mouse glow in showcase areas** (C26 only covers work areas). | Side-by-side with the older Hero depth; mouse glow only on Home showcase areas. |
| 7 | CC-004.06 (not in list) | "the effect of clicking a button and the bounce is nice but too fun this is a profofisonal" | CC 4 | none | Not yet checked. **Missed by the list.** | Hero button press: shorter, firmer bounce. |
| 8 | CC-002.01, CC-005.01 (not in list) | "also dude for the other buttons howare they looking in ur opinion any suggestions? … be creative" / "creatieve modern techy and bold wbesite what bettr effects can we offer" | CC 2, 5 | none | A question, not a fix. | Answered in §4 as suggestions; your decision. |

### 2.2 Shared controls that sit on the Hero

| # | ID | Exact quote | Source | Later change | Shows now | Verify by |
|---|---|---|---|---|---|---|
| 9 | C3, UC25, UC39, CH05 | "fill it up with all different letters NOT JUST 2 that are flat … but like as if they're placed on half a SPHERE" | CC 1–2, UC 4, UC 8 | you rejected the globe again in chat | Header mark is a very small mixed-letter badge, not a sphere. REOPENED. | Render at nav size, several scripts wrapped on a half-sphere; screenshot at 1×/2×; compare with request. |
| 10 | C5, UC24, UC40–43 | "none of the buttons are same size man?" / "ugly black outline to the notificaiton count" | UC 4, UC 8 | UC 8 "Not done yet … notification … can be better sized." | Buttons look equal-ish; badge present. Not measured. | Measure every control box; badge size, no dark ring; press/hover glow on centre links same as right controls. |
| 11 | C7, UC22–23 | "spotless smooth glow like in waves" / "SAMSOOMS GREEN CIRCLE IS NOT MATHING THE CLOSED AND OPEN" | CC 6, UC 4 | UC 4 red | Status pill "Closed · opens 10:30" with red dot; launcher shows green dot at the avatar edge. Smoothness not judged. | Zoom 4× on every LED state (green/yellow/red) and on the launcher, centred, no outline, same waves. |
| 12 | C8, CH03 | "samsoom shrotcut when opened noww the x button doesnt work" | CC 4, later chat | reopened | Launcher visible bottom-right. **X not yet tested.** | Click X, Esc, outside-click, keyboard, on laptop/tablet/phone. |
| 13 | C9–C11, UC16–18 | "positioned middle and centered … top and bottom isnt touching the frame" / "one hand behind his back … 3 dots" | CC 5, UC 3 | UC 3: tiny baby hands | Picker Samsoom is centred with clear margin. Other frames not checked. | Every circular Samsoom frame, hands/pose rotation. |
| 14 | C16, UC51–52, UC89, B57 | "the i for info button isnt constant every one is different" | CC 3, 15, UC 9–10 | UC 10 red "STILL CHEAP VERY CHEAP" | Not yet checked. | Every Hero (i): one size, safe side, hover/click/touch, Read more redesign. |
| 15 | CH03, CH04, C17–C19, UC01–10 | "i dont approve any of the chanegs u did" / "the exact info enetered and shown to the selected app" | CC 3–4, UC 1–2, later chat | reopened, see X1 | Not opened yet. | Every channel: layout, QR size/scan on a second device, copy, Email chooser incl. Other, line-break fidelity, X sound. |
| 16 | B2, B3, UC11–13 | "sharp shape that smoothlys turn into the bubble" / "spams them quickly" / "website is freezing" | UC 2 | UC 2 red text | First visit: picker opens with a rounded bubble "اختر لغتك" with a tail. Order/stall not tested. | Normal, stalled and background-tab runs; frame-time profile. |
| 17 | B7, I11 | "keep it playing … until lanaguge is picked if its suers ifst time then it start with lgo then the acautal show" | CC 7 | IP p. 2 "allow the video to be cotnroled" | Today the ad **plays behind the picker**; it does not hold. After choosing English a Samsoom tour card ("…Want a quick … seconds. Skip") opens over the Hero and blurs it. | Decision D1/D2. |
| 18 | C13, C30 | cookie / popup title sizes | UC 3–4 | UC 4 "DONE." | Not yet checked. | Regression test cookie bar + titles in long languages. |
| 19 | C20, C21, C34 | "sounds are so slow to respond" / "DANDAN-DANDAN" | CC 4, 6 | UC 1 | Cannot hear here. | Measure click→sound latency; check waveforms; you listen. |
| 20 | C1, C2, UC29–35 | "I WANT ALL CIRCUTIS TO BE WORKING" | CC 2, UC 5–6 | UC 6 "YES BETTER NOW BUT…" | Circuits visible; per-trace motion not audited. | Instrument each Hero trace for travel, endpoint light, no overlap/collision, entry draw from corners. |
| 21 | C4, CH02 | phone/tablet bar | UC 5 | parked | — | Only reachability + safe area tested; no redesign. |

### 2.3 Phone reel beside the iPad

| # | ID | Exact quote | Source | Shows now | Verify by |
|---|---|---|---|---|---|
| 22 | B12 | "i like how theyre more clam and dont change any ruels of them" | CC 12 | Reel runs: "Stock up. Cool down", "Full power, fully tested", "Sharp shots…". | Audit each claim against real inventory. |
| 23 | B13 | "the sahddow does lieka stirgaht line … 25 eorcetn of cartoon as drk grey" | CC 12 | Not yet checked. | Zoom on the contact shadow and the carton. |

### 2.4 iPad film (IP) — new storyboard v3, supersedes rounds 1–4

Observed from the running preview: the film is still the earlier build (Xiaomi scene on orange, a yellow "QUALITY." bar, stacked tag boxes, progress bar, wide landscape frame). Frames captured were partly under the blur of the tour card, so this is a pattern check, not a full scene audit. The handoff note that Round 3 is unimplemented is consistent with that.

| # | ID | Exact quote | Source | Plan |
|---|---|---|---|---|
| 24 | I01 | "IGNORE PREVIOUS COMMENT" | IP 2 | p. 2 replaces p. 1; p. 3–4 refine. |
| 25 | I02, I03 | "retail wholesale too" / "the colored bar is kinda cheap … bold and techy not just another bar" / "the yellow passing as a box shape across sam eelcotrnics is ugly" / "slogan bello it is broken look how tiny those captions are" | IP 2–3 | Retail & Wholesale named in the intro. QUALITY · WARRANTY · PRICE as three type beats, one entrance each, one proportional scale, one speed for background text. SAM ELECTRONICS builds with traces drawn from the corners, ends with a smooth fade (no LED through the name, no metallic swap, no bar). |
| 26 | I04, I13 | "each brand opn its own" / "i like the way the logos were ropesented not written names" / "make each circle glow" / "the yellow showing the countof brands is nicer" | IP 2–3 | One brand per beat with real logo (15 SVGs in repo), site colours on the stage, one thin brand-colour line, glowing circle field behind, no confetti/progress bar/boxed wall, ending on the yellow brand count. |
| 27 | I05, I14 | "zoom it out a bit" / "captions … more professional" | IP 2–4 | Real desktop Shop footage, full-bleed, scaled with safe margins, bottom graphite fade, site-font captions with fade and read time. |
| 28 | I06 | "proper representioans" | IP 3 | Grades: moving presentation using the real tag styles. Makers: logo flow. No stacked boxes. |
| 29 | I07 | "look here and ther" | IP 2–3 | Samsoom scene: faded multilingual "Sam Electronics" backdrop, same-colour bubbles from different sides, he turns to each, emotes without props, bubbles clear of him. |
| 30 | I08 | "final message must be way stronge" | IP 2–4 | New cinema ending: one big line, glass break, no repeated phrases, Open shop as a refined button. |
| 31 | I09 | "uncloekd whosllae prices" | IP 4 | Retail vs wholesale clip, normal and trade prices together, recorded from the real Shop with an approved fixture account (D3). |
| 32 | I10 | "camera island make it more real" | IP 4 | Re-render frame: crisp source, island with spacing like the phone. |
| 33 | I12 | "if there are more shop otpiosn" | IP 1–2 | Candidates: Compare, Find My Part, cart/WhatsApp order, Alerts. Your call (D5). |
| 34 | B6, B8–B11, B52 | "needs full rebiuloing", "SHINE ON SCREEN", "MOSUE LIEK GOGOLES", "EFFECTS RABITT SPEED" | CC 7, IP | Single shared edit rhythm; one light sweep at most; recognisable pointer; no diagonal bands. |

## 3. Proposed plan (no code until you approve)

1. **Audit pass, no edits.** Full laptop recording and screenshot of every row above; fill the "Shows now / Not yet checked" cells; report back with images.
2. **Hero chrome fixes** (laptop): header controls and language mark, LED glow, Samsoom launcher X, (i) system, contact dialogs + single Email chooser, search rows + Shop-aligned ranking, first-visit bubble/ordering, circuits audit, notification light, progress light, Hero depth and press bounce.
3. **iPad film v3** per §2.4. Delete the dead legacy block (`// ===== R16 · storyboard v2`) as part of it. Recording of real Shop footage scripted so it can be regenerated.
4. **Laptop check** in all 24 languages with screenshots and a real-time recording. Revise. Re-check.
5. **Tablet**, same steps. **Phone**, same steps (navbar redesign stays parked).
6. **Final combined review** on one revision, then push the complete Hero to `mazen/gracious-dijkstra-pf71o1`, read the Vercel build log and open that preview. Teardown does not start before this.

## 4. Suggestions and decisions for you

- **D1 First visit:** while no language is chosen, play a quiet idle loop (logo + glowing circles, no claims). On choosing, restart with the logo lockup and run the film. Returning visitors start the film at once. Agree?
- **D2 Video control:** a slim graphite strip appears on hover/focus (play-pause, replay, mute-free since the film is silent). Tap toggles on touch. Keyboard reachable. Agree, or leave uncontrolled?
- **D3 Wholesale clip:** I need either a sample trade account you approve for recording, or I use a build-time fixture. I will not use a real customer account.
- **D4 Live numbers:** every number in the film (brands, parts, models) read from the catalog at runtime. Per-brand "parts in stock" lines: keep or drop?
- **D5 Extra Shop features to show:** Compare, Find My Part, order-by-WhatsApp, price alerts. Which?
- **D6 After picking a language** a Samsoom tour card opens over the Hero and blurs it. Keep, delay until the film's first scene ends, or move to the launcher?
- **Idea:** end with a one-line cinema tagline over the glass break, then the Shop button fades up in the corner, not centre stage.
- **Idea:** a kinetic-type rule set (five entrance verbs reused across the film) so every beat looks like one design system.
- **Idea:** the Hero buttons share one press curve: 90 ms down, soft 140 ms return.

---

## Verification log, 7 Dec (live checks, `next start` build, Chromium 1440px unless stated)

| Row | What was checked | Result | Evidence |
| --- | --- | --- | --- |
| 3 (search = Shop) | "iphone 14 screen" in Hero and Shop | Same parts, same order, same grade tags; Hero shows 4 rows, Shop 5 with thumbnails | screenshots s_home / s_shop (scratchpad) |
| 7 (press bounce) | `sePress` keyframes in `system.css` | Firm .975 press + thin LED ring; icon buttons get no frame | code read, not felt |
| 9 (globe) | UC p.8 opened | Redrawn: 7 scripts foreshortened on a lit sphere. **Owner told me to leave the globe; not revisiting.** | globe.png |
| 10 (nav controls) | measured boxes | All right-hand controls 34×34; badge has no dark ring; centre links now get the same glow/press (`dc.css`) | DOM measurement + nav.png |
| 12 (Samsoom X) | click X, Esc | X closes and launcher returns; Esc now also closes (was a bug) | x2.cjs run |
| 14 ((i) info) | contact sheet (i) | Hover opens card with Samsoom, text, Read more, safe side. Press while hover card open used to **close** it; now pins it | info5.png; fix in `InfoTip.tsx` (not re-run after fix) |
| 15 (contact sheets) | QR decode on all 4 channels with OpenCV | WhatsApp, WeChat, E-mail, Website all decode to the right link (E-mail only at 3× upscale: dense, small) | qr_*.png |
| 17 (first visit) | fresh profile, 15 s | Picker over the Hero, iPad plays behind it; hold-until-chosen not independently proven | fv_s.png |
| all | 24 languages, 1440px | No page-level horizontal overflow in any; `ar/fa/ur` "Open the shop" button text flagged as clipped (not yet fixed); ru/am film words fit | lang.cjs output, L_sheet.png |
| film | ghosting between scenes | Outgoing scene now fades in ~40% of the cross-fade | ip_ru_sheet.png (before) |

Not yet checked: tablet/phone in all 24 languages, circuits per-trace audit (CC p.2), status-light waves (UC p.4), notification yellow/grey states, sound latency, depth/mouse-glow (CC p.4), phone reel claims (row 22–23), Samsoom tour card (D6).

## Verification log, 7 Dec (second part)

| Item | What was done | Result / evidence |
| --- | --- | --- |
| Circuits (UC p.6) | Rest between rounds 1.8 s → 0.7 s; comet glow thinner; head radius 12 → 8; ring on the end circle instead of a wide faded wave | 4 frames on the yellow gutter: thin graphite current, tight ring at the circle (cp_s.png). Not audited trace by trace across every page. |
| Status lights (UC p.4) | Nav LED and Samsoom launcher LED use the same `.se-led` flat core + one wave | Same class; launcher LED has no `data-s`, so it stays green while the shop shows red. Not changed: Samsoom is "online" regardless of shop hours. **Your call.** |
| Bell (CC p.13) | `has` class when unread: yellow; otherwise grey | Code only, not re-run live |
| Hero 24 languages | 1440 / 820 / 390 wide, page-level overflow check | No horizontal overflow in any of the 72 runs; screenshots of ar, de, ru, zh, am at 390 px look right |
| Teardown reel | Phone-screen words (TAKE / ANY / PHONE / APART., SCREENS…) were English in every language | Sentence-case lookup + 3 new keys × 23 languages (translations not native-reviewed); de and zh checked on screen |
| Teardown flow | scroll 0 → What We Offer, 12 positions, en | Intro, word beats, parts, hand-over to What We Offer all render, no console errors. B16 audio, B18 focus-loss, B23 vertical glitch **not tested** |
| Find My Part (CC p.54, A63) | Full finder was graphite; now white by default, dark only with dark pop-ups; logos follow theme | fp_s.png: brand → device → models steps checked in light |
| Home sections | Screenshot of all 15 sections after Teardown | All render; **per-comment review of CC pp. 17–60 not done** |
| Shop | /shop top, grid, sticky search, filters | Renders, no console errors; **per-comment review not done** |

## Shop verification log, 7 Dec (CC pp. 56–60 comments)

| Comment | Change | Proof |
| --- | --- | --- |
| Ads: one colour language, no off-brand colour | Worldwide scene was teal; now graphite + yellow | Screenshots of the 6-scene reel; inline ad stays graphite on hover |
| Ads between products: limit and colour break on hover | Hover checked on the live inline ad: stays graphite, no blackening | ia.png before/after |
| Report: contact-sheet options, website chat first | Report now offers Website chat, WhatsApp, WeChat, E-mail through the same contact sheet | Screenshots rp_0 / rp_1: sheet opens on Website with the message and QR |
| Scrollbar next to the product pop-up | Page scrollbar stays visible beside the pop-up's own | Code (right offset = page bar width); headless Chromium has overlay bars so **not visible in my screenshots: please check on a real browser** |
| Useless scroll bar under Description / Specifications… | Tab row no longer shows a bar (still swipeable) | CSS |
| Buttons twitch at an angle | Hit area extended under the tool and card buttons | Hover sampled 40 frames at the bottom edge: 0 flips |
| Save ≠ Favourite; lists with icons | Heart = favourite (on the photo), bookmark Save = named list with a chosen icon (8 icons) | sv_0 / sv_1: favourite toast, list "Shop order June" created with truck icon |
| Sticky search does not open | Clicking it opens the hero finder with suggestions; typing lists parts; Enter filters the shop | ss_m screenshots, 10 results |
| Add my device size | Pill is smaller than the search bar | shop_0 |
| Cart: "1 items" | Singular when one | Translated into all 23 languages |
| Not re-checked yet | Ad rules (max 3–5 between products), motherboard ads removed, grade-ad redesign, back-bar on phone, sort emphasis (looks calm) | Open |

## Speed pass measurements, 7 Dec (production build, local, uncompressed; no visual or motion change)

| Page | Viewport | Requests | Transfer after 4 s idle | Images | 3D library loaded at first view |
| --- | --- | --- | --- | --- | --- |
| Home | desktop 1440 | 191 | 1.74 MB | 1.22 MB | No |
| Home | iPhone 13 | 184 | 1.72 MB | 1.23 MB | No |
| Shop | desktop 1440 | 121 | 1.64 MB | 0.80 MB | No |
| Shop | iPhone 13 | 114 | 1.59 MB | 0.74 MB | No |

Already in place: WebGL/canvas dpr capped at 1.5 on touch devices, off-screen loops paused (IntersectionObserver + visibilitychange), below-fold images `loading="lazy"`, the film video deferred 6 s and shrunk to 1.5 MB, all images WebP. Largest public file is the 1.5 MB film. **No "before" numbers were taken, so there is no before/after comparison; Vercel build size and real-device runs are still to do.**
