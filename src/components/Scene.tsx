import { useId, type ReactNode } from 'react';
import type { SceneKey } from '../lib/questions';
import { hashStr, mulberry32 } from '../lib/rng';

// Woodblock scenes in the manner of Hokusai: aged paper, soft cloud masses, grey horizon fade,
// Prussian blue with pale stripe bands, white speckle, crisp navy keylines, peach accents.

const W = 360, HGT = 220, G = 196, MAXH = 168;
const C = { pru: 'var(--pru)', pruD: 'var(--pru-d)', mid: 'var(--mid)', pale: 'var(--pale)', foam: 'var(--foam)', ink: 'var(--ink)', peach: 'var(--peach)', verm: 'var(--verm)', cloud: 'var(--cloud)', paper: 'var(--paper)' };

export interface SceneReveal { lo: number; hi: number; value: number }
interface Props { scene: SceneKey; seed?: string; reveal?: SceneReveal | null; vertical?: boolean; small?: boolean }

function dots(seed: string, n: number, x: number, y: number, w: number, h: number, rmax = 1.6, fill = C.foam) {
  const r = mulberry32(hashStr(seed));
  return Array.from({ length: n }, (_, i) => <circle key={i} cx={x + r() * w} cy={y + r() * h} r={0.5 + r() * rmax} fill={fill} />);
}

/** Parallel stripe paths following a gentle curve, used for water, snow and shading. */
const stripes = (ys: number[], x0: number, x1: number, amp: number, stroke: string, sw = 1.4) =>
  ys.map((y, i) => <path key={i} d={`M${x0} ${y}Q${(x0 + x1) / 2} ${y - amp} ${x1} ${y}`} fill="none" stroke={stroke} strokeWidth={sw} />);

const tower = (h: number, cx = 180) => {
  const s = h / 328, sx = 0.9;
  const pts = [[-21, 0], [21, 0], [16, -80], [12, -80], [10, -160], [7, -160], [5, -220], [3, -220], [1, -290], [0, -328], [-1, -290], [-3, -220], [-5, -220], [-7, -160], [-10, -160], [-12, -80], [-16, -80]];
  return pts.map(([x, y]) => `${cx + x * sx},${G + y * s}`).join(' ');
};

