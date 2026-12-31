'use client';
// R53 (owner: "not just target purchase, I want it creative, fun and educational"): what this part does, a quick check whether it
// really is the part the customer needs (an honest "try this first" where a clean or a restart often solves it), and one fitting tip.
import React, { useState } from 'react';
import { T } from '@/components/site/ui';
import { openContact } from '@/components/site/WeChatSheet';

type Sym = [sign: string, answer: string, yes: boolean];
/* R55 (owner: "add more stuff to it and make it more serious and helpful"): a fourth sign, a one-minute check to tick off, what fitting it takes,
   what a technician would tell you, and a way to a person. hard = for skilled hands. */
type Guide = { does: string; signs: Sym[]; tip: string; test: string[]; need: string; hard?: boolean; know: string[] };
const G: Record<string, Guide> = {
  SCR: { does: 'Shows the picture and feels your finger.', tip: 'Test the new screen before you glue it down.', signs: [
    ['Cracked glass', 'Glass and display are one piece, so the whole screen is changed.', true],
    ['Touch does not answer', 'Take off the protector, clean the glass and restart. Still dead? It is the screen.', false],
    ['Black, but it still rings', 'The phone is alive, only the display is gone. A new screen brings it back.', true],
    ['Lines or ink spots', 'They come from the display itself and only get bigger. It needs a new screen.', true]],
    test: ['Shine a torch on the black screen: a faint picture means only its light is gone.', 'Press gently along the edges: colours that change point to the display.', 'Call the phone: if it rings, the rest still works.'],
    need: 'Small screwdrivers, gentle heat, new adhesive', know: ['Your photos and data stay on the phone.', 'Move the old ear speaker over with care: on many iPhones it belongs to Face ID.'] },
  BAT: { does: 'Stores the power for every other part.', tip: 'Let the old battery drop below 25% before you open the phone.', signs: [
    ['Empty by noon', 'Look at battery health in the settings. Under 80% means it is time.', false],
    ['The back is lifting', 'The battery is swollen. Stop charging, never press it, and change it now.', true],
    ['Switches off at 30%', 'A worn cell can no longer hold its power. It needs a new one.', true],
    ['Gets very hot', 'Stop charging and let it cool. If it heats up again while you do nothing, have it checked.', false]],
    test: ['Read the battery health in the settings.', 'Restart the phone and see if it still drops fast.', 'Lay it on a flat table: if it rocks, the battery may be swollen.'],
    need: 'Small screwdrivers, gentle heat, new battery tape', know: ['Never bend or pierce a battery.', 'The old one goes to battery recycling, never in the bin.'] },
  BCV: { does: 'Protects the inside and gives the phone its look.', tip: 'Use new adhesive. An opened phone is no longer waterproof.', signs: [
    ['Broken back glass', 'Only the cover is changed. Your data stays as it is.', true],
    ['Wireless charging stopped', 'Take off the case and try again. The coil behind the cover may be the problem.', false],
    ['Dust under the camera glass', 'Often it is only the small lens glass, not the whole cover. Ask us first.', false],
    ['The cover is loose', 'The adhesive is tired, or a swollen battery is pushing. Check the battery first.', false]],
    test: ['Feel along the edges: a cover that lifts may hide a swollen battery.', 'Look at the frame: a bent frame breaks a new cover again.', 'Check the camera glass too: it often cracks with the cover.'],
    need: 'Heat, thin picks, new adhesive', hard: true, know: ['Choose the exact model and colour name, not the colour you see.', 'Broken glass is sharp: tape it before you start.'] },
  CAM: { does: 'Turns light into your photos.', tip: 'Do not touch the lens: one fingerprint shows in every photo.', signs: [
    ['Blurry photos', 'Wipe the lens first. Still blurry near and far? It is the camera.', false],
    ['Black camera screen', 'Restart the phone. Still black in every app? It is the camera.', false],
    ['The picture shakes', 'The stabiliser inside is broken, so the whole camera is changed.', true],
    ['A dot in every photo', 'Clean the glass first. If the dot stays, it is inside the camera.', false]],
    test: ['Take one photo with each lens and compare them.', 'Switch to the selfie camera: if it works, the app is fine.', 'Film for ten seconds in a quiet room and listen for a buzz.'],
    need: 'Small screwdrivers, tweezers, a clean cloth', know: ['Front and back cameras are separate parts.', 'Blow the dust out before you close the phone.'] },
  FLX: { does: 'Brings in power and data.', tip: 'Match the exact model: connectors look alike but do not fit.', signs: [
    ['Charges only at an angle', 'Clean the port with a soft dry brush and try another cable.', false],
    ['Does not charge at all', 'Try another cable and plug. Then it is the port or the battery; we can test both.', false],
    ['Callers cannot hear you', 'Record a voice note. No sound? The microphone often sits on this flex.', false],
    ['The computer does not see it', 'Many cables only charge. Try a data cable first.', false]],
    test: ['Look into the port with a torch: pocket dust is the most common reason.', 'Try a wireless charger, if the phone has it: if that works, the battery is fine.', 'Move the plug gently: if charging jumps on and off, the port is worn.'],
    need: 'Small screwdrivers, tweezers, good light', hard: true, know: ['On many phones this flex also carries the microphone and the antenna.', 'Disconnect the battery before you touch any flex.'] },
  SML: { does: 'A small part with one job.', tip: 'Check the model number: one phone can have several versions.', signs: [
    ['One function stopped', 'Restart and update the phone. If it stops again, it is the part.', false],
    ['It stopped after a fall', 'A connector may only be loose. Have it opened and checked first.', false],
    ['It stopped after water', 'Switch it off and do not charge it. Have it cleaned first.', false],
    ['It works only sometimes', 'A loose connector or a worn part. Let us test it before you order.', false]],
    test: ['Try it in two different apps.', 'Take the case off and try again.', 'Write down what happened just before it stopped.'],
    need: 'Small screwdrivers, tweezers, good light', know: ['Take a photo of every step, so each screw finds its place again.', 'Disconnect the battery before you unplug anything.'] },
};
/** the guide that fits a product: glass, pens, screws and tools have no fault to look for */
const guideOf = (cat: string, part?: string): Guide | null => (/^p(26|27|29|30)$/.test(part || '') || cat === 'TLS' ? null : cat === 'FRM' ? G.BCV : part === 'p13' || part === 'p14' ? G.SML : G[cat] || null);

