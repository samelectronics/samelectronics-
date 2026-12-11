# WORK TRACKER (read this first after any break)

Branch `mazen/gracious-dijkstra-pf71o1`. Protocol: read the owner's words and view the screenshot → plan → suggest → double-check → propose → plan again → build laptop, then tablet, then phone → evidence per row. Scope now: **Home (hero → teardown → rest in page order) and Shop**. Phone/tablet navbar redesign stays parked.

## Progress line

- NOTE 8 Dec: per-row statuses below are STALE (many rows marked Not checked have evidence in docs/VERIFICATION_REGISTER.md). The register is the source of truth.
- NOW: Home Hero rows (task 1). Finished so far with evidence: A3, A4, A15, A45, A46 (partial), A50, A51, A63, B6, B8, B9, B10 (film frames reviewed), B11 (diagonal sheen question), B2 (bubble shape, morph not captured), B3 (2.2 s cadence, no spam), B4 (rows cap), B7 (idle logo loop until language, restart not proved), B12, B13, B14, B15, B53, B57 (laptop), B58 (laptop), G1 (code: sound plays on press, cannot hear), G4 (VPN notice is now a short SysNote, not re-viewed).
- Test tip: the welcome popup's Skip button is `.st-veil button:has-text("Skip")`; `text=Skip` hits the "Skip to content" link.
- DONE (8 Dec): A2 (34 more real model photos), A21 (grades scene rebuilt), A42, A46, A49, A54, A59, A60, A61; B27 graphite rig; phone/tablet overflow test; speed baseline. Earlier:  B12–B15, B17(partial), B18, B19, B20(partial), B22(partial), B24, B25, B53, B57, B58; B27–B56 and untouched A-rows marked "Seen, not verified" (laptop sweeps only). Open: B1, B11, B23, B26, B52, B59 compare, G2, G3, tablet+phone passes, A46/A54/A21 builds, Speed numbers.
- NEXT: Hero leftovers (B1 re-review, B52 timing, B11 owner decision, G2, G3, tablet and phone checks), then Teardown B16–B26, B59, then B27–B56, then Shop A1–A64 in order.
- Update this line after every item: `finished X, now moving to Y`.

## Owner comments that have NO row in the handoff (found by comparing the three PDFs with the list)

These are on Home pages of CC but the numbered list skips them. Treat each as an open item:

- **G1 · CC 4** — all button sounds are slow to respond (they play late and feel awkward). Speed up every click sound.
- **G2 · CC 4** — page depth: Home Hero felt richer; grey and yellow were deeper in colour. Other pages feel flatter (also mouse glow, see A30).
- **G3 · CC 5** — Samsoom in a big circle: as big as possible but never touching the frame edge.
- **G4 · CC 5** — the “VPN detected” popup is cheap: the options are too long, the whistle and look are weak. Rework.
- Pages CC 58–126 and the rest cover Samsoom chat, Brands/Models, Qualities, Repair Lab, Our Story, Account/My Bench, Control Room: **out of the current scope (Home + Shop)** but the owner's rule CC 126 says everything said in the comments must be updated everywhere.

## Rows with the owner's original words (source page text) and status

### B1 · “remove al murrar deira” · Checked

- Handoff: Keep the hero eyebrow company-wide and compact. Check Since 2003, wholesale/retail and worldwide wording across languages.
- Source pages: CC 1, CC 2, CC 9.
- Evidence: Hero eyebrow + wording rendered in 24 languages at 1440/820/390: no overflow (earlier run). Rerun 8 Dec at 390/820 in all 23 languages: no overflow, no clipping (see register). Viewed Basque 820 and Russian 390 only; not re-viewed per language against CC 1, 2, 9.
- Owner's words (CC 1): “Alright then, brother lets now move back to the website. Here'ss the plan for this we,ek as our coding is taking so muhc session hour and weekly percentage i wanna mak this clear. This week we must finalzie with the Sam elecotrnics website, please have all ur eyes and ears opened widley and not just opened but exxtra opened, be very very detailed and picky im not accepting something u coded and considered done, ur a full stack developer and web designer u hear me? so hopeful we finish website of sam eelcotrnics this qweek later we will go in more details with the system making nsure it functions like gold and is just ready to be sued because the diea brothe ris that the system will literally”
- Owner's words (CC 2): “style? i thought thats what im getting with different letters to make it so iconic but nope? also dude for the other buttons howare they looking in ur opinion any suggestions? i want u to be my partner who wants the ebay for me so pls dont always be like this is perfect done, always tell me what if or hey i have this idea be creative. brother pls chekc those circuits in home and this applies everywhere where there are circuits as much as i love thema s they are something changed in them man?? the circles that are supposed to be lie idk the coencntors or whatever in them show this cheap layers of a hsining so called pulse but thats not real at all and more cartoosnih it was never like that be”

### B2 · “sharp shape that smoothlys turn into the bubble” · Not checked

- Handoff: Restore a distinct speech-bubble silhouette for first visit. Keep the transformation tied to Samsoom speaking.
- Source pages: UC 2.
- Evidence: No evidence gathered yet.
- Owner's words (UC 2): “When entering website u get the language picker assistance bys amsoom right? Well i have some concerns, firslt can we somehow preserve the look of the current bubl;e he makes but make it look better idk how because rn i feel it loks cheap and too 2d not like cool like samsoom idk, then i believe theres a bug with the lanaguges and sasmoom saying pick ur langauge in different lanaguges based on roder because currently he sometimes glitches and spams them quickly its liek the wbesite is freezing u know? And speaking of freezing this is a huge no no for us i asked u well the other claude so amny tiems to optimize and make it quick and smooth that neevr happoened website eis still feeling heavy ”

### B3 · “spams them quickly” · Not checked

- Handoff: Run the language prompt through normal use, a simulated stall, and a background-tab return. Resume cleanly without replaying missed prompts.
- Source pages: UC 2.
- Evidence: No evidence gathered yet.
- Owner's words (UC 2): “When entering website u get the language picker assistance bys amsoom right? Well i have some concerns, firslt can we somehow preserve the look of the current bubl;e he makes but make it look better idk how because rn i feel it loks cheap and too 2d not like cool like samsoom idk, then i believe theres a bug with the lanaguges and sasmoom saying pick ur langauge in different lanaguges based on roder because currently he sometimes glitches and spams them quickly its liek the wbesite is freezing u know? And speaking of freezing this is a huge no no for us i asked u well the other claude so amny tiems to optimize and make it quick and smooth that neevr happoened website eis still feeling heavy ”

### B4 · “max 3-4” · Not checked

- Handoff: Use one continuous outline for the search field and its bounded suggestion area. Show three or four rows, support mouse wheel and trackpad scrolling, and prevent overlap with nearby content. The owner marked the row cap done on UC p. 8. Test the current preview to verify it. An earlier viewport run showed six rows.
- Source pages: CC 2, CC 3 · UC 1, UC 7, UC 8.
- Evidence: No evidence gathered yet.
- Owner's words (CC 2): “style? i thought thats what im getting with different letters to make it so iconic but nope? also dude for the other buttons howare they looking in ur opinion any suggestions? i want u to be my partner who wants the ebay for me so pls dont always be like this is perfect done, always tell me what if or hey i have this idea be creative. brother pls chekc those circuits in home and this applies everywhere where there are circuits as much as i love thema s they are something changed in them man?? the circles that are supposed to be lie idk the coencntors or whatever in them show this cheap layers of a hsining so called pulse but thats not real at all and more cartoosnih it was never like that be”
- Owner's words (CC 3): “fixes of shop now u may not have them so wait brother for the whatsapp us for the wehcta use whatever it is those contact pop ups for cotnncitn that show preview of system message and a pclae for u to write the message. look listen carefully, the QR place holde ris broken, it shwos soem huge QR, doesnt work to scan, isnt positioned right, it isnt omptiimed link or idk whats its story but its not right at all dude, sma appleis to rest but ehres the thing only whatsapp shows a QR dude it doesnt matter if not maybe none work i ended the layout fully done?? also the icon for the website chat, we ned to get thai fixed i have been seeing liek 3 different diesng bro? i ended something unique for it”

### B5 · “iphone 14 screen” · Checked

- Handoff: Check that Home and Find My Part use aligned Shop ranking and correctly hand off a model plus part query.
- Source pages: CC 2, CC 3.
- Evidence: Hero search ranks like the Shop; Find My Part hand-off seen working (earlier run). Model + part query hand-off not re-tested.
- Owner's words (CC 2): “style? i thought thats what im getting with different letters to make it so iconic but nope? also dude for the other buttons howare they looking in ur opinion any suggestions? i want u to be my partner who wants the ebay for me so pls dont always be like this is perfect done, always tell me what if or hey i have this idea be creative. brother pls chekc those circuits in home and this applies everywhere where there are circuits as much as i love thema s they are something changed in them man?? the circles that are supposed to be lie idk the coencntors or whatever in them show this cheap layers of a hsining so called pulse but thats not real at all and more cartoosnih it was never like that be”
- Owner's words (CC 3): “fixes of shop now u may not have them so wait brother for the whatsapp us for the wehcta use whatever it is those contact pop ups for cotnncitn that show preview of system message and a pclae for u to write the message. look listen carefully, the QR place holde ris broken, it shwos soem huge QR, doesnt work to scan, isnt positioned right, it isnt omptiimed link or idk whats its story but its not right at all dude, sma appleis to rest but ehres the thing only whatsapp shows a QR dude it doesnt matter if not maybe none work i ended the layout fully done?? also the icon for the website chat, we ned to get thai fixed i have been seeing liek 3 different diesng bro? i ended something unique for it”

### B6 · “needs full rebiuloing” · Not checked

- Handoff: Storyboard the iPad film anew around a clear, bold tech presentation. Review each shot at the actual size on the page.
- Source pages: CC 6, CC 7 · IP 1, IP 2, IP 3, IP 4.
- Evidence: No evidence gathered yet.
- Owner's words (CC 6): “ahnad with five fingers because the fingers he has are unrealsitic Also for the green cricle shine or red or yellow for closed for stock whereve ru sue them rbother theyre so cheap looking right now idk what u did to them but its the salem issue with the circuits i was talking about they show this weird like srpead of light that looks so awful and fake in fact in the hours time box of bar it shows it not even centered man its hrorible its not real its so fake: The screenshot sounds like there's a mistake here brother. when u take a screenshot for firs time without having signed the terms i get the sound it does the DANDAN-DANDAN, but brother when agre to it and screenshot a pag or wahtevr it”
- Owner's words (CC 7): “love them now dont cange them just improve THE IPAD, HORRIBLE WORK HORRIBLE ITS THE BIGEGS TTHING OF THE WBESITE ITS WHAT US EE FIRST WHEN U ENTER DUDE WHERE THE HELL IS THE BOLD TECHNOLOGICAL ENERGY AND MODERNSM. THIS AD IS SO UGLY IT SHOWS LIGTH RAY COMIGN INDIAGONALLY AT LIGTH SPEED MROE LIEK FLASSHIGN U THEN A SHINE EFFETC THEN THE SHINE ON SCREEN DIAGONALLY FORM THE OPSPSIT DIRECTION ALL AT SAME TIME SO U GET YELLOWS GOIGN EHR ANF THERE A SHINE OF WHITE THERE AND THERE THE HELL DUDE? ALSO U MADE IT TUTRLE SPEED AND KEPT THE EFFECTS RABITT SPEED BASIALLY BROKEN FULLY, THIS AD I S O UGLY DUDE NOTHIGN SPECIAL AT ALL NTOHIGN COOL OR SPECIAL ENTRY BOLD TEXT BEHIDN TINTED OR DIFFERENT COLORS ”

### B7 · “until lanaguge is picked” · Not checked

- Handoff: Review the proposed first-visit sequence with the owner. Play an idle loop while language selection is pending, then begin the film with the logo once the choice is made. Returning visitors would start the film immediately.
- Source pages: CC 6, CC 7.
- Evidence: No evidence gathered yet.
- Owner's words (CC 6): “ahnad with five fingers because the fingers he has are unrealsitic Also for the green cricle shine or red or yellow for closed for stock whereve ru sue them rbother theyre so cheap looking right now idk what u did to them but its the salem issue with the circuits i was talking about they show this weird like srpead of light that looks so awful and fake in fact in the hours time box of bar it shows it not even centered man its hrorible its not real its so fake: The screenshot sounds like there's a mistake here brother. when u take a screenshot for firs time without having signed the terms i get the sound it does the DANDAN-DANDAN, but brother when agre to it and screenshot a pag or wahtevr it”
- Owner's words (CC 7): “love them now dont cange them just improve THE IPAD, HORRIBLE WORK HORRIBLE ITS THE BIGEGS TTHING OF THE WBESITE ITS WHAT US EE FIRST WHEN U ENTER DUDE WHERE THE HELL IS THE BOLD TECHNOLOGICAL ENERGY AND MODERNSM. THIS AD IS SO UGLY IT SHOWS LIGTH RAY COMIGN INDIAGONALLY AT LIGTH SPEED MROE LIEK FLASSHIGN U THEN A SHINE EFFETC THEN THE SHINE ON SCREEN DIAGONALLY FORM THE OPSPSIT DIRECTION ALL AT SAME TIME SO U GET YELLOWS GOIGN EHR ANF THERE A SHINE OF WHITE THERE AND THERE THE HELL DUDE? ALSO U MADE IT TUTRLE SPEED AND KEPT THE EFFECTS RABITT SPEED BASIALLY BROKEN FULLY, THIS AD I S O UGLY DUDE NOTHIGN SPECIAL AT ALL NTOHIGN COOL OR SPECIAL ENTRY BOLD TEXT BEHIDN TINTED OR DIFFERENT COLORS ”

### B8 · “shop in action” · Not checked

- Handoff: Show real search, grade selection, compare and cart footage clearly inside the iPad frame. Keep the captions readable and inside safe areas.
- Source pages: CC 6, CC 7, CC 8, CC 9, CC 10, CC 11 · IP 1, IP 2, IP 3, IP 4.
- Evidence: No evidence gathered yet.
- Owner's words (CC 6): “ahnad with five fingers because the fingers he has are unrealsitic Also for the green cricle shine or red or yellow for closed for stock whereve ru sue them rbother theyre so cheap looking right now idk what u did to them but its the salem issue with the circuits i was talking about they show this weird like srpead of light that looks so awful and fake in fact in the hours time box of bar it shows it not even centered man its hrorible its not real its so fake: The screenshot sounds like there's a mistake here brother. when u take a screenshot for firs time without having signed the terms i get the sound it does the DANDAN-DANDAN, but brother when agre to it and screenshot a pag or wahtevr it”
- Owner's words (CC 7): “love them now dont cange them just improve THE IPAD, HORRIBLE WORK HORRIBLE ITS THE BIGEGS TTHING OF THE WBESITE ITS WHAT US EE FIRST WHEN U ENTER DUDE WHERE THE HELL IS THE BOLD TECHNOLOGICAL ENERGY AND MODERNSM. THIS AD IS SO UGLY IT SHOWS LIGTH RAY COMIGN INDIAGONALLY AT LIGTH SPEED MROE LIEK FLASSHIGN U THEN A SHINE EFFETC THEN THE SHINE ON SCREEN DIAGONALLY FORM THE OPSPSIT DIRECTION ALL AT SAME TIME SO U GET YELLOWS GOIGN EHR ANF THERE A SHINE OF WHITE THERE AND THERE THE HELL DUDE? ALSO U MADE IT TUTRLE SPEED AND KEPT THE EFFECTS RABITT SPEED BASIALLY BROKEN FULLY, THIS AD I S O UGLY DUDE NOTHIGN SPECIAL AT ALL NTOHIGN COOL OR SPECIAL ENTRY BOLD TEXT BEHIDN TINTED OR DIFFERENT COLORS ”

### B9 · “rpesentiaon of rbands” · Not checked

- Handoff: Give brands, manufacturers and grades distinct, readable moments. Present Samsoom at correct proportions.
- Source pages: CC 6, CC 7, CC 8, CC 9, CC 10, CC 11 · IP 1, IP 2, IP 3, IP 4.
- Evidence: No evidence gathered yet.
- Owner's words (CC 6): “ahnad with five fingers because the fingers he has are unrealsitic Also for the green cricle shine or red or yellow for closed for stock whereve ru sue them rbother theyre so cheap looking right now idk what u did to them but its the salem issue with the circuits i was talking about they show this weird like srpead of light that looks so awful and fake in fact in the hours time box of bar it shows it not even centered man its hrorible its not real its so fake: The screenshot sounds like there's a mistake here brother. when u take a screenshot for firs time without having signed the terms i get the sound it does the DANDAN-DANDAN, but brother when agre to it and screenshot a pag or wahtevr it”
- Owner's words (CC 7): “love them now dont cange them just improve THE IPAD, HORRIBLE WORK HORRIBLE ITS THE BIGEGS TTHING OF THE WBESITE ITS WHAT US EE FIRST WHEN U ENTER DUDE WHERE THE HELL IS THE BOLD TECHNOLOGICAL ENERGY AND MODERNSM. THIS AD IS SO UGLY IT SHOWS LIGTH RAY COMIGN INDIAGONALLY AT LIGTH SPEED MROE LIEK FLASSHIGN U THEN A SHINE EFFETC THEN THE SHINE ON SCREEN DIAGONALLY FORM THE OPSPSIT DIRECTION ALL AT SAME TIME SO U GET YELLOWS GOIGN EHR ANF THERE A SHINE OF WHITE THERE AND THERE THE HELL DUDE? ALSO U MADE IT TUTRLE SPEED AND KEPT THE EFFECTS RABITT SPEED BASIALLY BROKEN FULLY, THIS AD I S O UGLY DUDE NOTHIGN SPECIAL AT ALL NTOHIGN COOL OR SPECIAL ENTRY BOLD TEXT BEHIDN TINTED OR DIFFERENT COLORS ”

### B10 · “MOSUE LIEK GOGOLES” · Not checked

