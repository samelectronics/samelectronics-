'use client';
import { isEmbed } from '@/lib/embed';
// R9 · the site's own sound effects, synthesized live with Web Audio (nothing to download): short, quiet, "tech" blips,
// each kind of action with its own. Three packs (classic, soft, studio), a volume and an off switch in Settings; always
// silent in the Control Room and when the visitor asked the system for reduced motion.
import { prefs } from './prefs';

export type Snd = 'msg' | 'warn' | 'oops' | 'tada' | 'click' | 'add' | 'next' | 'back' | 'skip' | 'toggle' | 'open' | 'close' | 'error' | 'success' | 'send' | 'notify' | 'bell' | 'tab' | 'link' | 'menu' | 'cart' | 'activate' | 'notice' | 'heart' | 'report';
// owner (16 Nov): every sound is one family. One instrument for all of them: a soft wooden mallet (a warm sine with a
// quick bright overtone and a tiny felt attack), like a small marimba. Each action is a short phrase on it; the click is
// one clear note (loud enough to feel), the others are 2–3 notes. Same body, same decay, similar loudness.
type Note = [freq: number, at: number, len: number, amp?: number];
const SHAPES: Record<Snd, Note[]> = {
  // owner (17 Nov): "the two-note click sounds like a game; I like the bell". Every click is ONE soft bell note with the
  // notification's ring; each action has its own note (open goes up, close comes down, menus lower, cart brighter).
  // Nov (doc 4: "the click is a long tan-tan"): everyday presses are ONE short, dry tick (about a sixth of a second); the long ringing
  // notes are kept for messages, notifications and celebrations only
  click: [[988, 0, 0.15, 0.72]],
  toggle: [[659, 0, 0.14, 0.8], [880, 0.06, 0.18, 0.8]],
  next: [[659, 0, 0.14, 0.75], [988, 0.06, 0.2, 0.8]],
  back: [[988, 0, 0.14, 0.75], [659, 0.06, 0.2, 0.8]],
  skip: [[784, 0, 0.12, 0.7], [659, 0.05, 0.12, 0.7], [523, 0.1, 0.2, 0.75]],
  // owner (UC1: "the din din sound when clicking WhatsApp us… or switching, it doesn't match"): opening a sheet is ONE warm
  // note (no rising pair); switching a tab is its own short, low tick; closing stays the soft falling note
  // owner R18 #26: "the pop-up sounds aren't the same as clicking buttons": open, close and tab are now the click's own
  // short dry tick (open a touch brighter, close a touch lower), one family with every button on the site
  open: [[1047, 0, 0.15, 0.72]],
  // owner (18 Nov): closing sounds different from opening/clicking: a lower, softer falling fifth that settles down
  close: [[784, 0, 0.15, 0.68]], // R19: the click's own note, one step lower (same instrument, same length, same loudness)
  add: [[659, 0, 0.14, 0.75], [784, 0.07, 0.14, 0.75], [1047, 0.14, 0.3, 0.9]],
  success: [[523, 0, 0.16, 0.7], [659, 0.08, 0.16, 0.75], [784, 0.16, 0.16, 0.8], [1047, 0.24, 0.36, 0.9]],
  send: [[587, 0, 0.12, 0.7], [880, 0.05, 0.12, 0.75], [1175, 0.1, 0.3, 0.8]],
  error: [[392, 0, 0.2, 0.85], [370, 0.12, 0.3, 0.85]],
  notify: [[880, 0, 0.3, 0.8], [1319, 0.12, 0.45, 0.75]],
  bell: [[1175, 0, 0.42, 0.8]],
  // U.8c (UC1: "unique sounds for heart, report… matching the current ones"): a heart is a quick double beat that lifts; a report is a calm low two-step
  heart: [[784, 0, 0.1, 0.62], [1175, 0.075, 0.24, 0.72]],
  report: [[523, 0, 0.14, 0.62], [440, 0.09, 0.26, 0.55]],
  tab: [[988, 0, 0.12, 0.6]],
  link: [[932, 0, 0.15, 0.7]],
  menu: [[784, 0, 0.17, 0.72]],
  cart: [[1047, 0, 0.3, 0.75], [1568, 0.045, 0.34, 0.35]],
  // "ta TA!": a short pickup, then a bright bell chord that rings out (medals, finished tutorials)
  // owner (18 Nov): the end of a tutorial is a real "yay!": a quick rising run, then a big ringing chord with a sparkle on top
  // owner (18 Nov): "a warning sound for copyright or any serious alert, like the clicks but longer and warning-like;
  // for wifi issues or errors a softer error sound": warn is a two-tone alarm on the same mallet (high-low, twice, the
  // last one held); oops is a soft falling pair
  // owner (18 Nov night): any message received: ONE soft tone that rings on and fades slowly (with a faint overtone)
  msg: [[880, 0, 1.8, 0.62], [1760, 0, 0.9, 0.1]],
  // R16 (owner: "after I agree, a screenshot should sound like an activation, fading out into the distance, not a warning")
  activate: [[659, 0, 0.5, 0.5], [988, 0.07, 1.1, 0.42], [1319, 0.14, 1.3, 0.18]],
  // R16 (owner: the VPN whistle): a polite, descending "attention" pair instead of a referee's whistle
  notice: [[880, 0, 0.4, 0.62], [659, 0.15, 0.7, 0.58], [440, 0.15, 0.9, 0.22]],
  warn: [[784, 0, 0.26, 0.9], [587, 0.17, 0.26, 0.9], [784, 0.34, 0.26, 0.9], [587, 0.51, 0.6, 0.9], [392, 0.51, 0.6, 0.45]],
  oops: [[587, 0, 0.24, 0.55], [494, 0.13, 0.26, 0.5], [392, 0.27, 0.5, 0.5]],
  tada: [[523, 0, 0.12, 0.6], [659, 0.08, 0.12, 0.65], [784, 0.16, 0.12, 0.7], [1047, 0.26, 1.1, 0.85], [1319, 0.26, 1.1, 0.6], [1568, 0.26, 1.15, 0.55], [2093, 0.3, 0.9, 0.32], [1047, 0.62, 0.9, 0.45], [1568, 0.66, 1.0, 0.4], [2637, 0.72, 0.6, 0.2], [3136, 0.8, 0.5, 0.15], [2093, 0.9, 0.7, 0.2]],
};
// Classic: as written. Soft: an octave-ish lower and quieter. Studio: brighter with a short room echo.
const PACK = { classic: { mul: 1, gain: 1, lp: 5200, echo: 0 }, soft: { mul: 0.75, gain: 0.7, lp: 3000, echo: 0 }, studio: { mul: 1.12, gain: 0.9, lp: 6500, echo: 0.2 } };
let ctx: AudioContext | null = null, last = 0;
/** R16 rule 11 (owner: "sounds are slow to respond"): ONE audio engine for clicks and typing, woken at the visitor's
 *  first touch or key and again whenever the tab comes back, so no sound ever waits for the engine to start up */
