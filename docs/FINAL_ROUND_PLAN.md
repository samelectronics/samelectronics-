# Final round — Home: honest status, proposals and checks (14 Dec)

Owner message (14 Dec, after the "Home finished" report) asked for a detailed final round. This file answers each point,
states what was and was not done, and lists the work in order. Items marked **Decision** wait for the owner.

## 0. What the last sweep really covered (honest)
| Asked | Done | Not done |
|---|---|---|
| Every word in every button / ad / pop-up fits in all 24 languages | Hero screens read by eye in 24 languages (phone + laptop); automatic check of headings, paragraphs, links and buttons on screen for running past the screen edge while scrolling the whole Home | Text clipped *inside* a button or pill (ellipsis, cut letters, 3-line wraps) was not measured; pop-ups, the iPad film, the teardown labels and the toasts were not opened in each language |
| Premium colour, shine, depth everywhere | Shine on pop-up headers only; membership cards | Buttons, panels, section backgrounds, chips, badges are still flat 2D fills |
| Cross-check against the owner's PDFs (Complete Comments p.0–53, Updated Comments Home, iPad hero step-by-step) | Worked from HOME_SHOP_REGISTER.md, which was built from those PDFs | The PDFs are not on disk in this session, so the register itself was not re-checked against them line by line |
| Register status (Home + shared) | Home: 88 done | Home: 7 open, 11 waiting for the owner; shared rules: 9 open, 4 waiting for the owner; Shop: 64 open (Shop comes after Home) |

The "weird black square" over Our Story's title: a real bug (a phone rule for the nav bar painted every `<header>` graphite).
Fixed in commit 4e8954e on the branch; it was still on the live site because nothing has been pushed.

## 1. Look and feel — "Lit hardware" (proposal, applies site-wide)
One key light from the top-left everywhere, so every surface reads as a real material, not a flat colour.
- **Graphite** (panels, cards, sheets): brushed-metal micro-grain, a 1 px light rim on the top edge, darker bottom edge, soft
  contact shadow. No flat #26282B fills left.
- **Gold** (primary buttons, highlights): metallic three-stop gradient (deep #A97C1E → #F7C032 → pale #FFE7A3), inner bevel,
  a slow light sweep on hover and every ~8 s on the one main action per screen (never on everything).
- **White** (cards on light sections, pop-up bodies): pearl gradient + hairline + lifted shadow.
- **Glass** (pop-up headers, overlays, toasts): frosted blur, specular highlight band, faint circuit pattern.
- **Motion**: hover = lift 2 px + light passes; press = sink 1 px + gold brightens; focus = gold LED ring.
- **Glow**: only where light is real — LEDs, status lights, the active step. No background blobs.

## 2. Pop-ups (contact, call, e-mail, socials, maps, reviews)
- **Real logos, full colour, never outlines**: WhatsApp green bubble with white handset, WeChat green double bubble,
  Instagram glyph in white on its gradient, TikTok with its cyan/red offset, Facebook blue "f", Gmail / Outlook / Yahoo
  originals, Google Maps pin, Google "G". Today the WhatsApp/WeChat/e-mail/website sheet uses one-colour outline masks.
- **Header**: brand-colour band rendered as glass (gradient + highlight band + slow natural shine + faint circuit),
  the logo on a raised white tile, title and a live status line (e.g. "Usually replies in minutes", "Open now · closes 22:00").
- **Tabs**: logo chips (full-colour logo + name), the active one raised.
- **New: Call pop-up** (store phone): same build, phone-green header, number large with copy, "Call the store" action,
  live open/closed with today's hours, QR that dials on a phone, WhatsApp as the alternative. Reached from every phone
  number and the Contact menu; becomes a tab next to WhatsApp / WeChat / E-mail / Website.
- **E-mail**: the "Choose your e-mail" picker stops being its own dialog: it becomes the E-mail tab of the same sheet
  (provider tiles with real logos, preview, copy, open).
- **WeChat**: QR shown as the hero of the body (scan card with the WeChat logo in the centre of the code), ID copy.

## 3. Notifications (toasts / system notes) — **Decision** on placement
- One system for every message. Proposal: **desktop top-right under the nav bar; phone bottom-centre above the home bar**
  (thumb side, never covering the nav). Max two stacked; newest on top; auto-hide 6 s with a draining bar (offline stays).
- Colours by meaning (each with a real icon, not just colour):
  success = green #1FA55B with a ✓ tick; info = graphite with gold accent; warning = amber #F2A33A; error = red #E5484D;
  Samsoom tips = yellow with Samsoom.
- Same glass build as the pop-ups, small sound per type (respects the sound setting).

## 4. Membership — name **Decision** + left panel
- Recommendation: **Sam Circuit** as the programme name. It is ownable, techy, matches the circuit look of the site, and
  covers all three cards. "Sam Rewards" describes only the customer card; "Sam Charge" clashes with the Power & charging
  family. Cards keep their roles: Circuit Rewards (customers), Circuit Supply (suppliers), Circuit Partner (invitation, gold).
  Remove "Sam Charge" everywhere.
- Left panel: a glass console. Choosing a card swaps the material with a light sweep; typing the name engraves it onto the
  card live (laser shimmer); the level rail lights segment by segment with an LED pulse; perks tick in with green ticks;
  the card tilts toward the cursor with a moving reflection.

## 5. Social feed — interactive phone
The phone becomes a working mini app: tabs Instagram / TikTok / Facebook inside it, swipe or click through posts,
tap = open post, double tap = heart burst, reels autoplay muted, "Follow" opens the right pop-up. Real side buttons and glass.

## 6. Hero — fast, fun, kinetic
Behind the hero: moving kinetic type like the Shop header and the teardown ad (big words QUALITY · WARRANTY · PRICE
sliding at two speeds, filled and outlined, tinted), circuit traces with light pulses travelling, quicker cuts in the iPad
film. Check that every Shop feature appears in the film (search, compare, grades, makers, trade prices, customise,
add a device, Samsoom, tested, cart).

## 7. Brand logos (roller, chips, film)
Full-colour official marks on small white tiles instead of grey outlines (Samsung blue, Xiaomi orange, Huawei red,
OPPO green, vivo blue, Honor, Google colours, OnePlus red, realme yellow, Infinix, TECNO blue, Nokia blue, POCO yellow,
Redmi red; Apple stays black).

## 8. The full checks this time
1. **Text fit, 24 languages × phone / tablet / laptop**: every button, pill, chip, tab, label, toast and pop-up (opened by
   script), the iPad film captions and the teardown labels; measured for clipping, ellipsis, overlap and 3-line wraps;
   a report per language; every hit fixed (layout first, shorter translation second).
2. **Register re-check against the owner's PDFs page by page** (needs the three PDFs attached again in this session).
3. Devices: phone 390, tablet 820, laptop 1440 — full scroll, every pop-up, every toast; errors logged.
4. Real-device items the test browser cannot judge (smoothness): teardown rise, lanyard swing.

## 9. Other ideas
- Hours-aware actions everywhere ("Closed · opens 10:30" on Call / WhatsApp, with "leave a message").
- Haptic tick on phone for primary actions.
- Order-tracking and request-status toasts using the same system.
- One loading style (skeleton with a light sweep) instead of blanks or spinners.
