'use client';
// R16 (owner, doc 1 §B): "dust needs to be revived, it is dead now, barely visible: there must be circles in the background at
// different fade spots, moving like dust" and "the blurred moving yellow circles aren't like the shop headers', they barely move".
// One canvas behind the phone: three depths of dust motes drifting up and sideways and twinkling, and nine soft yellow lights
// that drift visibly (about 20 to 40 px a second) and breathe, the same family as the shop header's. It only draws while the
// section is on screen and stands still for reduced motion.
import { useEffect, useRef } from 'react';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export default function TdAtmosphere({ gated = false, dustOnly = false }: { gated?: boolean; dustOnly?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return; const ctx = cv.getContext('2d'); if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; const rtl = document.documentElement.dir === 'rtl'; let W = 0, H = 0, raf = 0, vis = false, t0 = 0;
    const size = () => { const d = Math.min(matchMedia('(pointer:coarse)').matches ? 1.5 : 2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; W = w; H = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); };
    const ro = new ResizeObserver(size); ro.observe(cv); size();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw); if (!vis || !W || (window as unknown as { __seFast?: boolean }).__seFast) return; if (!t0) t0 = now; const t = reduce ? 0 : (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'screen';
      // H.2.5b (owner UC9: the yellow circles must not appear before the final call; the dust turns into them there): in the
      // Teardown the soft lights and circles follow the phone's final stand (window.__tdStand, 0 → 1, set by se-teardown-3d.js)
      const gk = dustOnly ? 0 : gated ? Math.min(1, Math.max(0, ((window as unknown as { __tdStand?: number }).__tdStand) || 0)) : 1;
      // soft lights: big, slow, clearly moving
      for (let i = 0; i < 9; i++) { const r = 60 + hash(i + 1) * 120, sp = 0.05 + hash(i + 20) * 0.07, px = (hash(i + 3) + 0.12 * Math.sin(t * sp * 2 + i) + 0.07 * Math.cos(t * sp * 1.3 + i * 2)) * W, py = (hash(i + 8) + 0.1 * Math.cos(t * sp * 1.7 + i) + 0.06 * Math.sin(t * sp + i * 3)) * H, br = 0.8 + 0.2 * Math.sin(t * 0.6 + i), a = (0.2 + hash(i + 40) * 0.24) * 2 * br * (1 - 0.55 * Math.max(0, 1 - Math.abs((rtl ? W - px : px) / W - 0.25) / 0.25)); // R43: a hot core and a clean brand yellow like the Shop header's (they had turned flat and brown); calmer behind the words
        const g = ctx.createRadialGradient(px, py, 0, px, py, r * br); g.addColorStop(0, 'rgba(255,218,92,' + a * gk + ')'); g.addColorStop(0.16, 'rgba(250,200,52,' + a * 0.72 * gk + ')'); g.addColorStop(0.5, 'rgba(247,196,46,' + a * 0.24 * gk + ')'); g.addColorStop(1, 'rgba(247,192,50,0)'); ctx.fillStyle = g; ctx.fillRect(px - r * 1.1, py - r * 1.1, r * 2.2, r * 2.2); }
      // dust: three depths; the near ones are bigger, brighter and quicker
      // Nov (doc 4: "the dust looks too shiny, not what we wanted"): real floating dust is dull and soft. Warm grey-gold motes (never white,
      // no twinkling), three depths: far ones tiny and faint, middle ones soft, near ones large, very faint and out of focus (feathered discs).
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 120; i++) { const z = i % 3, sp = 4 + z * 6 + hash(i + 70) * 5,
        x = (((hash(i) * W + Math.sin(t * 0.22 + i) * 12 * (z + 1) + Math.sin(t * 0.07 + i * 3) * 20 + t * (2 + z * 1.5)) % W) + W) % W,
        y = (((hash(i + 500) * H - t * sp) % H) + H) % H, r = z === 0 ? 0.7 + hash(i + 5) * 0.5 : z === 1 ? 1.4 + hash(i + 5) * 1.2 : 5 + hash(i + 5) * 6,
        al = z === 0 ? 1 : z === 1 ? 0.72 : 0.26, soft = z === 2 ? 1 : z === 1 ? 0.55 : 0.2;
        const g = ctx.createRadialGradient(x, y, r * (1 - soft) * 0.4, x, y, r); g.addColorStop(0, 'rgba(205,208,214,' + al + ')'); g.addColorStop(1, 'rgba(205,208,214,0)');
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
      // end of home p.10: "dust needs to be revived, those circles must be there in the background at different fade spots, moving like dust":
      // soft out-of-focus rings and discs, each breathing in and out on its own clock (so every one sits at a different fade level), drifting up and sideways
      ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 16; i++) { const r = 12 + hash(i + 300) * 40, per = 5 + hash(i + 310) * 7, ph = hash(i + 320) * 6.283, br = 0.5 + 0.5 * Math.sin(t * 6.283 / per + ph),
        x = (((hash(i + 330) * W + Math.sin(t * 0.15 + i) * 26 + t * (3 + hash(i + 340) * 4)) % W) + W) % W, y = (((hash(i + 350) * H - t * (5 + hash(i + 360) * 9)) % H) + H) % H, a = br * (0.05 + hash(i + 370) * 0.09) * 2 * gk; if (a < 0.003) continue;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(252,204,58,' + a * 0.7 + ')'); g.addColorStop(0.55, 'rgba(252,204,58,' + a * 0.4 + ')'); g.addColorStop(1, 'rgba(252,204,58,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); } // soft discs, no outline (UC3: no cheap outlines on glows)
    };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting && !document.hidden; }, { threshold: 0.05 }); io.observe(cv); raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.5 /* drawn at double strength: very weak yellow rounds to orange */, pointerEvents: 'none' }} />;
}
