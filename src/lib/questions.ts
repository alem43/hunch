import type { L10n, Pack } from './i18n';
import { type Rng, mulberry32, pick, shuffle } from './rng';

export type Kind = 'log' | 'lin';
export type SceneKey =
  | 'tower' | 'lattice' | 'needle' | 'arch' | 'pyramid' | 'arena' | 'bridge' | 'peak' | 'river' | 'fall' | 'sea' | 'tree'
  | 'crane' | 'moon' | 'scroll' | 'map' | 'village' | 'route' | 'flask' | 'abacus';

export interface Fact {
  id: string; cat: string; scene: SceneKey; k: 'n' | 'y'; t?: string; u: string; v: number;
  n_en: string; n_bs: string; q_en?: string; q_bs?: string; f_en?: string; f_bs?: string; ba?: number;
}
export interface Country { cc: string; en: string; bs: string; area: number; pop: number; popYear: number }
export interface City { id: number; en: string; bs: string; cc: string; lat: number; lon: number; tier: number }
export interface Element { en: string; bs: string; melt: number; density: number }
export interface Bank { v: number; countries: Country[]; cities: City[]; elements: Element[]; facts: Fact[] }

export type Hint = { label: L10n; value: number } | { lo: number; hi: number };

export interface Question {
  id: string;
  pack: Pack;
  scene: SceneKey;
  kind: Kind;
  value: number;
  unit: string;
  text: L10n;
  label: L10n;
  fact?: L10n;
  domain: [number, number];
  /** Era tolerance for year scoring. */
  tol?: number;
  vertical?: boolean;
  anchor?: Hint;
}

const TEMPLATES: Record<string, { en: (n: string) => string; bs: (n: string) => string }> = {
  height: { en: (n) => `How tall is ${n}?`, bs: (n) => `Kolika je visina: ${n}?` },
  elev: { en: (n) => `How high is ${n}?`, bs: (n) => `Kolika je nadmorska visina: ${n}?` },
  length: { en: (n) => `How long is ${n}?`, bs: (n) => `Kolika je dužina: ${n}?` },
  built: { en: (n) => `In what year was ${n} completed?`, bs: (n) => `Koje godine je završena gradnja: ${n}?` },
};

const FACT_PACK: Record<string, Pack> = { building: 'building', nature: 'nature', animal: 'animal', space: 'space', history: 'history', science: 'science', fermi: 'fermi' };
const VERTICAL = new Set<SceneKey>(['tower', 'lattice', 'needle', 'arch', 'pyramid', 'arena', 'bridge', 'peak', 'tree', 'fall']);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const CURRENT_YEAR = new Date().getFullYear();

/** Round to a "nice" 1/2/5 step, down or up. */
function nice(v: number, up: boolean): number {
  const e = Math.floor(Math.log10(v));
  const steps = [1, 2, 5, 10];
  const base = 10 ** e;
  const m = v / base;
  if (up) return (steps.find((s) => s >= m - 1e-9) ?? 10) * base;
  return ([...steps].reverse().find((s) => s <= m + 1e-9) ?? 1) * base;
}

export function logDomain(r: Rng, v: number): [number, number] {
  // Answer sits at a random position between 12% and 88% of the rule
  const L = Math.log10(v), D = 2 + r() * 1.1, p = 0.12 + r() * 0.76;
  return [nice(10 ** (L - p * D), false), nice(10 ** (L + (1 - p) * D), true)];
}

export function yearTol(v: number): number {
  return v < 0 ? 1500 : v < 1500 ? 300 : 100;
}

export function yearDomain(r: Rng, v: number): [number, number] {
  const span = (v < 0 ? 2400 : v < 1500 ? 700 : v < 1900 ? 300 : 140) * (0.8 + r() * 0.5);
  const p = 0.12 + r() * 0.76;
  let lo = v - p * span, hi = v + (1 - p) * span;
  if (hi > CURRENT_YEAR) { lo -= hi - CURRENT_YEAR; hi = CURRENT_YEAR; }
  const step = span >= 600 ? 50 : 10;
  return [Math.floor(lo / step) * step, Math.min(CURRENT_YEAR, Math.ceil(hi / step) * step)];
}

