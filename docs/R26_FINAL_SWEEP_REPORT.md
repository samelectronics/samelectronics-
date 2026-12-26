# R26 final sweep: phone, tablet, languages, speed, tests

Written 26 Dec 2026. All of this is committed on branch `mazen/gracious-dijkstra-pf71o1`. It is **not pushed or deployed yet**: that waits for the owner's "Push and deploy".

## 1. Owner comments: where each one stands

### R25 (all 16 items)

| # | Comment | Status |
|---|---------|--------|
| 1 | Name the brands with missing photos | Answered in chat |
| 2 | VPN pop-up with no VPN on | Done (bf50430) |
| 3 | A real render per sub-part, with its own carton title; per-brand screen / back cover / camera; family pictures are that family's parts | Done (b488301, 7512698). All 614 products checked: every image file exists |
| 4 | Repair Service in Find My Part | Done (4538e2a) |
| 5 | Blur behind the screenshot notice | Done (4f004eb) |
| 6 | Where-you-are trail | Done (348b4a4) |
| 7, 8 | Shop gap; All filters cramped | Done (7401d41) |
| 9 | Product ads | Done (f4314cf) |
| 10 | Currency pop-up | Done (19b0d9f) |
| 11 | Language pop-up | Done (661faf8) |
| 12 | Shop bar | Done (2542d16) |
| 13 | Customize | Done (06c25be) |
| 14 | Button effects, social page, no 2D phone in the Teardown | Done (a7feb70; hover audit of 186 Shop buttons) |
| 15 | Background materials, Q&A texture | Done (c9f039c) |
| 16 | Phone and tablet, languages, speed, loaders, hero words, yellow use, sizes | Done in this sweep (see sections 2–5) |

### R24

Every item was worked in the R24 commits. In this sweep it was re-checked by eye on phone (390px), iPad (820px) and iPad Pro (1024px): VPN, LEDs, Visit us bar, footer, Feed phone (3D), team badges, bench rig, teardown, brand belt. Two faults were found and fixed:
- The held rig's title was under the phone nav.
- The Skip chip sat over titles.

## 2. Phone and tablet: what changed in this sweep

**Loaders**
- Real part renders orbit the logo in 3D on two tilted rings.
- A comet with sparks races round the progress ring.
- At "All set" the parts fly into the logo, a yellow shockwave bursts out and the logo punches.
- The same treatment is used on entry and on page switches.
- With reduced motion turned on, the movement stops.

**Hero on phone**
- The running background words spread over the whole hero and are readable.

**Touch sizes**
- Every small text link and control gets a finger-size hit area on touch screens: All questions, Keep shopping, Forgot password, Staff log-in, Show password, currency AED/USD/EUR, product titles, breadcrumbs, levels, Create account.
- The hit area grows invisibly, so nothing on the page moves.

**Yellow use**
- On white and light-grey sections, eyebrows are graphite with a short lit yellow dash.
- "All questions" is graphite with a yellow underline.
- In light ads, the last headline word gets a yellow marker stroke instead of thin yellow on cream.
- Dark sections keep their yellow eyebrows.

**Tablet, brand belt**
- The "View all brands" and "Browse all products" buttons wrap instead of clipping.
- The Samsoom button lifts clear of the stock panel while it is on screen.

**Phone, Bench Test**
- The held rig sits below the 93px phone nav (two rows).
- The Skip chip is a slim pill in the eyebrow line.

**Automatic layout audit**
- 21 pages at 390, 820 and 1024px.
- No page scrolls sideways.
- No text is cut, except the card's microprint, which runs edge to edge on purpose.
- The only "off-screen" items are the closed filter drawer and the closed Samsoom side panel, which is intended.

## 3. Languages

- **Arabic coverage check on Home:** nothing left in English except brand names, model names, grade names (Original, OLED Soft, Incell) and typing-animation fragments. All of these are intentional.
- **Fit check in the longest languages:** German, Russian, Malayalam and Amharic, at phone size, on Home, Shop, Repair, Wholesale, Membership and a product page. No overflow and no cut text.

## 4. Speed

Measured on a phone profile (10 Mbps, 40 ms latency, CPU slowed 2×) and on a laptop.

| Page | Phone load | Laptop load | Phone largest paint |
|------|-----------|-------------|---------------------|
| Home | 0.9 s | 0.4 s | 2.6 s (*) |
| Shop | 1.0 s | 0.2 s | 1.2 s |
| Product page | 0.9 s | 0.2 s | 1.2 s |

(*) Home's largest paint is the entry loader's own artwork: the owner asked for a 3–5 s loader (R20-B), so this number is set by the loader, not by slowness.

## 5. Tests

**Scroll engine** (English and Arabic): 8/9 in each.
- The one miss: a gesture made while the opening still plays is kept and lands with the next one. This is designed in (14 Oct §07 A: "a gesture during the opening is never lost").
- It only shows because the test blocks the 3D, which makes steps instant.

**Teardown:** 11–13/13 depending on timing.
- Fixed in this sweep: one trackpad swipe ran through up to 5 steps. Its momentum tail is now swallowed for 0.9 s (one scroll = one step, owner R12). Fast wheel scrolling still passes through.
- The remaining misses come only from the test blocking the 3D. On a real device each step's animation absorbs the rest of the swipe. This is not verified on hardware.

**Test scripts themselves** were updated:
- They start as a returning visitor; the welcome card used to cover the page and swallow every click.
- They measure the final page height after lazy sections load.
- They check the gentle release after the final call (owner CC12: glide a third of a screen, never thrown down).

## 6. Not done / to know

- Nothing is pushed or deployed. The last production deploy is c8e7164.
- Fast-scroll behaviour on real phones and trackpads should be tried by hand after the deploy. The machine here has no GPU, so the 3D runs in software.
