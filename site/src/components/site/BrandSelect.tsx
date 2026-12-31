'use client';
/**
 * R16 · rule 8 (owner: "all buttons, dropdowns or options must show a customised picker with the same sizes and animation no matter what,
 * not a weird greyish Google thing"; the Sort list showed two frames and the system look).
 *
 * Every plain <select> on the public site now opens OUR list: a graphite panel with a thin yellow edge, rounded rows, the current
 * choice marked in yellow with a tick, keyboard (arrows, Enter, Esc, type to jump), a soft open animation, placed under the field (above it
 * when there is no room) and never past the screen. Nothing in the pages changes: the native <select> stays the source of truth; we only
 * intercept the press that would open the system list, then set its value and fire its own `change` event so every handler still runs.
 * The staff area keeps its native lists.
 */
import { useEffect } from 'react';
import { play } from '@/lib/sound';

export default function BrandSelect() {
  useEffect(() => {
    if (location.pathname.startsWith('/staff')) return;
    let pop: HTMLDivElement | null = null, cur: HTMLSelectElement | null = null, idx = -1, typed = '', typedAt = 0;
    const close = (focus = true) => { if (pop) { pop.remove(); pop = null; } if (cur && focus) { try { cur.focus({ preventScroll: true }); } catch { /* */ } } cur?.removeAttribute('data-se-open'); cur = null; idx = -1; };
    const pick = (i: number) => {
      const s = cur; if (!s) return; const o = s.options[i]; if (!o || o.disabled) return;
      if (s.selectedIndex !== i) { s.selectedIndex = i; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); }
      play('tab'); close();
    };
    const paint = () => { if (!pop) return; pop.querySelectorAll<HTMLElement>('.se-sel-o').forEach((el, k) => { el.classList.toggle('se-hi', k === idx); }); const h = pop.querySelector<HTMLElement>('.se-sel-o.se-hi'); h?.scrollIntoView({ block: 'nearest' }); };
    const open = (s: HTMLSelectElement) => {
      close(false); cur = s; s.setAttribute('data-se-open', '1'); idx = Math.max(0, s.selectedIndex);
      const r = s.getBoundingClientRect(), rtl = getComputedStyle(s).direction === 'rtl';
      pop = document.createElement('div'); pop.className = 'se-sel-pop'; pop.setAttribute('role', 'listbox'); pop.setAttribute('data-no-i18n', '');
      Array.from(s.options).forEach((o, i) => {
        const row = document.createElement('div'); row.className = 'se-sel-o' + (i === s.selectedIndex ? ' se-on' : '') + (o.disabled ? ' se-off' : ''); row.setAttribute('role', 'option'); row.setAttribute('aria-selected', String(i === s.selectedIndex));
        row.innerHTML = '<span class="se-sel-t"></span><svg class="se-sel-ck" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
        (row.querySelector('.se-sel-t') as HTMLElement).textContent = o.textContent || o.value;
        row.addEventListener('pointerenter', () => { idx = i; paint(); }); row.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); }); row.addEventListener('click', () => pick(i));
        pop!.appendChild(row);
      });
      document.body.appendChild(pop);
      const vw = innerWidth, vh = innerHeight, w = Math.max(r.width, 180), ph = Math.min(pop.scrollHeight, 300), below = vh - r.bottom - 12, up = below < ph && r.top > below;
      pop.style.minWidth = w + 'px'; pop.style.maxHeight = Math.min(300, Math.max(140, up ? r.top - 16 : below)) + 'px';
      const left = Math.max(10, Math.min(vw - pop.offsetWidth - 10, rtl ? r.right - pop.offsetWidth : r.left));
      pop.style.left = left + 'px'; pop.style[up ? 'bottom' : 'top'] = up ? (vh - r.top + 8) + 'px' : (r.bottom + 8) + 'px'; if (up) pop.classList.add('se-up');
      requestAnimationFrame(() => pop?.classList.add('se-in')); paint(); play('open');
    };
    const isOurs = (t: EventTarget | null): HTMLSelectElement | null => { const s = (t as Element | null)?.closest?.('select') as HTMLSelectElement | null; return s && !s.multiple && s.size <= 1 && !s.disabled && !s.hasAttribute('data-native') && !s.closest('[data-native]') ? s : null; };
    const down = (e: PointerEvent | MouseEvent) => { const s = isOurs(e.target); if (!s) { if (pop && !(e.target as Element).closest?.('.se-sel-pop')) close(false); return; } e.preventDefault(); e.stopPropagation(); if (cur === s) close(); else open(s); };
    const key = (e: KeyboardEvent) => {
      if (pop && cur) {
        const n = cur.options.length;
        if (e.key === 'Escape') { e.preventDefault(); close(); return; }
        if (e.key === 'ArrowDown') { e.preventDefault(); do { idx = (idx + 1) % n; } while (cur.options[idx].disabled && idx < n - 1); paint(); return; }
        if (e.key === 'ArrowUp') { e.preventDefault(); do { idx = (idx - 1 + n) % n; } while (cur.options[idx].disabled && idx > 0); paint(); return; }
        if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); idx = e.key === 'Home' ? 0 : n - 1; paint(); return; }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(idx); return; }
        if (e.key.length === 1) { const now = Date.now(); typed = now - typedAt > 700 ? e.key.toLowerCase() : typed + e.key.toLowerCase(); typedAt = now; const f = Array.from(cur.options).findIndex((o) => (o.textContent || '').trim().toLowerCase().startsWith(typed)); if (f >= 0) { idx = f; paint(); } return; }
        return;
      }
      const s = isOurs(e.target); if (s && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ' || (e.altKey && e.key === 'ArrowDown'))) { e.preventDefault(); open(s); }
    };
    const away = () => close(false);
    document.addEventListener('pointerdown', down as EventListener, true); document.addEventListener('mousedown', ((e: MouseEvent) => { if (isOurs(e.target)) { e.preventDefault(); } }) as EventListener, true);
    document.addEventListener('keydown', key, true); window.addEventListener('resize', away); window.addEventListener('scroll', away, { passive: true, capture: true });
    return () => { document.removeEventListener('pointerdown', down as EventListener, true); document.removeEventListener('keydown', key, true); window.removeEventListener('resize', away); window.removeEventListener('scroll', away, true); close(false); };
  }, []);
  return null;
}