let roomIn: GainNode | null = null;
/** a small, soft room (0.6 s) shared by every sound: the dry click stays crisp, the tail gets a little air */
function room(c: AudioContext): AudioNode {
  if (roomIn) return roomIn;
  const len = Math.floor(c.sampleRate * 0.6), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4); }
  const cv = c.createConvolver(), wet = c.createGain(); cv.buffer = ir; wet.gain.value = 0.16; roomIn = c.createGain();
  roomIn.connect(cv); cv.connect(wet); wet.connect(desk(c)); return roomIn;
}
export function audio(): AudioContext {
  ctx = ctx || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume().catch(() => { /* needs a gesture first */ });
  return ctx;
}
if (typeof window !== 'undefined') {
  const wake = () => { try { audio(); } catch { /* no audio */ } };
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, wake, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx && ctx.state === 'suspended') ctx.resume().catch(() => { /* */ }); });
}

// R40 H4 / H9 (owner: "the notification sounds do not share the rules, they collide and make weird noises"): one desk for the
// whole site. Everything runs through one limiter, so nothing distorts; and only ONE event sound (a message, a success, a
// medal, an alert…) is heard at a time. A more important one fades the running one out first; a less important one waits its
// turn if it is a message, or is left out. A press never sounds on top of a big moment.
let deskIn: DynamicsCompressorNode | null = null;
function desk(c: AudioContext): AudioNode {
  if (deskIn) return deskIn;
  deskIn = c.createDynamicsCompressor(); deskIn.threshold.value = -14; deskIn.knee.value = 10; deskIn.ratio.value = 6; deskIn.attack.value = 0.003; deskIn.release.value = 0.16;
  deskIn.connect(c.destination); return deskIn;
}
const RANK: Partial<Record<Snd | 'boom' | 'step', number>> = { add: 1, activate: 1, success: 2, send: 2, msg: 2, notify: 2, notice: 3, error: 3, oops: 3, step: 3, warn: 4, tada: 5, boom: 6 };
let running: { rank: number; until: number; out: GainNode } | null = null, waiting = 0;
/** asks the desk for the stage: true = go ahead, false = something more important is playing */
function stage(rank: number, len: number, out: GainNode, c: AudioContext): boolean {
  const now = performance.now();
  if (running && now < running.until) {
    if (rank < running.rank) return false;
    try { const g = running.out.gain; g.cancelScheduledValues(c.currentTime); g.setValueAtTime(g.value, c.currentTime); g.linearRampToValueAtTime(0.0001, c.currentTime + 0.07); } catch { /* */ }
  }
  running = { rank, until: now + len * 1000, out }; return true;
}
const busyFor = (rank: number) => (running && performance.now() < running.until && rank < running.rank ? running.until - performance.now() : 0);

