import { useEffect, useState } from 'react';

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t: number) => 1 - (1 - t) ** 3;

/** Animates a number from `from` to `target` while `run` is true; log interpolation for wide-range values. */
export function useCountUp(target: number, run: boolean, from = 0, log = false, ms = 650): number {
  const [v, setV] = useState(run && !reduced() ? from : target);
  useEffect(() => {
    if (!run || reduced()) { setV(target); return; }
    const canLog = log && from > 0 && target > 0;
    const a = canLog ? Math.log10(from) : from, b = canLog ? Math.log10(target) : target;
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      const x = a + (b - a) * ease(t);
      setV(t >= 1 ? target : canLog ? 10 ** x : x);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, run, from, log, ms]);
  return v;
}
