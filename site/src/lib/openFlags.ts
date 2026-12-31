/* What is open on the page, written as classes on <html>.
   The styles used to ask this with page-wide :has() rules. The browser then re-checked the whole page each time a digit of a clock or
   a ticker changed, which was close to half of Home's constant work. Now it is asked at most a few times a second, and written only when it changed. */
import { lockScroll } from './scrollLock'

const Q: [string, string][] = [
  ['se-o-dlg', '[role="dialog"][aria-modal="true"]'],
  ['se-o-pv', '.pv-veil'],
  ['se-o-fps', '.fp-scrim'],
  ['se-o-medal', '.mdt3-dock'],
  ['se-o-draw', 'aside[data-drawer], .fwn-veil, .wc-veil, .ct-veil, [role="dialog"][aria-modal="true"]'],
  ['se-o-shop', '.shop-hd'],
  ['se-o-busy', '.se-status:not(.shut):hover, .se-status:not(.shut):focus-within, .nb-list, .lgm, .cdr-x, [role="dialog"][aria-modal="true"]:not(.lvs-veil)'],
]
/* While a pop-up covers the whole page behind a blur, everything behind it holds still (circuits, 3D, films): nobody can see it move, and the
   pop-up gets the whole machine. It is the same switch the page uses while it flies past (window.__seFast). A pop-up that draws with that
   engine itself (a circuit or a 3D part inside) never holds. */
const HOLD = '.fp-scrim, .fm-scrim, .st-veil, .sc2-veil, .sn2-veil, .se-net-veil, .sgp-veil, .stp-veil, .shot-veil, .shs-veil, .dp-veil, .dvx-veil, .ck-veil, .kt-veil, .cv-veil, .fwn-veil, .wc-veil, .sp-veil'
const covers = () => {
  for (const e of document.querySelectorAll<HTMLElement>(HOLD)) {
    if (e.querySelector('canvas.se-gut, canvas.se-dev-gl, [data-model3d]')) continue
    const c = getComputedStyle(e)
    if (c.position !== 'fixed' || c.visibility === 'hidden' || +c.opacity < 0.05 || e.offsetWidth < innerWidth - 4 || e.offsetHeight < innerHeight - 4) continue
    if (/blur/.test(c.backdropFilter || (c as unknown as { webkitBackdropFilter?: string }).webkitBackdropFilter || '')) return true
  }
  return false
}
/* R55 (owner: "it doesn't stop you to scroll"): every pop-up that covers the whole screen holds the page behind it still, on every device.
   Boxes inside the pop-up keep scrolling. */
const blocks = () => {
  for (const e of document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"], ' + HOLD)) {
    let f: HTMLElement | null = e
    while (f && f !== document.body && getComputedStyle(f).position !== 'fixed') f = f.parentElement
    if (!f || f === document.body || f.offsetWidth < innerWidth - 20 || f.offsetHeight < innerHeight - 4) continue
    const c = getComputedStyle(f)
    if (c.visibility !== 'hidden' && c.pointerEvents !== 'none' && +c.opacity > 0.05) return true
  }
  return false
}
let on = false
export function startOpenFlags() {
  if (on || typeof document === 'undefined') return
  on = true
  const h = document.documentElement
  let t = 0, held = false, free: (() => void) | null = null
  { const w = window as unknown as { __seFast?: boolean }; let fast = !!w.__seFast; try { Object.defineProperty(w, '__seFast', { configurable: true, get: () => fast || held, set: (v: boolean) => { fast = v } }) } catch { /* the page simply keeps moving */ } }
  const run = () => { t = 0; for (const [c, q] of Q) { const v = !!document.querySelector(q); if (h.classList.contains(c) !== v) h.classList.toggle(c, v) } const v = covers(); if (v !== held) { held = v; h.classList.toggle('se-o-hold', v) } const b = blocks(); if (b && !free) { free = lockScroll(true) as () => void; h.classList.add('se-held2') } else if (!b && free) { free(); free = null; h.classList.remove('se-held2') } }
  const ask = () => { if (!t) t = window.setTimeout(run, 60) }
  /* only elements coming or going matter, never a changed text */
  new MutationObserver((l) => { for (const m of l) { for (const n of m.addedNodes) if (n.nodeType === 1) return ask(); for (const n of m.removedNodes) if (n.nodeType === 1) return ask() } }).observe(document.body, { childList: true, subtree: true })
  new MutationObserver(ask).observe(document.body, { attributes: true, attributeFilter: ['aria-modal', 'data-drawer'], subtree: true })
  for (const e of ['pointerover', 'focusin', 'focusout', 'click']) document.addEventListener(e, ask, { passive: true, capture: true })
  run()
}
