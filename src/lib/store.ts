import type { Lang } from './i18n';
import type { Answer } from './scoring';
import { localDate } from './rng';

export interface DailyRecord { score: number; glyphs: string; answers: Answer[] }
export interface Saved {
  v: 1;
  lang: Lang;
  daily: Record<string, DailyRecord>;
  best: { endless: number; speed: number };
  games: number;
  log: { p: number; h: 0 | 1 }[];
  seenHelp: boolean;
}

const KEY = 'hunch:v1';
const fresh = (): Saved => ({ v: 1, lang: 'en', daily: {}, best: { endless: 0, speed: 0 }, games: 0, log: [], seenHelp: false });

export function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = fresh();
      if (typeof navigator !== 'undefined' && /^(bs|hr|sr)/i.test(navigator.language)) s.lang = 'bs';
      return s;
    }
    return { ...fresh(), ...JSON.parse(raw) };
  } catch {
    return fresh();
  }
}

export function save(s: Saved) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ }
}

export function recordAnswers(s: Saved, answers: Answer[]): Saved {
  const log = [...s.log, ...answers.filter((a) => !a.timeout).map((a) => ({ p: a.potential, h: (a.hit ? 1 : 0) as 0 | 1 }))].slice(-600);
  return { ...s, log, games: s.games + 1 };
}

export function dailyStreak(s: Saved, today = new Date()): number {
  let n = 0;
  const d = new Date(today);
  if (!s.daily[localDate(d)]) d.setDate(d.getDate() - 1);
  while (s.daily[localDate(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export type Verdict = 'need' | 'over' | 'under' | 'good';
export function calibration(s: Saved) {
  const b = (f: (p: number) => boolean) => {
    const xs = s.log.filter((x) => f(x.p));
    return { n: xs.length, rate: xs.length ? xs.reduce((a, x) => a + x.h, 0) / xs.length : 0 };
  };
  const tight = b((p) => p >= 70), medium = b((p) => p >= 40 && p < 70), wide = b((p) => p < 40);
  const total = s.log.length;
  let verdict: Verdict = 'good';
  if (total < 20) verdict = 'need';
  else if (tight.n >= 5 && tight.rate < 0.5) verdict = 'over';
  else if (wide.n >= 5 && wide.rate > 0.9 && tight.n < total * 0.25) verdict = 'under';
  return { tight, medium, wide, total, verdict };
}
