import type { Question } from './questions';

/** Points a range would earn if it contains the answer (1–100). */
export function potential(q: Pick<Question, 'kind' | 'tol'>, lo: number, hi: number): number {
  const w = q.kind === 'log' ? Math.log10(hi / lo) : (hi - lo) / (q.tol ?? 100);
  if (w >= 1) return 1;
  return Math.max(1, Math.round(100 - 90 * w));
}

export interface Answer {
  qid: string;
  lo: number;
  hi: number;
  hit: boolean;
  potential: number;
  points: number;
  hint: boolean;
  double: boolean;
  timeout: boolean;
}

export function judge(q: Question, lo: number, hi: number, hint: boolean, double: boolean, timeout = false): Answer {
  const eps = q.kind === 'log' ? q.value * 1e-9 : 1e-9;
  const hit = q.value >= lo - eps && q.value <= hi + eps;
  const pot = potential(q, lo, hi);
  let points = hit ? pot : 0;
  if (hit && hint) points = Math.round(points * 0.7);
  if (double) points = hit ? points * 2 : -50;
  return { qid: q.id, lo, hi, hit, potential: pot, points, hint, double, timeout };
}

/** Share glyph per answer: tight hit, medium hit, wide hit, miss. */
export function glyph(a: Answer): string {
  if (!a.hit) return '×';
  if (a.potential >= 70) return '■';
  if (a.potential >= 40) return '▣';
  return '□';
}
