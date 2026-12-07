# Verification register (protocol step 2): Home B-rows and Shop A-rows from the ZIP handoff

Written 7 Dec on branch `mazen/gracious-dijkstra-pf71o1`. Status words: Done, evidence = built and seen working; Checked = seen correct, not exercised fully; Partly done; Code only; Blocked; Cannot verify here; Not done; **Not checked = I have no evidence for this row yet.** Nothing here is owner-approved.

Counts: Not checked: 94, Checked: 12, Done, evidence: 6, Partly done: 5, Cannot verify here: 2, Not done: 2, Code only: 1, Blocked: 1 (of 123 rows).

## Home (B)

| ID | Owner excerpt | Source pages | Status | Evidence / what is missing |
| --- | --- | --- | --- | --- |
| B1 | “remove al murrar deira” | CC 1, CC 2, CC 9. | Checked | Hero eyebrow + wording rendered in 24 languages at 1440/820/390: no overflow (earlier run). Not re-viewed per language against CC 1, 2, 9. |
| B2 | “sharp shape that smoothlys turn into the bubble” | UC 2. | Checked | In the first-visit frames (b7_m.png) the prompt is a yellow rounded bubble with a tail pointing at Samsoom, clearly a speech bubble, not a plain box. Morph from the sharp shape into the bubble not captured frame by frame. |
| B3 | “spams them quickly” | UC 2. | Done, evidence | First visit: the prompt changes every 2.2 s (14 changes in 30 s, gaps 2164–2237 ms after the first), 14 languages cycled in order. Simulated background tab for 15 s then return: 2 changes in 6 s, no burst or replay of missed prompts. Real stalled network not tested. |
| B4 | “max 3-4” | CC 2, CC 3 · UC 1, UC 7, UC 8. | Not checked | No evidence gathered yet. |
| B5 | “iphone 14 screen” | CC 2, CC 3. | Checked | Hero search ranks like the Shop; Find My Part hand-off seen working (earlier run). Model + part query hand-off not re-tested. |
| B6 | “needs full rebiuloing” | CC 6, CC 7 · IP 1, IP 2, IP 3, IP 4. | Checked | 40 frames, 1.5 s apart, iPad region (film_m0.png, film_m1.png). Storyboard now reads: logo → QUALITY / WARRANTY / PRICE → Retail & wholesale → 8 brands one by one → shop footage → Samsoom + 24 languages → shatter → SAM ELECTRONICS finale. Each beat has its own entrance. Whether the story is 'bold enough' is the owner's call. |
| B7 | “until lanaguge is picked” | CC 6, CC 7. | Checked | First visit, no language stored: language picker opens after the intro and the iPad behind it shows the SAM ELECTRONICS logo ending, not the film (b7_m.png at 8, 13, 18 s). Code: `HeroIpadAd` loops only the logo close while `se-lang` is empty. **Not yet proved:** the film restarting from the logo the moment a language is picked, and the returning-visitor path. |
| B8 | “shop in action” | CC 6, CC 7, CC 8, CC 9, CC 10, CC 11 · IP 1, IP 2, IP 3, IP 4. | Checked | 40 frames, 1.5 s apart, iPad region (film_m0.png, film_m1.png). Real search, grades, compare and add-to-cart footage inside the frame with a cursor arrow ('Search any part', 'Add another · 1'). Caption sizes small in the 280 px thumbnails; not checked at full size. |
| B9 | “rpesentiaon of rbands” | CC 6, CC 7, CC 8, CC 9, CC 10, CC 11 · IP 1, IP 2, IP 3, IP 4. | Checked | 40 frames, 1.5 s apart, iPad region (film_m0.png, film_m1.png). Brands appear one at a time with real logos and a line in the brand's colour under each (Samsung blue, Huawei red, vivo blue); '15 BRANDS' count; grades and manufacturers shown as separate beats. Pixel frame looked washed out but was probably mid-fade: unconfirmed. Samsoom proportions look right. |
| B10 | “MOSUE LIEK GOGOLES” | CC 6, CC 7, CC 8. | Checked | 40 frames, 1.5 s apart, iPad region (film_m0.png, film_m1.png). A pointer arrow is visible in the shop footage; 'bold kinetic type' on the word beats. |
| B11 | “SHINE ON SCREEN” | CC 6, CC 7. | Partly done | 40 frames, 1.5 s apart, iPad region (film_m0.png, film_m1.png). Diagonal light sheens are still visible on the HUAWEI and Samsoom frames. The owner asked for 'no competing diagonal flashes': needs a decision whether these are the intended single glare or leftovers. |
| B12 | “more clam” | CC 12. | Checked | 24 phone-reel frames at 2x (14 cards): calm rhythm kept; cards advertise frames, worldwide, wholesale, repairs, flex cables, small parts, LCD/OLED, batteries, back covers, cameras. Arriving card is blank white/yellow for a moment while sliding in (not changed: owner said do not change the rules). |
| B13 | “stirg” | CC 12. | Checked | No straight-line shadow and no dark-grey carton area in 24 frames at 2x; shading under products is a soft ellipse, cartons light. Not reproduced. |
| B14 | “moving live news” | UC 5, UC 8, UC 9. | Done evidence | Ticker sampled 16x over 24 s: rotates 12,259 parts in stock, 15 brands (logos slide), 801+ models (OLED/ORIG); yellow/white on near-black, readable; a change every ~3-4 s. |
| B15 | “yellow if u have notification” | CC 13. | Done evidence | Yellow with count 1 while unread; stays unread after opening the feed; Mark all as read turns it grey, no badge; grey kept on /shop and back to Home (full reloads). |
| B52 | “EFFECTS RABITT SPEED” | CC 6, CC 7. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B53 | “bar progress bar” | CC 17. | Checked | Progress line at 3 scroll depths: solid yellow line with soft glow and a glowing circuit pad at the end. |
| B57 | “hard to read” | UC 9, UC 10, UC 11. | Checked | Laptop, Home card (Original info): Samsoom circle, title, note, Quality/Warranty rows box, Read more button; filled, readable, no oversized empty area. Samsoom motion in the panel and the tablet/phone view not checked. |
| B58 | “outside the like area” | CC 9, CC 10. **Excerpt located in** CC 10. | Done evidence | Eyebrow text ends x~563, headline widest line x~566 at 1440 px; no overshoot. Tablet/phone wrapping not yet checked. |
| B16 | “waves hitting the beach” | CC 13, CC 14 · UC 5, UC 8, UC 9, UC 10, UC 11. | Cannot verify here | Audio cannot be heard here. Code read (TdAmbience.tsx): ENTRY plays once and never repeats; background is a quiet drone/air bed, no drums, chords or heartbeat; stops with a ~2.5 s fade when the section leaves the screen; follows the Sounds on/off and volume prefs; starts only after the visitor touches the page. Needs the owner to listen. |
| B17 | “some tex tis a bit cut” | CC 14. | Partly done | Teardown headings viewed in 8 languages earlier (no clipping). Final-call heading measured by DOM in 10 of 24 (en, ar, es, fr, ru, hi, ur, fa, zh, pt): fits inside its 545 px box, RTL ones right-aligned; descender clipping cannot be judged from DOM numbers and the remaining 14 languages were not run (screenshots of the 3D scene take ~1 min each here). |
| B18 | “when i was done” | CC 14. | Done evidence | Mid-film at step 03/08: window blur + tab hidden 8 s + return + PrintScreen key: film stays on step 03/08, scroll position unchanged, no jump to the ad. (OS-level snipping tool itself not emulated.) |
| B19 | “first highlight already” | CC 14. | Done evidence | Real wheel run (36 frames, 1000x640): step 01 Screen opens with its panel already filled (count, grades, brands, Shop button); no empty card. |
| B20 | “dust to turn into them” | CC 15 · UC 9, UC 10, UC 11. | Partly done | Steps 01-08 show only fine dust, no big blurred circles; the final-call entry also shows dust only. Circles at the very end of the final call not captured. Large blurred circles ARE visible in the jump/pass-through end state (programmatic scroll snaps the film to its end), which is by design but is what a fast scroller sees. |
| B21 | “sliding sound and a beep” | CC 15. | Cannot verify here | Audio cannot be heard here. Code: each step has a small latch tick, a low thud and a breath of moved air (no sweep/beep). Needs the owner to listen. |
| B22 | “depth, the light” | CC 15, CC 16. | Partly done | Stage depth, floor shadow and key light look good on steps 01-08 and the final call. Phone-closing quality and moving circles not captured. |
| B23 | “starts jumping up” | UC 9, UC 10, UC 11. | Not checked | Opening-phone vertical glitch not reproduced. `calm` threshold was raised, no recording. |
| B24 | “teardown ad is independent” | CC 15, CC 16. | Checked | Each step shows grades as chips (Screen: Original, OLED Soft, Incell, AAA = 4 grades) and the brand list (Apple, Samsung, Xiaomi, Redmi, POCO, Huawei, Honor, Oppo, Realme, OnePlus, Pixel, Nokia). Not compared line by line with the makers list. |
| B25 | “no kicking me down” | CC 16. | Checked | Final call to What We Offer: smooth fade from dark to white over several frames, no kick, no jump. |
| B26 | “smoothly continue” | CC 16, CC 22. | Not checked | No evidence gathered yet. |
| B59 | “horrible and confusing” | CC 54. **Excerpt located in** CC 54. | Checked | Full finder is white by default (fp_c.png), brand rail → device → model photos → parts steps visible. Quick dropdown light (CSS). Not compared line by line with CC 54. |
| B27 | “cool studio like background” | CC 16, CC 17. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B28 | “none kof them may go outside” | CC 17. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B29 | “tools man they look cheap” | CC 17, CC 20. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B30 | “form the top” | CC 18. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B31 | “it glitches when us corll” | CC 18. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B32 | “scroll is to qucik” | CC 18. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B33 | “as the user scrolls down” | CC 18. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B34 | “there is no sequence” | CC 19. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B35 | “top to btotom” | CC 19. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B36 | “light up as a bulb” | CC 19, CC 20. | Seen, not verified | Bench test: Quality, Warranty, Price go from grey rings to a spinner to ticks with a sub-line each (frames seen). A glowing "bulb" effect was not judged. Not checked against the owner's exact words; tablet and phone not checked. |
| B37 | “pallet builder” | CC 19, CC 20. | Seen, not verified | Pallet builder seen: search, quantity chips, unit price, retail vs trade total, pallet picture. The right-hand pallet pane has a large plain yellow area above the picture at some scroll positions (possible oversized empty area). Not checked against the owner's exact words; tablet and phone not checked. |
| B38 | “repair lab page” | CC 20. | Seen, not verified | Repair Lab seen: bench photo, steps, brand chips, device, repair chips, estimate with price and bench time, WhatsApp button. Not checked against the owner's exact words; tablet and phone not checked. |
| B39 | “one showing a carton” | CC 20, CC 74, CC 75, CC 76, CC 77. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B40 | “logo to be like dug in” | CC 20, CC 21, CC 84, CC 85, CC 86, CC 87, CC 88. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B41 | “select ur card buttons” | CC 21. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B54 | “flow behind them” | CC 20. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B42 | “map box of uae” | CC 22. | Seen, not verified | Branch cards for Dubai and Madrid seen side by side with the same card structure (map, address, buttons). Madrid shows an "opening soon" ring. Not checked against the owner's exact words; tablet and phone not checked. |
| B43 | “metal like thing on sides” | CC 23. | Seen, not verified | Team section seen: five lanyard badges (Parts Advisor, Parts Flow Controller, Bench Engineer, Finance & Checkout, Founder). Not checked against the owner's exact words; tablet and phone not checked. |
| B44 | “going outside of the phone” | CC 23, CC 24. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B45 | “request console” | CC 24. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B46 | “DIRECITONS POP U” | CC 24, CC 25, CC 26. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B47 | “material used for grey” | CC 27. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B48 | “the entry animation always works” | CC 27, CC 28. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B49 | “QUALITY WARRNATY PRICE” | CC 28. | Seen, not verified | Final call seen: Quality, Warranty, Price as three cards in a row with icons and numbers; no stray line visible at this size. Not checked against the owner's exact words; tablet and phone not checked. |
| B50 | “SHINIGN ON THE LETETRS” | CC 28. | Seen, not verified | Footer wordmark SAM ELECTRONICS seen as large soft grey letters; shine quality not judged at this size. Not checked against the owner's exact words; tablet and phone not checked. |
| B51 | “when u collec tall” | CC 29, CC 30. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B55 | “right sdie” | CC 24. | Seen, not verified | Seen in a 30-frame laptop sweep (1280x800); the section renders without breakage. Not checked against the owner's exact words; tablet and phone not checked. |
| B56 | “in what cusomers say” | CC 27. | Seen, not verified | Reviews seen: Google 4.9 badge, 126 reviews, real review cards, Review us on Google / Write a review. Not checked against the owner's exact words; tablet and phone not checked. |