- Handoff: Use a recognizable pointer in the screen capture, with purposeful bold kinetic type.
- Source pages: CC 6, CC 7, CC 8.
- Evidence: No evidence gathered yet.
- Owner's words (CC 6): “ahnad with five fingers because the fingers he has are unrealsitic Also for the green cricle shine or red or yellow for closed for stock whereve ru sue them rbother theyre so cheap looking right now idk what u did to them but its the salem issue with the circuits i was talking about they show this weird like srpead of light that looks so awful and fake in fact in the hours time box of bar it shows it not even centered man its hrorible its not real its so fake: The screenshot sounds like there's a mistake here brother. when u take a screenshot for firs time without having signed the terms i get the sound it does the DANDAN-DANDAN, but brother when agre to it and screenshot a pag or wahtevr it”
- Owner's words (CC 7): “love them now dont cange them just improve THE IPAD, HORRIBLE WORK HORRIBLE ITS THE BIGEGS TTHING OF THE WBESITE ITS WHAT US EE FIRST WHEN U ENTER DUDE WHERE THE HELL IS THE BOLD TECHNOLOGICAL ENERGY AND MODERNSM. THIS AD IS SO UGLY IT SHOWS LIGTH RAY COMIGN INDIAGONALLY AT LIGTH SPEED MROE LIEK FLASSHIGN U THEN A SHINE EFFETC THEN THE SHINE ON SCREEN DIAGONALLY FORM THE OPSPSIT DIRECTION ALL AT SAME TIME SO U GET YELLOWS GOIGN EHR ANF THERE A SHINE OF WHITE THERE AND THERE THE HELL DUDE? ALSO U MADE IT TUTRLE SPEED AND KEPT THE EFFECTS RABITT SPEED BASIALLY BROKEN FULLY, THIS AD I S O UGLY DUDE NOTHIGN SPECIAL AT ALL NTOHIGN COOL OR SPECIAL ENTRY BOLD TEXT BEHIDN TINTED OR DIFFERENT COLORS ”

### B11 · “SHINE ON SCREEN” · Not checked

- Handoff: Coordinate camera movement, glare, cuts and headline timing. Remove competing diagonal flashes and avoid clashing with the neighboring phone film.
- Source pages: CC 6, CC 7.
- Evidence: No evidence gathered yet.
- Owner's words (CC 6): “ahnad with five fingers because the fingers he has are unrealsitic Also for the green cricle shine or red or yellow for closed for stock whereve ru sue them rbother theyre so cheap looking right now idk what u did to them but its the salem issue with the circuits i was talking about they show this weird like srpead of light that looks so awful and fake in fact in the hours time box of bar it shows it not even centered man its hrorible its not real its so fake: The screenshot sounds like there's a mistake here brother. when u take a screenshot for firs time without having signed the terms i get the sound it does the DANDAN-DANDAN, but brother when agre to it and screenshot a pag or wahtevr it”
- Owner's words (CC 7): “love them now dont cange them just improve THE IPAD, HORRIBLE WORK HORRIBLE ITS THE BIGEGS TTHING OF THE WBESITE ITS WHAT US EE FIRST WHEN U ENTER DUDE WHERE THE HELL IS THE BOLD TECHNOLOGICAL ENERGY AND MODERNSM. THIS AD IS SO UGLY IT SHOWS LIGTH RAY COMIGN INDIAGONALLY AT LIGTH SPEED MROE LIEK FLASSHIGN U THEN A SHINE EFFETC THEN THE SHINE ON SCREEN DIAGONALLY FORM THE OPSPSIT DIRECTION ALL AT SAME TIME SO U GET YELLOWS GOIGN EHR ANF THERE A SHINE OF WHITE THERE AND THERE THE HELL DUDE? ALSO U MADE IT TUTRLE SPEED AND KEPT THE EFFECTS RABITT SPEED BASIALLY BROKEN FULLY, THIS AD I S O UGLY DUDE NOTHIGN SPECIAL AT ALL NTOHIGN COOL OR SPECIAL ENTRY BOLD TEXT BEHIDN TINTED OR DIFFERENT COLORS ”

### B12 · “more clam” · Not checked

- Handoff: Preserve the calmer phone reel rhythm while auditing what it advertises.
- Source pages: CC 12.
- Evidence: No evidence gathered yet.
- Owner's words (CC 12): “for the phone ads brother to side can we maybe think of imrpvoments i like how theyre more clam and dont change any ruels of them im jsut speaking about the layout basic layout the stuff ewere advertismng we tehcniclal have more now or no? idk pls review each of it carefully. one issue is that when viewed without being lciked look hwo the sahddow does lieka stirgaht line affect and effects liek 25 eorcetn of cartoon as drk grey idk why.”

### B13 · “stirg” · Not checked

- Handoff: Replace the phone reel’s straight shadow with believable contact shading. Check the unwanted dark area on the carton.
- Source pages: CC 12.
- Evidence: No evidence gathered yet.
- Owner's words (CC 12): “for the phone ads brother to side can we maybe think of imrpvoments i like how theyre more clam and dont change any ruels of them im jsut speaking about the layout basic layout the stuff ewere advertismng we tehcniclal have more now or no? idk pls review each of it carefully. one issue is that when viewed without being lciked look hwo the sahddow does lieka stirgaht line affect and effects liek 25 eorcetn of cartoon as drk grey idk why.”

### B14 · “moving live news” · Not checked

- Handoff: Improve Shop button ticker contrast and movement. Rotate useful live Shop highlights fast enough to feel current and slow enough to read.
- Source pages: UC 5, UC 8, UC 9.
- Evidence: Ticker not reviewed this session.
- Owner's words (UC 5): “ Btw for the bar thing for phones and tbaelt i would love to rethink the look i feel the logo on those devices especially phones is huge tkaing so much space. Should we think about making the bar longer and the components smaller compoeennts? Keeping out the unimrptnant ofc and incldiueoing them cleanly idk in nav bar? I need soem real runs on tablet and phones i wotn acept anything also nroamly for the sisue with tbalte and phones many website i noticed leave like a small little gap in top then show the website so bar can say visible without the island getting in the way, NOT CONFIRMED. I DONT LIKE THE ABR OF PHOENS AND TABLETS THEYRE WIERD AND UGLY. Btw idk whats going on man but tjhe circ”
- Owner's words (UC 8): “down manually or with mouse pad u get me? DONE. The buttons, dude in the bar are now horrible. The language picker is a horrible icon man i asked foe something iconic and original likie a globe maybe instead fill it up with all different letters NOT JUST 2 that are flat on the globe circle frame but like as if they're placed on half a SPHERE u get me!! For the button on top right i noticed u added an ugly black outline to the notificaiton count horirble also why is the number circle so big, and none of the buttons are same size man? The buttons in middle of the home shop idk what are also kinda nit following ight anaimtions and effects as the other buttons in that bar lie the ones to top rig”

### B15 · “yellow if u have notification” · Code only

- Handoff: Verify yellow for unread activity and gray when clear, including after opening the feed and changing routes.
- Source pages: CC 13.
- Evidence: Bell is yellow with unread, grey otherwise (class `has`). Not re-run across routes / after opening the feed.
- Owner's words (CC 13): “ Btw the yellow circle showing light is yellow if u have notification and like grey if nothing is nto working right sometimes; it works sometimes not pls implement some proper rules for it and should we rely on different colors or like a way of communicating new activity or feed, idk? B) Teardown okay so etardown is workig great but one issue first the background sound brother it plays spome weird sound effect its like a vacuum sound sucking air then boom a drum hits but then this keeps on repeating continulsuly in teardowna dn tis just not right and so annoying?? The sound here must not e liek that dude repeaitng tis not mathvcing i first thought when the text appears and the phone goes up ”

### B52 · “EFFECTS RABITT SPEED” · Not checked

- Handoff: Set coherent effect and edit speeds within the iPad film so the effects do not flash past the actual content.
- Source pages: CC 6, CC 7.
- Evidence: No evidence gathered yet.
- Owner's words (CC 6): “ahnad with five fingers because the fingers he has are unrealsitic Also for the green cricle shine or red or yellow for closed for stock whereve ru sue them rbother theyre so cheap looking right now idk what u did to them but its the salem issue with the circuits i was talking about they show this weird like srpead of light that looks so awful and fake in fact in the hours time box of bar it shows it not even centered man its hrorible its not real its so fake: The screenshot sounds like there's a mistake here brother. when u take a screenshot for firs time without having signed the terms i get the sound it does the DANDAN-DANDAN, but brother when agre to it and screenshot a pag or wahtevr it”
- Owner's words (CC 7): “love them now dont cange them just improve THE IPAD, HORRIBLE WORK HORRIBLE ITS THE BIGEGS TTHING OF THE WBESITE ITS WHAT US EE FIRST WHEN U ENTER DUDE WHERE THE HELL IS THE BOLD TECHNOLOGICAL ENERGY AND MODERNSM. THIS AD IS SO UGLY IT SHOWS LIGTH RAY COMIGN INDIAGONALLY AT LIGTH SPEED MROE LIEK FLASSHIGN U THEN A SHINE EFFETC THEN THE SHINE ON SCREEN DIAGONALLY FORM THE OPSPSIT DIRECTION ALL AT SAME TIME SO U GET YELLOWS GOIGN EHR ANF THERE A SHINE OF WHITE THERE AND THERE THE HELL DUDE? ALSO U MADE IT TUTRLE SPEED AND KEPT THE EFFECTS RABITT SPEED BASIALLY BROKEN FULLY, THIS AD I S O UGLY DUDE NOTHIGN SPECIAL AT ALL NTOHIGN COOL OR SPECIAL ENTRY BOLD TEXT BEHIDN TINTED OR DIFFERENT COLORS ”

### B53 · “bar progress bar” · Not checked

- Handoff: Check the Home scroll progress light against the same electrical material used in circuits.
- Source pages: CC 17.
- Evidence: No evidence gathered yet.
- Owner's words (CC 17): “shine, not weird highlights or 2d bland color. Then also this page man, do iu have any suggestions? it looks a bit bland and boring not that its bad its just that there isn't anything here really also it would be cool to maybe cover mroe details idk what do u think suggestions pls its bland, also the colors i felet ehyre black not graphite?? i dotn see detials in the rpesention of products or shadows or depth or proper cool studio like background? also make sure all energy light must have this shine and real look, not a cheap 2d look u get me? That applies to the bar progress bar it shows as a bland color right now, not like the glow it should mshow i mean its electoricy u know? for the boxe”

### B57 · “hard to read” · Not checked

- Handoff: Resolve the info panel’s readability and avoid oversized empty areas in the Home instances too.
- Source pages: UC 9, UC 10, UC 11.
- Evidence: No evidence gathered yet.
- Owner's words (UC 9): “I see the msuic of teardown now okay but why does it stop when u leave wbesite i eman greta but tis sounds mroe liek music i love its background ound effects it sounds like those idk how to epxlain it sound in the distance not musical its just liek a relaxing sound in abckgroudn man and cinmaitic and coolt he dust aprtcels must be irmproced they seem too shiny to be what we wanted to do (now it sounds like waves hitting the beach in a really harsh way with a bell ringing every time in a whale in a spooky way…. Also now the hell happened to the tearndown i see the faded blrured yellowish cixlws in abckrgoudn appearing befroe the smooth trnaisiton we had planned for the dust to turn into them ”
- Owner's words (UC 10): “ The shop are and the other seoctons ofc and parts where this shows i did not like the new design of the thing that tells u where u are and gives u the ability to return to where u came from giving it a box liek that is jsut cheap and takigntoo much space imagine on the phone hroribel i would love to see soemthing smaller more simple text usuualy isnt bad but doing it in the right way does to match the branding u know STILL AN ISSUE DUDE Pls check the ads theyre really improtnant iw anan see the same style used properly and proffeisonally the cool bold techy like design now that is not what the case within the emntioned”

### B58 · “outside the like area” · Not checked

- Handoff: B1 also covers the eyebrow extending beyond the headline's visual bounds. Check alignment and wrapping.
- Source pages: CC 9, CC 10. **Excerpt located in** CC 10.
- Evidence: No evidence gathered yet.
- Owner's words (CC 9): “ app to it so its more of its own thing, after that we will focus on the website of allo madrid which will basically be the same look and function as sam elecotnrics just some different features ofc, then finally the apps for both brother on the android store and direct download form oru website which we will promote later. Comments: A) Home 1 - Home Hero: starting with home hero brother i have loits of concerns, ofc some stuff and changes ehre applies to entrie wbesie as some things may exist in other areas, the SINCE 2003AL MURAR, DEIRA · WHOLESALE & RETAIL · SHIPPED WORLDWID brother is not right,”
- Owner's words (CC 10): “its posotiong there is just long and outside the like area of the actuall title it self”

### B16 · “waves hitting the beach” · Cannot verify here

- Handoff: Teardown audio should have one entry cue and quiet, distant cinematic texture after opening. Remove harsh swells, repeated bell and unintended focus-change behavior.
- Source pages: CC 13, CC 14 · UC 5, UC 8, UC 9, UC 10, UC 11.
- Evidence: Audio cannot be heard in this environment.
- Owner's words (CC 13): “ Btw the yellow circle showing light is yellow if u have notification and like grey if nothing is nto working right sometimes; it works sometimes not pls implement some proper rules for it and should we rely on different colors or like a way of communicating new activity or feed, idk? B) Teardown okay so etardown is workig great but one issue first the background sound brother it plays spome weird sound effect its like a vacuum sound sucking air then boom a drum hits but then this keeps on repeating continulsuly in teardowna dn tis just not right and so annoying?? The sound here must not e liek that dude repeaitng tis not mathvcing i first thought when the text appears and the phone goes up ”
- Owner's words (CC 14): “loud or repeating but more like in the background do u know how epic games does it when ur waiting tom join a game its liek paying this exciting mysteriors adverntorues heroic background music or when ur outside fortnite and not isndie the app yet it plays this so cool adventurous music not ur weird repetitive sounds that are cheap and irrelevant. Also for the teardown text, the title it looksoemtimes weird in othe rlamaguges and not properly centered aligned, also some tex tis a bit cut from the bottom the y in any shows part of tue leg cut. I just took a screenshot and when i was done it had me in the final call playing ad already?? this is an issue no? it should have frozen the screena dn”

### B17 · “some tex tis a bit cut” · Checked

- Handoff: Verify title alignment, line wraps and descenders in all languages, especially the final-call heading.
- Source pages: CC 14.
- Evidence: Teardown headings in 8 languages, no clipping. Final-call heading in all 24 not checked.
- Owner's words (CC 14): “loud or repeating but more like in the background do u know how epic games does it when ur waiting tom join a game its liek paying this exciting mysteriors adverntorues heroic background music or when ur outside fortnite and not isndie the app yet it plays this so cool adventurous music not ur weird repetitive sounds that are cheap and irrelevant. Also for the teardown text, the title it looksoemtimes weird in othe rlamaguges and not properly centered aligned, also some tex tis a bit cut from the bottom the y in any shows part of tue leg cut. I just took a screenshot and when i was done it had me in the final call playing ad already?? this is an issue no? it should have frozen the screena dn”

### B18 · “when i was done” · Not checked

- Handoff: Reproduce screenshot, focus loss and tab return without skipping teardown steps or jumping to the ad.
- Source pages: CC 14.
- Evidence: No evidence gathered yet.
- Owner's words (CC 14): “loud or repeating but more like in the background do u know how epic games does it when ur waiting tom join a game its liek paying this exciting mysteriors adverntorues heroic background music or when ur outside fortnite and not isndie the app yet it plays this so cool adventurous music not ur weird repetitive sounds that are cheap and irrelevant. Also for the teardown text, the title it looksoemtimes weird in othe rlamaguges and not properly centered aligned, also some tex tis a bit cut from the bottom the y in any shows part of tue leg cut. I just took a screenshot and when i was done it had me in the final call playing ad already?? this is an issue no? it should have frozen the screena dn”

### B19 · “first highlight already” · Not checked

- Handoff: Show the first part highlight immediately after the phone opens, with no empty card. The branch has this behavior in code.
- Source pages: CC 14.
- Evidence: No evidence gathered yet.
- Owner's words (CC 14): “loud or repeating but more like in the background do u know how epic games does it when ur waiting tom join a game its liek paying this exciting mysteriors adverntorues heroic background music or when ur outside fortnite and not isndie the app yet it plays this so cool adventurous music not ur weird repetitive sounds that are cheap and irrelevant. Also for the teardown text, the title it looksoemtimes weird in othe rlamaguges and not properly centered aligned, also some tex tis a bit cut from the bottom the y in any shows part of tue leg cut. I just took a screenshot and when i was done it had me in the final call playing ad already?? this is an issue no? it should have frozen the screena dn”

### B20 · “dust to turn into them” · Not checked

- Handoff: Keep dim, moving layered dust early and introduce blurred yellow circles only at final call. Review the timing of the transition.
- Source pages: CC 15 · UC 9, UC 10, UC 11.
- Evidence: No evidence gathered yet.
- Owner's words (CC 15): “creativity? dust needs to be realived man, its so dead now barely vissbale theres tnothing in fact there those circles, thats what im tlakigna bout they must be there in abckrgdound at different fade spots moving like dust not lie now its empty dude? here sam issue the i for info button isnt constant every one is different we had the enw verison in shop being with samsoom and clean and ehre its a different thing, pls ensure we use same box sizes fonts and look and design and default whitoe dark system dark adn tis own colors not like now, and make sure those i infos are the same size as the text not just there in bigguge weird look. Also, the teardown, when scrolling, the phone tickling and ”
- Owner's words (UC 9): “I see the msuic of teardown now okay but why does it stop when u leave wbesite i eman greta but tis sounds mroe liek music i love its background ound effects it sounds like those idk how to epxlain it sound in the distance not musical its just liek a relaxing sound in abckgroudn man and cinmaitic and coolt he dust aprtcels must be irmproced they seem too shiny to be what we wanted to do (now it sounds like waves hitting the beach in a really harsh way with a bell ringing every time in a whale in a spooky way…. Also now the hell happened to the tearndown i see the faded blrured yellowish cixlws in abckrgoudn appearing befroe the smooth trnaisiton we had planned for the dust to turn into them ”