function Subject({ scene, h, id }: { scene: SceneKey; h: number; id: string }): ReactNode {
  switch (scene) {
    case 'tower': {
      const p = tower(h);
      return (<g>
        <clipPath id={`${id}t`}><polygon points={p} /></clipPath>
        <g clipPath={`url(#${id}t)`}><rect width={W} height={HGT} fill={C.pru} /><line x1="175" y1="0" x2="175" y2={G} stroke={C.pale} strokeWidth="2.4" /><line x1="171" y1="0" x2="171" y2={G} stroke={C.foam} strokeWidth="1" /><line x1="188" y1="0" x2="188" y2={G} stroke={C.mid} strokeWidth="3" />{[0.24, 0.49, 0.67, 0.88].map((f) => <line key={f} x1="0" x2={W} y1={G - h * f} y2={G - h * f} stroke={C.pale} strokeWidth=".8" />)}{dots(id + 't', 40, 155, G - h, 50, h)}</g>
        <polygon points={p} fill="none" stroke={C.ink} strokeWidth="1.3" />
      </g>);
    }
    case 'lattice': {
      const top = G - h;
      const leg = (d: number) => `M${180 - d * 46} ${G} Q${180 - d * 18} ${G - h * 0.45} ${180 - d * 4} ${top + h * 0.08} L180 ${top}`;
      return (<g>
        <path d={`${leg(1)} L${180 + 4} ${top + h * 0.08} Q${180 + 18} ${G - h * 0.45} ${180 + 46} ${G} L${180 + 26} ${G} Q180 ${G - h * 0.2} ${180 - 26} ${G} Z`} fill={C.pru} stroke={C.ink} strokeWidth="1.2" />
        {[0.12, 0.3, 0.55].map((f) => <line key={f} x1={180 - 40 * (1 - f) - 4} x2={180 + 40 * (1 - f) + 4} y1={G - h * f} y2={G - h * f} stroke={C.ink} strokeWidth={f === 0.3 ? 2 : 1.2} />)}
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={180 - 30 + i * 7.5} y1={G - h * 0.12} x2={180 - 12 + i * 3} y2={G - h * 0.5} stroke={C.pale} strokeWidth=".7" />)}
      </g>);
    }
    case 'needle': {
      const top = G - h;
      return (<g>
        <path d={`M172 ${G} L176 ${top + h * 0.3} L184 ${top + h * 0.3} L188 ${G} Z`} fill={C.pru} stroke={C.ink} strokeWidth="1.1" />
        <ellipse cx="180" cy={top + h * 0.3} rx="18" ry={Math.max(3, h * 0.035)} fill={C.peach} stroke={C.ink} strokeWidth="1" />
        <rect x="174" y={top + h * 0.3 - Math.max(5, h * 0.06)} width="12" height={Math.max(5, h * 0.06)} fill={C.pru} stroke={C.ink} strokeWidth=".8" />
        <line x1="180" y1={top} x2="180" y2={top + h * 0.24} stroke={C.ink} strokeWidth="1.6" />
        <line x1="178" y1={top + h * 0.4} x2="178" y2={G} stroke={C.pale} strokeWidth="1.4" />
      </g>);
    }
    case 'arch': {
      const top = G - h;
      return (<g>
        <path d={`M110 ${G} C112 ${top - h * 0.3} 248 ${top - h * 0.3} 250 ${G} L238 ${G} C236 ${top - h * 0.12} 124 ${top - h * 0.12} 122 ${G} Z`} fill={C.foam} stroke={C.ink} strokeWidth="1.2" />
        <path d={`M116 ${G} C118 ${top - h * 0.24} 242 ${top - h * 0.24} 244 ${G}`} fill="none" stroke={C.pale} strokeWidth="2" />
      </g>);
    }
    case 'pyramid':
      return (<g>
        <polygon points={`${180 - 90},${G} 180,${G - h} ${180 + 90},${G}`} fill={C.peach} stroke={C.ink} strokeWidth="1.2" />
        <polygon points={`180,${G - h} ${180 + 90},${G} 196,${G}`} fill={C.pru} opacity=".85" />
        {[0.2, 0.4, 0.6, 0.8].map((f) => <line key={f} x1={180 - 90 * (1 - f)} x2={180 + 90 * (1 - f)} y1={G - h * f} y2={G - h * f} stroke={C.ink} strokeWidth=".6" />)}
        <polygon points={`${180 - 90},${G} 180,${G - h} ${180 + 90},${G}`} fill="none" stroke={C.ink} strokeWidth="1.2" />
      </g>);
    case 'arena': {
      const rows = 4, rh = h / rows;
      return (<g>
        <rect x="104" y={G - h} width="152" height={h} fill={C.peach} stroke={C.ink} strokeWidth="1.2" />
        {Array.from({ length: rows }, (_, r) => Array.from({ length: 7 }, (_, c) => <path key={`${r}-${c}`} d={`M${110 + c * 21} ${G - r * rh} v${-rh * 0.55} a8 ${rh * 0.25} 0 0 1 16 0 v${rh * 0.55}`} fill={C.pru} stroke={C.ink} strokeWidth=".6" />))}
        {Array.from({ length: rows }, (_, r) => <line key={r} x1="104" x2="256" y1={G - r * rh} y2={G - r * rh} stroke={C.ink} strokeWidth=".8" />)}
      </g>);
    }
    case 'bridge':
      return (<g>
        <path d={`M60 ${G} Q180 ${G - h * 2 + 8} 300 ${G} L300 ${G - h - 14} L60 ${G - h - 14} Z`} fill={C.peach} stroke={C.ink} strokeWidth="1.2" />
        <path d={`M60 ${G} Q180 ${G - h * 2 + 8} 300 ${G}`} fill={C.paper} stroke={C.ink} strokeWidth="1.2" />
        <rect x="56" y={G - h - 20} width="248" height="7" fill={C.pru} stroke={C.ink} strokeWidth=".8" />
        {[0.3, 0.55].map((f) => <path key={f} d={`M${60 + 30 * f} ${G - 2} Q180 ${G - h * 2 * (1 - f * 0.2)} ${300 - 30 * f} ${G - 2}`} fill="none" stroke={C.ink} strokeWidth=".5" />)}
      </g>);
    case 'peak': {
      const top = G - h, sw = 150;
      const body = `M${180 - sw} ${G} L${180 - 22} ${top + 12} Q180 ${top - 2} ${180 + 22} ${top + 12} L${180 + sw} ${G} Z`;
      const capY = top + h * 0.32;
      return (<g>
        <clipPath id={`${id}p`}><path d={body} /></clipPath>
        <g clipPath={`url(#${id}p)`}>
          <rect width={W} height={HGT} fill={C.pru} />
          {[-60, -25, 25, 60].map((dx) => <line key={dx} x1={180 + dx * 0.3} y1={capY} x2={180 + dx * 2.2} y2={G} stroke={C.mid} strokeWidth="2.4" />)}
          {dots(id + 'p', 70, 30, capY, 300, G - capY)}
          <path d={`M180 ${top - 4} L${180 - 60} ${capY} l12 -8 l6 14 l10 -12 l8 18 l10 -14 l8 16 l10 -16 l8 14 l10 -10 l6 12 l12 -6 Z`} fill={C.foam} stroke={C.ink} strokeWidth=".8" />
        </g>
        <path d={body} fill="none" stroke={C.ink} strokeWidth="1.3" />
      </g>);
    }
    case 'tree': {
      const top = G - h;
      return (<g>
        <rect x="176" y={top + h * 0.12} width="8" height={h * 0.88} fill={C.ink} />
        {[0.05, 0.25, 0.45, 0.65].map((f, i) => <ellipse key={f} cx={180 + (i % 2 ? 14 : -14)} cy={top + h * f + 10} rx={26 - i * 2} ry={Math.max(6, h * 0.07)} fill={C.pru} stroke={C.ink} strokeWidth=".8" />)}
        {dots(id + 'tr', 18, 150, top, 60, h * 0.7, 1.1)}
      </g>);
    }
    case 'fall': {
      const top = G - h;
      return (<g>
        <path d={`M40 ${G} L58 ${top + 8} Q70 ${top - 4} 96 ${top} L172 ${top} L172 ${G} Z`} fill={C.pru} stroke={C.ink} strokeWidth="1.1" />
        <path d={`M320 ${G} L300 ${top + 10} Q288 ${top - 2} 264 ${top} L198 ${top} L198 ${G} Z`} fill={C.pru} stroke={C.ink} strokeWidth="1.1" />
        {[0.2, 0.42, 0.64, 0.84].map((f) => <g key={f}><path d={`M${60 + f * 10} ${top + h * f} Q120 ${top + h * f - 6} 172 ${top + h * f}`} fill="none" stroke={C.mid} strokeWidth="2" /><path d={`M198 ${top + h * f} Q250 ${top + h * f - 6} ${300 - f * 10} ${top + h * f}`} fill="none" stroke={C.mid} strokeWidth="2" /></g>)}
        {dots(id + 'fl', 30, 60, top, 240, h, 1.2)}
        <path d={`M92 ${top} q8 -10 20 -4 q10 -12 22 -2 q10 -8 20 2 l18 4 z`} fill={C.peach} stroke={C.ink} strokeWidth=".8" />
        <rect x="172" y={top} width="26" height={h} fill={C.foam} stroke={C.ink} strokeWidth="1" />
        {[177, 182, 187, 192].map((x, i) => <line key={x} x1={x} x2={x + (i % 2 ? 1 : -1)} y1={top + 4} y2={G} stroke={i % 2 ? C.pale : C.pru} strokeWidth="1.3" />)}
        <g fill={C.foam} stroke={C.ink} strokeWidth=".8"><ellipse cx="185" cy={G - 2} rx="40" ry="7" /><circle cx="160" cy={G - 8} r="6" /><circle cx="210" cy={G - 8} r="6" /><circle cx="185" cy={G - 12} r="8" /></g>
      </g>);
    }
    default: return null;
  }
}