## Shop (A)

| ID | Owner excerpt | Source pages | Status | Evidence / what is missing |
| --- | --- | --- | --- | --- |
| A1 | “slow wifi” | CC 28, CC 29. | Not checked | No evidence gathered yet. |
| A2 | “ill soon upload multiple files” | CC 30, CC 31, CC 32. | Blocked | The model ZIPs have not been uploaded yet; inventory of what exists: 611 photos (Samsung 123, OPPO 87, Apple 75, Huawei 68, Redmi 63, Honor 45, realme 41, Xiaomi 38, Google 22, Nokia 21, POCO 16, OnePlus 12). Infinix and Tecno show "models coming soon". |
| A3 | “find my part” | CC 30, CC 31. | Done, evidence | Real model photos now in the full finder and the quick dropdown (fp_c.png, commit "Find My Part: real model photos"). Only 12 brands have photos; others wait for the ZIPs (A2). |
| A4 | “my device list” | CC 30, CC 31. | Done, evidence | Add a device and saved chips already use real photos (dd_1.png). Brands without photos keep the drawn icon. |
| A5 | “phone tabelt watch icons” | CC 30, CC 31, CC 32. | Not checked | No evidence gathered yet. |
| A6 | “bakccover behind then front screen to the right” | CC 32. | Not checked | No evidence gathered yet. |
| A7 | “where the crazy bold entry” | CC 32. | Not checked | No evidence gathered yet. |
| A8 | “ability to return to where u came from” | CC 32 · UC 9, UC 10, UC 11. | Checked | Shop shows a compact HOME / SHOP pill, product page shows a text breadcrumb (shop_0, prod_0). Back action on phone not tested. |
| A9 | “for my devices button” | CC 33. | Checked | Add a device pill is smaller than the search (shop_0). Chip after adding a model not tested. |
| A10 | “i click x to remove it” | CC 33. | Not checked | Clearing a query leaving the visitor in place not tested. |
| A11 | “two irrelevant parts” | CC 33 · UC 1, UC 7, UC 8. | Checked | Search field and open suggestion panel share one outline (ss_m.png). Dock not compared. |
| A12 | “a smooth shine goes around it randomly” | CC 33. | Not checked | No evidence gathered yet. |
| A13 | “for example huawei” | CC 34. | Not checked | No evidence gathered yet. |
| A14 | “did you mean” | CC 34. | Not checked | No evidence gathered yet. |
| A15 | “report button must be available” | CC 34, CC 36. | Done, evidence | Report opens a reason + details sheet from the product page (rp_0.png). Cards/search-result Report, touch and keyboard not tested. |
| A16 | “quick view available on sdie” | CC 35, CC 36. | Not checked | No evidence gathered yet. |
| A17 | “shows original twice” | CC 36. | Not checked | No evidence gathered yet. |
| A18 | “yellowish comes to the side” | CC 36. | Not checked | No evidence gathered yet. |
| A19 | “big ones shows the worngl color” | CC 37 · UC 11, UC 12. | Partly done | Worldwide ad was teal: now graphite + yellow. Other large ads viewed in the 6-scene montage; hover on the big ads not tested. |
| A20 | “tages middle east afrcia” | CC 37. | Not checked | No evidence gathered yet. |
| A21 | “one screen every grade” | CC 37 · UC 9, UC 10, UC 11, UC 12. | Not done | Grades ad ("One screen. Every grade.") seen but not rebuilt around all grades. |
| A22 | “similar animations for everyone” | CC 37 · UC 9, UC 10, UC 11, UC 12. | Not checked | Shared timing and safe area across large ads not measured. |
| A23 | “always grey” | CC 38 · UC 11, UC 12, UC 13, UC 14, UC 15, UC 16. | Not checked | No evidence gathered yet. |
| A24 | “all ads possible first” | CC 39 · UC 9, UC 10, UC 11, UC 12, UC 13, UC 14, UC 15, UC 16. | Not checked | No evidence gathered yet. |
| A25 | “3 max or 5 max” | UC 9, UC 10, UC 11, UC 12. | Checked | 2 in-grid ads over 144 products on the page I scrolled (ac.cjs). Pagination and list view not tested. |
| A26 | “stop including motherboards” | UC 11, UC 12. | Checked | No motherboard creative found in the Shop ad files. |
| A27 | “two frames sort alone” | CC 38 · UC 19, UC 20. | Checked | One Sort menu, calm (ss_c.png). |
| A28 | “Customize Everything button” | CC 40. | Not checked | No evidence gathered yet. |
| A29 | “yellow circle” | CC 40 · UC 19, UC 20. | Not checked | No evidence gathered yet. |
| A30 | “remove the mouse glow effect” | CC 40, CC 44, CC 45, CC 63. | Not checked | Mouse-glow removal in Shop, product and Samsoom not verified this session. |
| A31 | “like rating?” | CC 57. | Not checked | No evidence gathered yet. |
| A32 | “option to close it as a side bar” | CC 57. | Not checked | Hide/show filters seen as a button; width gain not measured. |
| A33 | “part above the products” | UC 19, UC 20. | Not checked | No evidence gathered yet. |
| A34 | “scrollbars are still kinda meh” | CC 41, CC 42 · UC 19, UC 20, UC 21. | Partly done | Tab-row scrollbar hidden and page bar kept beside the pop-up (CSS). Headless Chromium draws overlay bars, so please look in a real browser. |
| A35 | “dedicated place for each product” | CC 43. | Not checked | No evidence gathered yet. |
| A36 | “request it and the order now” | CC 43. | Not checked | Pre-order / request wording not reviewed. |
| A37 | “Samsung icon's actual placement” | CC 44. | Not checked | No evidence gathered yet. |
| A38 | “wheres the email and website chat icon” | CC 44, CC 48. | Not checked | No evidence gathered yet. |
| A39 | “scroll using my pad” | CC 45. | Not checked | No evidence gathered yet. |
| A40 | “improved now” | CC 45, CC 52, CC 53, CC 54, CC 55, CC 56. | Not checked | No evidence gathered yet. |
| A41 | “when it changes back to the normal bar” | CC 45, CC 46. | Partly done | Sticky search opens the finder, lists parts, Enter filters (ss_m.png). Dock return transition, compare control not tested. |
| A42 | “doesnt autoamitclally take u up” | CC 46. | Not checked | No evidence gathered yet. |
| A43 | “allow also scan QR codes” | CC 46. | Not checked | No evidence gathered yet. |
| A44 | “olalrs AED and Euros” | CC 47. | Not checked | Currency selector seen (AED/EUR/USD) on the product page; live rate blocked here (api.frankfurter.dev refused by the sandbox proxy). |
| A45 | “Save is not the sam” | CC 47 · UC 22, UC 23. | Done, evidence | Heart on the photo = Favorite, bookmark = Save to a list (sv_0, sv_1). |
| A46 | “choosing an icon” | CC 47 · UC 22, UC 23. | Partly done | Eight list icons + name. Optional description and automatic name with date (A54) NOT built. |
| A47 | “hey look what i have browsed” | CC 48, CC 49, CC 50. | Not checked | No evidence gathered yet. |
| A48 | “gmail outlook and” | CC 48, CC 49, CC 50. | Not checked | No evidence gathered yet. |
| A49 | “shows as a scale” | CC 51. | Not checked | No evidence gathered yet. |
| A50 | “prepferably website chat” | UC 14, UC 15, UC 16, UC 17, UC 18. | Done, evidence | Report: Website chat first, then WhatsApp, WeChat, E-mail via the contact sheet (rp_0, rp_1). |
| A51 | “twitching like toglgign” | UC 22, UC 23. | Done, evidence | Hit area extended under the tool and card buttons; 40 frames at the bottom edge, 0 hover flips. |
| A52 | “limit and minimum” | CC 52, CC 53, CC 54, CC 55. | Not checked | No evidence gathered yet. |
| A53 | “show all prices” | CC 47. | Not checked | No evidence gathered yet. |
| A54 | “then the dateu know” | CC 47. | Not done | Automatic list name with date not built. |
| A55 | “shows whatsapp and wechat” | CC 48, CC 49, CC 50. | Partly done | Report shows all four channels equally. Share sheet not re-checked. |
| A56 | “love the new otpions” | UC 19, UC 20. | Not checked | No evidence gathered yet. |
| A57 | “Compare Alert Share Report Save” | UC 22, UC 23. | Checked | Compare, Alert, Share, Report, Save all visible in product detail (prod / sv images). Each action not exercised. |
| A58 | “rework the current componentnes” | CC 52. **Excerpt located in** CC 52. | Not checked | No evidence gathered yet. |
| A59 | “only applied to iphone incell” | CC 52. **Excerpt located in** CC 52. | Not checked | No evidence gathered yet. |
| A60 | “we have far mroe” | CC 52, CC 53. **Excerpt located in** CC 52. | Not checked | No evidence gathered yet. |
| A61 | “remove logic boards” | CC 53. **Excerpt located in** CC 53. | Not checked | No evidence gathered yet. |
| A62 | “3-4 iagtes” | CC 53, CC 54. **Excerpt located in** CC 53. | Not checked | No evidence gathered yet. |
| A63 | “light must be default” | CC 54. **Excerpt located in** CC 54. | Checked | Finder light by default, dropdown light by CSS gate. Speed not reviewed. |
| A64 | “a different colro family” | CC 55. **Excerpt located in** CC 55. | Not checked | No evidence gathered yet. |
