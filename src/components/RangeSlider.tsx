import { useCallback, useMemo, useRef } from 'react';
import type { Question } from '../lib/questions';
import { type Lang, fmtNum, fmtYear } from '../lib/i18n';

interface Props {
  q: Question;
  lang: Lang;
  lo: number;
  hi: number;
  onChange: (lo: number, hi: number) => void;
  disabled?: boolean;
  answer?: number | null;
}

const GAP = 0.004;

export function roundSig(v: number, sig = 3): number {
  if (v === 0) return 0;
  const e = Math.floor(Math.log10(Math.abs(v))) - sig + 1;
  const p = 10 ** e;
  return Math.round(v / p) * p;
}

export function scaleOf(q: Question) {
  {
    const [d0, d1] = q.domain;
    if (q.kind === 'log') {
      const L0 = Math.log10(d0), L1 = Math.log10(d1);
      return {
        toT: (v: number) => (Math.log10(v) - L0) / (L1 - L0),
        toV: (t: number) => roundSig(10 ** (L0 + t * (L1 - L0)), 3),
      };
    }
    return { toT: (v: number) => (v - d0) / (d1 - d0), toV: (t: number) => Math.round(d0 + t * (d1 - d0)) };
  }
}

export const useScale = (q: Question) => useMemo(() => scaleOf(q), [q]);

function ticks(q: Question): { t: number; label: string; major: boolean }[] {
  const [d0, d1] = q.domain;
  const out: { t: number; label: string; major: boolean }[] = [];
  if (q.kind === 'log') {
    const L0 = Math.log10(d0), L1 = Math.log10(d1);
    for (let e = Math.floor(L0); e <= Math.ceil(L1); e++) {
      for (const m of [1, 2, 5]) {
        const v = m * 10 ** e;
        const t = (Math.log10(v) - L0) / (L1 - L0);
        if (t >= -1e-6 && t <= 1 + 1e-6) out.push({ t, label: '', major: m === 1 });
      }
    }
  } else {
    const span = d1 - d0;
    const step = span > 1500 ? 500 : span > 600 ? 100 : span > 250 ? 50 : 10;
    for (let v = Math.ceil(d0 / step) * step; v <= d1; v += step) out.push({ t: (v - d0) / span, label: '', major: v % (step * 5) === 0 });
  }
  return out;
}

export default function RangeSlider({ q, lang, lo, hi, onChange, disabled, answer }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<'lo' | 'hi' | null>(null);
  const { toT, toV } = useScale(q);
  const tLo = toT(lo), tHi = toT(hi);
  const tk = useMemo(() => ticks(q), [q]);
  const fmt = (v: number) => (q.kind === 'lin' ? fmtYear(lang, v) : fmtNum(lang, v));

  const tAt = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
  };
  const apply = useCallback((which: 'lo' | 'hi', t: number) => {
    if (which === 'lo') onChange(toV(Math.min(t, tHi - GAP)), hi);
    else onChange(lo, toV(Math.max(t, tLo + GAP)));
  }, [onChange, toV, tHi, tLo, lo, hi]);

  const down = (e: React.PointerEvent) => {
    if (disabled) return;
    const t = tAt(e.clientX);
    const which = Math.abs(t - tLo) <= Math.abs(t - tHi) ? (t > tHi ? 'hi' : 'lo') : 'hi';
    drag.current = which;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    apply(which, t);
  };
  const move = (e: React.PointerEvent) => { if (drag.current) apply(drag.current, tAt(e.clientX)); };
  const up = () => { drag.current = null; };
  const key = (which: 'lo' | 'hi') => (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.05 : 0.01;
    const cur = which === 'lo' ? tLo : tHi;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); apply(which, cur - step); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); apply(which, cur + step); }
  };

  const tAns = answer != null ? toT(answer) : null;
  return (
    <div className={`rs${disabled ? ' rs-off' : ''}`}>
      <div className="rs-track" ref={track} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="rs-rail" />
        {tk.map((x, i) => <span key={i} className={x.major ? 'rs-tick major' : 'rs-tick'} style={{ left: `${x.t * 100}%` }} />)}
        <div className="rs-fill" style={{ left: `${tLo * 100}%`, width: `${(tHi - tLo) * 100}%` }} />
        {(['lo', 'hi'] as const).map((w) => (
          <button key={w} type="button" className="rs-thumb" style={{ left: `${(w === 'lo' ? tLo : tHi) * 100}%` }} disabled={disabled}
            role="slider" aria-label={w === 'lo' ? 'Lower bound' : 'Upper bound'} aria-valuetext={fmt(w === 'lo' ? lo : hi)}
            aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((w === 'lo' ? tLo : tHi) * 100)} onKeyDown={key(w)}>
            <span />
          </button>
        ))}
        {tAns != null && tAns >= -0.02 && tAns <= 1.02 && <div className="rs-answer" style={{ left: `${Math.min(1, Math.max(0, tAns)) * 100}%` }} />}
      </div>
      <div className="rs-ends"><span>{fmt(q.domain[0])}</span><span>{fmt(q.domain[1])}</span></div>
    </div>
  );
}
