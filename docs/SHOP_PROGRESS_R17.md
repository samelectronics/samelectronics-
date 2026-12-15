# Shop round — progress against SHOP_PLAN_R17.md (15 Dec)

Every item from the plan, with where it stands. "Checked" means it was tested on the local production build
(DOM measurements, computed styles or pixel samples; laptop 1440 · tablet 820 · phone 390), not just written.
Nothing here is pushed or live until the owner says so.

| Item | What was asked | Status | How it was checked |
|---|---|---|---|
| S-1a | Real look of every model | Done | 731 of 801 models have a photo; 70 missing listed in `MODEL_GAPS_R17.md` (owner files needed) |
| S-1b | Back + front tilted pose | Done | `scripts/modelpose/compose.py`, every photo in the pose |
| S-1c | Phone / tablet / watch icons | Done | Per-brand looks (C7: by brand, not year) |
| S-2a | Bold entry animation | Done | All 25 entry animations end by 1.2 s (1440 and 390) |
| S-2b | Small "where you are" line | Done | "‹ Home / Shop" mono 12 px; phone shows "‹ Back" only |
| S-3a | My devices redesign | Done | Unframed row, 32 px with no devices; 34 / 72 / 114 px with two (laptop / tablet / phone) |
| S-3b | Add a device smaller than search; switch unboxed | Done | Quiet text button; unframed switch |
| S-4a | X clears without leaving | Done | URL stays /shop, field empties |
| S-4b | Search and its list are one shape | Done | Pixel-checked join on Shop, sticky bar and Home, 3 sizes: one unbroken yellow outline, no line across |
| S-4c | Steady outline + soft random glint | Done | Glints every 4–7 s at random angles; none with reduced motion |
| S-4d | Brand → models → parts | Done | "huawei" groups Brand, Models, Parts |
| S-4e | "Did you mean …?" | Done | "hauwei" → "Did you mean Huawei?" |
| S-4f | Report on results | Done | Report in the quick view and on every card |
| S-4g | Quick view: "Original" twice | Done | Title "iPhone 13 Screen"; grade once, in the price list |
| S-4h | Ugly hover word | Done | Hover = 1 px lift + inset yellow line, no side word |
| S-4i | Home search grows forever | Done (earlier round) | |
| S-4j | Sticky search opens | Done | Opens and joins its list at every size |
| S-5a | No cyan ads | Done | All accents brand yellow |
| S-5b | Region tags | Done | Replaced by delivery steps |
| S-5c | Grades ad rebuild | Done | Screen centred, all 10 grades sweep in their approved colours, outlined word behind, no diagonal light (frame checked at 1280 and 390) |
| S-5d | Ad rules | Done | Max 3 between products |
| S-5e | Side ads | Done | Kicker 11 px, title 22 px, equal height |
| S-5f | Parts same size in ads | Done | Same pose renders, one scale |
| S-5g | Show every ad first | Done | `/admin/ads`: reel, banners, all 29 in-grid ads, 4 context ads |
| S-5i | No motherboard ads | Done | |
| S-5j | Ads blackish on hover | Done | Hover colours held (traced to `a:hover`) |
| S-6a | Sort list | Done | White custom sheet, 7 options, no native select |
| S-6b | Customize: one entry, light | Done | One button by Sort; live count; no black tags |
| S-6c | Quick filters | Done | Part type replaces Rating; Hide filters; "Fits my device" once a device is saved |
| S-6d | Area above products | Done | Info row: "Prices in AED · excl. 5% VAT" + AED / EUR / USD |
| S-6e | One scrollbar style | Done | Global style in `dc-base.css` |
| S-6f | Scroll strip on product tabs | Done | Tabs fit; strip hidden |
| S-6g | Two scrollbars with a product open | Done | Page locked while a product is open; restored on close |
| S-7a | About this model | Done | Card with year, display, chip, battery, storage. **Specs exist for 30 of 801 models**; the rest need checked sources (GSMArena is blocked from this session) |
| S-7b | Add to cart / Order now | Done | |
| S-7c | Brands and models page | Later | Owner (C6): a dedicated section after the Shop |
| S-7e | Samsung logo placement | Done | Logo sits on the photo stage |
| S-7f | E-mail and website chat always there | Done | Order now offers WhatsApp, WeChat, E-mail, Website chat |
| S-7g | Related row with the touchpad | Done | Normal wheel scrolls the row sideways, hands back at the ends |
| S-7h | Related click scrolls up | Done | Panel back at the top |
| S-7i | Related match the search | Done | Same model other parts, same part other models |
| S-7j | QR and promotions | Done | Scan a QR code + discount code |
| S-7l | Heart / Save repetition | Done | One heart (tools row) + Save to a list |
| S-7m | Share sheet | Done | Same style as Contact |
| S-7n | E-mail option | Done | No Gmail / Outlook / Yahoo choice |
| S-7o | Compare icon | Done | Same icon as the cards |
| S-7p | Buttons twitch | Done | No transform transitions on product buttons |
| S-7q | Report pop-up size | Done | 708 / 366 px like Contact |
| S-7r | Own sounds | Done | Heart and report sounds |
| S-9a | Sticky bar | Done | Shows on scroll down, hides back up, no jump when the search opens |
| S-10a | Real renders | Done | Folds, tuck flap, worn edges, 3D stickers, studio light; renders newer than the scene |
| S-10b/c | Apple / GX / Incell rules | Done | `/admin/hidden` lists the 22 hidden items |
| S-10e | One carton per family | Done | 12 part families |
| S-10f | Accessories family | Done | |
| S-10g | 3–4 images per product | Done | 6 in the gallery |
| S-10i | Sam Electronics carton | Done | Graphite header, logo, yellow slash, part name, QC label |
| S-11a | Find My Part light + quick drop | Done | White panel; brand → model → parts with Back; summary line "Apple › iPhone 16 · 7 parts"; model-code search |
| S-11b | Q&A count | Done | 4–6 shown per section (max 8), More questions, Samsoom tip; Account and Payments got a 4th question |
| S-12a | Achievements show | Done | Badges fly in with a tick each, level rail, buttons, X. Kept the **6 levels** approved in the Home round |
| X-1 | Thinner outline | Done | Body outlines ~12% thinner; the green ring is now a dot (UC4) |
| X-2 | Baby hands | Done | Smaller, rounder palm, short chubby fingers |
| C4 | Tag colours | Approved and applied | `/admin/tags` |
| §13 | Samsoom AI chat | Later | Owner (C8): after the Shop |

