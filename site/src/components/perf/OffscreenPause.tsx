'use client';
import { useEffect } from 'react';

/**
 * G16: pause every CSS animation inside a section while it is more than one viewport away, and resume it
 * (from the same point) when it comes back. Sections are re-scanned as the page builds itself.
 * The hero is left running here: its reel shares a JS clock with its CSS timeline (Issue 1B rebuilds it).
 */
const SKIP = new Set(['top']);

export default function OffscreenPause() {
  useEffect(() => {
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.removeAttribute('data-se-off');
          else e.target.setAttribute('data-se-off', '');
        }
      },
      { rootMargin: '15% 0px 15% 0px' }, // owner (16 Nov: the laptop gets loud): only what is on or right next to the screen animates
    );
    const scan = () => {
      document.querySelectorAll('#dc-root section, #dc-root footer').forEach((el) => {
        if (seen.has(el) || SKIP.has(el.id) || el.parentElement?.closest('section')) return;
        seen.add(el);
        io.observe(el);
      });
    };
    scan();
    // speed (owner, 15 Dec: "think of Google… I don't want my laptop overheating"): the hero pauses too once it has
    // scrolled away (everything except the phone reel, whose CSS keeps step with its JS clock)
    let hero: HTMLElement | null = null;
    const hio = new IntersectionObserver(([e]) => { if (e.isIntersecting) e.target.removeAttribute('data-se-hoff'); else e.target.setAttribute('data-se-hoff', ''); }, { rootMargin: '10% 0px 10% 0px' });
    const hook = () => { const h = document.getElementById('top'); if (h && h !== hero) { if (hero) hio.unobserve(hero); hero = h; hio.observe(h); } };
    hook();
    const iv = window.setInterval(() => { scan(); hook(); }, 2000);
    return () => {
      window.clearInterval(iv);
      io.disconnect();
      hio.disconnect();
    };
  }, []);
  return null;
}
