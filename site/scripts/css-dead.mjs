// Removes style rules that can never match: every selector in the rule needs a class name that appears nowhere in the code.
// A class counts as alive when it is a whole word in any source or public text file, or when code builds it from a prefix ('g-' + grade).
// node scripts/css-dead.mjs        only counts
// node scripts/css-dead.mjs --write  removes them
import fs from 'node:fs'; import path from 'node:path'; import postcss from 'postcss';
const walk = (d, ok, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/node_modules|\.next/.test(p)) walk(p, ok, out); } else if (ok(p)) out.push(p); } return out; };
const files = [...walk('src', (p) => /\.(tsx?|jsx?|mjs|json|html|svg)$/.test(p) && !/[\\/]i18n[\\/]/.test(p)), ...walk('public', (p) => /\.(js|json|html|svg)$/.test(p) && fs.statSync(p).size < 3e6)];
const words = new Set(), pre = new Set(), suf = new Set();
for (const f of files) { const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/-?[A-Za-z_][\w-]*/g)) words.add(m[0]);
  for (const m of s.matchAll(/([\w-]+)['"`]\s*(?:\+|\)?\s*\.concat)/g)) pre.add(m[1]);
  for (const m of s.matchAll(/([\w-]+)\$\{/g)) pre.add(m[1]);
  for (const m of s.matchAll(/\}([\w-]+)/g)) suf.add(m[1]);
  for (const m of s.matchAll(/\+\s*['"`]([\w-]+)/g)) suf.add(m[1]); }
const made = (r) => /^\d+$/.test(r) || words.has(r) || words.has(r.replace(/^-/, ''));   // the other half of a built name: a number, or a word the code knows
const memo = {}; const alive = (c) => (memo[c] ??= words.has(c) || [...Array(c.length - 1).keys()].some((i) => { const h = c.slice(0, i + 1), t = c.slice(i + 1); return (pre.has(h) && made(t)) || (t.length > 1 && suf.has(t) && made(h)); }));
// classes a selector REQUIRES: anything inside :not() :is() :where() :has() is left out, so a doubt always keeps the rule
const strip = (s) => { let o = '', d = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(') d++; if (!d) o += c; if (c === ')') d--; } return o.replace(/\[[^\]]*\]/g, ''); };
const need = (s) => [...strip(s).matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].map((m) => m[1]);
const write = process.argv.includes('--write'); let all = 0, cut = 0, rules = 0, sels = 0; const names = {};
for (const f of fs.readdirSync('src/styles').filter((x) => x.endsWith('.css'))) { const p = path.join('src/styles', f), css = fs.readFileSync(p, 'utf8'); all += css.length; const root = postcss.parse(css); let touched = false;
  root.walkRules((r) => { if (r.parent?.type === 'atrule' && /keyframes/.test(r.parent.name)) return; const keep = r.selectors.filter((s) => need(s).every(alive)); if (keep.length === r.selectors.length) return; touched = true;
    r.selectors.filter((s) => !keep.includes(s)).forEach((s) => need(s).filter((c) => !alive(c)).forEach((c) => { names[c] = (names[c] || 0) + 1; }));
    if (!keep.length) { rules++; r.remove(); } else { sels += r.selectors.length - keep.length; r.selectors = keep; } });
  root.walkAtRules(/^(media|supports|layer|container)$/, (a) => { if (a.nodes && !a.nodes.some((n) => n.type !== 'comment')) a.remove(); });
  const out = touched ? root.toString() : css; cut += css.length - out.length; if (write && touched) fs.writeFileSync(p, out); }
if (process.env.DEAD_LIST) fs.writeFileSync(process.env.DEAD_LIST, JSON.stringify(Object.keys(names)));
console.log({ files: files.length, all, cut, pct: Math.round((cut / all) * 100), rules, sels, prefixes: pre.size }); console.log(Object.entries(names).sort((a, b) => b[1] - a[1]).slice(0, 70).map(([k, v]) => k + ':' + v).join(' '));