function fromFact(r: Rng, f: Fact, pack?: Pack): Question {
  const tpl = f.t ? TEMPLATES[f.t] : undefined;
  const text = tpl ? { en: tpl.en(f.n_en), bs: tpl.bs(f.n_bs) } : { en: f.q_en!, bs: f.q_bs! };
  const kind: Kind = f.k === 'y' ? 'lin' : 'log';
  return {
    id: `f:${f.id}`,
    pack: pack ?? FACT_PACK[f.cat] ?? 'fermi',
    scene: f.scene,
    kind,
    value: f.v,
    unit: f.u,
    text,
    label: { en: cap(f.n_en), bs: cap(f.n_bs) },
    fact: f.f_en ? { en: f.f_en, bs: f.f_bs ?? f.f_en } : undefined,
    domain: kind === 'lin' ? yearDomain(r, f.v) : logDomain(r, f.v),
    tol: kind === 'lin' ? yearTol(f.v) : undefined,
    vertical: VERTICAL.has(f.scene) && f.k !== 'y' && (f.t === 'height' || f.t === 'elev' || f.scene === 'fall' || f.scene === 'tree'),
  };
}

export function haversine(a: City, b: City): number {
  const R = 6371;
  const toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat);
  const dLon = toR(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function distanceQ(r: Rng, a: City, b: City, pack: Pack = 'distance'): Question {
  const d = Math.round(haversine(a, b) / 10) * 10;
  return {
    id: `d:${a.id}-${b.id}`,
    pack,
    scene: 'route',
    kind: 'log',
    value: d,
    unit: 'km',
    text: { en: `How far is it from ${a.en} to ${b.en}, as the crow flies?`, bs: `Zračna udaljenost: ${a.bs} – ${b.bs}?` },
    label: { en: `${a.en} – ${b.en}`, bs: `${a.bs} – ${b.bs}` },
    domain: logDomain(r, d),
  };
}

function areaQ(r: Rng, c: Country): Question {
  return {
    id: `a:${c.cc}`, pack: 'countries', scene: 'map', kind: 'log', value: c.area, unit: 'km2',
    text: { en: `How large is ${c.en}?`, bs: `Kolika je površina države ${c.bs}?` },
    label: { en: c.en, bs: c.bs }, domain: logDomain(r, c.area),
  };
}

function popQ(r: Rng, c: Country): Question {
  return {
    id: `p:${c.cc}`, pack: 'countries', scene: 'village', kind: 'log', value: c.pop, unit: 'people',
    text: { en: `How many people live in ${c.en}?`, bs: `Koliko stanovnika ima ${c.bs}?` },
    label: { en: c.en, bs: c.bs },
    fact: { en: `World Bank estimate for ${c.popYear}.`, bs: `Procjena Svjetske banke za ${c.popYear}.` },
    domain: logDomain(r, c.pop),
  };
}

function ratioQ(r: Rng, big: Country, small: Country, pack: Pack = 'countries'): Question {
  const raw = big.area / small.area;
  const v = raw < 10 ? Math.round(raw * 10) / 10 : Math.round(raw);
  return {
    id: `r:${big.cc}-${small.cc}`, pack, scene: 'map', kind: 'log', value: v, unit: 'x',
    text: { en: `How many times larger is ${big.en} than ${small.en}, by area?`, bs: `Koliko puta je površina države ${big.bs} veća od površine države ${small.bs}?` },
    label: { en: `${big.en} ÷ ${small.en}`, bs: `${big.bs} ÷ ${small.bs}` },
    domain: logDomain(r, Math.max(v, 1.5)).map((x, i) => (i === 0 ? Math.max(1, x) : x)) as [number, number],
  };
}

function elementQ(r: Rng, e: Element): Question {
  if (r() < 0.6) {
    return {
      id: `em:${e.en}`, pack: 'science', scene: 'flask', kind: 'log', value: e.melt, unit: 'C',
      text: { en: `At what temperature does ${e.en} melt?`, bs: `Na kojoj temperaturi se topi ${e.bs}?` },
      label: { en: cap(e.en), bs: cap(e.bs) }, domain: logDomain(r, e.melt),
    };
  }
  return {
    id: `ed:${e.en}`, pack: 'science', scene: 'flask', kind: 'log', value: e.density, unit: 'gcm3',
    text: { en: `How dense is ${e.en}, in grams per cubic centimetre?`, bs: `Kolika je gustoća elementa ${e.bs}, u gramima po kubnom centimetru?` },
    label: { en: cap(e.en), bs: cap(e.bs) },
    fact: { en: 'Water is 1 g/cm³.', bs: 'Voda ima 1 g/cm³.' },
    domain: logDomain(r, e.density),
  };
}

type Gen = (r: Rng) => Question;

export class QuestionFactory {
  private bank: Bank;
  private ba: Country;
  private bihCities: City[];
  private worldCities: City[];

  constructor(bank: Bank) {
    this.bank = bank;
    this.ba = bank.countries.find((c) => c.cc === 'BA')!;
    this.bihCities = bank.cities.filter((c) => c.cc === 'BA');
    this.worldCities = bank.cities.filter((c) => c.cc !== 'BA');
  }

  private factGen(filter: (f: Fact) => boolean, pack?: Pack): Gen {
    const pool = this.bank.facts.filter(filter);
    return (r) => fromFact(r, pick(r, pool), pack);
  }

  private gens(pack: Pack | 'mixed'): [Gen, number][] {
    const b = this.bank;
    const cities = this.worldCities;
    const famousPair = (r: Rng) => {
      const a = pick(r, cities);
      let c = pick(r, cities);
      while (c.id === a.id || haversine(a, c) < 300) c = pick(r, cities);
      return distanceQ(r, a, c);
    };
    const country = (r: Rng) => pick(r, b.countries.slice(0, 90));
    const ratio = (r: Rng): Question => {
      let a = country(r), c = country(r);
      while (a.cc === c.cc || Math.max(a.area, c.area) / Math.min(a.area, c.area) < 2) { a = country(r); c = country(r); }
      return a.area > c.area ? ratioQ(r, a, c) : ratioQ(r, c, a);
    };
    const area = (r: Rng) => areaQ(r, country(r));
    const pop = (r: Rng) => popQ(r, country(r));
    const element = (r: Rng) => elementQ(r, pick(r, b.elements));
    const bihDist = (r: Rng) => {
      const a = pick(r, this.bihCities);
      let c = pick(r, this.bihCities);
      while (c.id === a.id || haversine(a, c) < 25) c = pick(r, this.bihCities);
      return distanceQ(r, a, c, 'bosnia');
    };
    const bihWorld = (r: Rng) => {
      const a = pick(r, this.bihCities);
      const c = pick(r, cities.filter((x) => haversine(a, x) > 400));
      return distanceQ(r, a, c, 'bosnia');
    };
    const bihFit = (r: Rng) => {
      const c = pick(r, b.countries.filter((x) => x.area > this.ba.area * 2).slice(0, 60));
      return ratioQ(r, c, this.ba, 'bosnia');
    };
    const bihStat = (r: Rng) => { const q = r() < 0.5 ? popQ(r, this.ba) : areaQ(r, this.ba); return { ...q, pack: 'bosnia' as Pack }; };

    const F = (cat: string) => this.factGen((f) => f.cat === cat);
    switch (pack) {
      case 'building': return [[F('building'), 1]];
      case 'nature': return [[F('nature'), 1]];
      case 'animal': return [[F('animal'), 1]];
      case 'space': return [[F('space'), 1]];
      case 'history': return [[F('history'), 1]];
      case 'science': return [[F('science'), 1], [element, 1]];
      case 'fermi': return [[F('fermi'), 1]];
      case 'distance': return [[famousPair, 1]];
      case 'countries': return [[area, 1], [pop, 1], [ratio, 1]];
      case 'bosnia': return [[this.factGen((f) => !!f.ba, 'bosnia'), 3], [bihDist, 1.4], [bihWorld, 0.8], [bihFit, 0.8], [bihStat, 0.4]];
      default: return [
        [F('building'), 1.2], [F('nature'), 1.2], [F('animal'), 0.8], [F('space'), 1], [F('history'), 1.4], [F('science'), 0.5],
        [element, 0.4], [F('fermi'), 0.6], [famousPair, 1.2], [area, 0.5], [pop, 0.6], [ratio, 0.5],
        [this.factGen((f) => !!f.ba, 'bosnia'), 0.5], [bihDist, 0.3],
      ];
    }
  }

  /** A deterministic set of n questions with varied packs and no repeats. */
  round(seed: number, n: number, pack: Pack | 'mixed' = 'mixed'): Question[] {
    const r = mulberry32(seed);
    const it = this.stream(r, pack, new Set());
    const out: Question[] = [];
    while (out.length < n) out.push(it());
    if (pack === 'mixed') return shuffle(r, out);
    return out;
  }

  /** Infinite generator that avoids repeats and back-to-back packs. */
  stream(r: Rng, pack: Pack | 'mixed', seen: Set<string>): () => Question {
    const gens = this.gens(pack);
    const total = gens.reduce((s, [, w]) => s + w, 0);
    let lastPack = '';
    const recent: string[] = [];
    return () => {
      for (let tries = 0; tries < 60; tries++) {
        let x = r() * total;
        const g = gens.find(([, w]) => (x -= w) < 0)?.[0] ?? gens[0][0];
        const q = g(r);
        if (seen.has(q.id)) continue;
        if (pack === 'mixed' && tries < 30 && (q.pack === lastPack || recent.includes(q.scene))) continue;
        seen.add(q.id);
        lastPack = q.pack;
        recent.push(q.scene);
        if (recent.length > 2) recent.shift();
        q.anchor = this.anchorFor(r, q);
        return q;
      }
      seen.clear();
      return gens[0][0](r);
    };
  }

  /** A related known number from the same family, not too close to the answer. */
  anchorFor(r: Rng, q: Question): Hint {
    const ok = (v: number) => {
      if (q.kind === 'lin') return Math.abs(v - q.value) > 15 && Math.abs(v - q.value) < 400;
      const ratio = v / q.value;
      return ratio > 0.15 && ratio < 7 && Math.abs(Math.log10(ratio)) > 0.12;
    };
    let pool: { label: L10n; value: number }[] = [];
    if (q.id.startsWith('f:')) {
      const f = this.bank.facts.find((x) => `f:${x.id}` === q.id)!;
      pool = f.u === '' || f.cat === 'fermi' ? [] : this.bank.facts
        .filter((x) => x.id !== f.id && x.u === f.u && x.k === f.k && (x.cat === f.cat || x.scene === f.scene))
        .map((x) => ({ label: { en: cap(x.n_en), bs: cap(x.n_bs) }, value: x.v }));
    } else if (q.id.startsWith('d:')) {
      const all = this.bank.cities;
      for (let i = 0; i < 40; i++) {
        const a = pick(r, all), b = pick(r, all);
        if (a.id !== b.id) pool.push({ label: { en: `${a.en} – ${b.en}`, bs: `${a.bs} – ${b.bs}` }, value: Math.round(haversine(a, b) / 10) * 10 });
      }
    } else if (q.id.startsWith('a:')) {
      pool = this.bank.countries.filter((c) => c.en !== q.label.en).map((c) => ({ label: { en: c.en, bs: c.bs }, value: c.area }));
    } else if (q.id.startsWith('r:')) {
      const cs = this.bank.countries.slice(0, 90);
      for (let i = 0; i < 40; i++) {
        const a = pick(r, cs), b = pick(r, cs);
        if (a.area > b.area * 2) { const raw = a.area / b.area; pool.push({ label: { en: `${a.en} ÷ ${b.en}`, bs: `${a.bs} ÷ ${b.bs}` }, value: raw < 10 ? Math.round(raw * 10) / 10 : Math.round(raw) }); }
      }
    } else if (q.id.startsWith('p:')) {
      pool = this.bank.countries.filter((c) => c.en !== q.label.en).map((c) => ({ label: { en: c.en, bs: c.bs }, value: c.pop }));
    } else if (q.id.startsWith('em:')) {
      pool = this.bank.elements.map((e) => ({ label: { en: cap(e.en), bs: cap(e.bs) }, value: e.melt }));
    } else if (q.id.startsWith('ed:')) {
      pool = this.bank.elements.map((e) => ({ label: { en: cap(e.en), bs: cap(e.bs) }, value: e.density }));
    }
    const good = pool.filter((p) => ok(p.value));
    if (good.length) return pick(r, good);
    // Fallback: a window around the answer, one decade wide (or one tolerance for years)
    if (q.kind === 'lin') {
      const w = (q.tol ?? 100) * 0.6;
      const lo = Math.round((q.value - w * (0.2 + r() * 0.6)) / 10) * 10;
      return { lo, hi: Math.min(CURRENT_YEAR, lo + Math.round(w / 10) * 10 + 10) };
    }
    const a = 0.2 + r() * 0.6;
    return { lo: nice(q.value / 10 ** a, false), hi: nice(q.value * 10 ** (1 - a), true) };
  }
}
