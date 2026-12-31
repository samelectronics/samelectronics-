'use client';
// R9 (owner: "in French, Russian and Spanish some text runs out of its box"): the translations are kept short, and this is
// the safety net. In every language other than English and Arabic, a label that still overflows its box (buttons, tabs,
// chips, headings) gets its text scaled down just enough to fit, never below 78%. Only what is on screen is checked, after
// a language change, a resize, or when scrolling stops.
import { useEffect } from 'react';

// R10 B11: big titles (h1, h2) are never scaled; they wrap. Scaling them shrank the hero headline after a language switch.
const SEL = 'button, a, [role="tab"], [role="radio"], label, h3, h4, .sp-chip, .sp-tag';
const MIN = 0.78;
// labels that end in "…" when too long (teardown family chips, network country names): scaled down a
// little more, never wrapped (they sit in fixed bands)
const SEL2 = '#teardown a > span, #network span';
const MIN2 = 0.7;

function fit() {
  const l = document.documentElement.lang || 'en';
  // R10 B11: first undo every size set for another language (on or off screen), so nothing stays small after switching back
  document.querySelectorAll<HTMLElement>('[data-fit-l]').forEach((el) => { if (el.dataset.fitL !== l) { el.style.removeProperty('font-size'); if (el.dataset.fitWrap) { ['white-space', 'height', 'line-height', 'padding-block', 'text-align'].forEach((k) => el.style.removeProperty(k)); delete el.dataset.fitWrap; } delete el.dataset.fitL; } });
  if (l === 'en' || l === 'ar') return;
  const vh = window.innerHeight;
  const tight = new Set(document.querySelectorAll<HTMLElement>(SEL2));
  document.querySelectorAll<HTMLElement>(SEL + ', ' + SEL2).forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50 || r.width < 8) return;
    if (el.closest('.wo-tagw')) return; // grade tags size themselves; fitting them made each one taller and pushed the card's button out
    if (el.dataset.fitL === l && el.style.getPropertyValue('font-size')) return; // already fitted for this language: never shrink twice
    el.dataset.fitL = l;
    const over = el.scrollWidth - el.clientWidth;
    if (over <= 1 || el.clientWidth === 0) return;
    const cur = parseFloat(getComputedStyle(el).fontSize) || 14, k = Math.max(tight.has(el) ? MIN2 : MIN, el.clientWidth / el.scrollWidth);
    // 'important': the big call-to-action buttons take their size from !important rules, which beat a plain inline size
    el.style.setProperty('font-size', (cur * k).toFixed(2) + 'px', 'important');
    // still too long at 78% (e.g. Yoruba): the label wraps onto two lines inside its button instead of being cut
    if (!tight.has(el) && el.scrollWidth - el.clientWidth > 1) { el.dataset.fitWrap = '1'; el.style.setProperty('white-space', 'normal', 'important'); el.style.setProperty('height', 'auto', 'important'); el.style.setProperty('line-height', '1.2', 'important'); el.style.setProperty('padding-block', '8px', 'important'); el.style.setProperty('text-align', 'center', 'important'); }
  });
}

export default function FitText() {
  useEffect(() => {
    let t = 0;
    const later = (ms = 250) => { clearTimeout(t); t = window.setTimeout(fit, ms); };
    const onLang = () => later(500);
    window.addEventListener('se:lang', onLang); window.addEventListener('resize', () => later()); window.addEventListener('scroll', () => later(300), { passive: true });
    later(1200);
    return () => { clearTimeout(t); window.removeEventListener('se:lang', onLang); };
  }, []);
  return null;
}