function Backdrop({ id, seed, night }: { id: string; seed: string; night?: boolean }) {
  const r = mulberry32(hashStr(seed + 'bg'));
  return (<g>
    <rect width={W} height={HGT} fill={night ? C.pruD : C.paper} />
    {night && <rect width={W} height={HGT} fill={`url(#${id}nb)`} />}
    <g filter={`url(#${id}bl)`} fill={C.cloud} opacity={night ? 0.35 : 1}>
      <ellipse cx={220 + r() * 100} cy={30 + r() * 30} rx={70 + r() * 30} ry="20" />
      <ellipse cx={40 + r() * 100} cy={80 + r() * 40} rx={50 + r() * 30} ry="14" />
    </g>
    {!night && <rect y="96" width={W} height={G - 96 + 4} fill={`url(#${id}gy)`} />}
  </g>);
}

function Ground({ y = G }: { y?: number }) {
  return (<g>
    <path d={`M0 ${y + 2}Q90 ${y - 8} 180 ${y + 4}T360 ${y}V220H0Z`} fill={C.foam} stroke={C.ink} strokeWidth="1" />
    <g>{stripes([y + 10, y + 18], 0, 360, 8, C.pale, 1.6)}</g>
  </g>);
}

function Flat({ scene, id, seed }: { scene: SceneKey; id: string; seed: string }): ReactNode {
  const r = mulberry32(hashStr(seed + 'f'));
  switch (scene) {
    case 'river':
      return (<g>
        <path d="M0 150Q60 120 130 140T260 128T360 136V220H0Z" fill={C.peach} stroke={C.ink} strokeWidth="1" />
        <path d="M150 220C160 190 110 176 150 160S240 150 230 132" fill="none" stroke={C.ink} strokeWidth="26" />
        <path d="M150 220C160 190 110 176 150 160S240 150 230 132" fill="none" stroke={C.pale} strokeWidth="24" />
        <path d="M150 220C160 190 110 176 150 160S240 150 230 132" fill="none" stroke={C.pru} strokeWidth="2" strokeDasharray="14 8" />
        <path d="M0 176Q80 160 150 178" fill="none" stroke={C.ink} strokeWidth=".8" />
        <path d="M232 178Q300 166 360 176" fill="none" stroke={C.ink} strokeWidth=".8" />
        <path d="M168 168l28 -2 -4 6 -20 1z" fill={C.peach} stroke={C.ink} strokeWidth=".8" />
        <g fill={C.pru} stroke={C.ink} strokeWidth=".6"><path d="M40 150l7 -18 7 18z" /><path d="M56 146l6 -15 6 15z" /><path d="M300 134l7 -18 7 18z" /></g>
      </g>);
    case 'sea':
      return (<g>
        <rect y="110" width={W} height="110" fill={C.pale} />
        {Array.from({ length: 6 }, (_, row) => {
          const y = 120 + row * 17;
          const out: ReactNode[] = [];
          let x = -30 + r() * 30;
          while (x < W) { const L = 50 + r() * 70; out.push(<g key={x}><path d={`M${x} ${y}Q${x + L / 2} ${y - 7} ${x + L} ${y}Q${x + L / 2} ${y + 3} ${x} ${y}Z`} fill={C.pru} stroke={C.pruD} strokeWidth=".5" /><path d={`M${x + 6} ${y - 3}Q${x + L / 2} ${y - 7} ${x + L - 6} ${y - 3}`} fill="none" stroke={C.foam} strokeWidth=".8" /></g>); x += L + 8 + r() * 24; }
          return out;
        })}
        <path d="M80 176C100 160 150 154 210 158C236 160 252 168 256 178C250 188 224 194 190 194C150 194 110 190 80 184ZM80 180C70 176 62 166 54 160C60 170 64 177 68 181C62 186 58 194 52 200C64 196 72 188 80 184Z" fill={C.pru} stroke={C.ink} strokeWidth="1" />
        <path d="M256 178C250 188 224 194 190 194C160 194 120 190 92 186C130 188 180 188 214 184C234 182 248 180 256 178Z" fill={C.foam} />
        <line x1="0" y1="110" x2={W} y2="110" stroke={C.ink} strokeWidth=".8" />
      </g>);
    case 'crane': {
      const bird = (x: number, y: number, s: number) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M0 0 C-14 -14 -36 -16 -52 -8 C-36 -8 -20 -4 -6 4Z" fill={C.foam} stroke={C.ink} strokeWidth=".8" />
        <path d="M0 0 C14 -16 36 -20 54 -14 C38 -10 22 -4 6 4Z" fill={C.foam} stroke={C.ink} strokeWidth=".8" />
        <path d="M-6 2 L18 6 L30 4 L18 9 L-8 6Z" fill={C.ink} /><circle cx="27" cy="4" r="1.6" fill={C.verm} />
      </g>);
      return (<g>
        <circle cx="270" cy="64" r="26" fill={C.verm} />
        {bird(130, 70, 1.1)}{bird(220, 104, 0.75)}
        <Ground y={176} />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${20 + i * 21} 190 q${r() * 8 - 4} -30 ${r() * 14 - 7} -${40 + r() * 20}`} fill="none" stroke={C.pru} strokeWidth="1.6" />)}
      </g>);
    }
    case 'moon':
      return (<g>
        <circle cx="250" cy="80" r="44" fill={C.foam} stroke={C.ink} strokeWidth="1" />
        <circle cx="236" cy="70" r="8" fill={C.pale} opacity=".7" /><circle cx="262" cy="96" r="6" fill={C.pale} opacity=".7" />
        {dots(id + 'st', 40, 0, 0, W, 140, 1.1)}
        <g fill={C.cloud} stroke={C.ink} strokeWidth=".8" opacity=".95"><rect x="150" y="110" width="200" height="12" rx="6" /><rect x="30" y="140" width="180" height="12" rx="6" /></g>
        <path d="M0 200Q80 176 160 196T360 188V220H0Z" fill={C.pru} stroke={C.ink} strokeWidth="1" />
      </g>);
    case 'scroll':
      return (<g>
        <rect x="96" y="22" width="168" height="10" rx="5" fill={C.peach} stroke={C.ink} strokeWidth=".9" />
        <rect x="108" y="32" width="144" height="156" fill={C.foam} stroke={C.ink} strokeWidth="1" />
        <rect x="116" y="40" width="128" height="140" fill="none" stroke={C.ink} strokeWidth=".5" />
        <path d="M130 150Q170 120 200 136T236 110" fill="none" stroke={C.pru} strokeWidth="3" />
        <path d="M128 168Q180 150 236 164" fill="none" stroke={C.pale} strokeWidth="6" />
        <circle cx="206" cy="78" r="16" fill={C.verm} opacity=".9" />
        <rect x="222" y="152" width="14" height="14" fill={C.verm} />
        <rect x="96" y="188" width="168" height="10" rx="5" fill={C.peach} stroke={C.ink} strokeWidth=".9" />
        <path d="M20 70 C60 60 80 80 120 70" fill="none" stroke={C.ink} strokeWidth="2.4" />
        {[40, 62, 84].map((x) => <path key={x} d={`M${x} 68 l-8 -10 m8 10 l10 -8 m-10 8 l0 -12`} stroke={C.pru} strokeWidth="2" fill="none" />)}
      </g>);
    case 'map':
      return (<g>
        <rect y="20" width={W} height="200" fill={C.pale} />
        {stripes([40, 58, 76, 94, 112, 130, 148, 166, 184, 202], 0, 360, 4, C.foam, 0.8)}
        <path d="M70 120C60 80 110 52 160 64C200 40 260 60 280 96C310 110 300 160 260 170C230 190 180 184 150 176C110 186 76 160 70 120Z" fill={C.foam} stroke={C.ink} strokeWidth="1.3" />
        <path d="M74 120C66 84 112 58 160 70C200 48 256 66 274 98C302 112 294 156 258 164C228 182 182 178 152 170C114 178 80 156 74 120Z" fill="none" stroke={C.pru} strokeWidth="1" strokeDasharray="4 3" />
        <path d="M120 150Q150 120 190 130T250 110" fill="none" stroke={C.pale} strokeWidth="3" />
        <g fill={C.pru} stroke={C.ink} strokeWidth=".6"><path d="M150 110l8 -20 8 20z" /><path d="M168 106l7 -16 7 16z" /><path d="M200 120l8 -18 8 18z" /></g>
        <g transform="translate(318 52)"><circle r="16" fill={C.foam} stroke={C.ink} strokeWidth=".8" /><path d="M0 -14L4 0 0 14 -4 0Z" fill={C.verm} /><path d="M-14 0L0 3 14 0 0 -3Z" fill={C.pru} /></g>
      </g>);
    case 'village': {
      const house = (x: number, y: number, s: number, k: number) => (<g key={k} transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x="-14" y="-16" width="28" height="16" fill={C.peach} stroke={C.ink} strokeWidth=".8" />
        <path d="M-20 -14L0 -30 20 -14Z" fill={C.pru} stroke={C.ink} strokeWidth=".8" /><rect x="-4" y="-10" width="8" height="10" fill={C.ink} />
      </g>);
      return (<g>
        <path d="M40 150L130 70Q150 56 170 72L280 150Z" fill={C.pru} stroke={C.ink} strokeWidth="1" />
        <path d="M150 62L120 96l8 -4 6 8 8 -8 8 10 8 -10 6 6 6 -4Z" fill={C.foam} stroke={C.ink} strokeWidth=".7" />
        <Ground y={160} />
        {[[60, 176, 1], [104, 182, 1.2], [150, 174, 0.9], [196, 184, 1.25], [246, 176, 1], [292, 182, 1.1], [326, 172, 0.8]].map(([x, y, s], i) => house(x, y, s, i))}
        {dots(id + 'pp', 24, 30, 190, 300, 18, 1.2, C.ink)}
      </g>);
    }
    case 'route':
      return (<g>
        <rect y="90" width={W} height="130" fill={C.pale} />
        {stripes([110, 130, 150, 170, 190, 210], 0, 360, 5, C.pru, 1.2)}
        <path d="M0 200L0 120Q40 110 70 128L90 220Z" fill={C.peach} stroke={C.ink} strokeWidth="1" />
        <path d="M360 200L360 112Q320 104 292 124L270 220Z" fill={C.peach} stroke={C.ink} strokeWidth="1" />
        <path d="M44 118 v-22 h8 v22 M48 92 l-6 6 h12z" fill={C.pru} stroke={C.ink} strokeWidth=".8" />
        <path d="M318 110 v-26 h8 v26 M322 80 l-6 6 h12z" fill={C.pru} stroke={C.ink} strokeWidth=".8" />
        <path d="M56 118 Q180 20 316 108" fill="none" stroke={C.verm} strokeWidth="1.6" strokeDasharray="5 5" />
        <path d="M170 64l26 -2 -4 6 -18 1z" fill={C.peach} stroke={C.ink} strokeWidth=".8" /><path d="M183 62v-16l10 12z" fill={C.foam} stroke={C.ink} strokeWidth=".6" />
      </g>);
    case 'flask':
      return (<g>
        <Ground y={186} />
        <path d="M150 186l6 -20h48l6 20z" fill={C.ink} />
        <path d="M164 168c-4 -10 6 -18 6 -26 8 10 12 6 10 -2 10 8 14 18 10 28z" fill={C.verm} />
        <path d="M132 150C132 110 228 110 228 150C228 168 132 168 132 150Z" fill={C.pru} stroke={C.ink} strokeWidth="1.2" />
        <path d="M150 118C160 106 200 106 210 118" fill="none" stroke={C.ink} strokeWidth="4" />
        <path d="M228 136l26 -14 -2 6 -22 14z" fill={C.pru} stroke={C.ink} strokeWidth="1" />
        {dots(id + 'fk', 16, 140, 126, 80, 30, 1)}
        {[0, 1, 2].map((i) => <path key={i} d={`M${244 + i * 10} 118 c-8 -12 10 -18 2 -32 c-6 -10 8 -16 4 -26`} fill="none" stroke={C.ink} strokeWidth="1" opacity=".6" />)}
      </g>);
    case 'abacus':
      return (<g>
        <rect x="60" y="56" width="240" height="120" fill="none" stroke={C.ink} strokeWidth="8" />
        <rect x="60" y="56" width="240" height="120" fill="none" stroke={C.peach} strokeWidth="5" />
        <line x1="64" x2="296" y1="92" y2="92" stroke={C.ink} strokeWidth="4" />
        {Array.from({ length: 9 }, (_, i) => {
          const x = 84 + i * 24, up = Math.floor(r() * 5);
          return (<g key={i}><line x1={x} x2={x} y1="60" y2="172" stroke={C.ink} strokeWidth="1.2" />
            <ellipse cx={x} cy={r() < 0.5 ? 70 : 84} rx="10" ry="5" fill={C.verm} stroke={C.ink} strokeWidth=".7" />
            {Array.from({ length: 4 }, (_, b) => <ellipse key={b} cx={x} cy={b < up ? 102 + b * 11 : 128 + b * 11} rx="10" ry="5" fill={C.pru} stroke={C.ink} strokeWidth=".7" />)}</g>);
        })}
        <Ground y={196} />
      </g>);
    default: return null;
  }
}

const VERT = new Set<SceneKey>(['tower', 'lattice', 'needle', 'arch', 'pyramid', 'arena', 'bridge', 'peak', 'tree', 'fall']);

export default function Scene({ scene, seed = '', reveal, vertical, small }: Props) {
  const id = 's' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const isVert = VERT.has(scene);
  const night = scene === 'moon';
  let h = { tower: 150, lattice: 150, needle: 150, arch: 120, pyramid: 100, arena: 70, bridge: 52, peak: 130, tree: 140, fall: 120 }[scene as 'tower'] ?? 0;
  let overlay: ReactNode = null;
  if (isVert && reveal && vertical) {
    const top = Math.max(reveal.hi, reveal.value) * 1.08;
    const px = (v: number) => G - (MAXH * v) / top;
    h = Math.max(6, MAXH * reveal.value / top);
    const yHi = px(reveal.hi), yLo = px(Math.max(reveal.lo, 0));
    overlay = (<g className="scene-reveal">
      <rect x="0" y={yHi} width={W} height={Math.max(1, yLo - yHi)} fill={C.verm} opacity=".14" />
      <line x1="0" x2={W} y1={yHi} y2={yHi} stroke={C.verm} strokeWidth="1.4" />
      <line x1="0" x2={W} y1={yLo} y2={yLo} stroke={C.verm} strokeWidth="1.4" />
      <line x1="196" x2="250" y1={px(reveal.value)} y2={px(reveal.value)} stroke={C.ink} strokeWidth="1" strokeDasharray="3 2" />
    </g>);
  }
  return (
    <svg className={small ? 'scene small' : 'scene'} viewBox={`0 0 ${W} ${HGT}`} role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <filter id={`${id}bl`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        <linearGradient id={`${id}gy`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--horizon)" stopOpacity="0" /><stop offset="1" stopColor="var(--horizon)" stopOpacity=".85" /></linearGradient>
        <linearGradient id={`${id}nb`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".35" /><stop offset=".7" stopColor="#000" stopOpacity="0" /></linearGradient>
      </defs>
      <Backdrop id={id} seed={seed} night={night} />
      {isVert ? (<>
        {scene === 'bridge' ? <path d={`M0 ${G}H360V220H0Z`} fill={C.pale} /> : null}
        <Subject scene={scene} h={h} id={id} />
        {scene === 'bridge' ? stripes([G + 8, G + 16], 0, 360, 4, C.pru, 1.4) : <Ground />}
      </>) : <Flat scene={scene} id={id} seed={seed} />}
      {overlay}
    </svg>
  );
}