### B21 · “sliding sound and a beep” · Cannot verify here

- Handoff: Synchronize realistic mechanical cues with the moving phone and parts. The branch has revised sounds awaiting playback review.
- Source pages: CC 15.
- Evidence: Audio.
- Owner's words (CC 15): “creativity? dust needs to be realived man, its so dead now barely vissbale theres tnothing in fact there those circles, thats what im tlakigna bout they must be there in abckrgdound at different fade spots moving like dust not lie now its empty dude? here sam issue the i for info button isnt constant every one is different we had the enw verison in shop being with samsoom and clean and ehre its a different thing, pls ensure we use same box sizes fonts and look and design and default whitoe dark system dark adn tis own colors not like now, and make sure those i infos are the same size as the text not just there in bigguge weird look. Also, the teardown, when scrolling, the phone tickling and ”

### B22 · “depth, the light” · Not checked

- Handoff: Review teardown stage depth, shadows and background light. Check quality as the phone closes and the blurred lights begin moving.
- Source pages: CC 15, CC 16.
- Evidence: No evidence gathered yet.
- Owner's words (CC 15): “creativity? dust needs to be realived man, its so dead now barely vissbale theres tnothing in fact there those circles, thats what im tlakigna bout they must be there in abckrgdound at different fade spots moving like dust not lie now its empty dude? here sam issue the i for info button isnt constant every one is different we had the enw verison in shop being with samsoom and clean and ehre its a different thing, pls ensure we use same box sizes fonts and look and design and default whitoe dark system dark adn tis own colors not like now, and make sure those i infos are the same size as the text not just there in bigguge weird look. Also, the teardown, when scrolling, the phone tickling and ”
- Owner's words (CC 16): “ also when phone closes up make sure the quality is top level and real work ont hat i dont wnat it looking broken and no kicking me down to what we ofer scroll gently. and btw just ntoiced dude the blurred moving yellow cicles arent liek the shop one in ehaders whats going on here dude theyre like barely moving and barely there living C) teardown to what we offer brother ehre when scrolling form teardown to the what we offer rmeebr there is this smooth fade and like shadowy effect well nto only ehre buyt many toher pages too but the yellow faded glow by mouse is cut in a ugly way man, u must allow any kind of mouse glow to smoothly continue or maybe slowly fade befrioe being cut out liek tha”

### B23 · “starts jumping up” · Not checked

- Handoff: Reproduce the opening phone’s vertical glitch and verify smooth motion through the Take any phone apart entry.
- Source pages: UC 9, UC 10, UC 11.
- Evidence: Opening-phone vertical glitch not reproduced. `calm` threshold was raised, no recording.
- Owner's words (UC 9): “I see the msuic of teardown now okay but why does it stop when u leave wbesite i eman greta but tis sounds mroe liek music i love its background ound effects it sounds like those idk how to epxlain it sound in the distance not musical its just liek a relaxing sound in abckgroudn man and cinmaitic and coolt he dust aprtcels must be irmproced they seem too shiny to be what we wanted to do (now it sounds like waves hitting the beach in a really harsh way with a bell ringing every time in a whale in a spooky way…. Also now the hell happened to the tearndown i see the faded blrured yellowish cixlws in abckrgoudn appearing befroe the smooth trnaisiton we had planned for the dust to turn into them ”
- Owner's words (UC 10): “ The shop are and the other seoctons ofc and parts where this shows i did not like the new design of the thing that tells u where u are and gives u the ability to return to where u came from giving it a box liek that is jsut cheap and takigntoo much space imagine on the phone hroribel i would love to see soemthing smaller more simple text usuualy isnt bad but doing it in the right way does to match the branding u know STILL AN ISSUE DUDE Pls check the ads theyre really improtnant iw anan see the same style used properly and proffeisonally the cool bold techy like design now that is not what the case within the emntioned”

### B24 · “teardown ad is independent” · Not checked

- Handoff: Keep teardown’s own fast pacing. Audit the component frames and make sure all relevant grades and makers appear.
- Source pages: CC 15, CC 16.
- Evidence: No evidence gathered yet.
- Owner's words (CC 15): “creativity? dust needs to be realived man, its so dead now barely vissbale theres tnothing in fact there those circles, thats what im tlakigna bout they must be there in abckrgdound at different fade spots moving like dust not lie now its empty dude? here sam issue the i for info button isnt constant every one is different we had the enw verison in shop being with samsoom and clean and ehre its a different thing, pls ensure we use same box sizes fonts and look and design and default whitoe dark system dark adn tis own colors not like now, and make sure those i infos are the same size as the text not just there in bigguge weird look. Also, the teardown, when scrolling, the phone tickling and ”
- Owner's words (CC 16): “ also when phone closes up make sure the quality is top level and real work ont hat i dont wnat it looking broken and no kicking me down to what we ofer scroll gently. and btw just ntoiced dude the blurred moving yellow cicles arent liek the shop one in ehaders whats going on here dude theyre like barely moving and barely there living C) teardown to what we offer brother ehre when scrolling form teardown to the what we offer rmeebr there is this smooth fade and like shadowy effect well nto only ehre buyt many toher pages too but the yellow faded glow by mouse is cut in a ugly way man, u must allow any kind of mouse glow to smoothly continue or maybe slowly fade befrioe being cut out liek tha”

### B25 · “no kicking me down” · Not checked

- Handoff: Check smooth scroll from teardown to What We Offer, including rapid trackpad gestures and step locks.
- Source pages: CC 16.
- Evidence: No evidence gathered yet.
- Owner's words (CC 16): “ also when phone closes up make sure the quality is top level and real work ont hat i dont wnat it looking broken and no kicking me down to what we ofer scroll gently. and btw just ntoiced dude the blurred moving yellow cicles arent liek the shop one in ehaders whats going on here dude theyre like barely moving and barely there living C) teardown to what we offer brother ehre when scrolling form teardown to the what we offer rmeebr there is this smooth fade and like shadowy effect well nto only ehre buyt many toher pages too but the yellow faded glow by mouse is cut in a ugly way man, u must allow any kind of mouse glow to smoothly continue or maybe slowly fade befrioe being cut out liek tha”

### B26 · “smoothly continue” · Not checked

- Handoff: Fade cursor light at the Teardown and Story seams instead of letting it abruptly clip.
- Source pages: CC 16, CC 22.
- Evidence: No evidence gathered yet.
- Owner's words (CC 16): “ also when phone closes up make sure the quality is top level and real work ont hat i dont wnat it looking broken and no kicking me down to what we ofer scroll gently. and btw just ntoiced dude the blurred moving yellow cicles arent liek the shop one in ehaders whats going on here dude theyre like barely moving and barely there living C) teardown to what we offer brother ehre when scrolling form teardown to the what we offer rmeebr there is this smooth fade and like shadowy effect well nto only ehre buyt many toher pages too but the yellow faded glow by mouse is cut in a ugly way man, u must allow any kind of mouse glow to smoothly continue or maybe slowly fade befrioe being cut out liek tha”
- Owner's words (CC 22): “ for this page also can we improve the maps liek the madrid one doesnt follow the structure and layout as the map box of uae also idk man the bottom after them is kinda idk do uib agve ideas to make it more proffisooanl.”

### B59 · “horrible and confusing” · Checked

- Handoff: Inspect Find My Part as launched from Teardown. The screenshot on CC p. 54 shows the shared finder with a brand rail, model search, grade and price chips, stock labels, and its own scrollbar. Review that panel’s hierarchy and colors, then check its light default and both finder entry points with A63 and B5. Cover the Teardown transition and animation separately in B16–B26.
- Source pages: CC 54. **Excerpt located in** CC 54.
- Evidence: Full finder is white by default (fp_c.png), brand rail → device → model photos → parts steps visible. Quick dropdown light (CSS). Not compared line by line with CC 54.
- Owner's words (CC 54): “much work? idk pls tell me, speaking fo this can we imnrpove packaging of sam electronics and make it more professional the bold techy look clean yes but cooler and more professional not like now dude what the hells going on with teardown i just noticed this: the hell is this organiation and build man? this is horrible and confusing as hell al those weird coplors no no dude the hell, also i already said this before light must be default not dark mdoe so why when i click on find my part do i get it in dark?? i like the when clicked find my part its clearer to naviagten through this quick drop needs fixing man??? but chekc both they need ot be easy and quick and easy to use Then what the hell ”

### B27 · “cool studio like background” · Not checked

- Handoff: Give What We Offer deeper graphite, believable studio lighting, shadows and useful content. Explore what each short scene should teach a visitor.
- Source pages: CC 16, CC 17.
- Evidence: No evidence gathered yet.
- Owner's words (CC 16): “ also when phone closes up make sure the quality is top level and real work ont hat i dont wnat it looking broken and no kicking me down to what we ofer scroll gently. and btw just ntoiced dude the blurred moving yellow cicles arent liek the shop one in ehaders whats going on here dude theyre like barely moving and barely there living C) teardown to what we offer brother ehre when scrolling form teardown to the what we offer rmeebr there is this smooth fade and like shadowy effect well nto only ehre buyt many toher pages too but the yellow faded glow by mouse is cut in a ugly way man, u must allow any kind of mouse glow to smoothly continue or maybe slowly fade befrioe being cut out liek tha”
- Owner's words (CC 17): “shine, not weird highlights or 2d bland color. Then also this page man, do iu have any suggestions? it looks a bit bland and boring not that its bad its just that there isn't anything here really also it would be cool to maybe cover mroe details idk what do u think suggestions pls its bland, also the colors i felet ehyre black not graphite?? i dotn see detials in the rpesention of products or shadows or depth or proper cool studio like background? also make sure all energy light must have this shine and real look, not a cheap 2d look u get me? That applies to the bar progress bar it shows as a bland color right now, not like the glow it should mshow i mean its electoricy u know? for the boxe”

### B28 · “none kof them may go outside” · Not checked

- Handoff: Contain all three animations inside the same rounded frame and centerline. Boxes should appear inside and settle, with a lit floor fading into shade.
- Source pages: CC 17.
- Evidence: No evidence gathered yet.
- Owner's words (CC 17): “shine, not weird highlights or 2d bland color. Then also this page man, do iu have any suggestions? it looks a bit bland and boring not that its bad its just that there isn't anything here really also it would be cool to maybe cover mroe details idk what do u think suggestions pls its bland, also the colors i felet ehyre black not graphite?? i dotn see detials in the rpesention of products or shadows or depth or proper cool studio like background? also make sure all energy light must have this shine and real look, not a cheap 2d look u get me? That applies to the bar progress bar it shows as a bland color right now, not like the glow it should mshow i mean its electoricy u know? for the boxe”

### B29 · “tools man they look cheap” · Not checked

- Handoff: Use believable repair tools and intentional placement. Review new suction cup and pick renders in the phone scene.
- Source pages: CC 17, CC 20.
- Evidence: No evidence gathered yet.
- Owner's words (CC 17): “shine, not weird highlights or 2d bland color. Then also this page man, do iu have any suggestions? it looks a bit bland and boring not that its bad its just that there isn't anything here really also it would be cool to maybe cover mroe details idk what do u think suggestions pls its bland, also the colors i felet ehyre black not graphite?? i dotn see detials in the rpesention of products or shadows or depth or proper cool studio like background? also make sure all energy light must have this shine and real look, not a cheap 2d look u get me? That applies to the bar progress bar it shows as a bland color right now, not like the glow it should mshow i mean its electoricy u know? for the boxe”
- Owner's words (CC 20): “ Btw i love how ehre ins tock up the liek boxes and elements have a flow behind them like yellow led making them appear more rich and premium not 2d cna we have that everywhere man? look: it sos oft but so effecitbe and cool man liek the way its in the bottom any improvements ot make here? oin the repair lab page? idk the playing thing as i said ofc improve tools placement, also rgapnhite no black dude, alspo the backhground of the phone a ssid earlier in what we offer and other parts its not studio like at all dude the shaddows lightning the floor none of that. the WORLDWIDE NETWORK for the 4 boxes shown, the one showing a carton being apcked is cartoonish not rleaisitc or the quality stand”

### B30 · “form the top” · Not checked

- Handoff: Improve the bench rig’s overhead realism and shadow. Check the revised phone sequence before, during and after the test.
- Source pages: CC 18.
- Evidence: No evidence gathered yet.
- Owner's words (CC 18): “i already told ye for the title of each page the samll title no mroe green coircle this is a title placer not acitivty u get me? again sam comments the citucit not following same color code, also the rig must feel like its rel form bottom it does but form the top oit dfoesnt at all theres no proerpper shadow or like the details needed to make it feel real also then where the hell is the ad play i asked for??? i asked for a really cool ad to play in begging before u scroll then lie it glitches when us corll and the phone shuts off the test happen then when done and tis back on the ad plays even stornegr now, it should use simialr teardown style and spirit but different idea and look idk about”

### B31 · “it glitches when us corll” · Not checked

- Handoff: Sequence the opening ad, screen shutdown, test and stronger reboot reel. Keep the circuit colors and progress light on-brand.
- Source pages: CC 18.
- Evidence: No evidence gathered yet.
- Owner's words (CC 18): “i already told ye for the title of each page the samll title no mroe green coircle this is a title placer not acitivty u get me? again sam comments the citucit not following same color code, also the rig must feel like its rel form bottom it does but form the top oit dfoesnt at all theres no proerpper shadow or like the details needed to make it feel real also then where the hell is the ad play i asked for??? i asked for a really cool ad to play in begging before u scroll then lie it glitches when us corll and the phone shuts off the test happen then when done and tis back on the ad plays even stornegr now, it should use simialr teardown style and spirit but different idea and look idk about”

### B32 · “scroll is to qucik” · Not checked

- Handoff: Tune bench-test scroll sensitivity so users can see each stage without trapping their scroll.
- Source pages: CC 18.
- Evidence: No evidence gathered yet.
- Owner's words (CC 18): “i already told ye for the title of each page the samll title no mroe green coircle this is a title placer not acitivty u get me? again sam comments the citucit not following same color code, also the rig must feel like its rel form bottom it does but form the top oit dfoesnt at all theres no proerpper shadow or like the details needed to make it feel real also then where the hell is the ad play i asked for??? i asked for a really cool ad to play in begging before u scroll then lie it glitches when us corll and the phone shuts off the test happen then when done and tis back on the ad plays even stornegr now, it should use simialr teardown style and spirit but different idea and look idk about”

### B33 · “as the user scrolls down” · Not checked

- Handoff: Synchronize printed receipts with user progress and include shop logo and name. Apply the receipt branding to other printed receipts.
- Source pages: CC 18.
- Evidence: No evidence gathered yet.
- Owner's words (CC 18): “i already told ye for the title of each page the samll title no mroe green coircle this is a title placer not acitivty u get me? again sam comments the citucit not following same color code, also the rig must feel like its rel form bottom it does but form the top oit dfoesnt at all theres no proerpper shadow or like the details needed to make it feel real also then where the hell is the ad play i asked for??? i asked for a really cool ad to play in begging before u scroll then lie it glitches when us corll and the phone shuts off the test happen then when done and tis back on the ad plays even stornegr now, it should use simialr teardown style and spirit but different idea and look idk about”

### B34 · “there is no sequence” · Not checked

- Handoff: Verify Deals shine moves as a coordinated pass across cards, with realistic product backgrounds and on-brand tags.
- Source pages: CC 19.
- Evidence: No evidence gathered yet.
- Owner's words (CC 19): “some dont liek there is no sequence here, any improvements for this page btw, ofc as i said earlier the abckrgoun where the products are showing must be improved lik the comments i had for what we offer the bakchgroudn should be way more realistic not liek now, also make sure for the parts on bottom right that the products boxes appears from top to btotom scrolling not suddenly on aprt appears here an another there get me? improve tags used to it must reseblme the look of our shop get it? then for the stock up page love it but for the steps of obrainign a trading account the play is not right remember i told u to make each light up? will i didnt mean ring it i meant make the grey rgaphtie it”

### B35 · “top to btotom” · Not checked

- Handoff: Verify pre-order/product rows appear in reading order. Use actual available Shop content where applicable.
- Source pages: CC 19.
- Evidence: No evidence gathered yet.
- Owner's words (CC 19): “some dont liek there is no sequence here, any improvements for this page btw, ofc as i said earlier the abckrgoun where the products are showing must be improved lik the comments i had for what we offer the bakchgroudn should be way more realistic not liek now, also make sure for the parts on bottom right that the products boxes appears from top to btotom scrolling not suddenly on aprt appears here an another there get me? improve tags used to it must reseblme the look of our shop get it? then for the stock up page love it but for the steps of obrainign a trading account the play is not right remember i told u to make each light up? will i didnt mean ring it i meant make the grey rgaphtie it”

### B36 · “light up as a bulb” · Not checked

- Handoff: In Stock Up, animate the trade steps as bulbs lighting in sequence, then all turning off. Preserve the soft LED edge on the cards.
- Source pages: CC 19, CC 20.
- Evidence: No evidence gathered yet.
- Owner's words (CC 19): “some dont liek there is no sequence here, any improvements for this page btw, ofc as i said earlier the abckrgoun where the products are showing must be improved lik the comments i had for what we offer the bakchgroudn should be way more realistic not liek now, also make sure for the parts on bottom right that the products boxes appears from top to btotom scrolling not suddenly on aprt appears here an another there get me? improve tags used to it must reseblme the look of our shop get it? then for the stock up page love it but for the steps of obrainign a trading account the play is not right remember i told u to make each light up? will i didnt mean ring it i meant make the grey rgaphtie it”
- Owner's words (CC 20): “ Btw i love how ehre ins tock up the liek boxes and elements have a flow behind them like yellow led making them appear more rich and premium not 2d cna we have that everywhere man? look: it sos oft but so effecitbe and cool man liek the way its in the bottom any improvements ot make here? oin the repair lab page? idk the playing thing as i said ofc improve tools placement, also rgapnhite no black dude, alspo the backhground of the phone a ssid earlier in what we offer and other parts its not studio like at all dude the shaddows lightning the floor none of that. the WORLDWIDE NETWORK for the 4 boxes shown, the one showing a carton being apcked is cartoonish not rleaisitc or the quality stand”

