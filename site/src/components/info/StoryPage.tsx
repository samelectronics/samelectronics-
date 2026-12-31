'use client';
// P4 · OUR STORY (/story): who we are, why we do it (motive), the slogan, mission, vision and objectives, the timeline
// (Syria Tell 2003 → Sam Electronics → Madrid), the team, the branches, and careers with a job application (#careers).
// Wording is a first draft for the owner to confirm; facts (years, branches, founder) come from the company facts.
import React, { useEffect, useState } from 'react';
import { data } from '@/lib/catalog';
import { backend } from '@/lib/backend';
import { PageHero, T, useRise } from '@/components/site/ui';
import { PhotoWall, SloganDial, WhyDial, JobBoard } from './StoryBits';
import { VersionDeck, TeamPasses, ShopFronts } from './StoryLab';
import { site } from '@/content/facts';
import PrintedForm from '@/components/site/PrintedForm';
import { openContact } from '@/components/site/WeChatSheet';

const JOBS: [string, string, string, string][] = [
  ['Repair technician', 'Full time · Deira', 'Board-level and module repairs on phones and tablets. Two years’ bench experience.', 'Repairs'],
  ['Parts specialist', 'Full time · Deira', 'Knows grades and manufacturers by heart; advises trade customers at the counter and on WhatsApp.', 'Sales'],
  ['Sales & WhatsApp desk', 'Full time · Deira', 'Answers customers in Arabic and English, quotes lists, follows orders to the door.', 'Sales'],
  ['Dispatch & warehouse', 'Full time · Deira', 'Checks, packs and ships parts worldwide; keeps the stock exact.', 'Operations'],
];

