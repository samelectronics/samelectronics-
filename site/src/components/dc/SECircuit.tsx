// Sam Charge membership. Owner (R8): THREE cards, each built a different way.
//   SAM CHARGE · yellow · for customers   · 5 levels · register online, the first purchase activates it, points level it up
//   SAM SUPPLY    · graphite · for suppliers  · 5 levels · apply online, our management team verifies and activates it
//   SAM PARTNER  · white · for loyal customers · no levels · by invitation only: ask on WhatsApp, management decides
// The card updates live as you type and pick: its battery fills to the level you choose (the loyalty card carries a seal
// instead), the store's logo is pressed into it as a tint, and its circuit traces are printed on (fixed, not moving).
// Styles in src/styles/circuit.css (the .cx block). The section is yellow (white → grey → YELLOW rotation).
'use client';
import React, { useEffect, useRef, useState } from 'react';
import CardDetail from '@/components/account/CardDetail';
import { play } from '@/lib/sound';

const T = (s: string) => (typeof window !== 'undefined' && (window as unknown as { seI18n?: { t: (x: string) => string } }).seI18n ? (window as unknown as { seI18n: { t: (x: string) => string } }).seI18n.t(s) : s);
type Kind = 'circuit' | 'grid' | 'circle';
type Card = { name: string; kind: string; for: string; levels: string[]; req: string[]; perks: string[][]; steps: [string, string][]; cta: string; shop: boolean };
const CARDS: Record<Kind, Card> = {
  circuit: {
    name: 'SAM REWARDS', kind: 'Member card', for: 'For customers', shop: false,
    levels: ['Connected', 'Charged', 'Supercharged', 'Fully Charged', 'Lightning'],
    req: ['Your first purchase', '1,000 points', '5,000 points', '15,000 points', '40,000 points'],
    perks: [['Saved parts and order history', 'Repair status on your phone'], ['Priority stock alerts', 'Early access to deals'], ['Free diagnosis, always first in line', 'Birthday offer'], ['A personal adviser on WhatsApp', 'First pick of new arrivals'], ['Members-only prices', 'Free delivery in the UAE']],
    steps: [['Register online', 'Create your account in a minute.'], ['Your first purchase activates it', 'In the shop or online.'], ['Collect points, level up', 'AED 1 = 1 point, on every part and repair.']],
    cta: 'Register online',
  },
  grid: {
    name: 'SAM SUPPLY', kind: 'Supplier card', for: 'For shops, traders and suppliers', shop: true,
    levels: ['Node', 'Hub', 'Network', 'Backbone', 'Mainframe'],
    req: ['Approved trade account', 'AED 10,000 a month', 'AED 50,000 a month', 'AED 150,000 a month', 'AED 400,000 a month'],
    perks: [['Trade prices on every grade', 'Bulk lists quoted the same day'], ['Trade price tiers', 'Credit on approved orders'], ['A dedicated account manager', 'Export paperwork handled'], ['First pick of incoming shipments', 'Custom stock reserved for you'], ['Direct line to management', 'Factory-direct allocations']],
    steps: [['Apply online', 'Your trade licence and shop details.'], ['Our management team verifies it', 'We activate your card by hand.'], ['Your monthly volume sets your level', 'The more you trade, the higher you go.']],
    cta: 'Apply for a Supply card',
  },
  circle: {
    name: 'SAM PARTNER', kind: 'Loyalty card', for: 'For our most loyal customers', shop: false,
    levels: [], req: [],
    perks: [['Limited offers nobody else gets', 'Made personally for you'], ['First call on rare and new stock', 'A seat at our launches']],
    steps: [['Ask us on WhatsApp', 'Tell us a little about you.'], ['Management decides', 'By invitation only, never automatic.'], ['Personal, limited offers', 'Chosen for you, not for everyone.']],
    cta: 'Ask on WhatsApp',
  },
};
const ORDER: Kind[] = ['circuit', 'grid', 'circle'];
const cardNo = (k: Kind, name: string) => { let h = k === 'grid' ? 17 : k === 'circle' ? 29 : 7; for (const ch of (name || 'SAM').toUpperCase()) h = (h * 31 + ch.charCodeAt(0)) % 999983; const s = String(h).padStart(6, '0'); return ({ circuit: 'SC', grid: 'SG', circle: 'SO' } as const)[k] + ' ' + s.slice(0, 3) + ' ' + s.slice(3) + ' ' + String(2600 + (h % 300)); };