### B37 · “pallet builder” · Not checked

- Handoff: Review yellow brightness, pallet shadow and studio floor against the lit-edge reference.
- Source pages: CC 19, CC 20.
- Evidence: No evidence gathered yet.
- Owner's words (CC 19): “some dont liek there is no sequence here, any improvements for this page btw, ofc as i said earlier the abckrgoun where the products are showing must be improved lik the comments i had for what we offer the bakchgroudn should be way more realistic not liek now, also make sure for the parts on bottom right that the products boxes appears from top to btotom scrolling not suddenly on aprt appears here an another there get me? improve tags used to it must reseblme the look of our shop get it? then for the stock up page love it but for the steps of obrainign a trading account the play is not right remember i told u to make each light up? will i didnt mean ring it i meant make the grey rgaphtie it”
- Owner's words (CC 20): “ Btw i love how ehre ins tock up the liek boxes and elements have a flow behind them like yellow led making them appear more rich and premium not 2d cna we have that everywhere man? look: it sos oft but so effecitbe and cool man liek the way its in the bottom any improvements ot make here? oin the repair lab page? idk the playing thing as i said ofc improve tools placement, also rgapnhite no black dude, alspo the backhground of the phone a ssid earlier in what we offer and other parts its not studio like at all dude the shaddows lightning the floor none of that. the WORLDWIDE NETWORK for the 4 boxes shown, the one showing a carton being apcked is cartoonish not rleaisitc or the quality stand”

### B38 · “repair lab page” · Not checked

- Handoff: Review Home Repair Lab content, realistic tool placement, graphite and phone stage. Link the quick booking path to the detailed Repair page.
- Source pages: CC 20.
- Evidence: No evidence gathered yet.
- Owner's words (CC 20): “ Btw i love how ehre ins tock up the liek boxes and elements have a flow behind them like yellow led making them appear more rich and premium not 2d cna we have that everywhere man? look: it sos oft but so effecitbe and cool man liek the way its in the bottom any improvements ot make here? oin the repair lab page? idk the playing thing as i said ofc improve tools placement, also rgapnhite no black dude, alspo the backhground of the phone a ssid earlier in what we offer and other parts its not studio like at all dude the shaddows lightning the floor none of that. the WORLDWIDE NETWORK for the 4 boxes shown, the one showing a carton being apcked is cartoonish not rleaisitc or the quality stand”

### B39 · “one showing a carton” · Not checked

- Handoff: Check all four Home Worldwide scenes, with particular attention to realism in the packing carton.
- Source pages: CC 20, CC 74, CC 75, CC 76, CC 77.
- Evidence: No evidence gathered yet.
- Owner's words (CC 20): “ Btw i love how ehre ins tock up the liek boxes and elements have a flow behind them like yellow led making them appear more rich and premium not 2d cna we have that everywhere man? look: it sos oft but so effecitbe and cool man liek the way its in the bottom any improvements ot make here? oin the repair lab page? idk the playing thing as i said ofc improve tools placement, also rgapnhite no black dude, alspo the backhground of the phone a ssid earlier in what we offer and other parts its not studio like at all dude the shaddows lightning the floor none of that. the WORLDWIDE NETWORK for the 4 boxes shown, the one showing a carton being apcked is cartoonish not rleaisitc or the quality stand”
- Owner's words (CC 74): “was made in the alst 5 minutes of credits its absoutlly a joke. mnow for the worldwide whwatevr i think u need to chekc the title given to it because worldwide is a bit like unfinsiehd sounding. oh is it worldwide network? if so dude that thing tha twhows where ua re is not even ciiting it correctly?? brother here ofc as a general rule and as stated earlier, i wanna see the same look style and energy of shop header here too okay? switching titles similar writing style and message crazy entry enaimtions the background the fade dcitules eveythign brother pls, the moving build tchy stuff in abckrgound form two opposite direcitons love that everhtying pls, DO NOT INCLUDE THAT UGLY BAR WITH TIME ”

### B40 · “logo to be like dug in” · Not checked

- Handoff: Review the three Home membership cards for engraved logo depth, consistent pattern strength and realistic material. Preserve the improved Sam Charge naming until alternatives are reviewed.
- Source pages: CC 20, CC 21, CC 84, CC 85, CC 86, CC 87, CC 88.
- Evidence: No evidence gathered yet.
- Owner's words (CC 20): “ Btw i love how ehre ins tock up the liek boxes and elements have a flow behind them like yellow led making them appear more rich and premium not 2d cna we have that everywhere man? look: it sos oft but so effecitbe and cool man liek the way its in the bottom any improvements ot make here? oin the repair lab page? idk the playing thing as i said ofc improve tools placement, also rgapnhite no black dude, alspo the backhground of the phone a ssid earlier in what we offer and other parts its not studio like at all dude the shaddows lightning the floor none of that. the WORLDWIDE NETWORK for the 4 boxes shown, the one showing a carton being apcked is cartoonish not rleaisitc or the quality stand”
- Owner's words (CC 21): “the material of the card doesnt seem to be real idk man ur using like not real card grpahics or look, it must look like a real card dude, then the diesng of thepage is sitl;l awful nto fun the select ur card buttons show the cards cheaply idk dude cant u be creative? the steps to obtain one should be liek the steps in stock upo for obtaining an account i already highlighted what efefvcts they should do and all nto just stand there doing nothing no no this whole page isnt nice where the creativity man u just gave me boxes ehre and there, itys not fun ;looking to build my card in our story same issue again like as C comments when moving down form teardoown to whatw e offer the mouse fefects ge”

### B41 · “select ur card buttons” · Not checked

- Handoff: Redesign the Home card picker and reuse the proven bulb sequence for steps to obtain a card.
- Source pages: CC 21.
- Evidence: No evidence gathered yet.
- Owner's words (CC 21): “the material of the card doesnt seem to be real idk man ur using like not real card grpahics or look, it must look like a real card dude, then the diesng of thepage is sitl;l awful nto fun the select ur card buttons show the cards cheaply idk dude cant u be creative? the steps to obtain one should be liek the steps in stock upo for obtaining an account i already highlighted what efefvcts they should do and all nto just stand there doing nothing no no this whole page isnt nice where the creativity man u just gave me boxes ehre and there, itys not fun ;looking to build my card in our story same issue again like as C comments when moving down form teardoown to whatw e offer the mouse fefects ge”

### B54 · “flow behind them” · Not checked

- Handoff: Use Stock Up’s soft light as a reference for depth behind appropriate objects in other Home scenes.
- Source pages: CC 20.
- Evidence: No evidence gathered yet.
- Owner's words (CC 20): “ Btw i love how ehre ins tock up the liek boxes and elements have a flow behind them like yellow led making them appear more rich and premium not 2d cna we have that everywhere man? look: it sos oft but so effecitbe and cool man liek the way its in the bottom any improvements ot make here? oin the repair lab page? idk the playing thing as i said ofc improve tools placement, also rgapnhite no black dude, alspo the backhground of the phone a ssid earlier in what we offer and other parts its not studio like at all dude the shaddows lightning the floor none of that. the WORLDWIDE NETWORK for the 4 boxes shown, the one showing a carton being apcked is cartoonish not rleaisitc or the quality stand”

### B42 · “map box of uae” · Not checked

- Handoff: Align Madrid and UAE map structure while keeping real branch information distinct. Review what follows the maps for movement and useful content.
- Source pages: CC 22.
- Evidence: No evidence gathered yet.
- Owner's words (CC 22): “ for this page also can we improve the maps liek the madrid one doesnt follow the structure and layout as the map box of uae also idk man the bottom after them is kinda idk do uib agve ideas to make it more proffisooanl.”

### B43 · “metal like thing on sides” · Not checked

- Handoff: Finish the Team rail and end caps. Check the lanyards for boxy appearance, jumps and believable settling.
- Source pages: CC 23.
- Evidence: No evidence gathered yet.
- Owner's words (CC 23): “BTW AS A RULE EVERYWHERE BROTHER PAGES AND ELEMTNS WOITH ANAIMTIONS ON ENTRY SOEMTIMES DO NOT SHOW ON THE EPREFE TITMING LIKE SOMETIME U SCROLL AND LIKE THE PAGE IS JSUT BALNK NTOHIGN APEARED YET PLS MAKE SURE U AHVE A RULE FOR THAT for the team apge, brother same issue still the metal like thing on sides are cit opff also the lanyards are still like boxy and they move liek those old games bro on sec theryre right then suddenly boom theyre on left its like what? dude they must be as smooth as liquid psl man i said this 10 tiems already there so much in this list that i already siad before and ims till here repepating myself man. okay now for the social feed man what the hell is goping on ehr”

### B44 · “going outside of the phone” · Not checked

- Handoff: Fix the social phone’s depth, screen containment, contents and presentation, including its bottom feed belt.
- Source pages: CC 23, CC 24.
- Evidence: No evidence gathered yet.
- Owner's words (CC 23): “BTW AS A RULE EVERYWHERE BROTHER PAGES AND ELEMTNS WOITH ANAIMTIONS ON ENTRY SOEMTIMES DO NOT SHOW ON THE EPREFE TITMING LIKE SOMETIME U SCROLL AND LIKE THE PAGE IS JSUT BALNK NTOHIGN APEARED YET PLS MAKE SURE U AHVE A RULE FOR THAT for the team apge, brother same issue still the metal like thing on sides are cit opff also the lanyards are still like boxy and they move liek those old games bro on sec theryre right then suddenly boom theyre on left its like what? dude they must be as smooth as liquid psl man i said this 10 tiems already there so much in this list that i already siad before and ims till here repepating myself man. okay now for the social feed man what the hell is goping on ehr”
- Owner's words (CC 24): “THIS DUDE. MAKE THIS UNIVERSAL ALL SMALL TITLES BEFOE THE ACUTAL BIG TITLES OF EACH PAGE MUST FOLLOW SAME FONT SIZE PLS NOT ONE PAGE SHOWING THIS SIZE ANOTHER THAT UDNERSTAND ME? for the request console brother pls the right sdie is a bit idk amn it can be improved no? idk man i feel u can imrpovoie it its not yet ready ready u know? FOR THE DIRECITONS POP UP AND GOGOLE REVEOIW ITS NTO RIGHT PLS UPDATE IT BASE DON THE UAPDTES ONES FOR COTNACT US RMEMEBR EARLEIR HERE IN THIS DOCUMENT I REQUESTED SOEM WORK ON THEM WILLT HESSE MSUT FOLLOW ALONG TOO ALSO WHYS PHONE IN HERE? ITS MROE RELATED TO COTNACT ONE NOT THIS POP UP, also the icons and logo”

### B45 · “request console” · Not checked

- Handoff: Refine the right side of the Request Console and preserve the useful lit edge already added.
- Source pages: CC 24.
- Evidence: No evidence gathered yet.
- Owner's words (CC 24): “THIS DUDE. MAKE THIS UNIVERSAL ALL SMALL TITLES BEFOE THE ACUTAL BIG TITLES OF EACH PAGE MUST FOLLOW SAME FONT SIZE PLS NOT ONE PAGE SHOWING THIS SIZE ANOTHER THAT UDNERSTAND ME? for the request console brother pls the right sdie is a bit idk amn it can be improved no? idk man i feel u can imrpovoie it its not yet ready ready u know? FOR THE DIRECITONS POP UP AND GOGOLE REVEOIW ITS NTO RIGHT PLS UPDATE IT BASE DON THE UAPDTES ONES FOR COTNACT US RMEMEBR EARLEIR HERE IN THIS DOCUMENT I REQUESTED SOEM WORK ON THEM WILLT HESSE MSUT FOLLOW ALONG TOO ALSO WHYS PHONE IN HERE? ITS MROE RELATED TO COTNACT ONE NOT THIS POP UP, also the icons and logo”

### B46 · “DIRECITONS POP U” · Not checked

- Handoff: Bring Directions and Google Reviews into the shared popup sizing. Use the supplied logos and move the unnecessary phone action back to contact.
- Source pages: CC 24, CC 25, CC 26.
- Evidence: No evidence gathered yet.
- Owner's words (CC 24): “THIS DUDE. MAKE THIS UNIVERSAL ALL SMALL TITLES BEFOE THE ACUTAL BIG TITLES OF EACH PAGE MUST FOLLOW SAME FONT SIZE PLS NOT ONE PAGE SHOWING THIS SIZE ANOTHER THAT UDNERSTAND ME? for the request console brother pls the right sdie is a bit idk amn it can be improved no? idk man i feel u can imrpovoie it its not yet ready ready u know? FOR THE DIRECITONS POP UP AND GOGOLE REVEOIW ITS NTO RIGHT PLS UPDATE IT BASE DON THE UAPDTES ONES FOR COTNACT US RMEMEBR EARLEIR HERE IN THIS DOCUMENT I REQUESTED SOEM WORK ON THEM WILLT HESSE MSUT FOLLOW ALONG TOO ALSO WHYS PHONE IN HERE? ITS MROE RELATED TO COTNACT ONE NOT THIS POP UP, also the icons and logo”
- Owner's words (CC 25): “arent right or palce like the other one either look i put the logos here again bellow”

### B47 · “material used for grey” · Not checked

- Handoff: Compare customer review material with hero graphite. Verify the shared material change visually.
- Source pages: CC 27.
- Evidence: No evidence gathered yet.
- Owner's words (CC 27): “in what cusomers say page the material used for grey is nto right ay all look at it and compare it to the home hero man for a pghone on ur bench page before footer loveeeeeee it so amazing but pls make sure the entry animation always works not jsut once also its a bit late tho u woudl be”

### B48 · “the entry animation always works” · Not checked

- Handoff: Keep the finale’s spotlights and logo reveal. Verify timely entry and re-entry replay.
- Source pages: CC 27, CC 28.
- Evidence: No evidence gathered yet.
- Owner's words (CC 27): “in what cusomers say page the material used for grey is nto right ay all look at it and compare it to the home hero man for a pghone on ur bench page before footer loveeeeeee it so amazing but pls make sure the entry animation always works not jsut once also its a bit late tho u woudl be”
- Owner's words (CC 28): “btto m for it to turn the spotlights and make the llgo come to life u know? also the QUALITY WARRNATY PRICE I TOLD U ABOUT THIS BEOFRE MAN THEY DOT MATCH A LOT AND THAT WIERD LINE UNDEER EAHC ONE OF THEM SINT NICE IDK DUDE THE ICONS ARE CHEAP TOO MAYBE ADD SOEM DUST LIEK TERDWODNW TO BACKGOUND BTW BACK BACK THEN FINALLY FOR FOOTER MAN, THAT SHINE EFFECT LIGHT ISNT RIGHT DUDE ISNTED OF SHINIGN ON THE LETETRS OF SAM EELCTORNJCS IT SHOWS AS A CHEAP WIERD BLURRED LIGHT NOT A SMOOTH LED REAL SHINE MAKE IT MORE CINAMAITC U KNOW? I forgot count) Shop brother i just received slow wifi i think and i didnt get any warning or notifying from samsoom liek the style of the copyright notice”

### B49 · “QUALITY WARRNATY PRICE” · Not checked

- Handoff: Use a consistent set of promise icons and graphite surfaces, remove the unwanted underline, and keep a restrained dust layer.
- Source pages: CC 28.
- Evidence: No evidence gathered yet.
- Owner's words (CC 28): “btto m for it to turn the spotlights and make the llgo come to life u know? also the QUALITY WARRNATY PRICE I TOLD U ABOUT THIS BEOFRE MAN THEY DOT MATCH A LOT AND THAT WIERD LINE UNDEER EAHC ONE OF THEM SINT NICE IDK DUDE THE ICONS ARE CHEAP TOO MAYBE ADD SOEM DUST LIEK TERDWODNW TO BACKGOUND BTW BACK BACK THEN FINALLY FOR FOOTER MAN, THAT SHINE EFFECT LIGHT ISNT RIGHT DUDE ISNTED OF SHINIGN ON THE LETETRS OF SAM EELCTORNJCS IT SHOWS AS A CHEAP WIERD BLURRED LIGHT NOT A SMOOTH LED REAL SHINE MAKE IT MORE CINAMAITC U KNOW? I forgot count) Shop brother i just received slow wifi i think and i didnt get any warning or notifying from samsoom liek the style of the copyright notice”

### B50 · “SHINIGN ON THE LETETRS” · Not checked

- Handoff: Verify a narrow moving LED glint on the footer wordmark without a separate blurred patch.
- Source pages: CC 28.
- Evidence: No evidence gathered yet.
- Owner's words (CC 28): “btto m for it to turn the spotlights and make the llgo come to life u know? also the QUALITY WARRNATY PRICE I TOLD U ABOUT THIS BEOFRE MAN THEY DOT MATCH A LOT AND THAT WIERD LINE UNDEER EAHC ONE OF THEM SINT NICE IDK DUDE THE ICONS ARE CHEAP TOO MAYBE ADD SOEM DUST LIEK TERDWODNW TO BACKGOUND BTW BACK BACK THEN FINALLY FOR FOOTER MAN, THAT SHINE EFFECT LIGHT ISNT RIGHT DUDE ISNTED OF SHINIGN ON THE LETETRS OF SAM EELCTORNJCS IT SHOWS AS A CHEAP WIERD BLURRED LIGHT NOT A SMOOTH LED REAL SHINE MAKE IT MORE CINAMAITC U KNOW? I forgot count) Shop brother i just received slow wifi i think and i didnt get any warning or notifying from samsoom liek the style of the copyright notice”

### B51 · “when u collec tall” · Not checked

