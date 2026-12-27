'use client';
import { useEffect, useState } from 'react';
import LiveSam from '@/components/samsoom/LiveSam';

const EMOTES = ['idle', 'blink', 'wave', 'happy', 'wink', 'kiss', 'blush', 'thanks', 'celebrate', 'dabke', 'found', 'think', 'low', 'sleep', 'yawn', 'type', 'spin', 'stop', 'nono', 'fix', 'tool', 'clock', 'check', 'tag', 'parcel', 'globe', 'part', 'paper'];
const STORIES = ['sad', 'think', 'stop', 'nono', 'happy', 'celebrate', 'idle'];

const CSS = `.pvs{padding:110px 24px 60px;background:#F2F3F4;min-height:100vh}.pvs h2{font:700 20px 'Space Grotesk',sans-serif;margin:22px 0 10px;color:#26282B}.pvs-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}.pvs-c{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 6px 10px;border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(38,40,43,.08)}.pvs-c.d{background:#2B2D31;box-shadow:0 0 0 1px rgba(255,255,255,.08)}.pvs-c figcaption{font:600 11px 'JetBrains Mono',monospace;color:#5D6166}.pvs-c.d figcaption{color:#B4B8BE}.pvs-sam{display:grid;place-items:center;width:92px;height:92px;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 35%,#FFE08A,#F7C032 60%,#E0A920);box-shadow:0 0 0 3px #fff,0 10px 24px -10px rgba(38,40,43,.5)}.pvs-c.d .pvs-sam{box-shadow:0 0 0 3px #2B2D31,0 10px 24px -10px rgba(0,0,0,.7)}`;

export default function Emotes() {
  // drawn after mount: LiveSam reads the device's motion setting while rendering
  const [on, setOn] = useState(false); useEffect(() => setOn(true), []);
  const card = (dark: boolean, m: string, story?: boolean) => (
    <figure key={(dark ? 'd' : 'l') + m + (story ? 's' : '')} className={'pvs-c' + (dark ? ' d' : '')}>
      <span className="pvs-sam">{!on ? null : story ? <LiveSam fit size={92} pose={m} /> : <LiveSam fit size={92} pose={m} />}</span>
      <figcaption>{m}{story ? ' · story' : ''}</figcaption>
    </figure>
  );
  return (
    <main className="pvs">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2>Emotes · light</h2><div className="pvs-g">{EMOTES.map((m) => card(false, m))}</div>
      <h2>Emotes · dark</h2><div className="pvs-g">{EMOTES.map((m) => card(true, m))}</div>
      <h2>Pop-up stories (change every 2.4 s)</h2><div className="pvs-g">{STORIES.map((m) => card(false, m, true))}{STORIES.map((m) => card(true, m, true))}</div>
    </main>
  );
}
