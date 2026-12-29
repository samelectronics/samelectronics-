// @ts-nocheck
/* eslint-disable */
// Logic class from design/project/SE Samsoom.dc.html, unchanged except for this header, the export
// and webpackIgnore on runtime imports. Converted 12 Oct 2026; maintained by hand since.
import React from 'react';
import { DCLogic, StreamableLogic } from '@/dc/runtime';

class Component extends DCLogic {
  // G8 moods. Original: idle think happy found low wave kiss celebrate sleep blink dabke.
  // Added: blush, thanks (blush + heart), spin, wink, yawn, type (writing), and the context emotes
  // clock, check (checklist), tool (screwdriver), tag (price tag), parcel, globe, part (holds a part up).
  renderVals() {
    // owner (19 Nov): 'fix' = working on himself with the screwdriver, tongue out at the side in concentration
    const p = this.props, fixing = p.mood === 'fix', raw = fixing ? 'tool' : p.mood || 'idle';
    // R9 tour poses: 'pt-<face>' points the right arm at the thing being shown (angle in p.pointA, default up-left)
    // with a matching face: smile (blinks), happy, wink, blush (other hand at the chin), think (hand at the chin), wow.
    const pt = raw.slice(0, 3) === 'pt-' ? raw.slice(3) : '', m0 = pt ? ({ smile: 'idle', happy: 'happy', wink: 'wink', blush: 'blush', think: 'think', wow: 'found' }[pt] || 'idle') : raw, size = Number(p.size) || 200, k = size / 200, still = !!p.still;
    const ITEMS = { clock: 1, check: 1, tool: 1, tag: 1, parcel: 1, globe: 1, part: 1, paper: 1 };
    const item = ITEMS[m0] ? m0 : '';
    // the added moods reuse the original face parts: context emotes and blush/thanks/wink look happy
    const m = m0 === 'cookie' ? 'idle' : m0 === 'stop' ? 'found' : m0 === 'nono' || m0 === 'calm' ? 'idle' : item === 'paper' ? 'idle' : item || m0 === 'blush' || m0 === 'thanks' || m0 === 'wink' ? 'happy' : m0 === 'spin' ? 'happy' : m0 === 'yawn' ? 'sleep' : m0 === 'type' ? 'think' : m0;
    const lx = Math.max(-1, Math.min(1, Number(p.lookX) || 0)), ly = Math.max(-1, Math.min(1, Number(p.lookY) || 0));
    const A = (s) => (still ? 'none' : s);
    // R23 #9 (owner: "improve the movements, hands move like human hands, smooth"): 'glide' turns the arms' one-shot pose
    // keyframes off (the rummage behind his back stays), so every change of pose runs on the arm's 0.6s transition instead
    // of snapping; used where one Samsoom changes pose in place (the currency pop-up)
    const AR = (s) => (p.glide && s.indexOf('smRummage') !== 0 ? 'none' : A(s));
    const arc = m === 'happy' || m === 'wave' || m === 'celebrate' || m === 'kiss' || m === 'dabke';
    const L = { idle: [24, -10], think: [24, -10] /* U.10c (UC3: "hate that emote, hand behind his back, mouth 3 dots"): thinking keeps both arms in front */, happy: [24, -150], found: [24, -96], low: [36, 14], wave: [24, -150], kiss: [24, -116] /* owner (R10): ONE kiss, with one hand (the right); the left arm rests */, celebrate: [150, -150], sleep: [44, -36], blink: [24, -10], dabke: [-38, -160] }[m] || [24, -10];
    if (item) { L[0] = 24; L[1] = item === 'paper' ? -64 : -150; } // R23 #9: the sheet is held out at reading height beside his face, not raised over his head
    // R10 (owner, language switch): 'reach' tucks one arm behind his back as if rummaging for a tool
    const reach = p.reach === 'L' || p.reach === 'R' ? p.reach : ''; if (reach === 'L') L[0] = -40; if (reach === 'R') L[1] = 40;
    if (m0 === 'blush' || m0 === 'thanks' || m0 === 'wink' || m0 === 'spin') { L[0] = 24; L[1] = -10; }
    // owner (18 Nov): VPN = surprised, a tiny whistle at his lips and a raised 'stop' hand; copyright = a finger-wag 'no no'
    if (m0 === 'stop') { L[0] = 10; L[1] = -126; }
    if (m0 === 'nono') { L[0] = 10; L[1] = -124; }
    if (m0 === 'yawn') { L[0] = 150; L[1] = -36; } // stretches one arm up while yawning
    if (m0 === 'type') { L[0] = -60; L[1] = 60; } // both hands forward, typing
    if (m0 === 'cookie') { L[0] = 20; L[1] = 40; } // R40 (owner, 29 Dec: "Samsoom with a cookie, crumbs on his cheeks, chewing as if he took a bite, silly and funny")
    if (pt) { L[1] = Number(p.pointA) || -128; L[0] = pt === 'blush' ? -40 : 20; } // the left arm tucks behind him; a front hand sits at the chin
    // R23 #9: a caller that animates the pose itself passes the right arm's angle every frame (eased), so the arm glides
    if (p.armR != null && !isNaN(+p.armR)) L[1] = +p.armR;
    const hold = p.hold || (m0 === 'part' ? 'scr' : '');
    return {
      W: size, H: Math.round(size * 1.25), k: k.toFixed(4),
      bodyAnim: m0 === 'cookie' ? A('smCkBody 5.6s ease-in-out infinite') : A(m0 === 'spin' ? 'smSpin 1.6s cubic-bezier(.45,0,.55,1) .2s 1 both' : m === 'dabke' ? 'smHop .9s cubic-bezier(.45,0,.55,1) infinite' : m === 'celebrate' ? 'smJump .9s cubic-bezier(.45,0,.55,1) infinite' : m === 'sleep' ? 'smBreath 4s ease-in-out infinite' : 'smBob 3.4s cubic-bezier(.45,0,.55,1) infinite'),
      tilt: (lx * 4 + (m === 'low' ? -6 : m === 'think' ? 4 : 0) + (m0 === 'blush' || m0 === 'thanks' ? -7 : m0 === 'wink' ? 5 : 0)).toFixed(1), antAnim: A('smAnt 3.6s infinite'),
      eyeX: (lx * 6).toFixed(1), eyeY: (ly * 4 + (m === 'think' ? -4 : 0) + (m0 === 'type' ? 8 : 0) + (p.raise ? -5 : 0)).toFixed(1), lookAnim: m0 === 'cookie' ? A('smCkEyes 5.6s ease-in-out infinite') : A(m === 'idle' && item !== 'paper' ? 'smLook 7s cubic-bezier(.45,0,.55,1) infinite' : 'none'),
      eCaps: !p.squint && (m === 'idle' || m === 'think' || m === 'low' || m === 'blink'), eArc: arc || !!p.squint, eRound: m === 'found', eLine: m === 'sleep',
      eHL: m === 'think' ? 18 : m === 'low' ? 22 : 28, eHR: m === 'think' ? 28 : m === 'low' ? 14 : 28, eTopL: m === 'think' ? 10 : m === 'low' ? 6 : 4, eTopR: m === 'low' ? 14 : 4,
      blinkAnim: A(m === 'blink' ? 'smSlowBlink 1.3s cubic-bezier(.45,0,.55,1) 1 both' : m === 'idle' || m === 'think' || m === 'low' ? 'smBlink 4.2s infinite' : 'none'), rArcO: m0 === 'wink' ? 0 : 1, winkR: m0 === 'wink', /* owner (18 Nov): both eyes shut happily while he blows the kiss */
      blush: pt === 'blush' || m === 'kiss' || m === 'celebrate' || m === 'happy', mSmile: m0 !== 'cookie' && m !== 'kiss' && m0 !== 'stop' && m0 !== 'nono' && m0 !== 'calm' && (m === 'idle' || m === 'blink' || (arc && m0 !== 'yawn') || m === 'found'), mW: m === 'idle' || m === 'blink' ? 18 : 26, mHh: m === 'idle' || m === 'blink' ? 8 : 12, mO: m === 'sleep' || m === 'kiss', kissH: m0 === 'kiss' && !still, cookie: m0 === 'cookie', armZ: m0 === 'cookie' ? 8 : m === 'kiss' || m0 === 'stop' ? 5 : 'auto', yawnO: m0 === 'yawn', mWavy: m === 'low', mDots: false,
      handS: size < 120 ? 1.06 : 1, // R22 #12 (owner: "sized to his body and arms, never huge circles"): one proportion everywhere, only a hair fuller when tiny // R19 (owner: "the same cute yellow hand everywhere"): small Samsooms get bigger hands, so the yellow fingers read instead of a dot
      armLx: 36, armRx: 144, armLa: L[0], armRa: L[1], armTr: p.armR != null ? 'none' : 'transform .6s cubic-bezier(.2,.8,.2,1)',
      armLanim: AR(reach === 'L' ? 'smRummage .32s ease-in-out infinite alternate' : m0 === 'stop' ? 'smHoldWh 2s ease-in-out infinite' : m === 'celebrate' ? 'smWave .5s ease-in-out infinite' : m0 === 'type' ? 'smTap .3s ease-in-out infinite' : m === 'think' ? 'smTap .8s ease-in-out infinite' : 'none'),
      armRanim: m0 === 'cookie' ? A('smCkArm 5.6s cubic-bezier(.45,0,.4,1) infinite') : AR(reach === 'R' ? 'smRummage .32s ease-in-out infinite alternate' : m0 === 'stop' ? 'smStopHand .5s ease-in-out infinite alternate' : m0 === 'nono' ? 'smWag .42s ease-in-out infinite alternate' : pt ? 'smPoint 1.6s cubic-bezier(.45,0,.55,1) infinite' : m0 === 'type' ? 'smTap .3s .15s ease-in-out infinite' : item ? 'smShow 3s cubic-bezier(.2,.8,.2,1) 1 both' : m === 'wave' ? 'smWaveOnce 2.4s cubic-bezier(.45,0,.55,1) 1 both' : m === 'dabke' ? 'smWave .45s cubic-bezier(.45,0,.55,1) infinite' : m === 'kiss' ? 'smKissR 2.8s cubic-bezier(.45,0,.55,1) 1 both' : m === 'celebrate' ? 'smWave .5s .25s ease-in-out infinite' : 'none'),
      tool: m === 'think' && m0 !== 'type' && !pt, thumb: m === 'happy' && !item && m0 === 'happy' && !pt, hanky: m === 'dabke', mag: m === 'found' && !p.hold && !pt && m0 !== 'stop', whistle: m0 === 'stop', flat: m0 === 'nono' || m0 === 'calm', /* R33 G10: 'calm' = his neutral, serious face: open eyes, slow blink, a short straight mouth */ point: m0 === 'nono' || !!pt, hasHold: !!hold, hold, holdRot: m === 'found' ? 160 : 180,
      hasItem: !!item && item !== 'part', item, itemRot: -L[1], itemAnim: A(item === 'clock' ? 'smTick 3s linear 1' : item === 'globe' ? 'smGlobe 1.5s linear infinite' : item === 'tool' ? 'smTwist .5s ease-in-out .4s 4 alternate' : item === 'paper' ? 'smPaperIn .45s cubic-bezier(.2,1.2,.3,1) both, smPaperRead 2.4s ease-in-out .45s infinite alternate' : 'none'),
      isClock: item === 'clock', isCheck: item === 'check', isTool: item === 'tool', tongue: fixing || !!p.tongue, toolKind: p.prop === 'spud' ? 'spud' : 'drv', tongueSide: p.tongue && reach ? reach : '', isTag: item === 'tag', isParcel: item === 'parcel', isGlobe: item === 'globe', isPaper: item === 'paper', glasses: !!p.glasses,
      chin: pt === 'blush' || pt === 'think', chinAnim: A('smChinTap 2.4s ease-in-out infinite'),
      zzz: m === 'sleep', heart: m0 === 'thanks', spark: (m === 'found' && !pt && m0 !== 'stop') || (!!item && item !== 'paper' && !still), confetti: m === 'celebrate' && !still,
      conf: Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return { x: Math.round(Math.cos(a) * 70), y: Math.round(Math.sin(a) * 60 - 30), c: ['#F7C032', '#FFFFFF', '#3D3E3F', '#F7C032', '#E5484D', '#B87333'][i % 6], d: (i % 3) * 0.12 + 's' }; })
    };
  }
}

export default Component;
