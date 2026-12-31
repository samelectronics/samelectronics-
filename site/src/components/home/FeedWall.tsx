'use client';
// Owner (16 Nov): "The Feed" redesigned. Our channels as they really look: three phones fanned like a stack of stories,
// each playing our posts (stock drops, restocks, offers, bench tests) with story bars, likes and captions; one row of
// the three networks in their own colours with ONE QR code that follows the chosen network; and a slim moving strip
// with the next landing and this week's drops. Yellow section in the page's colour order.
import React, { useEffect, useRef, useState } from 'react';
import { T } from '@/components/site/ui';
import QrCode from '@/components/site/QrCode';

const NET = [
  { id: 'ig', name: 'Instagram', href: 'https://instagram.com/samelectronics.uae', n: '12.4K', c: 'linear-gradient(45deg,#F58529,#DD2A7B 50%,#8134AF)', icon: '/icons/instagram.svg' },
  { id: 'tt', name: 'TikTok', href: 'https://www.tiktok.com/@samelectronics.uae', n: '8.1K', c: '#111111', icon: '/icons/tiktok.svg' },
  { id: 'fb', name: 'Facebook', href: 'https://facebook.com/samelectronics.uae', n: '5.6K', c: '#1877F2', icon: '/icons/facebook.svg' },
];
const POSTS = [
  { tag: 'STOCK DROP', t: 'Just landed: iPhone 15 Pro OLED screens', m: '12 boxes · Deira', img: '/assets/pose/samsung-sp-480.webp', bg: '#F7C032', likes: 412 },
  { tag: 'RESTOCK', t: 'Galaxy A54 batteries back in stock', m: 'All grades', img: '/assets/pose/solo-bat-480.webp', bg: '#F2F3F4', likes: 268 },
  { tag: 'OFFER', t: 'This week: −18% on back glass', m: 'Ends Friday', img: '/assets/pose/solo-bcv-480.webp', bg: '#26282B', likes: 351 },
  { tag: 'BENCH TEST', t: 'Pixel 8 Pro cameras, tested', m: 'Before they ship', img: '/assets/pose/solo-cam-480.webp', bg: '#FFFFFF', likes: 187 },
];
const STEP = 3200;
const WALL = ['samsung-sp', 'solo-bat', 'solo-bcv', 'solo-cam', 'apple-sp', 'solo-scr', 'xiaomi-sp', 'solo-flx', 'google-sp', 'solo-board', 'huawei-sp', 'rep-fixed'].map((n) => '/assets/pose/' + n + '-480.webp');

// owner R18 #33: the same rounded, logo-centred QR as the contact sheets, with the network's own mark in the middle
function Qr({ text, icon }: { text: string; icon: string }) {
  return <span className="fw-qr-svg" aria-hidden="true"><QrCode text={text} logo={<img src={icon} alt="" />} /></span>;
}
// owner R18 #33 ("so dead and empty, just the phone sitting there"): live activity cards drift in around the phone, one at a time,
// like the notifications a shop sees on its own account (sample texts; nothing is drawn inside the phone's glass)
const NOTE = [
  { k: 'like', t: '412 likes', s: 'Stock drop · iPhone 15 Pro OLED' },
  { k: 'follow', t: 'New follower', s: '@deira.fix.center' },
  { k: 'comment', t: '“Price for 20 × A54?”', s: 'Answered in 4 min' },
  { k: 'save', t: 'Saved 86 times', s: 'Battery week · −15%' },
];