- Handoff: Review achievement badges, levels and popups. Preserve the implemented level-up story, then test token entrances, reward reveal, sound, buttons and close timing.
- Source pages: CC 29, CC 30.
- Evidence: No evidence gathered yet.
- Owner's words (CC 29): “BTW UNIVERSAL, WHENEVER SAMSOOM APEARS IN CHIS CIRCLUALR FRAME MAKE SURE HES ALWAYS MOVING NOT EVERY JUST STANDIGN STILL SMASOOM MSUT BE ACTIVE NOT PASSIVE U EHAR ME? PLS FOR THE TIME LENGTH OF EAHC EMSSAGE BTW U STILL DIDNT GET IT RIGHT MAN, I ASKED FOR A SMOOTH CIR UIT YELLOWISH AND SAME COLOR AS SAM ELECOTRNICS YELLOW LIKE RUNNIGN RIGHT UDNER BOX BUT STIKED TO IT AS IF ITS PART OF IT MAN OR DO U HAVE BETETR SUGGESTIONS TELL ME DUDE AND SOEM OF THEM ARE BROEKN TOO THE POP UPS LOOK AT THE BACK ONLINE OFFLINE ONES THE WIFI ICON AND NO WIIF ICON CANT BE INSIDE THE FRAME OF SAMSOOM CUT LIKE THAT AND LOOK AT THAT UGLY TIME IT ALSO FUNCTIONS WORNGLY I DOTN LIKE HOW TO END AT MIDDLE DUDE? THE ACH”
- Owner's words (CC 30): “CHEAP STILL. PLS finalize them and plan them out better, and the different levels and all, PLS PLS Maybe idk when u collec tall of them form one level a huge pop up shows and it shows the entropy of each achieve,mtn in sucha mahgicla way maybe a music liek or sound effectnof eahc acheievmnt flying in then they amke a show and liek spread in a order then the level the message stuff liek that make it fun u know? then soem bhtutons and x apears on top at end it must be qucik and fun and cool not empty or cheap pls. ill soon upload multiple files showing each model of each brand we cover, i want u to pls pls chekc one by one and include them all instea dof those cheap drawn ones u did in find my”

### B55 · “right sdie” · Not checked

- Handoff: Show a proposed Request Console right-side composition before choosing a redesign.
- Source pages: CC 24.
- Evidence: No evidence gathered yet.
- Owner's words (CC 24): “THIS DUDE. MAKE THIS UNIVERSAL ALL SMALL TITLES BEFOE THE ACUTAL BIG TITLES OF EACH PAGE MUST FOLLOW SAME FONT SIZE PLS NOT ONE PAGE SHOWING THIS SIZE ANOTHER THAT UDNERSTAND ME? for the request console brother pls the right sdie is a bit idk amn it can be improved no? idk man i feel u can imrpovoie it its not yet ready ready u know? FOR THE DIRECITONS POP UP AND GOGOLE REVEOIW ITS NTO RIGHT PLS UPDATE IT BASE DON THE UAPDTES ONES FOR COTNACT US RMEMEBR EARLEIR HERE IN THIS DOCUMENT I REQUESTED SOEM WORK ON THEM WILLT HESSE MSUT FOLLOW ALONG TOO ALSO WHYS PHONE IN HERE? ITS MROE RELATED TO COTNACT ONE NOT THIS POP UP, also the icons and logo”

### B56 · “in what cusomers say” · Not checked

- Handoff: Treat the review section as its own Home review step so its material is explicitly signed off.
- Source pages: CC 27.
- Evidence: No evidence gathered yet.
- Owner's words (CC 27): “in what cusomers say page the material used for grey is nto right ay all look at it and compare it to the home hero man for a pghone on ur bench page before footer loveeeeeee it so amazing but pls make sure the entry animation always works not jsut once also its a bit late tho u woudl be”

### A1 · “slow wifi” · Not checked

- Handoff: Reproduce slow connection and check the Samsoom notice. Universal notice rules also apply in Shop.
- Source pages: CC 28, CC 29.
- Evidence: No evidence gathered yet.
- Owner's words (CC 28): “btto m for it to turn the spotlights and make the llgo come to life u know? also the QUALITY WARRNATY PRICE I TOLD U ABOUT THIS BEOFRE MAN THEY DOT MATCH A LOT AND THAT WIERD LINE UNDEER EAHC ONE OF THEM SINT NICE IDK DUDE THE ICONS ARE CHEAP TOO MAYBE ADD SOEM DUST LIEK TERDWODNW TO BACKGOUND BTW BACK BACK THEN FINALLY FOR FOOTER MAN, THAT SHINE EFFECT LIGHT ISNT RIGHT DUDE ISNTED OF SHINIGN ON THE LETETRS OF SAM EELCTORNJCS IT SHOWS AS A CHEAP WIERD BLURRED LIGHT NOT A SMOOTH LED REAL SHINE MAKE IT MORE CINAMAITC U KNOW? I forgot count) Shop brother i just received slow wifi i think and i didnt get any warning or notifying from samsoom liek the style of the copyright notice”
- Owner's words (CC 29): “BTW UNIVERSAL, WHENEVER SAMSOOM APEARS IN CHIS CIRCLUALR FRAME MAKE SURE HES ALWAYS MOVING NOT EVERY JUST STANDIGN STILL SMASOOM MSUT BE ACTIVE NOT PASSIVE U EHAR ME? PLS FOR THE TIME LENGTH OF EAHC EMSSAGE BTW U STILL DIDNT GET IT RIGHT MAN, I ASKED FOR A SMOOTH CIR UIT YELLOWISH AND SAME COLOR AS SAM ELECOTRNICS YELLOW LIKE RUNNIGN RIGHT UDNER BOX BUT STIKED TO IT AS IF ITS PART OF IT MAN OR DO U HAVE BETETR SUGGESTIONS TELL ME DUDE AND SOEM OF THEM ARE BROEKN TOO THE POP UPS LOOK AT THE BACK ONLINE OFFLINE ONES THE WIFI ICON AND NO WIIF ICON CANT BE INSIDE THE FRAME OF SAMSOOM CUT LIKE THAT AND LOOK AT THAT UGLY TIME IT ALSO FUNCTIONS WORNGLY I DOTN LIKE HOW TO END AT MIDDLE DUDE? THE ACH”

### A2 · “ill soon upload multiple files” · Blocked

- Handoff: Inventory the forthcoming ZIPs by brand, family, exact model and variant before replacing remaining placeholders.
- Source pages: CC 30, CC 31, CC 32.
- Evidence: The model ZIPs have not been uploaded yet; inventory of what exists: 611 photos (Samsung 123, OPPO 87, Apple 75, Huawei 68, Redmi 63, Honor 45, realme 41, Xiaomi 38, Google 22, Nokia 21, POCO 16, OnePlus 12). Infinix and Tecno show "models coming soon".
- Owner's words (CC 30): “CHEAP STILL. PLS finalize them and plan them out better, and the different levels and all, PLS PLS Maybe idk when u collec tall of them form one level a huge pop up shows and it shows the entropy of each achieve,mtn in sucha mahgicla way maybe a music liek or sound effectnof eahc acheievmnt flying in then they amke a show and liek spread in a order then the level the message stuff liek that make it fun u know? then soem bhtutons and x apears on top at end it must be qucik and fun and cool not empty or cheap pls. ill soon upload multiple files showing each model of each brand we cover, i want u to pls pls chekc one by one and include them all instea dof those cheap drawn ones u did in find my”
- Owner's words (CC 31): “top the real looks of them, ”

### A3 · “find my part” · Done, evidence

- Handoff: Use real model images in Find My Part.
- Source pages: CC 30, CC 31.
- Evidence: Real model photos now in the full finder and the quick dropdown (fp_c.png, commit "Find My Part: real model photos"). Only 12 brands have photos; others wait for the ZIPs (A2).
- Owner's words (CC 30): “CHEAP STILL. PLS finalize them and plan them out better, and the different levels and all, PLS PLS Maybe idk when u collec tall of them form one level a huge pop up shows and it shows the entropy of each achieve,mtn in sucha mahgicla way maybe a music liek or sound effectnof eahc acheievmnt flying in then they amke a show and liek spread in a order then the level the message stuff liek that make it fun u know? then soem bhtutons and x apears on top at end it must be qucik and fun and cool not empty or cheap pls. ill soon upload multiple files showing each model of each brand we cover, i want u to pls pls chekc one by one and include them all instea dof those cheap drawn ones u did in find my”
- Owner's words (CC 31): “top the real looks of them, ”

### A4 · “my device list” · Done, evidence

- Handoff: Use the same real model imagery in Add a Device and saved-device chips. Partial coverage already exists.
- Source pages: CC 30, CC 31.
- Evidence: Add a device and saved chips already use real photos (dd_1.png). Brands without photos keep the drawn icon.
- Owner's words (CC 30): “CHEAP STILL. PLS finalize them and plan them out better, and the different levels and all, PLS PLS Maybe idk when u collec tall of them form one level a huge pop up shows and it shows the entropy of each achieve,mtn in sucha mahgicla way maybe a music liek or sound effectnof eahc acheievmnt flying in then they amke a show and liek spread in a order then the level the message stuff liek that make it fun u know? then soem bhtutons and x apears on top at end it must be qucik and fun and cool not empty or cheap pls. ill soon upload multiple files showing each model of each brand we cover, i want u to pls pls chekc one by one and include them all instea dof those cheap drawn ones u did in find my”
- Owner's words (CC 31): “top the real looks of them, ”

### A5 · “phone tabelt watch icons” · Not checked

- Handoff: Review phone, tablet and watch representations against their real forms, including fallback behavior.
- Source pages: CC 30, CC 31, CC 32.
- Evidence: No evidence gathered yet.
- Owner's words (CC 30): “CHEAP STILL. PLS finalize them and plan them out better, and the different levels and all, PLS PLS Maybe idk when u collec tall of them form one level a huge pop up shows and it shows the entropy of each achieve,mtn in sucha mahgicla way maybe a music liek or sound effectnof eahc acheievmnt flying in then they amke a show and liek spread in a order then the level the message stuff liek that make it fun u know? then soem bhtutons and x apears on top at end it must be qucik and fun and cool not empty or cheap pls. ill soon upload multiple files showing each model of each brand we cover, i want u to pls pls chekc one by one and include them all instea dof those cheap drawn ones u did in find my”
- Owner's words (CC 31): “top the real looks of them, ”

### A6 · “bakccover behind then front screen to the right” · Not checked

- Handoff: Compose the rear behind and the front lower-right in the established tilted parts pose.
- Source pages: CC 32.
- Evidence: No evidence gathered yet.
- Owner's words (CC 32): “so bakccover behind then front screen to the right and infornt u get me? same placement as the parts Btw i dotn see proper entry anaimtions for the shop? the header polays nromlly nothing is special here? where the crazy bold entry the part up in eahc seciton well focusing on home now showing where u are and an easy wya to geyt back is kidna idk amn, can we improve it somehow? it doesnt look right that circle used also isnt so relevant”

### A7 · “where the crazy bold entry” · Not checked

- Handoff: Keep the implemented staged Shop entrance as the baseline. Verify its headline, search draw and timing on real viewports.
- Source pages: CC 32.
- Evidence: No evidence gathered yet.
- Owner's words (CC 32): “so bakccover behind then front screen to the right and infornt u get me? same placement as the parts Btw i dotn see proper entry anaimtions for the shop? the header polays nromlly nothing is special here? where the crazy bold entry the part up in eahc seciton well focusing on home now showing where u are and an easy wya to geyt back is kidna idk amn, can we improve it somehow? it doesnt look right that circle used also isnt so relevant”

### A8 · “ability to return to where u came from” · Checked

- Handoff: Replace the boxed breadcrumb treatment with a compact text trail and a reliable Back action.
- Source pages: CC 32 · UC 9, UC 10, UC 11.
- Evidence: Shop shows a compact HOME / SHOP pill, product page shows a text breadcrumb (shop_0, prod_0). Back action on phone not tested.
- Owner's words (CC 32): “so bakccover behind then front screen to the right and infornt u get me? same placement as the parts Btw i dotn see proper entry anaimtions for the shop? the header polays nromlly nothing is special here? where the crazy bold entry the part up in eahc seciton well focusing on home now showing where u are and an easy wya to geyt back is kidna idk amn, can we improve it somehow? it doesnt look right that circle used also isnt so relevant”
- Owner's words (UC 9): “I see the msuic of teardown now okay but why does it stop when u leave wbesite i eman greta but tis sounds mroe liek music i love its background ound effects it sounds like those idk how to epxlain it sound in the distance not musical its just liek a relaxing sound in abckgroudn man and cinmaitic and coolt he dust aprtcels must be irmproced they seem too shiny to be what we wanted to do (now it sounds like waves hitting the beach in a really harsh way with a bell ringing every time in a whale in a spooky way…. Also now the hell happened to the tearndown i see the faded blrured yellowish cixlws in abckrgoudn appearing befroe the smooth trnaisiton we had planned for the dust to turn into them ”

### A9 · “for my devices button” · Checked

- Handoff: Refine the My Devices and Add a Device controls, their framing, and the saved-device chips after adding a model.
- Source pages: CC 33.
- Evidence: Add a device pill is smaller than the search (shop_0). Chip after adding a model not tested.
- Owner's words (CC 33): “for my devices button its still not right like the add a device too they dont look prpfifiosnal or nice when ua dd a device also it shows so cheaply not like some high quality look at the edges the frames the cuts theye not smooth or similar at all dude the style is hrorible evythign in it is its nto nice i want a redesign here. for searhc sometimes iw oudk have searhced something i click x to remove it liek delate it form search it takes me to shop??? make sir u only go to shop when u ahev selected something or search for something not a simple any button related to search kicks u down u get me? for the search when clicked look at the edges and frame the yellow shiny led frame how it looks ”

### A10 · “i click x to remove it” · Not checked

- Handoff: Clearing a query or the last filter should leave the visitor where they are. Navigate or jump only on intentional submission or selection.
- Source pages: CC 33.
- Evidence: Clearing a query leaving the visitor in place not tested.
- Owner's words (CC 33): “for my devices button its still not right like the add a device too they dont look prpfifiosnal or nice when ua dd a device also it shows so cheaply not like some high quality look at the edges the frames the cuts theye not smooth or similar at all dude the style is hrorible evythign in it is its nto nice i want a redesign here. for searhc sometimes iw oudk have searhced something i click x to remove it liek delate it form search it takes me to shop??? make sir u only go to shop when u ahev selected something or search for something not a simple any button related to search kicks u down u get me? for the search when clicked look at the edges and frame the yellow shiny led frame how it looks ”

### A11 · “two irrelevant parts” · Checked

- Handoff: Give the search field and open suggestion panel one continuous outline and aligned corners. Apply the same rule to the dock.
- Source pages: CC 33 · UC 1, UC 7, UC 8.
- Evidence: Search field and open suggestion panel share one outline (ss_m.png). Dock not compared.
- Owner's words (CC 33): “for my devices button its still not right like the add a device too they dont look prpfifiosnal or nice when ua dd a device also it shows so cheaply not like some high quality look at the edges the frames the cuts theye not smooth or similar at all dude the style is hrorible evythign in it is its nto nice i want a redesign here. for searhc sometimes iw oudk have searhced something i click x to remove it liek delate it form search it takes me to shop??? make sir u only go to shop when u ahev selected something or search for something not a simple any button related to search kicks u down u get me? for the search when clicked look at the edges and frame the yellow shiny led frame how it looks ”
- Owner's words (UC 1): “For the whatsapp us or wechat us or the social media ones or directions one brother, the layout is still kinda broken man… I mean why dont u make it more matching and balance for example the greysoih boxes for message and th copy number are at smel level and the QR and system message at same level too? i m just giving an idea but the concern ehre is that theyre not balanced u have the boxes at different elvels and colors which is why i was asking i want the same style across all of them pls pls keep ir proffesional. Also whatsapp and wehctas green isnt that dark wheat happened here? And for the text unde title keep it simple like wagtsapp dont say for we chat we reply in… no need man? For em”

### A12 · “a smooth shine goes around it randomly” · Not checked

- Handoff: Use an occasional slow LED highlight on a stable outline. Remove the race-around effect.
- Source pages: CC 33.
- Evidence: No evidence gathered yet.
- Owner's words (CC 33): “for my devices button its still not right like the add a device too they dont look prpfifiosnal or nice when ua dd a device also it shows so cheaply not like some high quality look at the edges the frames the cuts theye not smooth or similar at all dude the style is hrorible evythign in it is its nto nice i want a redesign here. for searhc sometimes iw oudk have searhced something i click x to remove it liek delate it form search it takes me to shop??? make sir u only go to shop when u ahev selected something or search for something not a simple any button related to search kicks u down u get me? for the search when clicked look at the edges and frame the yellow shiny led frame how it looks ”

### A13 · “for example huawei” · Not checked

- Handoff: Rank the brand and matching logo ahead of related models and parts on a brand-intent query.
- Source pages: CC 34.
- Evidence: No evidence gathered yet.
- Owner's words (CC 34): “when having searched soemthing for example huawei, it should fitler results properly, so in the searhc whit area i should be seeing brand huweweir its iona dn allt hen like all kidna of things that have to do with huawei, after that coems other stuff idk models maybe maybe parts the search must guess what the suer is searching for nay mistake in spelling must hsow as did you mean…. clearly and correction opportunity, report button must be available for any search results or propdiutcs btw and full continue pop up must appear for fulld etilas we did something similar earlier.”

### A14 · “did you mean” · Not checked

- Handoff: Offer a clear spelling correction and test exact codes, misspellings and mixed model/part queries.
- Source pages: CC 34.
- Evidence: No evidence gathered yet.
- Owner's words (CC 34): “when having searched soemthing for example huawei, it should fitler results properly, so in the searhc whit area i should be seeing brand huweweir its iona dn allt hen like all kidna of things that have to do with huawei, after that coems other stuff idk models maybe maybe parts the search must guess what the suer is searching for nay mistake in spelling must hsow as did you mean…. clearly and correction opportunity, report button must be available for any search results or propdiutcs btw and full continue pop up must appear for fulld etilas we did something similar earlier.”

### A15 · “report button must be available” · Done, evidence

