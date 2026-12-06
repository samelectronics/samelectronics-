'use client';
// R16 (owner, doc 1 §B): "the background sound plays a weird vacuum-sucking-air, then a drum boom, and it keeps repeating: wrong.
// When the text appears and the phone goes up, ONE dramatic sound; then, when the phone turns sideways and opens, background
// music starts in the distance: not dramatic, not loud, not repeating, like the exciting mysterious heroic music you hear
// waiting in a game lobby. The slide-and-beep when a part is highlighted is awful: I want something real, as if the phone is
// moving in the air and the parts are opening."
//
// Sound design, generated live (no files), close to the old rules (follows Sounds on/off and volume, starts only after the
// visitor has touched the page, stops completely off screen):
//  · ENTRY, once: a short rising swell into a deep impact with a soft metal ring. It never repeats while the visitor stays.
//  · MUSIC, from the moment the phone opens: a quiet, distant, adventurous cue in D minor: a slow pad on four chords, a soft
//    plucked arpeggio that echoes, a low root and, every few bars, one long heroic note. No drums, no heartbeat, no swells.
//    The chords alternate between two eight-bar phrases and the arpeggio is varied each bar, so it never loops audibly.
//  · EACH STEP, real: a small latch "tick" and a low thud as the part unlocks, with a short breath of moved air. No sweep.
//  · EXIT: everything fades out over ~2.5 s when the section leaves the screen.
import { useEffect, useRef } from 'react';
import { prefs } from '@/lib/prefs';

