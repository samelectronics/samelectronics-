// One answer for the whole site to "is the visitor busy with an open panel?". Everything that shows itself without being asked
// (achievements, slow-connection notice, hints) waits until this is false, so two pop-ups never lie on top of each other.
const PANELS = '.st-veil, .st-menu, .wc-veil, .sc2-veil, .st-offer2, .pv-veil, .se-net-veil, .fp-scrim, .dp-veil, .sgp-veil, .sn2, .cx2, .st-walk, .ckn, .nb-list, .lgm, .se-itp, .cdr-x, .se-hs-list, [role="dialog"][aria-modal="true"], header [role="dialog"], .se-status:not(.shut):hover, .se-status:not(.shut):focus-within';
export function panelOpen(): boolean {
  return [...document.querySelectorAll<HTMLElement>(PANELS)].some((e) => {
    const r = e.getBoundingClientRect(), c = getComputedStyle(e);
    return r.width > 4 && r.height > 4 && r.right > 4 && r.left < innerWidth - 4 && r.bottom > 0 && r.top < innerHeight && c.visibility !== 'hidden' && +c.opacity > 0.05;
  });
}