- Handoff: Keep Report accessible on individual search results and product cards, including touch and keyboard use. Open a complete reason/details flow.
- Source pages: CC 34, CC 36.
- Evidence: Report opens a reason + details sheet from the product page (rp_0.png). Cards/search-result Report, touch and keyboard not tested.
- Owner's words (CC 34): “when having searched soemthing for example huawei, it should fitler results properly, so in the searhc whit area i should be seeing brand huweweir its iona dn allt hen like all kidna of things that have to do with huawei, after that coems other stuff idk models maybe maybe parts the search must guess what the suer is searching for nay mistake in spelling must hsow as did you mean…. clearly and correction opportunity, report button must be available for any search results or propdiutcs btw and full continue pop up must appear for fulld etilas we did something similar earlier.”
- Owner's words (CC 36): “going on ehre also it shows original twice on all parts i thinkt his is not finalized when ur mouse comes on one of the results or touches it a word ugly looking like yellowish comes to the side idk look at it, it looks unproffisonal it would be cool to have an effect or glow or whatever but right nwo this is weird”

### A16 · “quick view available on sdie” · Not checked

- Handoff: Clean up the quick preview, including order and spacing of rows.
- Source pages: CC 35, CC 36.
- Evidence: No evidence gathered yet.
- Owner's words (CC 35): “the quick view available on sdie in search it self is a really nice idea but tis not working properly, why am i looking at this ocnufiusion dude pls reviseit idk whats”
- Owner's words (CC 36): “going on ehre also it shows original twice on all parts i thinkt his is not finalized when ur mouse comes on one of the results or touches it a word ugly looking like yellowish comes to the side idk look at it, it looks unproffisonal it would be cool to have an effect or glow or whatever but right nwo this is weird”

### A17 · “shows original twice” · Not checked

- Handoff: Group correctly by grade so equivalent grade entries do not repeat or hide meaningful variants.
- Source pages: CC 36.
- Evidence: No evidence gathered yet.
- Owner's words (CC 36): “going on ehre also it shows original twice on all parts i thinkt his is not finalized when ur mouse comes on one of the results or touches it a word ugly looking like yellowish comes to the side idk look at it, it looks unproffisonal it would be cool to have an effect or glow or whatever but right nwo this is weird”

### A18 · “yellowish comes to the side” · Not checked

- Handoff: Review search-result hover and touch feedback. Replace the unwanted side label with a stable, legible state.
- Source pages: CC 36.
- Evidence: No evidence gathered yet.
- Owner's words (CC 36): “going on ehre also it shows original twice on all parts i thinkt his is not finalized when ur mouse comes on one of the results or touches it a word ugly looking like yellowish comes to the side idk look at it, it looks unproffisonal it would be cool to have an effect or glow or whatever but right nwo this is weird”

### A19 · “big ones shows the worngl color” · Partly done

- Handoff: Audit every large ad for brand colors. Include the cyan example and darkened hover treatment.
- Source pages: CC 37 · UC 11, UC 12.
- Evidence: Worldwide ad was teal: now graphite + yellow. Other large ads viewed in the 6-scene montage; hover on the big ads not tested.
- Owner's words (CC 37): “for the ads playing right a su scroll finally great work i can see them again but lookw hat i found, one ad the big ones shows the worngl color being sued dude… also what the hell are these ugly icons lliek tages middle east afrcia idk waht ddue i asked for professional stuff not something liek that, then we have another broken ad the one showing different qualitiees i think tis just so ugly dude its liek bland white nothing showing the titles is in different possitong no bold techy text like look u need to implement ruels for the ad i cant have title appearing on different place everytime man or bland empty ads its just cheap and unpoffisonal i ended u to chekc every big ad i dont liek any ”
- Owner's words (UC 11): “ads, i had asked to have fun interactive ads regarding everything the website ahs everyhting to amke it fun as u scroll in the shop lets make soem rules tho we msut set a limit for the ads that show in the shop between eh products maybe idk 3 max or 5 max to play at this speed with this anaimtions, not jsut rneaomly. Starting with the big ad first thing u ee when u scroll from header we can seee a these ads for empale theyre broken man?? Some are really cheap looking bland empty no bold cool tech style moving, animations are sometimes slow and customers wont give it a chance it must come in effectiobely not element by elements, also the parts shown fore xmaple in the one screen every grade l”

### A20 · “tages middle east afrcia” · Not checked

- Handoff: Refine region labels, icons and spacing in the worldwide ad. Use them only when they convey information.
- Source pages: CC 37.
- Evidence: No evidence gathered yet.
- Owner's words (CC 37): “for the ads playing right a su scroll finally great work i can see them again but lookw hat i found, one ad the big ones shows the worngl color being sued dude… also what the hell are these ugly icons lliek tages middle east afrcia idk waht ddue i asked for professional stuff not something liek that, then we have another broken ad the one showing different qualitiees i think tis just so ugly dude its liek bland white nothing showing the titles is in different possitong no bold techy text like look u need to implement ruels for the ad i cant have title appearing on different place everytime man or bland empty ads its just cheap and unpoffisonal i ended u to chekc every big ad i dont liek any ”

### A21 · “one screen every grade” · Not done

- Handoff: Rebuild the large grades campaign around all available grades, strong product staging, legible captions and clear separation from the progress bar.
- Source pages: CC 37 · UC 9, UC 10, UC 11, UC 12.
- Evidence: Grades ad ("One screen. Every grade.") seen but not rebuilt around all grades.
- Owner's words (CC 37): “for the ads playing right a su scroll finally great work i can see them again but lookw hat i found, one ad the big ones shows the worngl color being sued dude… also what the hell are these ugly icons lliek tages middle east afrcia idk waht ddue i asked for professional stuff not something liek that, then we have another broken ad the one showing different qualitiees i think tis just so ugly dude its liek bland white nothing showing the titles is in different possitong no bold techy text like look u need to implement ruels for the ad i cant have title appearing on different place everytime man or bland empty ads its just cheap and unpoffisonal i ended u to chekc every big ad i dont liek any ”
- Owner's words (UC 9): “I see the msuic of teardown now okay but why does it stop when u leave wbesite i eman greta but tis sounds mroe liek music i love its background ound effects it sounds like those idk how to epxlain it sound in the distance not musical its just liek a relaxing sound in abckgroudn man and cinmaitic and coolt he dust aprtcels must be irmproced they seem too shiny to be what we wanted to do (now it sounds like waves hitting the beach in a really harsh way with a bell ringing every time in a whale in a spooky way…. Also now the hell happened to the tearndown i see the faded blrured yellowish cixlws in abckrgoudn appearing befroe the smooth trnaisiton we had planned for the dust to turn into them ”

### A22 · “similar animations for everyone” · Not checked

- Handoff: Share entry timing, title positions, progress line and safe area across large ads. Avoid diagonal glare and scenes that assemble too slowly to read.
- Source pages: CC 37 · UC 9, UC 10, UC 11, UC 12.
- Evidence: Shared timing and safe area across large ads not measured.
- Owner's words (CC 37): “for the ads playing right a su scroll finally great work i can see them again but lookw hat i found, one ad the big ones shows the worngl color being sued dude… also what the hell are these ugly icons lliek tages middle east afrcia idk waht ddue i asked for professional stuff not something liek that, then we have another broken ad the one showing different qualitiees i think tis just so ugly dude its liek bland white nothing showing the titles is in different possitong no bold techy text like look u need to implement ruels for the ad i cant have title appearing on different place everytime man or bland empty ads its just cheap and unpoffisonal i ended u to chekc every big ad i dont liek any ”
- Owner's words (UC 9): “I see the msuic of teardown now okay but why does it stop when u leave wbesite i eman greta but tis sounds mroe liek music i love its background ound effects it sounds like those idk how to epxlain it sound in the distance not musical its just liek a relaxing sound in abckgroudn man and cinmaitic and coolt he dust aprtcels must be irmproced they seem too shiny to be what we wanted to do (now it sounds like waves hitting the beach in a really harsh way with a bell ringing every time in a whale in a spooky way…. Also now the hell happened to the tearndown i see the faded blrured yellowish cixlws in abckrgoudn appearing befroe the smooth trnaisiton we had planned for the dust to turn into them ”

### A23 · “always grey” · Not checked

- Handoff: Cycle side ads through graphite, yellow and white. Keep each label smaller than its headline and fill empty areas with purposeful product imagery.
- Source pages: CC 38 · UC 11, UC 12, UC 13, UC 14, UC 15, UC 16.
- Evidence: No evidence gathered yet.
- Owner's words (CC 38): “Then on the side, you have ads playing the smaller versions; they're always grey, dude?? i asked u to make real rules; diversify so like go graphite, yellow, white. Don't stick to one color man; customers won't notice the change. Then that I'm noticing the tag of eahc ad is bigger than the title dude? make it smaller man; it's so ugly i just scrolled down and in the sort look what appears when u click, firs to allu get two frames sort alone anothe the other options alone idk whats going on ehre then u get the options as this, ddue i asked long ago for u to make sure those options are always customized to fit the wbsties colors and look this is not lloojign like aprt of the website right now ”
- Owner's words (UC 11): “ads, i had asked to have fun interactive ads regarding everything the website ahs everyhting to amke it fun as u scroll in the shop lets make soem rules tho we msut set a limit for the ads that show in the shop between eh products maybe idk 3 max or 5 max to play at this speed with this anaimtions, not jsut rneaomly. Starting with the big ad first thing u ee when u scroll from header we can seee a these ads for empale theyre broken man?? Some are really cheap looking bland empty no bold cool tech style moving, animations are sometimes slow and customers wont give it a chance it must come in effectiobely not element by elements, also the parts shown fore xmaple in the one screen every grade l”

### A24 · “all ads possible first” · Not checked