/** guilloche engraving (computed once): a spirograph rosette on the right and fine waves across the card */
const GUIL = (() => {
  // owner (19 Nov, round 2): "like the Citi Premier card": dense spirograph rings (many circles whose centres walk round a
  // circle) gathering around the medallion, plus a second, wider field across the left of the card
  const r = (x: number) => x.toFixed(1);
  const ring = (cx: number, cy: number, R: number, rr: number, n: number) => { let d = ''; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a); d += 'M' + r(x + rr) + ' ' + r(y) + 'a' + rr + ' ' + rr + ' 0 1 0 ' + -2 * rr + ' 0a' + rr + ' ' + rr + ' 0 1 0 ' + 2 * rr + ' 0'; } return d; };
  return { rose: ring(288, 118, 46, 58, 40), field: ring(120, 150, 120, 96, 28), fine: ring(288, 118, 20, 44, 30) };
})();


/** R9 (owner): the battery on the card charges like a real one: a liquid fill that grows smoothly to the level (with a
 *  charging shimmer running through it), five faint cell marks on top, never flat blocks */
function Battery({ n, of, k }: { n: number; of: number; k: Kind }) {
  return (
    <span className="cx-bat" aria-hidden="true">
      <span className="cx-bat-cells">
        <span className="fill" style={{ width: (((n + 1) / of) * 100).toFixed(1) + '%' }}><i /></span>
        {Array.from({ length: of - 1 }, (_, i) => <b key={i} style={{ left: (((i + 1) / of) * 100).toFixed(1) + '%' }} />)}
      </span>
      <span className="cx-bat-nub" />
      <svg className="cx-bat-bolt" width="12" height="12" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
      <span className="sr" data-k={k} />
    </span>
  );
}

/** one membership card, drawn whole (the real card: metal, engraving, medallion, chip, battery or seal) */
/** etched circuit tracks on the card (design units: the card is 440 x 277)
/** a bus of parallel tracks around one centre line, offset with mitred 45-degree corners, the way a board is routed */
function bus(pts: [number, number][], offs: number[]): string[] {
  return offs.map((d) => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    const n = (q: [number, number], r: [number, number]) => { const dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const n1 = i > 0 ? n(a, p) : n(p, c), n2 = i < pts.length - 1 ? n(p, c) : n1;
    let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
    const k = d / Math.max(.5, mx * n1[0] + my * n1[1]);
    return (i ? 'L' : 'M') + (p[0] + mx * k).toFixed(1) + ' ' + (p[1] + my * k).toFixed(1);
  }).join(''));
}
/** the routing (card is 440 x 277): hologram into the medallion, the medallion out to the right edge and up to the top edge,
 *  and a short pair along the bottom between the level and the number; pads mark where a track lands on a part */