let lastTone: Snd | '' = '', lastToneAt = 0, lastUi = 0;
// P11 ("sounds are so slow to respond"): each real press earns its own tone at once. Only a second tone from the SAME press (the
// button and then the sheet it opens) is held back; before, any press within half a second of the last one was silent
let press = 0, tonePress = -1;
if (typeof window !== 'undefined') ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, (e) => { if (!(e as KeyboardEvent).repeat) press++; }, { capture: true, passive: true }));
const UI_TONES = new Set<string>(['open', 'close', 'click', 'tab', 'menu', 'bell', 'cart', 'link', 'send']);
// R19 (owner: "every button now has a different sound and comes from a different family"): every PRESS on the site is
// the same single click; only closing is that same note one step lower. Phrases are kept for events (a message, a
// success, an alert, a celebration, adding to the cart), never for an ordinary button.
const PRESS = new Set<string>(['click', 'open', 'tab', 'link', 'menu', 'toggle', 'next', 'back', 'skip', 'heart', 'report', 'bell', 'cart']);
export function play(s: Snd, force = false, again = false) {
  if (typeof window === 'undefined' || isEmbed()) return;
  if (PRESS.has(s)) s = 'click';
  const p = prefs().sound;
  if (!force && (!p.on || p.vol <= 0)) return;
  if (location.pathname.startsWith('/staff')) return;
  // R14 (owner: "button and typing sounds?"): sound is not motion. Computers with 'reduce animations' switched on
  // (common on Windows laptops) heard nothing at all; the visitor's own sound switch in Settings is the only gate now
  const now = performance.now(); if (now - last < 35) return; last = now; // never a burst of clicks
  // Home Hero PDF p.5: the WhatsApp pop-up played its open/close tone twice (once on press, once from the sheet itself).
  // The same open/close/click tone twice inside half a second is one action, so the second one stays silent.
  if (s === 'close' || s === 'click') { if (s === lastTone && now - lastToneAt < 450 && press === tonePress) return; lastTone = s; lastToneAt = now; }
  // one tap = one tone: a different UI tone (press handler + the sheet's own) inside 140 ms is the same action
  if (UI_TONES.has(s)) { if (now - lastUi < 520 && press === tonePress) return; lastUi = now; tonePress = press; }
  const rank = RANK[s] || 0;
  if (!rank && busyFor(5)) return; // a press during the big moment stays silent
  if (rank) { const wait = busyFor(rank);
    if (wait) { if (!again && (s === 'msg' || s === 'notify')) { window.clearTimeout(waiting); waiting = window.setTimeout(() => play(s, force, true), Math.min(wait, 4000) + 120); } return; } }
  try {
    ctx = audio();
    const pk = PACK[(p.pack as string) === 'arcade' ? 'studio' : p.pack] || PACK.classic, t0 = ctx.currentTime + 0.005, master = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = pk.lp; lp.Q.value = 0.5;
    master.gain.value = Math.min(1, Math.max(0, p.vol)) * 0.42 * pk.gain; master.connect(lp); lp.connect(desk(ctx));
    if (rank) stage(rank, Math.max(...SHAPES[s].map((n) => n[1] + Math.min(n[2], 0.7))), master, ctx);
    // R16 rule 11 (owner: "richer, expensive, not cheap and too casual"): every sound gets a short, soft room around it
    lp.connect(room(ctx));
    if (pk.echo) { const dl = ctx.createDelay(), eg = ctx.createGain(); dl.delayTime.value = 0.07; eg.gain.value = pk.echo; lp.connect(dl); dl.connect(eg); eg.connect(desk(ctx)); }
    const c = ctx, felt = c.createBuffer(1, Math.ceil(c.sampleRate * 0.008), c.sampleRate), fd = felt.getChannelData(0);
    for (let i = 0; i < fd.length; i++) fd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / fd.length, 3);
    const mallet = (f: number, at: number, len: number, amp: number) => {
      const t = t0 + at, body = c.createOscillator(), bg = c.createGain(), ov = c.createOscillator(), og = c.createGain();
      body.type = 'sine'; body.frequency.value = f; ov.type = 'sine'; ov.frequency.value = f * 3.98;
      bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(amp, t + 0.004); bg.gain.exponentialRampToValueAtTime(0.0001, t + len);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(amp * 0.35, t + 0.002); og.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.05, len * 0.4));
      body.connect(bg); bg.connect(master); ov.connect(og); og.connect(master);
      // owner (16 Nov): richer, a fuller "tuck": a short wooden thump an octave below and a warm second partial
      const th = c.createOscillator(), tg = c.createGain(); th.type = 'sine'; th.frequency.setValueAtTime(f / 2, t); th.frequency.exponentialRampToValueAtTime(f / 2.6, t + 0.06);
      tg.gain.setValueAtTime(0.0001, t); tg.gain.exponentialRampToValueAtTime(amp * 0.55, t + 0.003); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07); th.connect(tg); tg.connect(master); th.start(t); th.stop(t + 0.08);
      const p2 = c.createOscillator(), pg = c.createGain(); p2.type = 'sine'; p2.frequency.value = f * 2.01; pg.gain.setValueAtTime(0.0001, t); pg.gain.exponentialRampToValueAtTime(amp * 0.18, t + 0.004); pg.gain.exponentialRampToValueAtTime(0.0001, t + len * 0.6); p2.connect(pg); pg.connect(master); p2.start(t); p2.stop(t + len);
      const n = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain(); n.buffer = felt; nf.type = 'bandpass'; nf.frequency.value = f * 2; nf.Q.value = 1.2; ng.gain.value = amp * 0.25; n.connect(nf); nf.connect(ng); ng.connect(master);
      body.start(t); body.stop(t + len + 0.02); ov.start(t); ov.stop(t + len); n.start(t);
    };
    for (const [f, at, len, amp = 0.8] of SHAPES[s]) mallet(f * pk.mul, at, len, amp);
  } catch { /* audio not available */ }
}

