import type { Pack } from './i18n';
import type { Question } from './questions';
import type { Answer } from './scoring';

export type Mode = 'daily' | 'endless' | 'speed' | 'duel' | 'pack';

export interface GameSpec {
  mode: Mode;
  seed: number;
  pack?: Pack;
  /** Opponent's score when accepting a duel. */
  rival?: number | null;
  date?: string;
  dailyNo?: number;
}

export interface GameResult {
  spec: GameSpec;
  questions: Question[];
  answers: Answer[];
  score: number;
  ended?: 'time' | 'lives';
}

export const FIXED_LEN = 7;
export const Q_SECONDS = 30;
export const SPEED_SECONDS = 60;
export const LIVES = 3;

export const isFixed = (m: Mode) => m === 'daily' || m === 'duel' || m === 'pack';

export const duelCode = (seed: number, score: number) => `${seed.toString(36)}-${score}`;

export function parseDuel(raw: string): { seed: number; score: number } | null {
  const m = raw.trim().replace(/^#?duel-/i, '').match(/^([a-z0-9]{1,7})-(-?\d{1,4})$/i);
  if (!m) return null;
  const seed = parseInt(m[1], 36);
  return Number.isFinite(seed) ? { seed, score: parseInt(m[2], 10) } : null;
}