## Checks
- 24 languages × laptop / tablet / phone on the Shop page and an open product: overflow, clipped text, page errors,
  key labels and ad ribbon words translated. **72 of 72 pass** (after fixing: English ad ribbons, Tagalog "REPAIR",
  "My devices" named differently inside answers in 9 languages, product tabs scrolling off-screen on phones).
- Home, Q&A, Cart, Repair and the three admin pages at all three sizes: load, no overflow, no errors.

## Needs the owner
- **Model photos:** 70 models still without a photo (list in `MODEL_GAPS_R17.md`).
- **Model specs:** 30 of 801 models have checked specs; more need a source this session can reach.
- **Real prices and stock:** from Daftra; the shop still shows sample prices.

## Cross-check after going live (15 Dec)
Re-read both PDFs line by line (CC p.26–56, UC all pages) against the code, not just this table:
- Confirmed in code: no mouse glow anywhere in the Shop or in pop-ups (`MouseGlow` skips /shop, product pages, dialogs);
  the disliked "three-dot mouth" emote is off for every mood; Save to a list has an icon, an optional description
  and an automatic "Parts list · date" name; the share message reads "Look what I was browsing…" with brand, model,
  type and grade; the currency note offers "Show all prices in …" or only this product.
- **Speed fix:** with nobody touching the page, 58 tag shines and the header lights kept animating on cards that were
  scrolled off screen. Product cards, in-grid ads, banner tiles and the Shop header now pause one by one while
  off screen. Off-screen animations: 37 → 3 at the top, 94 → 26 deep in the grid. All cards still come in fully on
  scroll at 1440 / 820 / 390, no page errors.
- What remains on screen is the intended motion (tag shines, ads, Samsoom). Script time at rest is ~1% of the CPU.
- Still later or for the owner: S-7c brands page, the Samsoom AI chat (CC p.53–56), 70 model photos, specs, Daftra prices.