export default function StoryPage() {
  const [ready, setReady] = useState(false), [job, setJob] = useState(''), [f, setF] = useState({ name: '', email: '', phone: '', cv: '', note: '' }), [sent, setSent] = useState(false);
  useEffect(() => { const iv = window.setInterval(() => { if (data()) { window.clearInterval(iv); setReady(true); } }, 60); return () => window.clearInterval(iv); }, []);
  useRise(ready);
  const D = data() as unknown as { countries?: unknown[]; hours?: Record<string, number[][]>; history?: { v: string; years: string; title: string; d: string }[]; team?: { role: string; name?: string; since?: number }[]; branches?: { id: string; name: string; address: string; status: string; since?: number }[] } | null;
  const apply = async (e: React.FormEvent) => { e.preventDefault(); await backend.apply({ type: 'job', name: f.name, email: f.email, phone: f.phone, data: { job: job || 'Open application', cv: f.cv, note: f.note } }); setSent(true); };
  return (
    <>
      <PageHero eb={T('OUR STORY · SINCE 2003')} title={T('Twenty years.')} accent={T('One counter.')} crumb={[[T('Our story')]]} seed={91}
        sub={T('From a small shop called Syria Tell in Deira to Sam Electronics: the same family, the same street, the same promise. Quality, warranty, price.')}
      />
      <section className="sp-sec w"><div className="sp-wrap stx-who">
        <div data-rise>
          <span className="sp-eb">{T('WHO WE ARE')}</span><h2 className="sp-h2">{T('A parts shop that grew up with the smartphone.')}</h2>
          <p className="sp-p">{T('Sam Electronics L.L.C sells mobile phone spare parts, wholesale and retail, from Al Murar in Deira, Dubai. We supply repair shops, traders and exporters across the Middle East, Africa, Europe and Asia, and we fix phones at our own bench.')}</p>
          <p className="sp-p" style={{ marginTop: 14 }}>{T('We started in 2003 as Syria Tell. In 2020 the shop took the name Sam Electronics, with the same management and the same people behind the counter.')}</p>
          <div className="stx-facts">{[['2003', 'First counter in Deira'], ['4', 'Versions of the shop'], [String((D?.countries as { name: string }[] | undefined)?.filter((c) => c.name !== 'UAE').length || '—'), 'Countries we ship to'], ['1', 'Family, same management']].map(([n, l]) => <span key={l}><b>{n}</b><small>{T(l)}</small></span>)}</div>
        </div>
        <div data-rise><PhotoWall /></div>
      </div></section>

      <section className="sp-sec g"><div className="sp-wrap stx-slogan">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('OUR SLOGAN')}</span><h2 className="sp-h2">{T('Three words, in this order.')}</h2><p className="sp-p">{T('In that order. A cheap part that fails costs the repair shop its customer. We would rather tell you the truth about a grade than sell you the wrong one.')}</p></div></div>
        <div data-rise><SloganDial /></div>
      </div></section>

      {/* CC p82: the Home timeline, branch maps and staff badges are gone from this page; these are its own */}
      <section className="sp-sec w"><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('THE PEOPLE')}</span><h2 className="sp-h2">{T('The faces behind the counter.')}</h2><p className="sp-p">{T('Six to twenty people, depending on the season, with the same management since 2003.')}</p></div></div>
        <div data-rise><TeamPasses team={D?.team || []} /></div>
      </div></section>

      <section className="sp-sec y"><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('OUR SHOPS')}</span><h2 className="sp-h2">{T('Come to the counter.')}</h2><p className="sp-p">{T('One shop in Deira today, one in Madrid next. Same parts, same people, same promise.')}</p></div></div>
        <div data-rise><ShopFronts hours={D?.hours} branches={(D?.branches || []) as never} maps={site.contact.mapsLink} onNotify={() => openContact('wa', 'Hi Sam Electronics, please tell me when the Madrid branch opens.')} /></div>
      </div></section>

      <section className="sp-sec g"><div className="sp-wrap stx-ver">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('OUR VERSIONS')}</span><h2 className="sp-h2">{T('Every version of us.')}</h2><p className="sp-p">{T('Like a phone, we got updates. Tap a version to see the shop as it was.')}</p></div></div>
        <div data-rise><VersionDeck history={D?.history || []} /></div>
      </div></section>

      <section className="sp-sec y"><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('WHY WE DO IT')}</span><h2 className="sp-h2">{T('Why the counter opens every morning.')}</h2></div></div>
        <div data-rise><WhyDial /></div>
      </div></section>

      <section id="careers" className="sp-sec w stx-careers"><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('CAREERS')}</span><h2 className="sp-h2">{T('Work with us.')}</h2><p className="sp-p">{T('We hire people who like phones, people and getting things exactly right.')}</p></div></div>
        <div data-rise><JobBoard jobs={JOBS} on={job} pick={(t) => { setJob(t); document.getElementById('apply-job')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} /></div>
        <div id="apply-job" className="stx-apply" style={{ marginTop: 40 }}>
          <div data-rise><span className="sp-eb">{T('APPLY')}</span><h3 className="sp-h2" style={{ fontSize: 30 }}>{job ? T(job) : T('Open application')}</h3><p className="sp-p">{T('Tell us about you. We read every application and reply to everyone.')}</p></div>
          <div data-rise><PrintedForm key={job} eb="APPLICATION" title="Tell us about you." doc="APPLICATION" paperTitle="Job application"
            lines={[[T('ROLE'), job ? T(job) : T('Open application')]]}
            fields={[
              { k: 'name', label: 'Full name', req: true, slip: 'Name' },
              { k: 'email', label: 'E-mail', kind: 'email', req: true, slip: 'E-mail' },
              { k: 'phone', label: 'Phone', kind: 'tel', slip: 'Phone' },
              { k: 'cv', label: 'Link to your CV (Drive, Dropbox, LinkedIn)', slip: 'CV' },
              { k: 'note', label: 'Why you?', kind: 'area', slip: '' },
            ]}
            note={<small className="pf-note" style={{ color: '#9DA1A6' }}>{T('CV upload opens when the database is connected; a link works today.')}</small>}
            cta="Send application"
            send={(v) => backend.apply({ type: 'job', name: v.name, email: v.email, phone: v.phone, data: { job: job || 'Open application', cv: v.cv, note: v.note } }).then(() => undefined)}
            done={() => <div className="sp-card"><b className="sp-h3">{T('Thank you!')}</b><p className="sp-p">{T('We received your application and will be in touch.')}</p></div>}
          /></div>
        </div>
      </div></section>
    </>
  );
}
