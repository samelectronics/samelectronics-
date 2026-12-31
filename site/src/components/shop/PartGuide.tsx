'use client';
// R53 (owner: "not just target purchase, I want it creative, fun and educational"): what this part does, a quick check whether it
// really is the part the customer needs (an honest "try this first" where a clean or a restart often solves it), and one fitting tip.
import React, { useState } from 'react';
import { T } from '@/components/site/ui';

type Sym = [sign: string, answer: string, yes: boolean];
type Guide = { does: string; signs: Sym[]; tip: string };
const G: Record<string, Guide> = {
  SCR: { does: 'Shows the picture and feels your finger.', tip: 'Test the new screen before you glue it down.', signs: [
    ['Cracked glass', 'Glass and display are one piece, so the whole screen is changed.', true],
    ['Touch does not answer', 'Take off the protector, clean the glass and restart. Still dead? It is the screen.', false],
    ['Black, but it still rings', 'The phone is alive, only the display is gone. A new screen brings it back.', true]] },
  BAT: { does: 'Stores the power for every other part.', tip: 'Let the old battery drop below 25% before you open the phone.', signs: [
    ['Empty by noon', 'Look at battery health in the settings. Under 80% means it is time.', false],
    ['The back is lifting', 'The battery is swollen. Stop charging, never press it, and change it now.', true],
    ['Switches off at 30%', 'A worn cell can no longer hold its power. It needs a new one.', true]] },
  BCV: { does: 'Protects the inside and gives the phone its look.', tip: 'Use new adhesive. An opened phone is no longer waterproof.', signs: [
    ['Broken back glass', 'Only the cover is changed. Your data stays as it is.', true],
    ['Wireless charging stopped', 'Take off the case and try again. The coil behind the cover may be the problem.', false],
    ['Dust under the camera glass', 'Often it is only the small lens glass, not the whole cover. Ask us first.', false]] },
  CAM: { does: 'Turns light into your photos.', tip: 'Do not touch the lens: one fingerprint shows in every photo.', signs: [
    ['Blurry photos', 'Wipe the lens first. Still blurry near and far? It is the camera.', false],
    ['Black camera screen', 'Restart the phone. Still black in every app? It is the camera.', false],
    ['The picture shakes', 'The stabiliser inside is broken, so the whole camera is changed.', true]] },
  FLX: { does: 'Brings in power and data.', tip: 'Match the exact model: connectors look alike but do not fit.', signs: [
    ['Charges only at an angle', 'Clean the port with a soft dry brush and try another cable.', false],
    ['Does not charge at all', 'Try another cable and plug. Then it is the port or the battery; we can test both.', false],
    ['Callers cannot hear you', 'Record a voice note. No sound? The microphone often sits on this flex.', false]] },
  SML: { does: 'A small part with one job.', tip: 'Check the model number: one phone can have several versions.', signs: [
    ['One function stopped', 'Restart and update the phone. If it stops again, it is the part.', false],
    ['It stopped after a fall', 'A connector may only be loose. Have it opened and checked first.', false],
    ['It stopped after water', 'Switch it off and do not charge it. Have it cleaned first.', false]] },
};
/** the guide that fits a product: glass, pens, screws and tools have no fault to look for */
const guideOf = (cat: string, part?: string): Guide | null => (/^p(26|27|29|30)$/.test(part || '') || cat === 'TLS' ? null : cat === 'FRM' ? G.BCV : part === 'p13' || part === 'p14' ? G.SML : G[cat] || null);

export default function PartGuide({ cat, part, name, img }: { cat: string; part?: string; name: string; img: string }) {
  const [i, setI] = useState(0), g = guideOf(cat, part);
  if (!g) return null;
  const [, ans, yes] = g.signs[i];
  return (
    <section className="pv-kn" aria-label={T('Is this the part you need?')}>
      <div className="pv-kn-a"><img src={img} alt="" loading="lazy" decoding="async" /><b>{T(name)}</b><p>{T(g.does)}</p></div>
      <div className="pv-kn-b">
        <h3>{T('Is this the part you need?')}</h3><small>{T('What is your phone doing?')}</small>
        <div className="pv-kn-s" role="group">{g.signs.map(([s], k) => <button key={s} type="button" className={k === i ? 'on' : ''} aria-pressed={k === i} onClick={() => setI(k)}>{T(s)}</button>)}</div>
        <div key={i} className={'pv-kn-r' + (yes ? ' yes' : '')} aria-live="polite">
          <i aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">{yes ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <><path d="M9 9a3 3 0 1 1 4.6 2.5c-1 .7-1.6 1.200-1.6 2.500" /><path d="M12 18v.01" /></>}</svg></i>
          <span><b>{T(yes ? 'Yes, this part' : 'Try this first')}</b>{T(ans)}</span>
        </div>
        <p className="pv-kn-t"><b>{T('Before you fit it')}</b> {T(g.tip)}</p>
      </div>
    </section>
  );
}