// owner (CC18, 4th ask): "the phone is some 2D game, the screen is broken, contents going outside of the phone itself".
// The wall of floating cards and the flat phone are gone. One real phone, turned slightly toward the text, with a titanium
// frame, a black bezel and a visible side edge; the chosen network's profile lives INSIDE the glass only: the app bar and
// tab bar stay put, the profile and its grid scroll slowly underneath, a new post drops into the first tile, and the
// hearts rise from the bottom corner and fade before the screen edge. Nothing is drawn outside the device.
const TILES = WALL.concat(WALL.slice(0, 3));
type Act = { post: number | null; setPost: (n: number | null) => void; liked: Record<string, boolean>; like: (key: string, on?: boolean) => void; followed: boolean; follow: () => void; burst: () => void; pop: number };
function Device({ net, k, hearts, a }: { net: (typeof NET)[number]; k: number; hearts: { id: number; x: number; s: number; r: number; c: number }[]; a: Act }) {
  const tt = net.id === 'tt', fb = net.id === 'fb';
  const first = TILES[k % TILES.length];
  const grid = TILES.map((w, i) => (i === 0 ? first : TILES[(i + k) % TILES.length]));
  return (
    <div className={'fx n-' + net.id + (a.post !== null ? ' open' : '')} style={{ ['--c' as string]: net.c } as React.CSSProperties} aria-hidden="true">
      <span className="fx-floor" />
      <div className="fx-tilt">
        {/* R33 G24 (owner: "the screen sometimes drifts out of the frame, treat them as one part"): the pointer tilt used to turn
            each layer around its own centre, so the glass slid against the metal; now one rig turns, every layer with it */}
        <div className="fx-rig">
        <span className="fx-back" />
        {/* owner R20 #10: a real 3D phone, the whole rounded body is extruded (metal slices) instead of a paper-thin plate */}<span className="fx-ext">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ ['--i' as string]: i } as React.CSSProperties} />)}</span>
        <span className="fx-side"><i className="v1" /><i className="v2" /></span>
        <div className="fx-body">
          <span className="fx-btn b1" /><span className="fx-btn b2" /><span className="fx-btn b3" />
          <div className="fx-bezel">
            <div className="fx-scr">
              <div className="fx-app" key={net.id}>
                <span className="fx-sb"><b>9:41</b><span className="fx-isl" /><i className="sig" /><i className="bat" /></span>
                <span className="fx-bar">{fb ? <><b>Sam Electronics</b><i className="srch" /></> : tt ? <><i className="usr" /><b>Sam Electronics</b><i className="menu" /></> : <><b>samelectronics.uae</b><i className="vf" /><i className="menu" /></>}</span>
                <div className="fx-feed">
                  {fb ? <span className="fx-cover"><img src="/assets/se-logo-320.webp" alt="" loading="lazy" decoding="async" /><b>QUALITY · WARRANTY · PRICE</b></span> : null}
                  <span className={'fx-head' + (tt ? ' c' : fb ? ' fb' : '')}>
                    <span className="fx-ava"><img src="/assets/se-logo-metal-128.webp" alt="" loading="lazy" decoding="async" /></span>
                    <span className="fx-nums">
                      <span><b>{tt ? 214 : POSTS.length * 31}</b><small>{T(tt ? 'Following' : 'posts')}</small></span>
                      <span><b>{net.n}</b><small>{T('followers')}</small></span>
                      <span><b>{tt ? '96K' : 214}</b><small>{T(tt ? 'Likes' : 'following')}</small></span>
                    </span>
                  </span>
                  <span className={'fx-bio' + (tt ? ' c' : '')}><b>Sam Electronics</b><small>{T('Phone parts in every grade · Deira, Dubai · since 2003')}</small></span>
                  <span className="fx-btns"><i className={'go' + (a.followed ? ' done' : '')} onClick={a.follow}>{a.followed ? T('Following') + ' ✓' : T('Follow')}</i><i onClick={() => window.open(net.href, '_blank', 'noopener')}>{T('Message')}</i></span>
                  {!tt && !fb ? <span className="fx-hl">{['Stock', 'Repairs', 'Offers'].map((h, i) => <span key={h}><i><img src={WALL[i * 2 + 1]} alt="" loading="lazy" decoding="async" /></i><small>{T(h)}</small></span>)}</span> : null}
                  <span className="fx-tabs"><i className="on" /><i /><i /></span>
                  <span className={'fx-grid' + (tt ? ' tt' : '')}>
                    {grid.map((w, i) => (
                      <span key={i === 0 ? 'n' + k : i} className={'fx-t' + (i === 0 ? ' new' : '')} onClick={() => a.setPost(i)}><img src={w} alt="" loading="lazy" decoding="async" />{tt ? <em>▶ {((i * 37 + 11) % 90 + 4) + '.' + (i % 9) + 'K'}</em> : null}</span>
                    ))}
                  </span>
                </div>
                <span className="fx-nav"><i className="h" /><i className="s" /><i className="p" /><i className="r" /><i className="me"><img src="/assets/se-logo-128.webp" alt="" loading="lazy" decoding="async" /></i></span>
              </div>
              {a.post !== null ? (() => { const P = POSTS[a.post % POSTS.length], img = grid[a.post] || P.img, key = net.id + a.post, on = !!a.liked[key]; let lastTap = 0; return (
                <div className="fx-post" key={key}>
                  <span className="fx-post-h"><i className="bk" onClick={() => a.setPost(null)}>‹</i><span className="fx-ava"><img src="/assets/se-logo-metal-128.webp" alt="" /></span><b>{tt || fb ? 'Sam Electronics' : 'samelectronics.uae'}</b><em>{T(P.tag)}</em></span>
                  <span className="fx-post-img" style={{ ['--bg' as string]: P.bg } as React.CSSProperties} onClick={() => { const n = Date.now(); if (n - lastTap < 320) { a.like(key, true); a.burst(); } lastTap = n; }} onDoubleClick={() => { a.like(key, true); a.burst(); }}>
                    <img src={img} alt="" />{a.pop ? <i className="big" key={a.pop} /> : null}
                  </span>
                  <span className="fx-post-acts"><i className={'lk' + (on ? ' on' : '')} onClick={() => { a.like(key); if (!on) a.burst(); }} /><i className="cm" /><i className="sh" /></span>
                  <b className="fx-post-n">{(P.likes + (on ? 1 : 0)).toLocaleString()} {T('likes')}</b>
                  <span className="fx-post-c"><b>{tt || fb ? 'Sam Electronics' : 'samelectronics.uae'}</b> {T(P.t)} · {T(P.m)}</span>
                  <small className="fx-post-hint">{T('Double-tap to like')}</small>
                </div>); })() : null}
              {/* R22 #35 (owner: "those floating pop-ups are ugly"): the activity arrives as the phone's own banner */}
              {(() => { const n = NOTE[k % NOTE.length]; return <span className={'fx-ban k-' + n.k} key={'ban' + k}><i className="ap"><img src={net.icon} alt="" /></i><span><small>{net.name.toUpperCase()} · {T('now')}</small><b>{T(n.t)}</b><em>{T(n.s)}</em></span></span>; })()}
              <span className="fx-hearts">{hearts.map((h) => <i key={h.id} className={'c' + h.c} style={{ ['--x' as string]: h.x + 'px', ['--s' as string]: h.s, ['--r' as string]: h.r + 'deg' } as React.CSSProperties} />)}</span>
              <span className="fx-home" />
              <span className="fx-glare" />
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

