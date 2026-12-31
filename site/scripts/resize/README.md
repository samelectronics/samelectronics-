# Resize audit (R32)

The upright tablet / phone sizes are generated from the laptop, not typed by hand.

1. Start the site on port 3100 (`npm run build && npx next start -p 3100`).
2. Measure each page and pop-up (laptop 1440 vs iPad portrait vs iPhone portrait):
   `RS_OUT=/tmp/rs node audit.mjs / /tmp/rs/aud-home.json` · `node audit.mjs /shop /tmp/rs/aud-shop.json`
   pop-ups: `node audit.mjs / /tmp/rs/aud-pop-whatsapp.json whatsapp` (also wechat, fmp, menu, offline; `product` on /shop)
3. `RS_OUT=/tmp/rs python3 gen.py` writes `src/styles/resize-gen.css`: every text style = laptop px x S (`--rs`: tablet .8,
   phone .75), never under 11px unless smaller on the laptop; buttons: padding and corners x S, height x S but at least 40px.
4. Run the audit again: "off-rule tab 0 phone 0" means every text follows the rule.

The fixed rules (bar, hero, notices) live in `src/styles/resize.css`.