- Handoff: Review every large, side and in-grid creative before selecting the rotation. Check consistent scale, cropping, composition and hover.
- Source pages: CC 39 · UC 9, UC 10, UC 11, UC 12, UC 13, UC 14, UC 15, UC 16.
- Evidence: No evidence gathered yet.
- Owner's words (CC 39): “btw just ntopiced in shop some ads still show the components unevenly every ad dude follows different sizes for the components. We can't have that i want something g big but not too big and not too small man?? it must fill the space, see look how unp[roffisional it is and different it varies a lot, i really wnat to see all ads possible first before u just decide to include a limited amount like the current.”
- Owner's words (UC 9): “I see the msuic of teardown now okay but why does it stop when u leave wbesite i eman greta but tis sounds mroe liek music i love its background ound effects it sounds like those idk how to epxlain it sound in the distance not musical its just liek a relaxing sound in abckgroudn man and cinmaitic and coolt he dust aprtcels must be irmproced they seem too shiny to be what we wanted to do (now it sounds like waves hitting the beach in a really harsh way with a bell ringing every time in a whale in a spooky way…. Also now the hell happened to the tearndown i see the faded blrured yellowish cixlws in abckrgoudn appearing befroe the smooth trnaisiton we had planned for the dust to turn into them ”

### A25 · “3 max or 5 max” · Checked

- Handoff: Propose three in-grid placements per browsing run initially. Keep the cap explicit across pagination, viewport sizes and list view.
- Source pages: UC 9, UC 10, UC 11, UC 12.
- Evidence: 2 in-grid ads over 144 products on the page I scrolled (ac.cjs). Pagination and list view not tested.
- Owner's words (UC 9): “I see the msuic of teardown now okay but why does it stop when u leave wbesite i eman greta but tis sounds mroe liek music i love its background ound effects it sounds like those idk how to epxlain it sound in the distance not musical its just liek a relaxing sound in abckgroudn man and cinmaitic and coolt he dust aprtcels must be irmproced they seem too shiny to be what we wanted to do (now it sounds like waves hitting the beach in a really harsh way with a bell ringing every time in a whale in a spooky way…. Also now the hell happened to the tearndown i see the faded blrured yellowish cixlws in abckrgoudn appearing befroe the smooth trnaisiton we had planned for the dust to turn into them ”
- Owner's words (UC 10): “ The shop are and the other seoctons ofc and parts where this shows i did not like the new design of the thing that tells u where u are and gives u the ability to return to where u came from giving it a box liek that is jsut cheap and takigntoo much space imagine on the phone hroribel i would love to see soemthing smaller more simple text usuualy isnt bad but doing it in the right way does to match the branding u know STILL AN ISSUE DUDE Pls check the ads theyre really improtnant iw anan see the same style used properly and proffeisonally the cool bold techy like design now that is not what the case within the emntioned”

### A26 · “stop including motherboards” · Checked

- Handoff: Remove the canceled motherboard creative. Keep relevant actual catalogue categories and confirm the grouping before finalizing the ad set.
- Source pages: UC 11, UC 12.
- Evidence: No motherboard creative found in the Shop ad files.
- Owner's words (UC 11): “ads, i had asked to have fun interactive ads regarding everything the website ahs everyhting to amke it fun as u scroll in the shop lets make soem rules tho we msut set a limit for the ads that show in the shop between eh products maybe idk 3 max or 5 max to play at this speed with this anaimtions, not jsut rneaomly. Starting with the big ad first thing u ee when u scroll from header we can seee a these ads for empale theyre broken man?? Some are really cheap looking bland empty no bold cool tech style moving, animations are sometimes slow and customers wont give it a chance it must come in effectiobely not element by elements, also the parts shown fore xmaple in the one screen every grade l”
- Owner's words (UC 12): “STILL AN ISSUE. ”

### A27 · “two frames sort alone” · Checked

- Handoff: Keep one branded Sort menu and reduce its visual emphasis above results.
- Source pages: CC 38 · UC 19, UC 20.
- Evidence: One Sort menu, calm (ss_c.png).
- Owner's words (CC 38): “Then on the side, you have ads playing the smaller versions; they're always grey, dude?? i asked u to make real rules; diversify so like go graphite, yellow, white. Don't stick to one color man; customers won't notice the change. Then that I'm noticing the tag of eahc ad is bigger than the title dude? make it smaller man; it's so ugly i just scrolled down and in the sort look what appears when u click, firs to allu get two frames sort alone anothe the other options alone idk whats going on ehre then u get the options as this, ddue i asked long ago for u to make sure those options are always customized to fit the wbsties colors and look this is not lloojign like aprt of the website right now ”
- Owner's words (UC 19): “For the part above the products being shown its kinda empty in a way love the new otpions but is there something esle that may be ended? Also the sort thing is boeing higlighgted too boldly ina way look at it, btw i saod this before but i dotn like the graphite and yellow text buttons they look cheap. The scrollbars are still kinda meh theyre so sharp interms oif edges not matching the websites look u know? Also theres stillt eh weird useless scroll thing where the DescriptionSpecificationsManufacturerWarranty & qualityReviews · 181 is. Also on the right side when u open one of the products it shows the abr one for the website eone for th eproduct pop up idk can we had the website one adn ke”

### A28 · “Customize Everything button” · Not checked

- Handoff: Choose one clear entry per viewport. Review the duplicate action in desktop quick filters and mobile.
- Source pages: CC 40.
- Evidence: No evidence gathered yet.
- Owner's words (CC 40): “Then, for the Customize Everything button, it's a bit weird i mean we have one on top next to sort should w exchange the look of this one a bit? or idk, remove it or include it at the button of the quick filters? but inside of it we need some updates man, it now looks weirder it has also this graphite like top idk amn its nto matching evry welland also iarleady told u this remove the mouse glow effect i dotn wwnat to have my mliuse glowing in the background liek the circle faded yellowish led this is a serious place for focus not fun dude? chekc it pls and see if were missing anything btw and let me know but the resutls appearing on top bar in a yellow circle and that size or the x meh, it l”

### A29 · “yellow circle” · Not checked

- Handoff: Refine Customize header, result count and close control. Replace small unreadable labels with relevant live counts or selected filters.
- Source pages: CC 40 · UC 19, UC 20.
- Evidence: No evidence gathered yet.
- Owner's words (CC 40): “Then, for the Customize Everything button, it's a bit weird i mean we have one on top next to sort should w exchange the look of this one a bit? or idk, remove it or include it at the button of the quick filters? but inside of it we need some updates man, it now looks weirder it has also this graphite like top idk amn its nto matching evry welland also iarleady told u this remove the mouse glow effect i dotn wwnat to have my mliuse glowing in the background liek the circle faded yellowish led this is a serious place for focus not fun dude? chekc it pls and see if were missing anything btw and let me know but the resutls appearing on top bar in a yellow circle and that size or the x meh, it l”
- Owner's words (UC 19): “For the part above the products being shown its kinda empty in a way love the new otpions but is there something esle that may be ended? Also the sort thing is boeing higlighgted too boldly ina way look at it, btw i saod this before but i dotn like the graphite and yellow text buttons they look cheap. The scrollbars are still kinda meh theyre so sharp interms oif edges not matching the websites look u know? Also theres stillt eh weird useless scroll thing where the DescriptionSpecificationsManufacturerWarranty & qualityReviews · 181 is. Also on the right side when u open one of the products it shows the abr one for the website eone for th eproduct pop up idk can we had the website one adn ke”

### A30 · “remove the mouse glow effect” · Not checked

- Handoff: Remove the moving cursor background from the Shop workspace, product detail and detailed filters. Also applies to Samsoom chat.
- Source pages: CC 40, CC 44, CC 45, CC 63.
- Evidence: Mouse-glow removal in Shop, product and Samsoom not verified this session.
- Owner's words (CC 40): “Then, for the Customize Everything button, it's a bit weird i mean we have one on top next to sort should w exchange the look of this one a bit? or idk, remove it or include it at the button of the quick filters? but inside of it we need some updates man, it now looks weirder it has also this graphite like top idk amn its nto matching evry welland also iarleady told u this remove the mouse glow effect i dotn wwnat to have my mliuse glowing in the background liek the circle faded yellowish led this is a serious place for focus not fun dude? chekc it pls and see if were missing anything btw and let me know but the resutls appearing on top bar in a yellow circle and that size or the x meh, it l”
- Owner's words (CC 44): “ maybe the Samsung icon's actual placement is a bit weird and not right look at the empty space bellow u kno, love the concept but of imropocments can be made and dude?? icons man wheres the email and website chat icon always use them man remmebr what i told u DUDE AGFAIN, THE MOUSE ELAVES A GLOWING LIKE FADE HERE TOO IN SHOP IN THE PRODUCT SELEVTED DUDE WE SAID NOT TO THINK EHRE IN”

### A31 · “like rating?” · Not checked

- Handoff: Prioritize part type, device fit, grade and stock in quick filters. Decide where rating belongs once data quality and usefulness are established.
- Source pages: CC 57.
- Evidence: No evidence gathered yet.
- Owner's words (CC 57): “is that quick filte option on side reall the most useful thing a customer may need? like rating? what about idk what kind of aprts maybe he only wants to show this and that or no should we keep it simplified? bgtw should we add an option to close it as a side bar so customer can view the prodyst in bigger look and more comfortable or no? i mean its already great now in my opinion. FOR THE OTHER SECITONS OF STORE AGFETR THIS IS DONE I ENED THE SAME UNIVERSAL RULES AND SAME LLOK BRANDING DETIALS EVEYTHIGN IN EAHC OTHER SCETIONS FULLR ESDESIGN THEM ALL ALL FO THEM EVEN LOG IN SIGNS UOPS AND CARRY OUT MY ORIGINAL MESSAGE THE TUTORIALS BEING REAL REOCRDED SAMSOOMT RRIANIGN AND EBING ABLE TO ACTUA”

### A32 · “option to close it as a side bar” · Not checked

- Handoff: Keep the implemented hide/show desktop filter behavior and verify that products gain width.
- Source pages: CC 57.
- Evidence: Hide/show filters seen as a button; width gain not measured.
- Owner's words (CC 57): “is that quick filte option on side reall the most useful thing a customer may need? like rating? what about idk what kind of aprts maybe he only wants to show this and that or no should we keep it simplified? bgtw should we add an option to close it as a side bar so customer can view the prodyst in bigger look and more comfortable or no? i mean its already great now in my opinion. FOR THE OTHER SECITONS OF STORE AGFETR THIS IS DONE I ENED THE SAME UNIVERSAL RULES AND SAME LLOK BRANDING DETIALS EVEYTHIGN IN EAHC OTHER SCETIONS FULLR ESDESIGN THEM ALL ALL FO THEM EVEN LOG IN SIGNS UOPS AND CARRY OUT MY ORIGINAL MESSAGE THE TUTORIALS BEING REAL REOCRDED SAMSOOMT RRIANIGN AND EBING ABLE TO ACTUA”

### A33 · “part above the products” · Not checked

- Handoff: Use the toolbar area for current scope, result count and active filters where helpful. Preserve the controls you like.
- Source pages: UC 19, UC 20.
- Evidence: No evidence gathered yet.
- Owner's words (UC 19): “For the part above the products being shown its kinda empty in a way love the new otpions but is there something esle that may be ended? Also the sort thing is boeing higlighgted too boldly ina way look at it, btw i saod this before but i dotn like the graphite and yellow text buttons they look cheap. The scrollbars are still kinda meh theyre so sharp interms oif edges not matching the websites look u know? Also theres stillt eh weird useless scroll thing where the DescriptionSpecificationsManufacturerWarranty & qualityReviews · 181 is. Also on the right side when u open one of the products it shows the abr one for the website eone for th eproduct pop up idk can we had the website one adn ke”
- Owner's words (UC 20): “that hey only use this if u wanna scroll in website close the product being shown ”

### A34 · “scrollbars are still kinda meh” · Partly done

- Handoff: Apply a rounded branded scrollbar consistently. Remove the redundant product tab scrollbar and give the open detail a clear scroll owner while the page behind is locked.
- Source pages: CC 41, CC 42 · UC 19, UC 20, UC 21.
- Evidence: Tab-row scrollbar hidden and page bar kept beside the pop-up (CSS). Headless Chromium draws overlay bars, so please look in a real browser.
- Owner's words (CC 41): “for the liek bars that allow u to scroll manually in case needed, make sure we stick to one color and effect some of them are liek really bold some iof them are liek grey as default, some become yellow once itnercated with some stay grey, i need something matching the branding of the website pls not the default Windows theme alright?”

### A35 · “dedicated place for each product” · Not checked

- Handoff: Show what device the part fits, with real model image, essential specs and a link to deeper model details. Research specs before publishing them.
- Source pages: CC 43.
- Evidence: No evidence gathered yet.
- Owner's words (CC 43): “btw withi each products like dedictaed space thee is this weird option to scroll but it doenst work and isnt needed look, i asked u to remove it a million times already: form now on since were adding each model of the brand withthe way the model looks back and font i was thinking maybe we can include a dedicated place for each product liek place where idk it says and procides info to the cusotmer like this part nblong to this brand this model liek this si the way it llok and maybe soem specifications of eahc model i need u to research that in depth pls i ended something looki9gn professional and maybe a learn more for greater details liekr elase date more cpaiabilties and info lie i shop sho”

### A36 · “request it and the order now” · Not checked

- Handoff: Check add-to-cart and pre-order wording and behavior against actual availability. Make it clear what the next action does.
- Source pages: CC 43.
- Evidence: Pre-order / request wording not reviewed.
- Owner's words (CC 43): “btw withi each products like dedictaed space thee is this weird option to scroll but it doenst work and isnt needed look, i asked u to remove it a million times already: form now on since were adding each model of the brand withthe way the model looks back and font i was thinking maybe we can include a dedicated place for each product liek place where idk it says and procides info to the cusotmer like this part nblong to this brand this model liek this si the way it llok and maybe soem specifications of eahc model i need u to research that in depth pls i ended something looki9gn professional and maybe a learn more for greater details liekr elase date more cpaiabilties and info lie i shop sho”

### A37 · “Samsung icon's actual placement” · Not checked

- Handoff: Verify logo positioning, visual balance and whitespace in product detail across brands and languages.
- Source pages: CC 44.
- Evidence: No evidence gathered yet.
- Owner's words (CC 44): “ maybe the Samsung icon's actual placement is a bit weird and not right look at the empty space bellow u kno, love the concept but of imropocments can be made and dude?? icons man wheres the email and website chat icon always use them man remmebr what i told u DUDE AGFAIN, THE MOUSE ELAVES A GLOWING LIKE FADE HERE TOO IN SHOP IN THE PRODUCT SELEVTED DUDE WE SAID NOT TO THINK EHRE IN”

### A38 · “wheres the email and website chat icon” · Not checked

- Handoff: Keep recognizable email and Website chat icons across share and contact surfaces.
- Source pages: CC 44, CC 48.
- Evidence: No evidence gathered yet.
- Owner's words (CC 44): “ maybe the Samsung icon's actual placement is a bit weird and not right look at the empty space bellow u kno, love the concept but of imropocments can be made and dude?? icons man wheres the email and website chat icon always use them man remmebr what i told u DUDE AGFAIN, THE MOUSE ELAVES A GLOWING LIKE FADE HERE TOO IN SHOP IN THE PRODUCT SELEVTED DUDE WE SAID NOT TO THINK EHRE IN”
- Owner's words (CC 48): “For the send button and option its the same comment i ahd previously for the options that also opent he preview pop up, we ene dto stick to one consistent look pls liek the one for whatsapp wechat email etc and the rpeview system message ur message u know? but hrother yea here it's kinda broken man, the way the options show and stuff theyure not like the classical style were sticking to u know? also it only shows whatsapp and wechat as options emails and idkw aht the other is is like bellow thats not how we do this?? and eya look hwo its broken the tags and eveythign i dont liek this at all, also i asked before make the message the system messag propeer idk make it say something like “hey lo”

### A39 · “scroll using my pad” · Not checked

- Handoff: Verify horizontal trackpad, touch and keyboard operation on You may also need.
- Source pages: CC 45.
- Evidence: No evidence gathered yet.
- Owner's words (CC 45): “SHOP IT MSUT BE KEPT PROFFISONAL alsofor the you may also need it doesnt work right man i cant scroll using my pad directly to the right or elft i must use that cursor whwatev u call it, pls fix that brother the tag u show for OLED soft and Original is not the same color as the ones shown in products look original shows as yellow and black text then in filter shows as black and yellow text?? and the OLED soft shows as pinkish kinda then as something else all tags are actually messed up dude?? also are these tags the best way to do them or any ebtetr ideas? for the bar that must appear as soon as u leave header and ads its not alays working, sometimes it doesnt show man?? this is important du”

### A40 · “improved now” · Not checked

- Handoff: Preserve the improved product tag palette while checking consistency across filter, search, product, comparison and ads. Distinguish grade, maker and discount colors.
- Source pages: CC 45, CC 52, CC 53, CC 54, CC 55, CC 56.
- Evidence: No evidence gathered yet.
- Owner's words (CC 45): “SHOP IT MSUT BE KEPT PROFFISONAL alsofor the you may also need it doesnt work right man i cant scroll using my pad directly to the right or elft i must use that cursor whwatev u call it, pls fix that brother the tag u show for OLED soft and Original is not the same color as the ones shown in products look original shows as yellow and black text then in filter shows as black and yellow text?? and the OLED soft shows as pinkish kinda then as something else all tags are actually messed up dude?? also are these tags the best way to do them or any ebtetr ideas? for the bar that must appear as soon as u leave header and ads its not alays working, sometimes it doesnt show man?? this is important du”
- Owner's words (CC 52): “brother imrpotantn request can we pls rework the current componentnes pls stdy them i raeall love them im nto aksing to change them or redesign them i just would love to make them look mroe real and 3d the lightning the shadow u know? the cartons too pls their pakciiging some are a bit broken not real edges look fold or the overall look man idk pls lets rework that btw any incell packaging the blueish ones amke sure theyre only applied to iphone incell not other icnells ebacsue the blueish rband only is for incele apple, for GX black packiging make sure its only for GX and btw GX is only for apple also okay? apple only has original, GX and incell we dont have other types for apple thats my c”

### A41 · “when it changes back to the normal bar” · Partly done

- Handoff: Verify dock visibility and return transition, arrow alignment, open search results, send and compare controls.
- Source pages: CC 45, CC 46.
- Evidence: Sticky search opens the finder, lists parts, Enter filters (ss_m.png). Dock return transition, compare control not tested.
- Owner's words (CC 45): “SHOP IT MSUT BE KEPT PROFFISONAL alsofor the you may also need it doesnt work right man i cant scroll using my pad directly to the right or elft i must use that cursor whwatev u call it, pls fix that brother the tag u show for OLED soft and Original is not the same color as the ones shown in products look original shows as yellow and black text then in filter shows as black and yellow text?? and the OLED soft shows as pinkish kinda then as something else all tags are actually messed up dude?? also are these tags the best way to do them or any ebtetr ideas? for the bar that must appear as soon as u leave header and ads its not alays working, sometimes it doesnt show man?? this is important du”
- Owner's words (CC 46): “man the send or the comaopre dude?? btw i just noticed when ur inside a product selected and go down to the other oprodiucts show and click on one it doesnt autoamitclally take u up to the product it keeps u there and changes then u have to manually go up to see it, brother thatys very wrong man?? customers wont ntoice that and think its simply not working this must be a rule dude?? and make sure the products shown are relayetd to wat u searhced maybe another aprt for similar compeoennt sam brand different model or different model different brand idk allow also scan QR codes all kidna of sposisble prmootion stuff there pls for each rpoduct not just code entry and amroe better ncier design of”

### A42 · “doesnt autoamitclally take u up” · Not checked

- Handoff: When selecting a related product, scroll the detail view to its top. Check that related items match model, brand or component purposefully.
- Source pages: CC 46.
- Evidence: No evidence gathered yet.
- Owner's words (CC 46): “man the send or the comaopre dude?? btw i just noticed when ur inside a product selected and go down to the other oprodiucts show and click on one it doesnt autoamitclally take u up to the product it keeps u there and changes then u have to manually go up to see it, brother thatys very wrong man?? customers wont ntoice that and think its simply not working this must be a rule dude?? and make sure the products shown are relayetd to wat u searhced maybe another aprt for similar compeoennt sam brand different model or different model different brand idk allow also scan QR codes all kidna of sposisble prmootion stuff there pls for each rpoduct not just code entry and amroe better ncier design of”

### A43 · “allow also scan QR codes” · Not checked

- Handoff: Verify promo QR scan, manual code entry and camera-unavailable handling on supported devices.
- Source pages: CC 46.
- Evidence: No evidence gathered yet.
- Owner's words (CC 46): “man the send or the comaopre dude?? btw i just noticed when ur inside a product selected and go down to the other oprodiucts show and click on one it doesnt autoamitclally take u up to the product it keeps u there and changes then u have to manually go up to see it, brother thatys very wrong man?? customers wont ntoice that and think its simply not working this must be a rule dude?? and make sure the products shown are relayetd to wat u searhced maybe another aprt for similar compeoennt sam brand different model or different model different brand idk allow also scan QR codes all kidna of sposisble prmootion stuff there pls for each rpoduct not just code entry and amroe better ncier design of”

### A44 · “olalrs AED and Euros” · Not checked

- Handoff: Show a compact AED, USD or EUR selector by price with tax context. Check live rate, fallback and optional product-only versus global selection.
- Source pages: CC 47.
- Evidence: Currency selector seen (AED/EUR/USD) on the product page; live rate blocked here (api.frankfurter.dev refused by the sandbox proxy).
- Owner's words (CC 47): “Also brothe ri was thinking since this website and alte app will be acceseed by custoemrs acorss many different regions why not have a note under price shown of each product ina anice and proffesional and clear way not crowded way stating like idk pricesa re shown in Emarati AED, not tax…. then like change currency option there soemwhere, because custoimers may not realize whrre thesettigns are on the first try and may therefore just not found the prices always showing in AED helpful u know? lets stick to olalrs AED and Euros for now with live conversaion rates is that possible? and like how will u open option to change currency a pop up liek amsoom a small side list picker or whats the best”

### A45 · “Save is not the sam” · Done, evidence

- Handoff: Use the heart for quick Favorite and a separate Save for lists. Preserve prior favorite and list membership.
- Source pages: CC 47 · UC 22, UC 23.
- Evidence: Heart on the photo = Favorite, bookmark = Save to a list (sv_0, sv_1).
- Owner's words (CC 47): “Also brothe ri was thinking since this website and alte app will be acceseed by custoemrs acorss many different regions why not have a note under price shown of each product ina anice and proffesional and clear way not crowded way stating like idk pricesa re shown in Emarati AED, not tax…. then like change currency option there soemwhere, because custoimers may not realize whrre thesettigns are on the first try and may therefore just not found the prices always showing in AED helpful u know? lets stick to olalrs AED and Euros for now with live conversaion rates is that possible? and like how will u open option to change currency a pop up liek amsoom a small side list picker or whats the best”
- Owner's words (UC 22): “Also thers sometimes a bug when u put mouse on abutton on a certain angle it stars liek twitching like toglgign and toggling violently. For the Compare Alert Share Report Save I asked for a save to be different thant he favoirte heart claude removed it? Save is not the sam eis the ehart favorite fvaotire is used for quick labaeling save is for long term saving in lists u know? I also asked for better options when creating a lsit like choosing an icon for it cusotmizing it a bit u know? Add my device option is still kidna broken nd not professional its kinda as big as search which makethe search bar appear less important man. And the only parts thga fit my device button is squared in a frame?”

### A46 · “choosing an icon” · Partly done

- Handoff: Let visitors pick a list icon and optionally enter a title and description. Propose a sensible automatic name if omitted.
- Source pages: CC 47 · UC 22, UC 23.
- Evidence: Eight list icons + name. Optional description and automatic name with date (A54) NOT built.
- Owner's words (CC 47): “Also brothe ri was thinking since this website and alte app will be acceseed by custoemrs acorss many different regions why not have a note under price shown of each product ina anice and proffesional and clear way not crowded way stating like idk pricesa re shown in Emarati AED, not tax…. then like change currency option there soemwhere, because custoimers may not realize whrre thesettigns are on the first try and may therefore just not found the prices always showing in AED helpful u know? lets stick to olalrs AED and Euros for now with live conversaion rates is that possible? and like how will u open option to change currency a pop up liek amsoom a small side list picker or whats the best”
- Owner's words (UC 22): “Also thers sometimes a bug when u put mouse on abutton on a certain angle it stars liek twitching like toglgign and toggling violently. For the Compare Alert Share Report Save I asked for a save to be different thant he favoirte heart claude removed it? Save is not the sam eis the ehart favorite fvaotire is used for quick labaeling save is for long term saving in lists u know? I also asked for better options when creating a lsit like choosing an icon for it cusotmizing it a bit u know? Add my device option is still kidna broken nd not professional its kinda as big as search which makethe search bar appear less important man. And the only parts thga fit my device button is squared in a frame?”

### A47 · “hey look what i have browsed” · Not checked

- Handoff: Use a consistent share panel with a readable system message containing brand, model, part, and link. Apply the shared channel preview to product and list sharing.
- Source pages: CC 48, CC 49, CC 50.
- Evidence: No evidence gathered yet.
- Owner's words (CC 48): “For the send button and option its the same comment i ahd previously for the options that also opent he preview pop up, we ene dto stick to one consistent look pls liek the one for whatsapp wechat email etc and the rpeview system message ur message u know? but hrother yea here it's kinda broken man, the way the options show and stuff theyure not like the classical style were sticking to u know? also it only shows whatsapp and wechat as options emails and idkw aht the other is is like bellow thats not how we do this?? and eya look hwo its broken the tags and eveythign i dont liek this at all, also i asked before make the message the system messag propeer idk make it say something like “hey lo”

### A48 · “gmail outlook and” · Not checked

- Handoff: Keep the provider chooser and consistent email branding. Verify Gmail, Outlook, Yahoo and the device mail app.
- Source pages: CC 48, CC 49, CC 50.
- Evidence: No evidence gathered yet.
- Owner's words (CC 48): “For the send button and option its the same comment i ahd previously for the options that also opent he preview pop up, we ene dto stick to one consistent look pls liek the one for whatsapp wechat email etc and the rpeview system message ur message u know? but hrother yea here it's kinda broken man, the way the options show and stuff theyure not like the classical style were sticking to u know? also it only shows whatsapp and wechat as options emails and idkw aht the other is is like bellow thats not how we do this?? and eya look hwo its broken the tags and eveythign i dont liek this at all, also i asked before make the message the system messag propeer idk make it say something like “hey lo”

### A49 · “shows as a scale” · Not checked

- Handoff: Use the same Compare icon and label in cards, detail and dock.
- Source pages: CC 51.
- Evidence: No evidence gathered yet.
- Owner's words (CC 51): “Then we have an issue with the button of compare it shows as a scale other places and insdie the product it shows as this weird icon rbtoher this msut be the final website design pls man uu must be more careful”

### A50 · “prepferably website chat” · Done, evidence

- Handoff: Keep the Report reason and details stage, then make Website chat the default and WhatsApp, WeChat and email visible options.
- Source pages: UC 14, UC 15, UC 16, UC 17, UC 18.
- Evidence: Report: Website chat first, then WhatsApp, WeChat, E-mail via the contact sheet (rp_0, rp_1).
- Owner's words (UC 15): “ For the report I love that idea, but as i said earlier we have to stick to the same-sized pop-ups, maybe liek the contact us one with the options of WhatsApp, WeChat, website chat, etc outlook iots missing some stuff for example cusotmers should be able to rpeort it on website chat and to other topions maybe liek wahtspp wechat email idk prepferably website chat tho STILL NOT DONE”

### A51 · “twitching like toglgign” · Done, evidence

- Handoff: Reproduce pointer flicker at control edges. Keep the hit area stable when the visual hover effect moves.
- Source pages: UC 22, UC 23.
- Evidence: Hit area extended under the tool and card buttons; 40 frames at the bottom edge, 0 hover flips.
- Owner's words (UC 22): “Also thers sometimes a bug when u put mouse on abutton on a certain angle it stars liek twitching like toglgign and toggling violently. For the Compare Alert Share Report Save I asked for a save to be different thant he favoirte heart claude removed it? Save is not the sam eis the ehart favorite fvaotire is used for quick labaeling save is for long term saving in lists u know? I also asked for better options when creating a lsit like choosing an icon for it cusotmizing it a bit u know? Add my device option is still kidna broken nd not professional its kinda as big as search which makethe search bar appear less important man. And the only parts thga fit my device button is squared in a frame?”
- Owner's words (UC 23): “MSUT BE STRICTLY DONE, but new rule not button s can eb rgaphtie and have grye text they look ugly use other kinds like yellow and tgaphtie text”

### A52 · “limit and minimum” · Not checked

- Handoff: Give Shop a compact set of its most useful FAQs, with a styled More link for additional answers.
- Source pages: CC 52, CC 53, CC 54, CC 55.
- Evidence: No evidence gathered yet.
- Owner's words (CC 52): “brother imrpotantn request can we pls rework the current componentnes pls stdy them i raeall love them im nto aksing to change them or redesign them i just would love to make them look mroe real and 3d the lightning the shadow u know? the cartons too pls their pakciiging some are a bit broken not real edges look fold or the overall look man idk pls lets rework that btw any incell packaging the blueish ones amke sure theyre only applied to iphone incell not other icnells ebacsue the blueish rband only is for incele apple, for GX black packiging make sure its only for GX and btw GX is only for apple also okay? apple only has original, GX and incell we dont have other types for apple thats my c”
- Owner's words (CC 53): “Battery3 in stock Charging connector Flex3 in stock Charging Plate / Audio Jack / MicrophoneOn request Charging ConnectorOn request Housing Back Cover3 in stock Back Cover with camera lensOn request Back cover with chassisOn request screw setOn request penOn request Cameras Rear cameraOn request Front cameraOn request Front camera & microphoneOn request Camera lensOn request Camera lens with frameOn request Audio & sensors Earpiece SpeakerOn request Buzzer & SpeakerOn request EarphoneOn request MicrophoneOn request Sensor and EarphoneOn request Flex & small parts SIM tray2 in stock SIM reader & microSD cardOn request Fingerprint readerOn request Volume flexOn request flex power (on) + volume”

### A53 · “show all prices” · Not checked

- Handoff: Make the all-prices setting visible in the currency picker and check that opting out changes only the current item.
- Source pages: CC 47.
- Evidence: No evidence gathered yet.
- Owner's words (CC 47): “Also brothe ri was thinking since this website and alte app will be acceseed by custoemrs acorss many different regions why not have a note under price shown of each product ina anice and proffesional and clear way not crowded way stating like idk pricesa re shown in Emarati AED, not tax…. then like change currency option there soemwhere, because custoimers may not realize whrre thesettigns are on the first try and may therefore just not found the prices always showing in AED helpful u know? lets stick to olalrs AED and Euros for now with live conversaion rates is that possible? and like how will u open option to change currency a pop up liek amsoom a small side list picker or whats the best”

### A54 · “then the dateu know” · Not done

- Handoff: Define automatic list names with a date and a collision-safe sequence when the visitor skips naming.
- Source pages: CC 47.
- Evidence: Automatic list name with date not built.
- Owner's words (CC 47): “Also brothe ri was thinking since this website and alte app will be acceseed by custoemrs acorss many different regions why not have a note under price shown of each product ina anice and proffesional and clear way not crowded way stating like idk pricesa re shown in Emarati AED, not tax…. then like change currency option there soemwhere, because custoimers may not realize whrre thesettigns are on the first try and may therefore just not found the prices always showing in AED helpful u know? lets stick to olalrs AED and Euros for now with live conversaion rates is that possible? and like how will u open option to change currency a pop up liek amsoom a small side list picker or whats the best”

### A55 · “shows whatsapp and wechat” · Partly done

- Handoff: Give email and Website chat equal discoverability in the Send panel. Check ordered provider presentation and social sharing consistency.
- Source pages: CC 48, CC 49, CC 50.
- Evidence: Report shows all four channels equally. Share sheet not re-checked.
- Owner's words (CC 48): “For the send button and option its the same comment i ahd previously for the options that also opent he preview pop up, we ene dto stick to one consistent look pls liek the one for whatsapp wechat email etc and the rpeview system message ur message u know? but hrother yea here it's kinda broken man, the way the options show and stuff theyure not like the classical style were sticking to u know? also it only shows whatsapp and wechat as options emails and idkw aht the other is is like bellow thats not how we do this?? and eya look hwo its broken the tags and eveythign i dont liek this at all, also i asked before make the message the system messag propeer idk make it say something like “hey lo”

### A56 · “love the new otpions” · Not checked

- Handoff: Preserve useful new toolbar controls while adjusting density and empty space.
- Source pages: UC 19, UC 20.
- Evidence: No evidence gathered yet.
- Owner's words (UC 19): “For the part above the products being shown its kinda empty in a way love the new otpions but is there something esle that may be ended? Also the sort thing is boeing higlighgted too boldly ina way look at it, btw i saod this before but i dotn like the graphite and yellow text buttons they look cheap. The scrollbars are still kinda meh theyre so sharp interms oif edges not matching the websites look u know? Also theres stillt eh weird useless scroll thing where the DescriptionSpecificationsManufacturerWarranty & qualityReviews · 181 is. Also on the right side when u open one of the products it shows the abr one for the website eone for th eproduct pop up idk can we had the website one adn ke”
- Owner's words (UC 20): “that hey only use this if u wanna scroll in website close the product being shown ”

### A57 · “Compare Alert Share Report Save” · Checked

- Handoff: Verify each action is visible and functional in product detail after Favorite and Save are separated.
- Source pages: UC 22, UC 23.
- Evidence: Compare, Alert, Share, Report, Save all visible in product detail (prod / sv images). Each action not exercised.
- Owner's words (UC 22): “Also thers sometimes a bug when u put mouse on abutton on a certain angle it stars liek twitching like toglgign and toggling violently. For the Compare Alert Share Report Save I asked for a save to be different thant he favoirte heart claude removed it? Save is not the sam eis the ehart favorite fvaotire is used for quick labaeling save is for long term saving in lists u know? I also asked for better options when creating a lsit like choosing an icon for it cusotmizing it a bit u know? Add my device option is still kidna broken nd not professional its kinda as big as search which makethe search bar appear less important man. And the only parts thga fit my device button is squared in a frame?”
- Owner's words (UC 23): “MSUT BE STRICTLY DONE, but new rule not button s can eb rgaphtie and have grye text they look ugly use other kinds like yellow and tgaphtie text”

### A58 · “rework the current componentnes” · Not checked

- Handoff: Preserve recognizable component designs while improving 3D depth, lighting, shadows, carton edges and folds.
- Source pages: CC 52. **Excerpt located in** CC 52.
- Evidence: No evidence gathered yet.
- Owner's words (CC 52): “brother imrpotantn request can we pls rework the current componentnes pls stdy them i raeall love them im nto aksing to change them or redesign them i just would love to make them look mroe real and 3d the lightning the shadow u know? the cartons too pls their pakciiging some are a bit broken not real edges look fold or the overall look man idk pls lets rework that btw any incell packaging the blueish ones amke sure theyre only applied to iphone incell not other icnells ebacsue the blueish rband only is for incele apple, for GX black packiging make sure its only for GX and btw GX is only for apple also okay? apple only has original, GX and incell we dont have other types for apple thats my c”

### A59 · “only applied to iphone incell” · Not checked

- Handoff: Blue Incell cartons are iPhone-only. Black GX cartons are GX-only, and GX is Apple-only. Record the stated Apple screen assortment as Original, GX and Incell. Keep GX, Service Pack and Incell screen-only. Verify against approved inventory before publishing claims.
- Source pages: CC 52. **Excerpt located in** CC 52.
- Evidence: No evidence gathered yet.
- Owner's words (CC 52): “brother imrpotantn request can we pls rework the current componentnes pls stdy them i raeall love them im nto aksing to change them or redesign them i just would love to make them look mroe real and 3d the lightning the shadow u know? the cartons too pls their pakciiging some are a bit broken not real edges look fold or the overall look man idk pls lets rework that btw any incell packaging the blueish ones amke sure theyre only applied to iphone incell not other icnells ebacsue the blueish rband only is for incele apple, for GX black packiging make sure its only for GX and btw GX is only for apple also okay? apple only has original, GX and incell we dont have other types for apple thats my c”

### A60 · “we have far mroe” · Not checked

- Handoff: Display: full screen, full screen with frame, touch glass, tempered glass, screen protector. Power: battery, charging connector flex, charging plate/audio jack/microphone, charging connector. Housing: back cover, back cover with camera lens, back cover with chassis, screw set, pen. Cameras: rear, front, front with microphone, lens, lens with frame. Audio/sensors: earpiece speaker, buzzer/speaker, earphone, microphone, sensor/earphone. Flex/small parts: SIM tray, SIM reader/microSD, fingerprint reader, volume flex, power/volume flex, LCD bridge flex. Preserve stock vs on-request distinctions as
- Source pages: CC 52, CC 53. **Excerpt located in** CC 52.
- Evidence: No evidence gathered yet.
- Owner's words (CC 52): “brother imrpotantn request can we pls rework the current componentnes pls stdy them i raeall love them im nto aksing to change them or redesign them i just would love to make them look mroe real and 3d the lightning the shadow u know? the cartons too pls their pakciiging some are a bit broken not real edges look fold or the overall look man idk pls lets rework that btw any incell packaging the blueish ones amke sure theyre only applied to iphone incell not other icnells ebacsue the blueish rband only is for incele apple, for GX black packiging make sure its only for GX and btw GX is only for apple also okay? apple only has original, GX and incell we dont have other types for apple thats my c”
- Owner's words (CC 53): “Battery3 in stock Charging connector Flex3 in stock Charging Plate / Audio Jack / MicrophoneOn request Charging ConnectorOn request Housing Back Cover3 in stock Back Cover with camera lensOn request Back cover with chassisOn request screw setOn request penOn request Cameras Rear cameraOn request Front cameraOn request Front camera & microphoneOn request Camera lensOn request Camera lens with frameOn request Audio & sensors Earpiece SpeakerOn request Buzzer & SpeakerOn request EarphoneOn request MicrophoneOn request Sensor and EarphoneOn request Flex & small parts SIM tray2 in stock SIM reader & microSD cardOn request Fingerprint readerOn request Volume flexOn request flex power (on) + volume”

### A61 · “remove logic boards” · Not checked

- Handoff: Replace overly generic grouping where helpful, remove whole logic boards, give accessories such as screen protectors and future covers their own family, and propagate changes through navigation, site sections and ads.
- Source pages: CC 53. **Excerpt located in** CC 53.
- Evidence: No evidence gathered yet.
- Owner's words (CC 53): “Battery3 in stock Charging connector Flex3 in stock Charging Plate / Audio Jack / MicrophoneOn request Charging ConnectorOn request Housing Back Cover3 in stock Back Cover with camera lensOn request Back cover with chassisOn request screw setOn request penOn request Cameras Rear cameraOn request Front cameraOn request Front camera & microphoneOn request Camera lensOn request Camera lens with frameOn request Audio & sensors Earpiece SpeakerOn request Buzzer & SpeakerOn request EarphoneOn request MicrophoneOn request Sensor and EarphoneOn request Flex & small parts SIM tray2 in stock SIM reader & microSD cardOn request Fingerprint readerOn request Volume flexOn request flex power (on) + volume”

### A62 · “3-4 iagtes” · Not checked

- Handoff: Create realistic parts and cartons, with family representative and item-specific imagery, 3–4 front/back and other product angles, and evaluate model or generation variations. Refresh packaging branding. Replace sample labels with researched real information.
- Source pages: CC 53, CC 54. **Excerpt located in** CC 53.
- Evidence: No evidence gathered yet.
- Owner's words (CC 53): “Battery3 in stock Charging connector Flex3 in stock Charging Plate / Audio Jack / MicrophoneOn request Charging ConnectorOn request Housing Back Cover3 in stock Back Cover with camera lensOn request Back cover with chassisOn request screw setOn request penOn request Cameras Rear cameraOn request Front cameraOn request Front camera & microphoneOn request Camera lensOn request Camera lens with frameOn request Audio & sensors Earpiece SpeakerOn request Buzzer & SpeakerOn request EarphoneOn request MicrophoneOn request Sensor and EarphoneOn request Flex & small parts SIM tray2 in stock SIM reader & microSD cardOn request Fingerprint readerOn request Volume flexOn request flex power (on) + volume”
- Owner's words (CC 54): “much work? idk pls tell me, speaking fo this can we imnrpove packaging of sam electronics and make it more professional the bold techy look clean yes but cooler and more professional not like now dude what the hells going on with teardown i just noticed this: the hell is this organiation and build man? this is horrible and confusing as hell al those weird coplors no no dude the hell, also i already said this before light must be default not dark mdoe so why when i click on find my part do i get it in dark?? i like the when clicked find my part its clearer to naviagten through this quick drop needs fixing man??? but chekc both they need ot be easy and quick and easy to use Then what the hell ”

### A63 · “light must be default” · Checked

- Handoff: Keep Find My Part light by default and separately review the full finder and quick dropdown for usability and speed. See B5.
- Source pages: CC 54. **Excerpt located in** CC 54.
- Evidence: Finder light by default, dropdown light by CSS gate. Speed not reviewed.
- Owner's words (CC 54): “much work? idk pls tell me, speaking fo this can we imnrpove packaging of sam electronics and make it more professional the bold techy look clean yes but cooler and more professional not like now dude what the hells going on with teardown i just noticed this: the hell is this organiation and build man? this is horrible and confusing as hell al those weird coplors no no dude the hell, also i already said this before light must be default not dark mdoe so why when i click on find my part do i get it in dark?? i like the when clicked find my part its clearer to naviagten through this quick drop needs fixing man??? but chekc both they need ot be easy and quick and easy to use Then what the hell ”

### A64 · “a different colro family” · Not checked

- Handoff: Define distinct, professional palettes for qualities and manufacturers. Use A40 and the updated PDF’s improvement note as the review baseline.
- Source pages: CC 55. **Excerpt located in** CC 55.
- Evidence: No evidence gathered yet.
- Owner's words (CC 55): “in shop brother, the tags we set for each like qualities and manufacturer great idea, but i feel the colors are a bit weirdly planend like i wanna set a rule maybe for the qualities we use a cerain code of colros liike lets use this shade of different colros idk tho should we stick to different colors like maybe storng green, strong red, strong orang, or how should we do this? stick to specific colros that are more professional maybe? idk man, then the diea htya for the other ones tht we use a different colro family so we dont repeat same colors or maybe idk ocmepltly different colorrs but again how should we set the rules here? i feel we need to plan this not assign”

## Speed & Performance, measured 8 Dec (laptop swiftshader, local production build, decoded sizes, cold cache)
| Page | Viewport | Requests | JS | CSS | Images | Fonts | First paint |
|---|---|---|---|---|---|---|---|
| Home | 1440x900 | 195 | 2,574 KB | 1,363 KB | 1,639 KB | 226 KB | 1,028 ms |
| Home | 390x844, 2x | 185 | 1,839 KB | 1,363 KB | 1,627 KB | 226 KB | 936 ms |
| Shop | 1440x900 | 123 | 1,558 KB | 1,363 KB | 896 KB | 143 KB | 816 ms |
| Shop | 390x844, 2x | 115 | 1,558 KB | 1,363 KB | 828 KB | 143 KB | 364 ms |
Already in place (read in code, not changed): Home body loaded with next/dynamic ssr:false; WebGL pixel ratio capped (se-3d 1.5, teardown 1.25, finale/rig 1.5 on touch); phone loads about 735 KB less JS than the laptop. Largest single files are 228 KB (JS) and 207 KB (CSS); no oversized image. NOT done: CSS is one 1.36 MB (decoded) bundle on every page: splitting it is a visual-risk change, so it was not touched without your say-so. No before/after yet because nothing was changed; Vercel's compressed transfer sizes were not measured here.
