import type { Question } from './questions';
import { logDomain } from './questions';
import type { Pack } from './i18n';
import { type Rng, shuffle } from './rng';

// Live questions from Wikidata. Only works where the page may make network requests
// (a normal host such as Vercel); in sandboxed previews the request fails and the bank is used.

const ENDPOINT = 'https://query.wikidata.org/sparql?format=json&query=';

interface Spec { pack: Pack; unit: 'm' | 'km'; text: (n: string) => string; sparql: string; div?: number }

const label = `?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?en.`;

const SPECS: Spec[] = [
  { pack: 'building', unit: 'm', text: (n) => `How tall is ${n}?`, sparql: `SELECT ?item ?en ?v WHERE { VALUES ?c { wd:Q11303 wd:Q12518 wd:Q2977 } ?item wdt:P31 ?c; p:P2048/psn:P2048/wikibase:quantityAmount ?v; wikibase:sitelinks ?l. FILTER(?l > 35 && ?v > 20) ${label} } LIMIT 300` },
  { pack: 'nature', unit: 'm', text: (n) => `How high is ${n}?`, sparql: `SELECT ?item ?en ?v WHERE { ?item wdt:P31 wd:Q8502; p:P2044/psn:P2044/wikibase:quantityAmount ?v; wikibase:sitelinks ?l. FILTER(?l > 30 && ?v > 300) ${label} } LIMIT 300` },
  { pack: 'nature', unit: 'km', div: 1000, text: (n) => `How long is the river ${n}?`, sparql: `SELECT ?item ?en ?v WHERE { ?item wdt:P31 wd:Q4022; p:P2043/psn:P2043/wikibase:quantityAmount ?v; wikibase:sitelinks ?l. FILTER(?l > 40 && ?v > 50000) ${label} } LIMIT 300` },
];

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
      if (!en || seen.has(id)) continue;
      seen.add(id);
      const v = Math.round(parseFloat(b.v.value) / (s.div ?? 1));
      if (!Number.isFinite(v) || v <= 0) continue;
      out.push({
        id: `w:${id}`, pack: s.pack, kind: 'log', value: v, unit: s.unit, text: s.text(en), label: en,
        fact: 'Live from Wikidata.', img: [en.replace(/ /g, '_')], domain: logDomain(r, v),
      });
    }
  });
  return shuffle(r, out);
}
