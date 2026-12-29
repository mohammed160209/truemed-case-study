import type { DemoStrip } from '../data/demo-strips';

// A drawn foil blister strip, back side, for the demo camera view.
// Every name and number on it is invented.
function qrPath(seed: string) {
  let s = [...seed].reduce((a, c) => a + c.charCodeAt(0) * 31, 7);
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const n = 15;
  const z = 3.6;
  let out = '';
  const sq = (x: number, y: number) => (out += `M${(x * z).toFixed(1)} ${(y * z).toFixed(1)}h${z}v${z}h-${z}z`);
  const inF = (x: number, y: number) => (x < 4 && y < 4) || (x > n - 5 && y < 4) || (x < 4 && y > n - 5);
  for (const [fx, fy] of [[0, 0], [n - 3, 0], [0, n - 3]]) for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) sq(fx + x, fy + y);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!inF(x, y) && rnd() > 0.5) sq(x, y);
  return out;
}

export function Strip({ strip }: { strip: DemoStrip }) {
  const brand = strip.brandName.toUpperCase();
  return (
    <svg className="strip" viewBox="0 0 300 180" role="img" aria-label={`Back of a demo strip of ${strip.brandName}`}>
      <defs>
        <linearGradient id="foil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F2F5F6" />
          <stop offset=".45" stopColor="#C9D1D6" />
          <stop offset="1" stopColor="#EEF1F2" />
        </linearGradient>
        <pattern id="crinkle" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <path d="M0 9h18" stroke="#fff" strokeOpacity=".4" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="1" y="1" width="298" height="178" rx="14" fill="url(#foil)" />
      <rect x="1" y="1" width="298" height="178" rx="14" fill="url(#crinkle)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={36 + i * 57} cy={168} r={14} fill="#fff" fillOpacity=".25" stroke="#97A4AB" strokeOpacity=".45" />
      ))}
      <text x="20" y="40" fontFamily="'Geist', sans-serif" fontWeight="700" fontSize="24" fill="#14532D" letterSpacing="-.5">
        {brand}
      </text>
      <text x="20" y="57" fontFamily="'Geist', sans-serif" fontWeight="500" fontSize="10" fill="#3F4D55">
        {strip.genericName}
      </text>
      <text x="20" y="76" fontFamily="'Geist', sans-serif" fontSize="8.5" fill="#5B6870">
        {strip.manufacturerDisplay.replace(' (name on label)', '')}
      </text>
      <g fontFamily="'Geist Mono', ui-monospace, monospace" fontWeight="600" fontSize="11" fill="#1F2A30">
        <text x="20" y="117">B.No. {strip.batchNo}</text>
        <text x="20" y="131" fontSize="8.5" fontWeight="500" fill="#5B6870">MFG. {strip.mfgDate}</text>
        <text x="20" y="144">EXP. {strip.expDate}</text>
      </g>
      <g transform="translate(214 92)">
        <rect x="-4" y="-4" width="62" height="62" rx="5" fill="#fff" />
        <path d={qrPath(strip.batchNo)} fill="#0F171A" />
      </g>
    </svg>
  );
}

// Boxes the "camera" draws around what it read, in the strip's own coordinates.
export const FIELD_BOXES = {
  name: { x: 14, y: 18, w: 196, h: 46, label: 'Name', below: false },
  batch: { x: 14, y: 102, w: 124, h: 19, label: 'Batch', below: false },
  exp: { x: 14, y: 132, w: 124, h: 16, label: 'Expiry', below: true },
  code: { x: 206, y: 84, w: 74, h: 74, label: 'QR code', below: false },
} as const;
