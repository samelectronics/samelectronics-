// writes scripts/productshot/latest.json: each brand's newest phone, tablet and watch, from the same automatic picker the site uses
//   cd site && npx tsx scripts/productshot/latest.mjs
import fs from 'node:fs';
import { LATEST } from '../../src/components/shop/ModelPhoto';
fs.writeFileSync(new URL('./latest.json', import.meta.url), JSON.stringify(LATEST, null, 1) + '\n');
console.log(Object.keys(LATEST).length, 'brands');