const HZ = (n: number) => 440 * Math.pow(2, (n - 69) / 12); // MIDI note → Hz
// pseudo-random 0..1 from a number, so the texture varies bar to bar but never sounds like a loop
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export default function TdAmbience() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const host = ref.current?.closest('section'); if (!host || typeof window === 'undefined') return;
    let c: AudioContext | null = null, bus: GainNode | null = null, wet: ConvolverNode | null = null, dry: GainNode | null = null, echo: DelayNode | null = null;
    let nodes: AudioScheduledSourceNode[] = [], sched = 0, prog = 0, entered = false, musicOn = false, nextBar = 0, bar = 0;
    let inView = false, touched = false, raf = 0;
    const allowed = () => { const p = prefs().sound; return touched && p.on && p.vol > 0 && !location.pathname.startsWith('/staff'); };
    const level = () => 0.7 * Math.min(1, prefs().sound.vol * 1.7);
    const room = (ctx: AudioContext) => { const len = Math.floor(ctx.sampleRate * 2.4), b = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); } return b; };
    const noise = (ctx: AudioContext, sec: number, shape?: (x: number) => number) => { const b = ctx.createBuffer(1, Math.round(ctx.sampleRate * sec), ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (shape ? shape(i / d.length) : 1); return b; };
    const send = (g: AudioNode, w = 0.3) => { g.connect(dry!); const s = c!.createGain(); s.gain.value = w; g.connect(s); s.connect(wet!); };
    const tone = (at: number, f: number, len: number, amp: number, type: OscillatorType, attack: number, lp = 2400, wetAmt = 0.5, det = 0) => {
      if (!c) return; const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(); o.type = type; o.frequency.value = f; o.detune.value = det;
      fl.type = 'lowpass'; fl.frequency.value = lp; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(amp, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(fl); fl.connect(g); send(g, wetAmt); if (echo && wetAmt > 0.3) { const e = c.createGain(); e.gain.value = 0.35; g.connect(e); e.connect(echo); } o.start(at); o.stop(at + len + 0.05);
    };
    // ENTRY, once: a short rise into one deep impact and a soft ring
    const entry = () => { if (!c) return; const t = c.currentTime + 0.1, hit = t + 1.3;
      const n = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); n.buffer = noise(c, 1.3, (x) => Math.pow(x, 2.2)); bp.type = 'bandpass'; bp.Q.value = 0.9;
      bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(3200, hit); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32, hit - 0.03); g.gain.linearRampToValueAtTime(0.0001, hit + 0.04);
      n.connect(bp); bp.connect(g); send(g, 0.25); n.start(t);
      const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(82, hit); o.frequency.exponentialRampToValueAtTime(30, hit + 1.6); og.gain.setValueAtTime(0.0001, hit); og.gain.exponentialRampToValueAtTime(0.9, hit + 0.012); og.gain.exponentialRampToValueAtTime(0.0001, hit + 1.8);
      o.connect(og); send(og, 0.2); o.start(hit); o.stop(hit + 1.9);
      [293.66, 587.33, 880].forEach((f, i) => tone(hit, f, 2.6, 0.05 / (i + 1), 'sine', 0.01, 5000, 0.6));
    };
    // MUSIC: one bar = 4 beats at 84 bpm
    const BARLEN = (4 * 60) / 84;
    const playBar = (at: number) => {
      // Nov (doc 4: "it sounds like music; I love the background sound effects, something in the distance, not musical, relaxing, cinematic"):
      // no chords, no plucks, no melody. A bed of texture: a deep drone that breathes, a slow wash of distant air, a sub swell now and then, and
      // every few bars one far-off metallic ring (inharmonic, so it is a sound and not a note), all heavily in the distance.
      const t0 = at, rnd = (n: number) => hash(bar * 7 + n);
      // drone: root, fifth and a soft octave, so low it is felt; the filter opens and closes with the bar
      [[HZ(38), 0.1, 'sine'], [HZ(45), 0.05, 'triangle'], [HZ(50), 0.03, 'sine']].forEach(([f, am, ty], i) => tone(t0, f as number, BARLEN + 1.6, am as number, ty as OscillatorType, BARLEN * 0.85, 380 + 220 * Math.sin(bar * 0.7 + i), 0.55, i ? 5 : 0));
      // distant air: a slow band of noise that drifts up and back down
      if (c) { const n = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); n.buffer = noise(c, BARLEN + 1.2); bp.type = 'bandpass'; bp.Q.value = 1.1;
        bp.frequency.setValueAtTime(220 + rnd(1) * 160, t0); bp.frequency.linearRampToValueAtTime(520 + rnd(2) * 380, t0 + BARLEN * 0.55); bp.frequency.linearRampToValueAtTime(240 + rnd(3) * 140, t0 + BARLEN + 1);
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.045 + prog * 0.02, t0 + BARLEN * 0.5); g.gain.linearRampToValueAtTime(0.0001, t0 + BARLEN + 1.1);
        n.connect(bp); bp.connect(g); send(g, 0.8); n.start(t0); n.stop(t0 + BARLEN + 1.3); nodes.push(n); }
      // sub swell: felt in the chest every fourth bar
      if (bar % 4 === 0) tone(t0, HZ(26 + (rnd(4) > 0.5 ? 2 : 0)), BARLEN * 1.8, 0.11, 'sine', BARLEN * 0.9, 160, 0.1);
      // one far-off metallic ring now and then (inharmonic partials: a sound, not a note)
      if (bar % 3 === 1) { const f0 = [HZ(62), HZ(65), HZ(69), HZ(58)][Math.floor(rnd(5) * 4)], at2 = t0 + rnd(6) * BARLEN * 0.6;
        [[1, 0.03, 3.2], [2.76, 0.016, 2.2], [5.4, 0.008, 1.4]].forEach(([r, am, len]) => tone(at2, f0 * r, len, am, 'sine', 0.01, 6000, 0.95)); }
      bar++;
    };
    const build = () => {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      c = c || new C(); if (c.state !== 'running') c.resume();
      bus = c.createGain(); bus.gain.value = 0.0001; bus.connect(c.destination);
      // distance: a long soft room, mostly wet, and a dotted-eighth echo
      wet = c.createConvolver(); wet.buffer = room(c); const wg = c.createGain(); wg.gain.value = 0.9; wet.connect(wg); wg.connect(bus);
      dry = c.createGain(); dry.gain.value = 0.7; dry.connect(bus);
      echo = c.createDelay(1.5); echo.delayTime.value = (60 / 84) * 0.75; const fb = c.createGain(); fb.gain.value = 0.35; echo.connect(fb); fb.connect(echo); const eg = c.createGain(); eg.gain.value = 0.6; echo.connect(eg); eg.connect(wet);
      musicOn = false; nextBar = 0; bar = 0;
      const loop = () => {
        if (!c) return;
        // the music begins when the phone has turned and opened (about a quarter of the way in) and carries on quietly
        if (!musicOn && prog > 0.24) { musicOn = true; nextBar = c.currentTime + 0.6; }
        if (musicOn) while (nextBar < c.currentTime + 1.2) { playBar(nextBar); nextBar += BARLEN; }
      };
      loop(); sched = window.setInterval(loop, 150);
    };
    const fade = (on: boolean) => { if (!c || !bus) return; const t = c.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), t); bus.gain.linearRampToValueAtTime(on ? level() : 0.0001, t + (on ? 1.4 : 2.4)); };
    const teardown = () => { window.clearInterval(sched); sched = 0; nodes.forEach((o) => { try { o.stop(); } catch { /* */ } }); nodes = []; try { bus?.disconnect(); } catch { /* */ } bus = null; wet = null; dry = null; echo = null; musicOn = false; };
    let offTm = 0;
    const sync = () => {
      const want = inView && allowed() && !document.hidden;
      if (want) { window.clearTimeout(offTm); if (!bus) { build(); if (!entered) { entered = true; entry(); } } fade(true); }
      else if (bus) { fade(false); window.clearTimeout(offTm); offTm = window.setTimeout(() => { if (!(inView && allowed() && !document.hidden)) { teardown(); entered = false; } }, 2700); }
    };
    // each step of the film: a latch tick, a low thud and a breath of moved air; no sweep, no beep
    const hit = () => {
      if (!allowed() || !inView) return; if (!bus) { build(); fade(true); } if (!c) return;
      const t = c.currentTime + 0.01, vol = Math.min(1, prefs().sound.vol * 1.4), out = c.createGain(); out.gain.value = 0.5 * vol; out.connect(c.destination);
      const click = c.createBufferSource(), hp = c.createBiquadFilter(), cg = c.createGain(); click.buffer = noise(c, 0.05, (x) => Math.pow(1 - x, 6)); hp.type = 'highpass'; hp.frequency.value = 2200; cg.gain.value = 0.5; click.connect(hp); hp.connect(cg); cg.connect(out); click.start(t);
      const th = c.createOscillator(), tg = c.createGain(); th.type = 'sine'; th.frequency.setValueAtTime(150, t + 0.01); th.frequency.exponentialRampToValueAtTime(56, t + 0.14); tg.gain.setValueAtTime(0.0001, t + 0.01); tg.gain.exponentialRampToValueAtTime(0.8, t + 0.02); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); th.connect(tg); tg.connect(out); th.start(t + 0.01); th.stop(t + 0.3);
      const air = c.createBufferSource(), ab = c.createBiquadFilter(), ag = c.createGain(); air.buffer = noise(c, 0.42, (x) => Math.sin(Math.PI * x) * Math.sin(Math.PI * x)); ab.type = 'bandpass'; ab.frequency.value = 1100; ab.Q.value = 0.6; ag.gain.value = 0.22; air.connect(ab); ab.connect(ag); ag.connect(out); air.start(t + 0.03);
      window.setTimeout(() => { try { out.disconnect(); } catch { /* */ } }, 1000);
    };
    window.addEventListener('se:td-step', hit);
    const progF = () => { raf = 0; const r = host.getBoundingClientRect(); prog = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(progF); };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting && e.intersectionRect.height > innerHeight * 0.5; sync(); }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }); io.observe(host);
    const touch = () => { touched = true; sync(); };
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((ev) => window.addEventListener(ev, touch, { passive: true }));
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('se:prefs', sync); document.addEventListener('visibilitychange', sync);
    return () => { window.removeEventListener('se:td-step', hit); io.disconnect(); ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((ev) => window.removeEventListener(ev, touch)); window.removeEventListener('scroll', onScroll); window.removeEventListener('se:prefs', sync); document.removeEventListener('visibilitychange', sync); window.clearTimeout(offTm); if (raf) cancelAnimationFrame(raf); teardown(); try { c?.close(); } catch { /* */ } };
  }, []);
  return <span ref={ref} hidden aria-hidden="true" />;
}
