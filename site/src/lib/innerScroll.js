// @ts-nocheck
// R33 G34 (owner: "users must be able to use their touch pad to scroll; some areas still don't allow it and want you to
// use a mouse on the bar"): the page's own wheel rules (held sections, the calm window after a jump, the burst clamp,
// the teardown and showcase stages) listen on the whole window and call preventDefault. When the pointer is over a box
// that scrolls on its own (a menu, a list, a pop-up, a side-scrolling row), that box must get the scroll instead. This
// says whether a box under the event can still move the way the wheel or touchpad is pushing.
export function innerCanScroll(e) {
  const dx = e.deltaX || 0, dy = e.deltaY || 0;
  let el = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement, n = 0;
  while (el && el !== document.body && el !== document.documentElement && n++ < 25) {
    const cs = getComputedStyle(el);
    if (Math.abs(dy) >= Math.abs(dx)) {
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
      }
    } else if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) {
      const at = Math.abs(el.scrollLeft), max = el.scrollWidth - el.clientWidth, d = cs.direction === 'rtl' ? -dx : dx;
      if ((d > 0 && at < max - 1) || (d < 0 && at > 0)) return true;
    }
    if (cs.position === 'fixed') break; // a pop-up's own box is the last that can take it
    el = el.parentElement;
  }
  return false;
}
