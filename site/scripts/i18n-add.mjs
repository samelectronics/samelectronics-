#!/usr/bin/env node
/**
 * Adds new site texts to every language dictionary in one go (owner rule: every new visible text in all languages).
 *   node scripts/i18n-add.mjs path/to/strings.json
 * strings.json: { "English text": { "ar": "…", "es": "…", … } }. The entry is inserted before the last "};" of
 * src/i18n/<lang>.ts (the main dictionary in every file). A key that already exists in a file is left alone.
 * Prints the languages a string is missing from, so nothing ships half-translated.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LANGS = ['ar', 'es', 'fr', 'fa', 'ru', 'hi', 'ur', 'tl', 'ml', 'ca', 'de', 'it', 'pt', 'ro', 'zh', 'gl', 'eu', 'sw', 'am', 'ha', 'yo', 'om', 'ig'];
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'i18n');
const src = process.argv[2];
if (!src) { console.error('usage: node scripts/i18n-add.mjs strings.json'); process.exit(1); }
const add = JSON.parse(fs.readFileSync(src, 'utf8'));
let missing = 0;
for (const lang of LANGS) {
  const file = path.join(dir, lang + '.ts');
  let txt = fs.readFileSync(file, 'utf8');
  const lines = [];
  for (const [en, tr] of Object.entries(add)) {
    const v = tr[lang];
    if (!v) { console.warn(`missing ${lang}: ${en}`); missing++; continue; }
    if (txt.includes(JSON.stringify(en) + ':') || txt.includes(`'${en.replace(/'/g, "\\'")}':`)) continue;
    lines.push(`  ${JSON.stringify(en)}: ${JSON.stringify(v)},`);
  }
  if (!lines.length) continue;
  const at = txt.lastIndexOf('\n};');
  if (at < 0) { console.error('no dictionary end in ' + file); process.exit(1); }
  txt = txt.slice(0, at) + '\n' + lines.join('\n') + txt.slice(at);
  fs.writeFileSync(file, txt);
  console.log(`${lang}: +${lines.length}`);
}
if (missing) { console.error(`${missing} translation(s) missing`); process.exit(2); }