const TRACES: string[] = [
  ...bus([[180, 100], [214, 100], [232, 118], [251, 118]], [-5, 0, 5]),
  ...bus([[352, 129], [378, 129], [398, 109], [440, 109]], [-5, 0, 5]),
  ...bus([[301, 78], [301, 54], [323, 32], [440, 32]], [-5, 0, 5]),
  ...bus([[120, 243], [148, 243], [160, 231], [268, 231]], [-3.5, 3.5]),
];
const PADS: [number, number][] = [[180, 95], [180, 100], [180, 105], [268, 227.5], [268, 234.5], [120, 239.5], [120, 246.5]];
function Traces({ lit }: { lit: number }) {
  return (
    <svg className="mx-trace" viewBox="0 0 440 277" aria-hidden="true">
      <g className="hl">{TRACES.map((d, i) => <path key={i} d={d} />)}</g>
      <g className="b">{TRACES.map((d, i) => <path key={i} d={d} />)}</g>
      <g className="pd">{PADS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" />)}</g>
      {TRACES.map((d, i) => (i < lit ? <path key={'p' + i} className={'p q' + (i % 6)} d={d} /> : null))}
    </svg>
  );
}

function CardFace({ k, name, shop, lvl, engrave = false }: { k: Kind; name: string; shop: string; lvl: number; engrave?: boolean }) {
  const CC = CARDS[k], hl = CC.levels.length > 0, no = cardNo(k, name);
  return (
    <>
      <span className="cx-metal" aria-hidden="true" />
      <svg className="cx-guil" viewBox="0 0 400 252" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path className="f" d={GUIL.field} /><path d={GUIL.rose} /><path className="n" d={GUIL.fine} /></svg>
      {/* the medallion: our real logo struck in metal inside a fine radial disc with a beaded rim, our LED arc above it */}
      <span className="cx-med" aria-hidden="true"><svg className="arc" viewBox="0 0 100 100"><path d="M14 50a36 36 0 0 1 72 0" /></svg><span className="disc"><span className="coin"><img loading="lazy" decoding="async" src="/assets/se-logo-metal-320.webp" alt="" /></span></span></span>
      <span className="cx-line" aria-hidden="true" />
      <span className="cx-sheen" aria-hidden="true" />
      <Traces lit={hl ? Math.round(((lvl + 1) / CC.levels.length) * TRACES.length) : TRACES.length} />
      <span className="mx-frame" aria-hidden="true" />
      <CardDetail kind={k} />
      <div className="cx-card-in">
      <span className="top">
      <span className="brand"><span><b data-no-i18n="">{CC.name}</b><small>{T(CC.kind)}</small></span></span>
      {hl ? <Battery n={lvl} of={5} k={k} /> : <span className="cx-seal" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 15.3 6.8 18l1-5.8L3.6 8.1l5.8-.8z" /></svg></span>}
      </span>
      <span className="cx-chiprow" aria-hidden="true"><span className="chip"><i /><i /><i /></span><svg className="cx-nfc" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8.5 7.5a6 6 0 0 1 0 9M12 5a9.5 9.5 0 0 1 0 14M5 10a2.5 2.5 0 0 1 0 4" /></svg></span>
      <span className="nm" data-no-i18n={name ? '' : undefined}>{name ? (engrave ? Array.from(name).map((ch, i) => <i key={i}>{ch}</i>) : name) : T('Your name here')}</span>
      <span className="sh" data-no-i18n="">{CC.shop ? shop || T('Your shop') : ' '}</span>
      <span className="bot">
      <span><small>{hl ? T(k === 'grid' ? 'TRADE LEVEL' : 'LEVEL') : T('INVITATION')}</small><b>{hl ? T(CC.levels[lvl]) : T('Sam Partner member')}</b></span>
      <span className="no" data-no-i18n="">{no}</span>
      </span>
      </div>
    </>
  );
}

/** the back of a card: magnetic stripe, signature strip and code, a hologram, your level as the headline and what it gets
 *  you, the medallion as a faint watermark, fine print */
function CardBack({ k, name, lvl }: { k: Kind; name: string; lvl: number }) {
  const CC = CARDS[k], hl = CC.levels.length > 0, no = cardNo(k, name);
  return (
    <>
      <span className="cx-metal" aria-hidden="true" />
      <span className="mx-stripe" aria-hidden="true" />
      <span className="mx-sigl">{T('Authorised signature')}</span>
      <span className="mx-sig"><i data-no-i18n={name ? '' : undefined}>{name || T('Your name here')}</i></span>
      <span className="mx-cvv" data-no-i18n="">{no.slice(-3)}</span>
      <span className="mx-holo" aria-hidden="true">
        <svg viewBox="0 0 72 40"><g fill="none" strokeWidth=".45">{Array.from({ length: 9 }, (_, i) => <circle key={i} cx="36" cy="20" r={4 + i * 3.4} />)}{Array.from({ length: 12 }, (_, i) => <ellipse key={'e' + i} cx="36" cy="20" rx="30" ry="9" transform={'rotate(' + i * 15 + ' 36 20)'} />)}</g><text x="36" y="23.5" textAnchor="middle">SE</text></svg>
      </span>
      <span className="mx-bk">
        <small>{hl ? T(k === 'grid' ? 'TRADE LEVEL' : 'LEVEL') : T('INVITATION')}</small>
        <b>{hl ? T(CC.levels[lvl]) : T('Sam Partner member')}</b>
        <em>{hl ? T(CC.req[lvl]) : T('By invitation only')}</em>
      </span>
      {hl ? (
        <span className="mx-path" aria-hidden="true">{CC.levels.map((l, i) => <span key={l} className={i < lvl ? 'done' : i === lvl ? 'on' : ''}><b /><small>{T(l)}</small></span>)}</span>
      ) : null}
      <span className={'mx-bk2' + (hl ? '' : ' inv')}>
        <span className="mx-pk">{(hl ? CC.perks[lvl] : CC.perks.flat().slice(0, 4)).map((p) => <span key={p}><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{T(p)}</span>)}</span>
      </span>
      <span className="mx-fine" data-no-i18n="">{no} · DEIRA, DUBAI</span>
      <span className="mx-wmk" data-no-i18n="" aria-hidden="true">SAM ELECTRONICS</span>
    </>
  );
}

/** the metal each card is made of: platinum white for everyone, graphite for the trade, gold for the invitation */
const MAT: Record<Kind, Kind> = { circuit: 'circle', grid: 'circuit', circle: 'grid' };

export default function SECircuit() {
  const [order, setOrder] = useState<Kind[]>(ORDER), [name, setName] = useState(''), [shop, setShop] = useState(''), [lvl, setLvl] = useState(0), [flip, setFlip] = useState(false);
  const kind = order[0], C = CARDS[kind], hasLv = C.levels.length > 0;
  const waNo = (typeof window !== 'undefined' && (window as unknown as { SE_DATA?: { contact?: { wa?: string } } }).SE_DATA?.contact?.wa) || '971503420015';
  const msg = kind === 'circle'
    ? `*SAM PARTNER · LOYALTY CARD*\n\nName: ${name.trim() || '—'}\n\nI would like to be considered for the Sam Partner loyalty card.\nSent from the Sam Electronics website`
    : `*${C.name} · ${C.kind.toUpperCase()}*\n\nName: ${name.trim() || '—'}${shop.trim() ? '\nShop / company: ' + shop.trim() : ''}\nLevel I am aiming for: ${C.levels[lvl]}\n\n${kind === 'grid' ? 'Please send me the Grid card application.' : 'Please help me register.'}\nSent from the Sam Electronics website`;
  const wa = 'https://wa.me/' + waNo + '?text=' + encodeURIComponent(msg);

  // bring a card to the front: the others keep their order behind it
  const pick = (k: Kind) => { if (k === kind) return; setOrder((o) => [k, ...o.filter((x) => x !== k)]); setLvl(0); setFlip(false); play('tab'); };
  // the light and the tilt follow the pointer over the stage
  const stage = useRef<HTMLDivElement>(null);
  const tilt = (e: React.PointerEvent) => { const s = stage.current; if (!s || e.pointerType === 'touch') return; const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; s.style.setProperty('--rx', ((0.5 - y) * 14).toFixed(2) + 'deg'); s.style.setProperty('--ry', ((x - 0.5) * 18).toFixed(2) + 'deg'); s.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); s.style.setProperty('--gy', (y * 100).toFixed(1) + '%'); };
  const untilt = () => { const s = stage.current; if (!s) return; s.style.setProperty('--rx', '0deg'); s.style.setProperty('--ry', '0deg'); s.style.setProperty('--gx', '30%'); s.style.setProperty('--gy', '20%'); };
  // each card is drawn at its full design size (440 px wide) and scaled as one piece to the space it has, so it looks the
  // same on a phone as on a laptop, only smaller
  const stack = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stack.current; if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => el.style.setProperty('--s', (el.clientWidth / 440).toFixed(4)));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const nm = name.trim();

  return (
    <section id="circuit" data-tone="yel" data-screen-label="Sam Charge" className="cx mx">
      {/* H.11.1h · owner (Dec): "just show the cards, but premium, high quality and fun". No props: the three real cards stacked in
          depth on the right, laid out like the rest of Home. Tap a card behind and it shuffles to the front; the front card tilts
          with the pointer and the light slides across its metal; your name engraves onto it letter by letter; tap it to flip it
          over and read what your level gets you on the back. */}
      <div className="mx-grid">
        <div className="mx-l">
          <span className="cx-eb">SAM CHARGE · MEMBERSHIP</span>
          <h2 className="cx-h"><span>Choose your card.</span> <span>Make it yours.</span></h2>
          <p className="cx-p">One for customers, one for suppliers, and one we give to our most loyal customers. Each is earned its own way.</p>

          <div className="mx-panel">
            <span className="mx-ph">{T('Choose your card')}</span>
            <div className="mx-seg" role="tablist" aria-label={T('Choose your card')}>
              {ORDER.map((k) => (
                <button key={k} type="button" role="tab" aria-selected={kind === k} className={'k-' + MAT[k] + (kind === k ? ' on' : '')} onClick={() => pick(k)} data-sound="tab">
                  <span className="mx-mini" aria-hidden="true"><span className={'cx-card k-' + MAT[k] + ' mx-face'}><CardFace k={k} name="" shop="" lvl={0} /></span></span><span className="mx-nm"><b data-no-i18n="">{CARDS[k].name.replace('SAM ', '')}</b><small>{T(CARDS[k].kind)}</small></span>
                </button>
              ))}
            </div>
            <span className="mx-ph">{T('Name on the card')}</span>
            <label className="mx-f"><input value={name} onChange={(e) => setName(e.target.value)} maxLength={22} placeholder={T('Type your name')} /></label>
            {C.shop ? <label className="mx-f"><span>{T('Shop or company')}</span><input value={shop} onChange={(e) => setShop(e.target.value)} maxLength={28} placeholder="e.g. Al Murar Mobiles" /></label> : null}
            {hasLv ? (
              <><span className="mx-ph">{T('Level')}</span>
              <div className="mx-lv">
                <span className="mx-lv-h"><b>{T(C.levels[lvl])}</b><em>{T(C.req[lvl])}</em></span>
                <span className="mx-track" role="radiogroup" aria-label={T('Level')} style={{ ['--p' as string]: String(lvl / (C.levels.length - 1)) }}>
                  <span className="mx-fill" aria-hidden="true" />
                  {C.levels.map((l, i) => <button key={l} type="button" role="radio" aria-checked={lvl === i} aria-label={T(l)} className={i <= lvl ? 'on' : ''} onClick={() => setLvl(i)} data-sound="toggle"><small>{T(l)}</small></button>)}
                </span>
              </div></>
            ) : (
              <><span className="mx-ph">{T('Level')}</span><div className="mx-lv inv"><span className="mx-lv-h"><b>{T('By invitation only')}</b></span><em>{T('No levels and no points: management chooses who receives it.')}</em></div></>
            )}
          </div>
          <a className="cx-btn mx-cta" href={wa} target="_blank" rel="noopener noreferrer">{T(C.cta)}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
        </div>

        <div className="mx-r">
        <div className={'mx-stage k-' + MAT[kind]} ref={stage} onPointerMove={tilt} onPointerLeave={untilt}>
          <span className="mx-glow" aria-hidden="true" />
          <div className="mx-stack" ref={stack}>
            {order.slice().reverse().map((k) => {
              const at = order.indexOf(k), front = at === 0;
              return (
                <div key={k} className={'mx-slot p' + at + (front && flip ? ' flipped' : '')} onClick={() => (front ? setFlip((f) => !f) : pick(k))} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (front) setFlip((f) => !f); else pick(k); } }} role="button" tabIndex={0} aria-label={front ? T('Tap the card to flip it') : CARDS[k].name + ' · ' + T(CARDS[k].for)} data-sound={front ? 'toggle' : undefined}>
                  <div className="mx-tilt">
                    <div className="mx-flip">
                      <div className={'cx-card k-' + MAT[k] + ' mx-face'}>
                        <CardFace k={k} name={front ? nm : ''} shop={front ? shop.trim() : ''} lvl={front ? lvl : 0} engrave={front} />
                        <span className="mx-glare" aria-hidden="true" />
                      </div>
                      {front ? <div className={'cx-card k-' + MAT[k] + ' mx-face mx-rear'}><CardBack k={k} name={nm} lvl={lvl} /><span className="mx-glare" aria-hidden="true" /></div> : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <span className="mx-floor" aria-hidden="true" />
          <span className="mx-plinth" aria-hidden="true"><i /></span>
          <small className="mx-hint mx-pill"><i aria-hidden="true" /><span>{flip ? T('Tap the card to turn it back') : T('Tap the card to flip it')}</span><em aria-hidden="true">·</em><span>{T('Tap a card behind to bring it forward')}</span></small>
        </div>
          <div className="mx-cap" key={'c' + kind}><b data-no-i18n="">{C.name}</b><span>{T(C.for)}</span></div>
          <ol className="mx-steps" key={'s' + kind}>{C.steps.map(([t, d], i) => <li key={t}><i>{i + 1}</i><b>{T(t)}</b><em>{T(d)}</em></li>)}</ol>
        </div>
      </div>
    </section>
  );
}
