'use client';
// R16 (owner, doc 1 §B): "dust needs to be revived, it is dead now, barely visible: there must be circles in the background at
// different fade spots, moving like dust" and "the blurred moving yellow circles aren't like the shop headers', they barely move".
// One canvas behind the phone: three depths of dust motes drifting up and sideways and twinkling, and nine soft yellow lights
// that drift visibly (about 20 to 40 px a second) and breathe, the same family as the shop header's. It only draws while the
// section is on screen and stands still for reduced motion.
import { useEffect, useRef } from 'react';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export default function TdAtmosphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return; const ctx = cv.getContext('2d'); if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; let W = 0, H = 0, raf = 0, vis = false, t0 = 0;
    const size = () => { const d = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; W = w; H = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); };
    const ro = new ResizeObserver(size); ro.observe(cv); size();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw); if (!vis || !W) return; if (!t0) t0 = now; const t = reduce ? 0 : (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'screen';
      // soft lights: big, slow, clearly moving
      for (let i = 0; i < 9; i++) { const r = 60 + hash(i + 1) * 120, sp = 0.05 + hash(i + 20) * 0.07, px = (hash(i + 3) + 0.12 * Math.sin(t * sp * 2 + i) + 0.07 * Math.cos(t * sp * 1.3 + i * 2)) * W, py = (hash(i + 8) + 0.1 * Math.cos(t * sp * 1.7 + i) + 0.06 * Math.sin(t * sp + i * 3)) * H, br = 0.8 + 0.2 * Math.sin(t * 0.6 + i), a = (0.1 + hash(i + 40) * 0.11) * br;
        const g = ctx.createRadialGradient(px, py, 0, px, py, r * br); g.addColorStop(0, 'rgba(255,210,100,' + a + ')'); g.addColorStop(0.5, 'rgba(247,192,50,' + a * 0.4 + ')'); g.addColorStop(1, 'rgba(247,192,50,0)'); ctx.fillStyle = g; ctx.fillRect(px - r * 1.1, py - r * 1.1, r * 2.2, r * 2.2); }
      // dust: three depths; the near ones are bigger, brighter and quicker
      for (let i = 0; i < 90; i++) { const z = i % 3, sp = 6 + z * 9 + hash(i + 70) * 6, x = (((hash(i) * W + Math.sin(t * 0.3 + i) * 14 * (z + 1) + t * (3 + z * 2)) % W) + W) % W, y = (((hash(i + 500) * H - t * sp) % H) + H) % H, tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + hash(i + 9)) + i)), r = 0.6 + z * 0.7 + hash(i + 5) * 0.5;
        ctx.fillStyle = (i % 4 ? 'rgba(255,236,190,' : 'rgba(255,255,255,') + (0.22 + z * 0.16) * tw + ')'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); if (z === 2) { const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5); g.addColorStop(0, 'rgba(255,226,150,' + 0.18 * tw + ')'); g.addColorStop(1, 'rgba(255,226,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); } }
    };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting && !document.hidden; }, { threshold: 0.05 }); io.observe(cv); raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />;
}
