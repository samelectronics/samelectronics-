#!/usr/bin/env node
/** The Shop pieces for the "customize" and "add your phone" scenes, cut from the full-screen Shop photographs in
 *  public/assets/film/<lang>/{dev1,dev2,cz0,cz1,cz2}.webp.  cd site && node scripts/film/cut.mjs */
import { execFileSync } from 'node:child_process';
for (const l of ['en', 'ar']) {
  const d = `public/assets/film/${l}`, A = l === 'ar' ? [640, 25] : [26, 641], P = l === 'ar' ? [56, 431] : [391, 421];
  const cut = (src, name, g) => { const c = ['-crop', g, '+repage']; for (const [k, s] of [['', 100], ['-m', 55], ['-s', 30]]) execFileSync('convert', [`${d}/${src}.webp`, ...c, '-filter', 'Lanczos', '-resize', s + '%', '-quality', '90', `${d}/p-${name}${k}.webp`]); };
  [[0, 515], [1, 515], [0, 646], [1, 646]].forEach(([c, y], i) => cut('dev2', 'dev' + i, `579x128+${A[c]}+${y + 2}`));
  cut('dev1', 'dev1o', `579x122+${A[1]}+523`);
  [0, 1, 2].forEach((i) => cut('cz' + i, 'cz' + i, `800x822+${P[0]}+${P[1]}`));
}
