// Owner approval page for the Shop tag colours (SHOP_PLAN_R17 S-8a / question C4). English only, like every admin tool,
// and not indexed. Left: the tags the site shows today. Right: the proposed system, one colour per quality tier from best
// to basic, makers as quiet outlined labels. Nothing on the live site changes until the owner approves.
import { GradeTag, MakerTag } from '@/components/shop/Tags';

export const metadata = { title: 'Sam Electronics - Tag colours', robots: { index: false, follow: false } };

const GRADES: [string, string][] = [['OR', 'Original'], ['OL', 'OLED Soft'], ['OB', 'OLED Big'], ['OS', 'OLED Small'], ['IN', 'Incell'], ['AQ', 'AAA'], ['AA', 'AA'], ['CO', 'Compatible'], ['ST', 'Standard'], ['OT', 'Other']];
const MAKERS: [string, string][] = [['service-pack', 'Service Pack'], ['oem', 'OEM'], ['gx', 'GX'], ['zy', 'ZY'], ['yk', 'YK'], ['taiwan', 'Taiwan'], ['repaied', 'Repaired OLED']];
const TIERS: { n: string; note: string; g: [string, string, string, string][] }[] = [
  { n: '1 · Best', note: 'The real part. Our brand colours: graphite with yellow text.', g: [['OR', 'Original', '#26282B', '#F7C032']] },
  { n: '2 · OLED', note: 'One green family, darkest = closest to original.', g: [['OL', 'OLED Soft', '#0A5F35', '#fff'], ['OB', 'OLED Big', '#0B6B3C', '#fff'], ['OS', 'OLED Small', '#117A45', '#fff']] },
  { n: '3 · Incell', note: 'One clear blue.', g: [['IN', 'Incell', '#1F56C8', '#fff']] },
  { n: '4 · Copy', note: 'Warm orange, never close to our yellow.', g: [['AQ', 'AAA', '#994708', '#fff'], ['AA', 'AA', '#B0530B', '#fff']] },
  { n: '5 · Basic', note: 'Greys, from strongest to lightest.', g: [['CO', 'Compatible', '#3D4146', '#fff'], ['ST', 'Standard', '#5A5E64', '#fff'], ['OT', 'Other', '#71757B', '#fff']] },
];
const NEW: Record<string, [string, string]> = Object.fromEntries(TIERS.flatMap((t) => t.g.map(([k, , b, c]) => [k, [b, c]])));

const css = `
.tgp{min-height:100vh;background:#F2F3F4;color:#26282B;font:400 15px/1.5 Inter,system-ui,sans-serif;padding:110px 24px 80px}
.tgp-in{max-width:1120px;margin:0 auto}
.tgp h1{font:750 34px/1.1 'Space Grotesk',Inter,sans-serif;margin:0 0 8px;letter-spacing:-.01em}
.tgp h2{font:700 20px/1.2 'Space Grotesk',Inter,sans-serif;margin:0 0 14px}
.tgp-lead{max-width:720px;color:#4A4E54;margin:0 0 28px}
.tgp-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.tgp-card{background:#fff;border-radius:24px;padding:24px;box-shadow:0 1px 0 rgba(0,0,0,.04),0 18px 40px -28px rgba(0,0,0,.35)}
.tgp-card.dk{background:#26282B;color:#fff}
.tgp-k{font:700 11px 'JetBrains Mono',monospace;letter-spacing:.14em;color:#6B6F75;margin-bottom:12px;display:block}
.tgp-card.dk .tgp-k{color:#9DA1A6}
.tgp-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.tgp-tier{display:grid;grid-template-columns:110px 1fr;gap:12px;align-items:start;padding:12px 0;border-top:1px solid #ECEDEF}
.tgp-tier:first-of-type{border-top:0}
.tgp-tier b{font:700 13px Inter,sans-serif}
.tgp-tier small{display:block;color:#6B6F75;font-size:12.5px;margin-top:6px}
.nt{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:6px;font:650 11.5px/1 Inter,system-ui,sans-serif;white-space:nowrap}
.nm{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:99px;font:550 11.5px/1 Inter,system-ui,sans-serif;color:#3D3E3F;background:#fff;box-shadow:inset 0 0 0 1.5px #C9CCD0}
.tgp-card.dk .nm{color:#E4E6E8;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22)}
.tgp-pc{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:8px}
.tgp-p{border-radius:16px;background:#F7F8F9;padding:14px;display:flex;flex-direction:column;gap:8px}
.tgp-card.dk .tgp-p{background:#323438}
.tgp-p strong{font:650 13.5px/1.3 Inter,sans-serif}
.tgp-p em{font:700 15px 'Space Grotesk',sans-serif;font-style:normal}
.tgp-ok{margin-top:28px;background:#F7C032;color:#26282B;border-radius:16px;padding:16px 20px;font-weight:600}
@media (max-width:820px){.tgp-grid,.tgp-pc{grid-template-columns:1fr}.tgp-tier{grid-template-columns:1fr}}
`;