export default function FeedWall() {
  const ref = useRef<HTMLElement>(null), [k, setK] = useState(0), [net, setNet] = useState(0), [live, setLive] = useState(false), [hold, setHold] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return; let iv = 0;
    const io = new IntersectionObserver(([e]) => { setLive(e.isIntersecting); }, { threshold: [0, 0.1] }); io.observe(el);
    iv = window.setInterval(() => { if (!document.hidden) setK((v) => v + 1); }, STEP);
    return () => { io.disconnect(); window.clearInterval(iv); };
  }, []);
  useEffect(() => { if (!live) return; if (hold) return; const t = window.setInterval(() => setNet((n) => (n + 1) % NET.length), STEP * 2); return () => window.clearInterval(t); }, [live, hold]);
  // owner (18 Nov): "hearts going out of the phones, fading away"
  const [hearts, setHearts] = useState<{ id: number; x: number; s: number; r: number; c: number }[]>([]);
  useEffect(() => {
    if (!live) return; let n = 0;
    const t = window.setInterval(() => { if (document.hidden) return; const id = ++n + Date.now(); setHearts((h) => [...h.slice(-10), { id, x: Math.random() * 28 - 14, s: 0.6 + Math.random() * 0.5, r: Math.random() * 40 - 20, c: Math.random() < 0.72 ? 0 : Math.random() < 0.5 ? 1 : 2 }]); window.setTimeout(() => setHearts((h) => h.filter((x) => x.id !== id)), 3200); }, 640);
    return () => window.clearInterval(t);
  }, [live]);
  // owner (final round): "make the phone really interactive": tilt to the pointer, swipe to change network,
  // Follow → Following ✓, tap a post to open it inside the phone, double-tap to like with a big heart.
  const [post, setPost] = useState<number | null>(null), [liked, setLiked] = useState<Record<string, boolean>>({}), [followed, setFollowed] = useState<Record<string, boolean>>({}), [pop, setPop] = useState(0);
  const burst = () => { setPop(Date.now()); const b = Date.now(); setHearts((h) => [...h.slice(-6), ...[0, 1, 2, 3, 4].map((j) => ({ id: b + j, x: Math.random() * 60 - 30, s: 0.7 + Math.random() * 0.6, r: Math.random() * 50 - 25, c: j % 3 }))]); window.setTimeout(() => setHearts((h) => h.filter((x) => x.id < b || x.id > b + 4)), 2600); };
  useEffect(() => { setPost(null); }, [net]);
  useEffect(() => { if (post !== null) setHold(true); }, [post]);
  const stage = useRef<HTMLDivElement>(null), sw = useRef<{ x: number; y: number } | null>(null);
  // R28 (owner: "the social media phone is still 2D"): once the section is near, the phone gets its real 3D body
  // (public/se-feed-3d.js: WebGL titanium frame, keys and camera bump, one rotation shared with the live DOM screen)
  const gl3 = useRef(false);
  useEffect(() => { if (!live || gl3.current) return; const fx = stage.current?.querySelector<HTMLElement>('.fx'); if (!fx) return; gl3.current = true; let stop: (() => void) | null = null, dead = false;
    import(/* webpackIgnore: true */ new URL('/se-feed-3d.js', location.href).href).then((m) => m.mountFeedPhone(fx)).then((f) => { if (dead) f(); else stop = f; }).catch(() => { gl3.current = false; });
    return () => { dead = true; if (stop) stop(); gl3.current = false; }; }, [live]);
  const tilt = (e: React.PointerEvent) => { const el = stage.current; if (!el || e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(); const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5; el.style.setProperty('--py', (dx * 16).toFixed(2) + 'deg'); el.style.setProperty('--px', (-dy * 10).toFixed(2) + 'deg'); };
  const untilt = () => { const el = stage.current; if (!el) return; el.style.setProperty('--py', '0deg'); el.style.setProperty('--px', '0deg'); };
  const down = (e: React.PointerEvent) => { sw.current = { x: e.clientX, y: e.clientY }; };
  const up = (e: React.PointerEvent) => { const s0 = sw.current; sw.current = null; if (!s0 || post !== null) return; const dx = e.clientX - s0.x; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s0.y) * 1.4) { setHold(true); const dir = (document.documentElement.dir === 'rtl' ? -1 : 1) * (dx < 0 ? 1 : -1); setNet((n) => (n + dir + NET.length) % NET.length); } };
  const N = NET[net];
  const act: Act = { post, setPost, liked, like: (key, on) => setLiked((l) => ({ ...l, [key]: on === undefined ? !l[key] : on })), followed: !!followed[N.id], follow: () => { setFollowed((f) => ({ ...f, [N.id]: !f[N.id] })); if (!followed[N.id]) burst(); }, burst, pop };
  return (
    <section id="social" ref={ref} className={'fw fw-r22 net-' + N.id + (live ? ' on' : '')} data-tone="dark" data-screen-label="The Feed">
      <div className="fw-in">
        <div className="fw-l">
          <span className="fw-eb">{T('THE FEED')} · <bdi>@SAMELECTRONICS.UAE</bdi></span>
          <h2 className="fw-h">{T('Follow us for daily stock drops.')}</h2>
          <p className="fw-p">{T('New stock, offers and bench tests go up first on our channels. Scan a code or tap Follow.')}</p>
          <div className="fw-nets" role="tablist" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
            {NET.map((n, i) => (
              <button key={n.id} type="button" role="tab" aria-selected={i === net} className={'fw-net-b' + (i === net ? ' on' : '')} onClick={() => setNet(i)} style={{ ['--c' as string]: n.c } as React.CSSProperties}>
                <span className="fw-ico"><img loading="lazy" decoding="async" src={n.icon} alt="" /></span><span><b>{n.name}</b><small>{n.n} {T('followers')}</small></span>
              </button>
            ))}
          </div>
          <div className="fw-qr" key={N.id}>
            <Qr text={N.href} icon={N.icon} />
            <span><small>{T('Scan with your phone')}</small><b>{N.name}</b><a className="fw-follow" href={N.href} target="_blank" rel="noopener noreferrer" style={{ ['--c' as string]: N.c } as React.CSSProperties}>{T('Follow')} <i>→</i></a></span>
          </div>
        </div>
        <div className="fw-stage" ref={stage} aria-label={T('Our latest posts')} onPointerMove={tilt} onPointerLeave={() => { untilt(); if (post === null) setHold(false); }} onPointerEnter={() => setHold(true)} onPointerDown={down} onPointerUp={up}>
          <span className="fw-glow" aria-hidden="true" />
          {/* R33 G24 (owner: "the right side is kinda empty, add something creative, not those ugly bars of text"): the feed spills
              out of the phone, a tilted wall of our posts drifting past behind it, two columns up, two down */}
          <span className="fw-reel" aria-hidden="true">{[0, 1, 2, 3].map((c) => (
            <span key={c} className={'c c' + c}>{[0, 1].flatMap((d) => WALL.map((src, i) => { const j = (i + c * 3) % WALL.length; return <i key={d + '-' + i} className={'t' + ((j + c) % 3)}><img src={WALL[j]} alt="" loading="lazy" decoding="async" />{(j + c) % 4 === 1 ? <em><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.9 1.3 5.4 3.3 1.5-2 3.3-3.3 5.4-3.3 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z" /></svg>{(1.2 + ((j * 7 + c * 3) % 9) * 0.7).toFixed(1)}K</em> : null}</i>; }))}</span>
          ))}</span>
          <span className="fw-orb o1" aria-hidden="true" /><span className="fw-orb o2" aria-hidden="true" /><span className="fw-orb o3" aria-hidden="true" />
          <Device net={N} k={k} hearts={hearts} a={act} />
          <small className="fw-try">{T('Tap a post · double-tap to like · swipe to switch')}</small>
        </div>
      </div>
    </section>
  );
}