export default function PartGuide({ cat, part, name, img }: { cat: string; part?: string; name: string; img: string }) {
  const [i, setI] = useState(0), [ok, setOk] = useState<number[]>([]), g = guideOf(cat, part);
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
      </div>
      <div className="pv-kn-m">
        <div className="pv-kn-c"><h4>{T('Check it in one minute')}</h4>
          <ul className="tk">{g.test.map((x, k) => { const on = ok.includes(k); return <li key={x}><button type="button" role="checkbox" aria-checked={on} className={on ? 'on' : ''} onClick={() => setOk(on ? ok.filter((q) => q !== k) : [...ok, k])}><i aria-hidden="true">{on ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : k + 1}</i><span>{T(x)}</span></button></li>; })}</ul></div>
        <div className="pv-kn-c"><h4>{T('Fitting it yourself')}</h4>
          <p className="lv"><i aria-hidden="true">{[0, 1, 2].map((k) => <u key={k} className={k < (g.hard ? 3 : 2) ? 'on' : ''} />)}</i><b>{T(g.hard ? 'For skilled hands' : 'Needs some practice')}</b></p>
          <dl><dt>{T('You need')}</dt><dd>{T(g.need)}</dd><dt>{T('Before you fit it')}</dt><dd>{T(g.tip)}</dd></dl></div>
        <div className="pv-kn-c"><h4>{T('Good to know')}</h4><ul>{g.know.map((x) => <li key={x}>{T(x)}</li>)}</ul></div>
      </div>
      <div className="pv-kn-f"><b>{T('Still not sure?')}</b><button type="button" className="sp-btn wa" onClick={() => openContact('wa')}>{T('Ask a technician')}</button><a className="sp-btn pri" href="/repair">{T('Let us fit it')}</a></div>
    </section>
  );
}
