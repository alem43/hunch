import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { facts, elementBs, cityBs, wiki, cityWiki, countryWiki } from './facts.mjs';

const require = createRequire(import.meta.url);
const cities = require('all-the-cities');
const world = require('world-countries');

// World Bank population: latest year per ISO3 code
const pop = {};
for (const line of readFileSync(new URL('./raw/pop.csv', import.meta.url), 'utf8').split('\n').slice(1)) {
  const m = line.match(/^(?:"[^"]*"|[^,]*),([A-Z]{3}),(\d{4}),(\d+)/);
  if (!m) continue;
  const [, code, year, value] = m;
  if (!pop[code] || +year > pop[code].year) pop[code] = { year: +year, value: +value };
}

const countries = world
  .filter((c) => c.unMember && pop[c.cca3] && pop[c.cca3].value >= 3_000_000 && c.area >= 10_000)
  .map((c) => ({
    cc: c.cca2,
    en: c.name.common,
    w: countryWiki[c.name.common] ?? c.name.common.replace(/ /g, '_'),
    area: Math.round(c.area),
    pop: pop[c.cca3].value,
    popYear: pop[c.cca3].year,
  }))
  .sort((a, b) => b.pop - a.pop);

// Cities for distance questions: big cities, capitals of listed countries, Bosnian towns
const bihNames = ['Sarajevo', 'Banja Luka', 'Tuzla', 'Zenica', 'Mostar', 'Bihać', 'Tešanj', 'Doboj', 'Brčko', 'Trebinje', 'Bijeljina', 'Travnik', 'Livno', 'Goražde', 'Konjic', 'Prijedor', 'Jajce', 'Foča'];
const picked = new Map();
const add = (c, tier) => {
  if (picked.has(c.cityId)) return;
  const name = c.name.replace('’', "'");
  picked.set(c.cityId, { id: c.cityId, en: name, w: (cityWiki[name] ?? name).replace(/ /g, '_'), cc: c.country, lat: +c.loc.coordinates[1].toFixed(4), lon: +c.loc.coordinates[0].toFixed(4), tier });
};
const famous = 'London|GB;Paris|FR;Rome|IT;Vienna|AT;Athens|GR;Moscow|RU;Prague|CZ;Warsaw|PL;Budapest|HU;Lisbon|PT;Madrid|ES;Berlin|DE;Munich|DE;Copenhagen|DK;Stockholm|SE;Oslo|NO;Helsinki|FI;Dublin|IE;Amsterdam|NL;Brussels|BE;Bern|CH;Bucharest|RO;Sofia|BG;Belgrade|RS;Zagreb|HR;Ljubljana|SI;Podgorica|ME;Skopje|MK;Istanbul|TR;Ankara|TR;Kyiv|UA;Reykjavík|IS;Barcelona|ES;Milan|IT;Venice|IT;Cairo|EG;Cape Town|ZA;Nairobi|KE;Lagos|NG;Casablanca|MA;Marrakesh|MA;Addis Ababa|ET;Dubai|AE;Riyadh|SA;Tehran|IR;Baghdad|IQ;Delhi|IN;Mumbai|IN;Kolkata|IN;Bangkok|TH;Singapore|SG;Kuala Lumpur|MY;Jakarta|ID;Manila|PH;Hanoi|VN;Beijing|CN;Shanghai|CN;Hong Kong|HK;Taipei|TW;Seoul|KR;Tokyo|JP;Osaka|JP;Sydney|AU;Melbourne|AU;Wellington|NZ;Auckland|NZ;New York City|US;Los Angeles|US;Chicago|US;Washington, D.C.|US;Miami|US;San Francisco|US;Toronto|CA;Vancouver|CA;Montreal|CA;Mexico City|MX;Havana|CU;Bogotá|CO;Lima|PE;Santiago|CL;Buenos Aires|AR;Rio de Janeiro|BR;São Paulo|BR;Anchorage|US;Honolulu|US;Saint Petersburg|RU;Karachi|PK;Dhaka|BD;Split|HR;Dubrovnik|HR;Trieste|IT;Salzburg|AT'.split(';').map((x) => x.split('|'));
for (const [n, cc] of famous) { const c = cities.filter((x) => x.name === n && x.country === cc).sort((a, b) => b.population - a.population)[0]; if (c) add(c, 1); else console.warn('missing city', n, cc); }
for (const n of bihNames) { const c = cities.filter((x) => x.country === 'BA' && x.name === n).sort((a, b) => b.population - a.population)[0]; if (c) add(c, 2); else console.warn('missing BiH city', n); }
// Drop cities that share a name (keeps questions unambiguous)
const nameCount = {};
for (const c of picked.values()) nameCount[c.en] = (nameCount[c.en] || 0) + 1;
const cityList = [...picked.values()].filter((c) => nameCount[c.en] === 1);

// Elements: well-known, solid at room temperature, with melting point and density
const pt = JSON.parse(readFileSync(new URL('./raw/pt.json', import.meta.url), 'utf8')).elements;
const elements = pt
  .filter((e) => elementBs[e.name] && e.melt && e.density && e.phase === 'Solid')
  .map((e) => ({ en: e.name.toLowerCase(), w: e.name, melt: Math.round(e.melt - 273.15), density: +e.density.toFixed(2) }))
  .filter((e) => e.melt > 0);

const missing = facts.filter((f) => !(f.id in wiki)).map((f) => f.id);
if (missing.length) throw new Error('No wiki entry for ' + missing.join(', '));
const enFacts = facts.map(({ id, cat, scene, k, t, u, v, n_en, q_en, f_en, ba }) => ({ id, cat, k, t, u, v, n: n_en, q: q_en, f: f_en, ba, w: wiki[id] ?? undefined }));
const bank = { v: 2, countries, cities: cityList, elements, facts: enFacts };
mkdirSync(new URL('../public/data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../public/data/bank.json', import.meta.url), JSON.stringify(bank));
console.log(`countries ${countries.length}, cities ${cityList.length} (BiH ${cityList.filter((c) => c.cc === 'BA').length}), elements ${elements.length}, facts ${facts.length}`);
console.log('BA', countries.find((c) => c.cc === 'BA'), 'iron', elements.find((e) => e.en === 'iron'));
