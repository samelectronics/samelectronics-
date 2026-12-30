/* What is open on the page, written as classes on <html>.
   The styles used to ask this with page-wide :has() rules. The browser then re-checked the whole page each time a digit of a clock or
   a ticker changed, which was close to half of Home's constant work. Now it is asked at most a few times a second, and written only when it changed. */
const Q: [string, string][] = [
  ['se-o-dlg', '[role="dialog"][aria-modal="true"]'],
  ['se-o-pv', '.pv-veil'],
  ['se-o-fps', '.fp-scrim'],
  ['se-o-medal', '.mdt3-dock'],
  ['se-o-draw', 'aside[data-drawer], .cz-veil, .wc-veil, .ct-veil, [role="dialog"][aria-modal="true"]'],
  ['se-o-shop', '.shop-hd'],
  ['se-o-busy', '.se-status:not(.shut):hover, .se-status:not(.shut):focus-within, .nb-list, .lgm, .cdr-x, [role="dialog"][aria-modal="true"]:not(.lvs-veil)'],
]
let on = false
export function startOpenFlags() {
  if (on || typeof document === 'undefined') return
  on = true
  const h = document.documentElement
  let t = 0
  const run = () => { t = 0; for (const [c, q] of Q) { const v = !!document.querySelector(q); if (h.classList.contains(c) !== v) h.classList.toggle(c, v) } }
  const ask = () => { if (!t) t = window.setTimeout(run, 60) }
  /* only elements coming or going matter, never a changed text */
  new MutationObserver((l) => { for (const m of l) { for (const n of m.addedNodes) if (n.nodeType === 1) return ask(); for (const n of m.removedNodes) if (n.nodeType === 1) return ask() } }).observe(document.body, { childList: true, subtree: true })
  new MutationObserver(ask).observe(document.body, { attributes: true, attributeFilter: ['aria-modal', 'data-drawer'], subtree: true })
  for (const e of ['pointerover', 'focusin', 'focusout', 'click']) document.addEventListener(e, ask, { passive: true, capture: true })
  run()
}
