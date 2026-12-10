import type { Question, SceneKey } from './questions';
import { logDomain } from './questions';
import type { Pack } from './i18n';
import { type Rng, shuffle } from './rng';

// Live questions from Wikidata. Only works where the page may make network requests
// (self-hosted builds); inside sandboxed hosts the probe fails and the game uses its bank.

const ENDPOINT = 'https://query.wikidata.org/sparql?format=json&query=';

interface Spec { pack: Pack; scene: SceneKey; unit: 'm' | 'km'; t: 'height' | 'elev' | 'length'; sparql: string; div?: number }

const label = `
  OPTIONAL { ?item rdfs:label ?en FILTER(LANG(?en) = "en") }
  OPTIONAL { ?item rdfs:label ?bs FILTER(LANG(?bs) = "bs") }
  OPTIONAL { ?item rdfs:label ?hr FILTER(LANG(?hr) = "hr") }`;

const SPECS: Spec[] = [
  { pack: 'building', scene: 'tower', unit: 'm', t: 'height', sparql: `SELECT ?item ?en ?bs ?hr ?v WHERE { VALUES ?c { wd:Q11303 wd:Q12518 wd:Q2977 } ?item wdt:P31 ?c; p:P2048/psn:P2048/wikibase:quantityAmount ?v; wikibase:sitelinks ?l. FILTER(?l > 35 && ?v > 20) ${label} } LIMIT 300` },
  { pack: 'nature', scene: 'peak', unit: 'm', t: 'elev', sparql: `SELECT ?item ?en ?bs ?hr ?v WHERE { ?item wdt:P31 wd:Q8502; p:P2044/psn:P2044/wikibase:quantityAmount ?v; wikibase:sitelinks ?l. FILTER(?l > 30 && ?v > 300) ${label} } LIMIT 300` },
  { pack: 'nature', scene: 'river', unit: 'km', t: 'length', div: 1000, sparql: `SELECT ?item ?en ?bs ?hr ?v WHERE { ?item wdt:P31 wd:Q4022; p:P2043/psn:P2043/wikibase:quantityAmount ?v; wikibase:sitelinks ?l. FILTER(?l > 40 && ?v > 50000) ${label} } LIMIT 300` },
];

const TPL = {
  height: { en: (n: string) => `How tall is ${n}?`, bs: (n: string) => `Kolika je visina: ${n}?` },
  elev: { en: (n: string) => `How high is ${n}?`, bs: (n: string) => `Kolika je nadmorska visina: ${n}?` },
  length: { en: (n: string) => `How long is the river ${n}?`, bs: (n: string) => `Kolika je dužina rijeke ${n}?` },
};

async function run(sparql: string, ms = 8000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const res = await fetch(ENDPOINT + encodeURIComponent(sparql), { signal: ctl.signal, headers: { Accept: 'application/sparql-results+json' } });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()).results.bindings as Record<string, { value: string }>[];
  } finally {
    clearTimeout(timer);
  }
}

export async function loadLive(r: Rng): Promise<Question[]> {
  const out: Question[] = [];
  const results = await Promise.allSettled(SPECS.map((s) => run(s.sparql)));
  results.forEach((res, i) => {
    if (res.status !== 'fulfilled') return;
    const s = SPECS[i];
    const seen = new Set<string>();
    for (const b of res.value) {
      const id = b.item.value.split('/').pop()!;
      const en = b.en?.value;
      if (!en || seen.has(id) || /^Q\d+$/.test(en)) continue;
      seen.add(id);
      const bs = b.bs?.value ?? b.hr?.value ?? en;
      const v = Math.round(parseFloat(b.v.value) / (s.div ?? 1));
      if (!Number.isFinite(v) || v <= 0) continue;
      out.push({
        id: `w:${id}`, pack: s.pack, scene: s.scene, kind: 'log', value: v, unit: s.unit,
        text: { en: TPL[s.t].en(en), bs: TPL[s.t].bs(bs) }, label: { en, bs },
        fact: { en: 'Live from Wikidata.', bs: 'Uživo s Wikidate.' },
        domain: logDomain(r, v), vertical: s.t !== 'length',
      });
    }
  });
  return shuffle(r, out);
}
