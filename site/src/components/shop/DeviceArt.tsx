// One drawn family for every device that has no confirmed photo yet (Find My Part, Add a device, My devices).
// Same canvas (4:3), same light (top left), same soft contact shadow, true proportions:
//   phone / tablet: the back panel angled behind, the screen in front to the lower right
//   watch: the face, the case with its crown and button, and the strap above and below
//   laptop: opened at an angle, screen and keyboard
// Phones use the studio back render for their brand, so the back looks like the real camera layout.
import React, { useId } from 'react';

export type ArtKind = 'phone' | 'tablet' | 'watch' | 'laptop';
const BACK: Record<string, string> = { apple: 'apple', samsung: 'samsung', google: 'google', xiaomi: 'xiaomi', redmi: 'xiaomi', poco: 'xiaomi', huawei: 'huawei', honor: 'huawei' };

export default function DeviceArt({ kind, brand = '', h = 48, className = '' }: { kind: ArtKind | string; brand?: string; h?: number; className?: string }) {
  const u = useId().replace(/[^a-z0-9]/gi, '');
  const k = (['phone', 'tablet', 'watch', 'laptop'].includes(kind) ? kind : 'phone') as ArtKind;
  const g = (n: string) => `url(#${u}${n})`;
  const frame = (x: number, y: number, w: number, hh: number, r: number, rot: number, island: 'pill' | 'dot' | 'none') => {
    const cx = x + w / 2, cy = y + hh / 2;
    return (
      <g transform={`rotate(${rot} ${cx} ${cy})`}>
        <rect x={x} y={y} width={w} height={hh} rx={r} fill={g('m')} />
        <rect x={x + .7} y={y + .7} width={w - 1.4} height={hh - 1.4} rx={r - .6} fill="#08090A" />
        <rect x={x + 1.7} y={y + 1.7} width={w - 3.4} height={hh - 3.4} rx={Math.max(1, r - 1.8)} fill={g('g')} />
        <rect x={x + 1.7} y={y + 1.7} width={w - 3.4} height={hh - 3.4} rx={Math.max(1, r - 1.8)} fill={g('r')} />
        {island === 'pill' ? <rect x={cx - 3.4} y={y + 3} width="6.8" height="2" rx="1" fill="#000" /> : island === 'dot' ? <circle cx={cx} cy={y + 3} r=".7" fill="#1A1C1F" /> : null}
      </g>
    );
  };
  let art: React.ReactNode;
  if (k === 'phone') {
    art = (
      <>
        <image href={'/assets/devices/' + (BACK[brand] || 'generic') + '.webp'} x="19" y="5" width="31" height="66.4" transform="rotate(-7 34.5 38)" preserveAspectRatio="xMidYMid meet" />
        {frame(62, 21, 27, 58, 6.5, 5, 'pill')}
      </>
    );
  } else if (k === 'tablet') {
    art = (
      <>
        <g transform="rotate(-6 37 38)">
          <rect x="18" y="12" width="38" height="50" rx="4.2" fill={g('b')} />
          <rect x="18" y="12" width="38" height="50" rx="4.2" fill={g('r')} opacity=".6" />
          <rect x="21" y="15" width="7.5" height="7.5" rx="2.2" fill="#3A3D42" /><circle cx="24.75" cy="18.75" r="2" fill="#0D0E10" /><circle cx="24.75" cy="18.75" r=".8" fill="#4B6A8A" />
          <circle cx="37" cy="50" r="2.4" fill="#fff" opacity=".35" />
        </g>
        {frame(57, 21, 40, 53, 4.6, 4, 'dot')}
      </>
    );
  } else if (k === 'watch') {
    art = (
      <>
        <path d="M47 3h26l-1.6 25H48.6z" fill={g('s')} /><path d="M48.6 62h22.8L73 87H47z" fill={g('s')} />
        <path d="M48 8h24M47.8 12h24.4M47.6 16h24.8M47.4 20h25.2M47.3 24h25.4M47.5 67h25M47.3 71h25.4M47.1 75h25.8M46.9 79h26.2M46.7 83h26.6" stroke="#4A4D53" strokeWidth=".45" opacity=".75" />
        <rect x="79.4" y="33" width="3" height="10" rx="1.2" fill={g('m')} /><rect x="79.4" y="49" width="2" height="6" rx=".9" fill="#A9ADB2" />
        <rect x="40" y="23" width="40" height="44" rx="11.5" fill={g('m')} />
        <rect x="41" y="24" width="38" height="42" rx="10.7" fill="#08090A" />
        <rect x="43" y="26" width="34" height="38" rx="9" fill={g('g')} />
        <rect x="43" y="26" width="34" height="38" rx="9" fill={g('r')} />
        <circle cx="60" cy="45" r="9.5" fill="none" stroke="#F7C032" strokeWidth="1.6" opacity=".9" /><path d="M60 38v7l4.5 2.5" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity=".9" />
      </>
    );
  } else {
    const keys: React.ReactNode[] = [];
    for (let r = 0; r < 5; r++) {
      const t0 = r / 5, t1 = (r + .82) / 5, y0 = 55 + t0 * 11, y1 = 55 + t1 * 11, l0 = 24 - t0 * 9, l1 = 24 - t1 * 9, w0 = 72 + t0 * 18, w1 = 72 + t1 * 18, n = 14;
      for (let c = 0; c < n; c++) {
        const a0 = c / n, a1 = (c + .84) / n;
        keys.push(<polygon key={r + '-' + c} points={`${l0 + w0 * a0},${y0} ${l0 + w0 * a1},${y0} ${l1 + w1 * a1},${y1} ${l1 + w1 * a0},${y1}`} fill="#26282B" opacity=".92" />);
      }
    }
    art = (
      <>
        <rect x="27" y="7" width="66" height="45" rx="3.4" fill={g('m')} />
        <rect x="27.9" y="7.9" width="64.2" height="43.2" rx="2.8" fill="#08090A" />
        <rect x="29.4" y="9.4" width="61.2" height="39.6" rx="1.6" fill={g('g')} />
        <rect x="29.4" y="9.4" width="61.2" height="39.6" rx="1.6" fill={g('r')} />
        <circle cx="60" cy="8.7" r=".5" fill="#2A2C30" />
        <polygon points="24,53 96,53 107,73 13,73" fill={g('m')} />
        <polygon points="24,53 96,53 97,55 23,55" fill="#8A8E93" opacity=".6" />
        {keys}
        <polygon points="50,67.5 70,67.5 71.5,71 48.5,71" fill="#B4B8BC" opacity=".55" />
        <polygon points="13,73 107,73 106,75.2 14,75.2" fill="#8B8F94" />
      </>
    );
  }
  const sh = k === 'laptop' ? { cx: 60, cy: 80, rx: 46, ry: 3.2 } : k === 'watch' ? { cx: 60, cy: 88, rx: 16, ry: 1.8 } : { cx: 72, cy: 83, rx: 24, ry: 3 };
  return (
    <svg className={'dv-art dv-' + k + (className ? ' ' + className : '')} width={Math.round((h * 4) / 3)} height={h} viewBox="0 0 120 90" aria-hidden="true" focusable="false" style={{ display: 'block', flex: 'none', overflow: 'visible' }}>
      <defs>
        <linearGradient id={u + 'm'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F0F1F3" /><stop offset=".25" stopColor="#B9BDC2" /><stop offset=".6" stopColor="#D5D8DB" /><stop offset="1" stopColor="#8A8E93" /></linearGradient>
        <linearGradient id={u + 'g'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2B2D31" /><stop offset=".55" stopColor="#0D0E10" /><stop offset="1" stopColor="#1A1B1E" /></linearGradient>
        <linearGradient id={u + 'r'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".26" /><stop offset=".38" stopColor="#fff" stopOpacity=".05" /><stop offset=".39" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id={u + 'b'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E3E5E8" /><stop offset="1" stopColor="#A4A8AD" /></linearGradient>
        <linearGradient id={u + 's'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2A2C30" /><stop offset=".35" stopColor="#4A4D53" /><stop offset=".7" stopColor="#2A2C30" /><stop offset="1" stopColor="#17181A" /></linearGradient>
        <radialGradient id={u + 'o'}><stop offset="0" stopColor="#26282B" stopOpacity=".34" /><stop offset="1" stopColor="#26282B" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx={sh.cx} cy={sh.cy} rx={sh.rx} ry={sh.ry} fill={g('o')} />
      {art}
    </svg>
  );
}
