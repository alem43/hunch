export const APP_NAME = 'Hunch';

export const CATS = {
  building: 'Buildings',
  nature: 'Nature',
  animal: 'Animals',
  space: 'Space',
  history: 'History',
  countries: 'Countries',
  distance: 'Distances',
  science: 'Science and body',
  fermi: 'Estimates',
  bosnia: 'Bosnia and Herzegovina',
} as const;
export type Pack = keyof typeof CATS;

export const PACK_BLURB: Record<Pack, string> = {
  building: 'Towers, bridges, dams and the years they went up',
  nature: 'Peaks, rivers, waterfalls, lakes and deserts',
  animal: 'Speed, size, weight and lifespan',
  space: 'Distances, sizes and the dates we got there',
  history: 'Put famous moments on the timeline',
  countries: 'Area, population and how many fit inside another',
  distance: 'Great-circle distances between world cities',
  science: 'Elements, the human body, the numbers inside us',
  fermi: 'Back-of-the-envelope numbers',
  bosnia: 'Rivers, peaks, towns and history of BiH',
};

const UNITS: Record<string, string> = {
  m: 'm', km: 'km', km2: 'km²', kg: 'kg', kmh: 'km/h', kms: 'km/s', years: 'years', months: 'months', s: 's', C: '°C',
  gcm3: 'g/cm³', l: 'litres', bpm: 'beats/min', people: 'people', x: '×', '': '',
};
export const unit = (u: string) => UNITS[u] ?? '';

/** Human number: full digits up to 10M, then "4.5 billion". */
export function fmtNum(v: number, digits?: number): string {
  const abs = Math.abs(v);
  if (abs >= 1e7) {
    for (const [n, w] of [[1e9, 'billion'], [1e6, 'million']] as const) if (abs >= n) return `${(v / n).toLocaleString('en-US', { maximumFractionDigits: v / n < 10 ? 2 : 1 })} ${w}`;
  }
  const d = digits ?? (abs < 1 ? 2 : abs < 100 ? 1 : 0);
  return v.toLocaleString('en-US', { maximumFractionDigits: d });
}

export function fmtYear(y: number): string {
  const r = Math.round(y);
  if (r < 0) return `${-r} BC`;
  if (r < 1000) return `AD ${r}`;
  return String(r);
}

export function fmtValue(v: number, u: string, kind: 'log' | 'lin'): string {
  if (kind === 'lin') return fmtYear(v);
  const s = fmtNum(v);
  const un = unit(u);
  if (!un) return s;
  return u === 'x' ? `${s}${un}` : `${s} ${un}`;
}

export const fmtBare = (v: number, kind: 'log' | 'lin') => (kind === 'lin' ? fmtYear(v) : fmtNum(v));