/** a climbing note for progress bars (language, currency, tokens landing): one soft note per step, up the scale */
const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24];
export function playStep(i: number, total: number) {
  if (i >= total - 1) { play('success'); return; }
  const c = begin(); if (!c || busyFor(4)) return;
  const f = 523.25 * Math.pow(2, SCALE[Math.min(SCALE.length - 1, Math.max(0, i))] / 12), k = total > 1 ? i / (total - 1) : 0;
  const o = c.createGain(); o.gain.value = vol() * 0.26; o.connect(desk(c)); o.connect(room(c));
  tone(c, o, 'sine', f, 0, 0.26 + k * 0.16, 0.5 + k * 0.25); tone(c, o, 'sine', f * 2, 0, 0.14, 0.12 + k * 0.1);
}
export const playRise = playStep;

// ── R40 H36 / H37: the two cinema moments ───────────────────────────────────────────────────────────────────────────
const vol = () => Math.min(1, Math.max(0, prefs().sound.vol));
function begin(): AudioContext | null {
  if (typeof window === 'undefined' || isEmbed() || location.pathname.startsWith('/staff')) return null;
  const p = prefs().sound; if (!p.on || p.vol <= 0) return null;
  try { return audio(); } catch { return null; }
}
function tone(c: AudioContext, to: AudioNode, type: OscillatorType, f: number, at: number, len: number, amp: number, f2 = f, atk = 0.006) {
  const t = c.currentTime + 0.006 + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + len * 0.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(amp, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(to); o.start(t); o.stop(t + len + 0.03);
}
function air(c: AudioContext, to: AudioNode, at: number, len: number, amp: number, from: number, till: number, up: boolean, q = 1) {
  const n = Math.max(1, Math.round(c.sampleRate * len)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const x = i / n; d[i] = (Math.random() * 2 - 1) * (up ? Math.pow(x, 2) * (1 - Math.pow(x, 16)) : Math.pow(1 - x, 2.4)); }
  const s2 = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + 0.006 + at; s2.buffer = b; f.type = up ? 'bandpass' : 'lowpass'; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(till, t + len); g.gain.value = amp; s2.connect(f); f.connect(g); g.connect(to); s2.start(t);
}
/** The tutorial's build-up. Every Next has the SAME press; what grows is what hangs under it: a heartbeat that beats harder
 *  and faster, a held low string that climbs half a tone at a time, and a breath of air that opens up. k = 0 … 1. */
export function suspense(i: number, n: number) {
  const c = begin(); if (!c) return; const k = n > 1 ? Math.min(1, Math.max(0, i / (n - 1))) : 1, out = c.createGain(); out.gain.value = vol() * 0.5;
  const len = 0.9 + k * 0.9; if (!stage(RANK.step!, len, out, c)) return; out.connect(desk(c)); out.connect(room(c));
  const beats = 1 + Math.round(k * 2), gap = 0.52 - k * 0.2;
  for (let b = 0; b < beats; b++) { const a = 0.1 + b * gap; tone(c, out, 'sine', 92, a, 0.2, 0.3 + k * 0.4, 46); tone(c, out, 'sine', 80, a + 0.13, 0.22, 0.2 + k * 0.32, 40); }
  const root = 110 * Math.pow(2, Math.min(12, i) / 12), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420 + k * 1500; f.connect(out);
  tone(c, f, 'sawtooth', root, 0.05, len, 0.05 + k * 0.1, root, len * 0.6); tone(c, f, 'sawtooth', root * 1.006, 0.05, len, 0.05 + k * 0.1, root * 1.006, len * 0.6); if (k > 0.45) tone(c, f, 'triangle', root * 2.997, 0.1, len, 0.05 + k * 0.08, root * 2.997, len * 0.7);
  air(c, out, 0.05, len, 0.05 + k * 0.17, 300, 900 + k * 3000, true, 1.6);
}
/** "a cinema boom pam!": a breath in, BOOM (a deep drop you feel), PAM (a wide brass chord), then stars falling through the room */
export function boom(big = true) {
  const c = begin(); if (!c) return; const out = c.createGain(); out.gain.value = vol() * 0.62; if (!stage(RANK.boom!, big ? 2.4 : 1.5, out, c)) return; out.connect(desk(c)); const wet = c.createGain(); wet.gain.value = 1.7; out.connect(wet); wet.connect(room(c));
  const B = big ? 0.34 : 0.12, P = B + 0.24; buzz([0, B * 1000, 40, 180, 90]);
  air(c, out, 0, B, 0.3, 240, 4200, true, 1.1);
  tone(c, out, 'sine', 128, B, 1.5, 0.95, 34); tone(c, out, 'triangle', 190, B, 0.24, 0.5, 52); air(c, out, B, 0.75, 0.55, 1500, 70, false, 0.6);
  const br = c.createBiquadFilter(), t = c.currentTime + P; br.type = 'lowpass'; br.Q.value = 0.8; br.frequency.setValueAtTime(700, t); br.frequency.exponentialRampToValueAtTime(3600, t + 0.09); br.frequency.exponentialRampToValueAtTime(520, t + 1.5); br.connect(out);
  [130.8, 196, 261.6, 329.6, 392, 523.3].forEach((f, i) => { tone(c, br, 'sawtooth', f, P, 1.5, 0.12 - i * 0.011, f, 0.02); tone(c, br, 'sawtooth', f * 1.005, P, 1.4, 0.09 - i * 0.008, f * 1.005, 0.02); });
  tone(c, out, 'sine', 65.4, P, 1.2, 0.5); air(c, out, P, 0.22, 0.2, 5200, 1200, false, 0.7);
  [1046.5, 1318.5, 1568, 2093, 2637, 3136].forEach((f, i) => tone(c, out, 'sine', f, P + 0.12 + i * 0.075, 0.9, 0.13 - i * 0.012));
}

/** owner (R12): "a satisfying typing sound, not annoying, our own": a soft mechanical key, a tiny felt-damped click with a
 *  low wooden body, the pitch moves a hair on every key so it never sounds like a machine gun; space and enter are deeper.
 *  Plays only when Sounds and "Typing sound" are on (Settings). It cannot silence the phone's own keyboard clicks: those
 *  belong to the device (on a phone they are switched off in the phone's settings). */
let kctx: AudioContext | null = null, klast = 0, knoise: AudioBuffer | null = null;
/** a short vibration on phones (keys, buttons, notifications); silent where the device has none */
export function buzz(ms: number | number[]) { try { const p = prefs().sound; if (!p.on) return; if (typeof navigator !== 'undefined' && 'vibrate' in navigator && matchMedia('(pointer: coarse)').matches) navigator.vibrate(ms); } catch { /* */ } }
/** R15 (owner: "the typing sounds aren't satisfying like the system clicks; a different sound for delete and space, each
 *  letter a bit varying, a vibration"): a crisp, quiet key in the same family as the site's clicks. Every key has its own
 *  small pitch (from the letter itself, so typing a word has a melody of tiny ticks), space is a soft low "tuk", delete a
 *  quick falling double tick, enter a firm "tok" with a light confirm. On phones each key also gives a 4 ms tap. */
export function keyTick(kind: 'key' | 'space' | 'enter' | 'del' = 'key', ch = '') {
  if (typeof window === 'undefined' || isEmbed()) return;
  const p = prefs().sound; if (!p.on || p.vol <= 0 || p.keys === false) return;
  if (location.pathname.startsWith('/staff')) return;
  const now = performance.now(); if (now - klast < 24) return; klast = now;
  buzz(kind === 'key' ? 4 : 7);
  try {
    kctx = audio();
    const c = kctx;
    if (!knoise) { knoise = c.createBuffer(1, Math.ceil(c.sampleRate * 0.04), c.sampleRate); const d = knoise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6); }
    const out = c.createGain(); out.gain.value = Math.min(1, p.vol) * 0.9; out.connect(desk(c));
    const code = ch ? ch.toLowerCase().charCodeAt(0) : 0, var1 = 1 + (((code * 37) % 13) - 6) * 0.012 + (Math.random() - 0.5) * 0.02;
    const tick = (t: number, hp: number, tone: number, len: number, amp: number) => {
      const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = knoise!; f.type = hp > 0 ? 'highpass' : 'lowpass'; f.frequency.value = Math.abs(hp); f.Q.value = 0.7;
      g.gain.setValueAtTime(amp, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t + len + 0.01);
      const o = c.createOscillator(), og = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(tone, t); o.frequency.exponentialRampToValueAtTime(tone * 0.82, t + len);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(amp * 0.5, t + 0.002); og.gain.exponentialRampToValueAtTime(0.0001, t + len * 1.3); o.connect(og); og.connect(out); o.start(t); o.stop(t + len * 1.4 + 0.01);
    };
    const t = c.currentTime + 0.002;
    if (kind === 'key') tick(t, 3800 * var1, 1750 * var1, 0.018, 0.1);
    else if (kind === 'space') tick(t, -1400, 520 * var1, 0.04, 0.13);
    else if (kind === 'del') { tick(t, 3000, 1500, 0.014, 0.09); tick(t + 0.045, 2600, 1180, 0.014, 0.07); }
    else { tick(t, -1800, 420, 0.05, 0.15); const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = 1320; og.gain.setValueAtTime(0.0001, t + 0.06); og.gain.exponentialRampToValueAtTime(0.04, t + 0.07); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(og); og.connect(out); o.start(t + 0.06); o.stop(t + 0.24); }
    window.setTimeout(() => { try { out.disconnect(); } catch { /* */ } }, 600);
  } catch { /* audio not available */ }
}
// the key sound listens once for the whole site: only real typing in a text field (not shortcuts, not arrows)
if (typeof window !== 'undefined' && !(window as unknown as { __seKeys?: boolean }).__seKeys) {
  (window as unknown as { __seKeys?: boolean }).__seKeys = true;
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const el = e.target as HTMLElement | null; if (!el) return;
    const field = el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search|email|tel|url|password|number|)$/.test((el as HTMLInputElement).type)) || el.isContentEditable;
    if (!field) return;
    const ss = el.closest('.ss') as HTMLElement | null; if (ss) { ss.classList.add('ss-type'); window.clearTimeout((ss as unknown as { _tt?: number })._tt); (ss as unknown as { _tt?: number })._tt = window.setTimeout(() => ss.classList.remove('ss-type'), 160); } /* R15: the search outline flares with every key */
    if (e.key === ' ') keyTick('space'); else if (e.key === 'Enter') keyTick('enter'); else if (e.key === 'Backspace' || e.key === 'Delete') keyTick('del'); else if (e.key.length === 1) keyTick('key', e.key);
  }, true);
}
// owner (R12): "creativity behind every button pressed, search bar pressed": every press sends a yellow LED ring out from
// the button's edge (an outline, so it never fights the button's own shadows or pseudo-elements); fields glow when focused
if (typeof window !== 'undefined' && !(window as unknown as { __sePress?: boolean }).__sePress) {
  (window as unknown as { __sePress?: boolean }).__sePress = true;
  window.addEventListener('pointerdown', (e) => {
    // R22 #5 (owner: "buttons and sounds take time to make their sounds and effects"): the press sounds on pointer DOWN, the
    // instant the finger lands, not on click (which waits for the finger to lift, 100-200 ms later). The button's own click
    // tone that follows is the same tone inside the de-duplication window, so it stays silent: one press, one sound, no lag.
    if (e.button === 0 || e.pointerType !== 'mouse') { const hit = (e.target as HTMLElement | null)?.closest?.('button, a[href], [role="button"], [role="tab"], [role="switch"], [role="menuitem"], summary, label[for], .ss-bar') as HTMLElement | null;
      if (hit && !hit.closest('.no-snd, [disabled], [aria-disabled="true"]')) play('click'); }
    const el = (e.target as HTMLElement | null)?.closest?.('button, a[class*="btn"], a[class*="cta"], [role="button"], .ss-bar, .pc-add') as HTMLElement | null;
    if (!el || el.closest('.no-fx, [role="tab"], [role="switch"]')) return;
    // R16 rule 12: icon-only buttons (no background of their own) get the icon flash, never a frame around them
    const cls = el.matches('.se-ico, .se-lm-btn, .se-nav-right button, [data-press="icon"]') ? 'se-press-i' : 'se-press';
    // R22 #5: no forced layout (offsetWidth) on the press: on a page this size it stalled the press; the ring restarts next frame
    el.classList.remove('se-press', 'se-press-i'); requestAnimationFrame(() => el.classList.add(cls)); buzz(8); /* R15: a light tap under the finger on phones */
    window.setTimeout(() => el.classList.remove(cls), 460);
  }, { passive: true, capture: true });
}