const Nt = ({ k, n }: { k: string; n: string }) => <span className="nt" style={{ background: NEW[k][0], color: NEW[k][1] }}>{n}</span>;
const CARDS: [string, string, string, string, string][] = [['iPhone 13 Screen', 'OR', 'Original', 'Service Pack', 'AED 640'], ['Galaxy S23 Screen', 'OL', 'OLED Soft', 'GX', 'AED 205'], ['iPhone 11 Screen', 'IN', 'Incell', 'ZY', 'AED 95']];

export default function Page() {
  return (
    <main className="tgp">
      <style>{css}</style>
      <div className="tgp-in">
        <h1>Tag colours: please approve</h1>
        <p className="tgp-lead">Today every quality has its own unrelated colour, so the tags look busy and say nothing about quality. The proposal gives one colour per quality level, from best to basic, and keeps makers as quiet outlined labels. The name is always written inside, so the colour is never the only clue.</p>
        <div className="tgp-grid">
          <section className="tgp-card">
            <span className="tgp-k">TODAY ON THE SITE</span>
            <h2>Qualities</h2>
            <div className="tgp-row">{GRADES.map(([g, n]) => <GradeTag key={g} g={g} name={n} />)}</div>
            <h2>Makers</h2>
            <div className="tgp-row">{MAKERS.map(([m, n]) => <MakerTag key={m} m={m} name={n} />)}</div>
          </section>
          <section className="tgp-card">
            <span className="tgp-k">PROPOSED · BEST TO BASIC</span>
            {TIERS.map((t) => (
              <div className="tgp-tier" key={t.n}>
                <div><b>{t.n}</b><small>{t.note}</small></div>
                <div className="tgp-row" style={{ marginBottom: 0 }}>{t.g.map(([k, n]) => <Nt key={k} k={k} n={n} />)}</div>
              </div>
            ))}
            <div className="tgp-tier"><div><b>Makers</b><small>Outlined, no colour.</small></div><div className="tgp-row" style={{ marginBottom: 0 }}>{MAKERS.map(([m, n]) => <span className="nm" key={m}>{n}</span>)}</div></div>
          </section>
        </div>
        {[false, true].map((dk) => (
          <section className={'tgp-card' + (dk ? ' dk' : '')} style={{ marginTop: 20 }} key={String(dk)}>
            <span className="tgp-k">PROPOSED ON PRODUCT CARDS · {dk ? 'DARK' : 'LIGHT'}</span>
            <div className="tgp-pc">{CARDS.map(([t, k, n, m, pr]) => (
              <div className="tgp-p" key={t}><strong>{t}</strong><span className="tgp-row" style={{ marginBottom: 0 }}><Nt k={k} n={n} /><span className="nm">{m}</span></span><em>{pr}</em></div>
            ))}</div>
          </section>
        ))}
        <p className="tgp-ok">To approve, tell Claude “approve the tag colours”. To change one, say which tier and which colour.</p>
      </div>
    </main>
  );
}
