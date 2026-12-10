export type Lang = 'en' | 'bs';
export type L10n = { en: string; bs: string };

export const APP_NAME = 'Hunch';

const S = {
  tagline: { en: 'Guess a range, not a number.', bs: 'Pogodi raspon, ne broj.' },
  daily: { en: 'Daily', bs: 'Dnevna' },
  dailySub: { en: '7 questions, same for everyone', bs: '7 pitanja, ista za sve' },
  play: { en: 'Play', bs: 'Igraj' },
  seeResult: { en: 'See result', bs: 'Rezultat' },
  endless: { en: 'Endless', bs: 'Beskonačno' },
  endlessSub: { en: 'Three misses and you’re out', bs: 'Tri promašaja i kraj' },
  speed: { en: 'Speed round', bs: 'Brza runda' },
  speedSub: { en: 'As many as you can in 60 seconds', bs: 'Što više možeš za 60 sekundi' },
  duel: { en: 'Duel', bs: 'Dvoboj' },
  duelSub: { en: 'Play 7, send the link, compare', bs: 'Odigraj 7, pošalji link, uporedi' },
  packs: { en: 'Packs', bs: 'Paketi' },
  stats: { en: 'Your stats', bs: 'Tvoja statistika' },
  best: { en: 'best', bs: 'rekord' },
  howTo: { en: 'How to play', bs: 'Kako se igra' },
  rule1: { en: 'Drag the two handles to set a range you think holds the answer.', bs: 'Povuci dvije ručice i postavi raspon u kojem misliš da je odgovor.' },
  rule2: { en: 'A tighter range wins more points. If the answer falls outside, you get nothing.', bs: 'Uži raspon donosi više bodova. Ako je odgovor izvan raspona, ne dobiješ ništa.' },
  rule3: { en: 'A hint shows a related number but costs 30%. Once per game you can double down: twice the points, or minus 50 on a miss.', bs: 'Pomoć pokazuje srodan broj, ali košta 30%. Jednom po igri možeš udvostručiti: duplo bodova ili minus 50 za promašaj.' },
  question: { en: 'Question', bs: 'Pitanje' },
  of: { en: 'of', bs: 'od' },
  winUpTo: { en: 'Win up to', bs: 'Možeš osvojiti' },
  hint: { en: 'Hint', bs: 'Pomoć' },
  hintCost: { en: '−30%', bs: '−30%' },
  double: { en: 'Double down', bs: 'Udvostruči' },
  doubleUsed: { en: 'Double used', bs: 'Iskorišteno' },
  lockIn: { en: 'Lock in', bs: 'Potvrdi' },
  next: { en: 'Next', bs: 'Dalje' },
  finish: { en: 'See result', bs: 'Rezultat' },
  hit: { en: 'Hit', bs: 'Pogodak' },
  miss: { en: 'Miss', bs: 'Promašaj' },
  answer: { en: 'Answer', bs: 'Odgovor' },
  yourRange: { en: 'your range', bs: 'tvoj raspon' },
  score: { en: 'Score', bs: 'Bodovi' },
  streak: { en: 'Daily streak', bs: 'Niz dana' },
  share: { en: 'Copy result', bs: 'Kopiraj rezultat' },
  copied: { en: 'Copied', bs: 'Kopirano' },
  copyFailed: { en: 'Copy this:', bs: 'Kopiraj ovo:' },
  duelLink: { en: 'Copy duel link', bs: 'Kopiraj link za dvoboj' },
  home: { en: 'Home', bs: 'Početna' },
  again: { en: 'Play again', bs: 'Igraj ponovo' },
  livesLeft: { en: 'misses left', bs: 'promašaja ostalo' },
  timeUp: { en: 'Time’s up', bs: 'Vrijeme je isteklo' },
  gameOver: { en: 'Out of misses', bs: 'Nema više promašaja' },
  questionsAnswered: { en: 'questions', bs: 'pitanja' },
  hits: { en: 'hits', bs: 'pogodaka' },
  duelBeat: { en: 'Your friend scored', bs: 'Tvoj prijatelj je osvojio' },
  duelWin: { en: 'You won the duel.', bs: 'Pobijedio si u dvoboju.' },
  duelLose: { en: 'Your friend wins this one.', bs: 'Ovaj put je prijatelj bolji.' },
  duelTie: { en: 'A tie.', bs: 'Neriješeno.' },
  duelIncoming: { en: 'You’ve been challenged. Same 7 questions, beat their score.', bs: 'Izazvan si. Istih 7 pitanja, pobijedi njihov rezultat.' },
  accept: { en: 'Accept the duel', bs: 'Prihvati dvoboj' },
  calibration: { en: 'Calibration', bs: 'Kalibracija' },
  tight: { en: 'Tight ranges', bs: 'Uski rasponi' },
  medium: { en: 'Medium ranges', bs: 'Srednji rasponi' },
  wide: { en: 'Wide ranges', bs: 'Široki rasponi' },
  hitRate: { en: 'hit rate', bs: 'pogodaka' },
  needMore: { en: 'Answer {n} more questions to see how well calibrated you are.', bs: 'Odgovori na još {n} pitanja da vidiš koliko si kalibrisan.' },
  over: { en: 'You’re overconfident. Your tight ranges miss too often, so widen them a little.', bs: 'Previše si samouvjeren. Uski rasponi ti često promaše, pa ih malo proširi.' },
  under: { en: 'You’re playing it safe. Your wide ranges almost always hit, so tighten them for more points.', bs: 'Igraš previše sigurno. Široki rasponi skoro uvijek pogode, pa ih suzi za više bodova.' },
  good: { en: 'Well calibrated. Your confidence matches how often you’re right.', bs: 'Dobro si kalibrisan. Tvoja sigurnost odgovara tome koliko često si u pravu.' },
  played: { en: 'Games played', bs: 'Odigranih igara' },
  answered: { en: 'Questions answered', bs: 'Odgovorenih pitanja' },
  avgScore: { en: 'Average daily', bs: 'Prosjek dnevne' },
  history: { en: 'Recent dailies', bs: 'Nedavne dnevne' },
  noneYet: { en: 'No dailies yet. Today’s is waiting.', bs: 'Još nema dnevnih. Današnja čeka.' },
  back: { en: 'Back', bs: 'Nazad' },
  quit: { en: 'Leave game', bs: 'Napusti igru' },
  pickPack: { en: 'Pick a pack', bs: 'Izaberi paket' },
  packSub: { en: '7 questions from one topic. Play as often as you like.', bs: '7 pitanja iz jedne teme. Igraj koliko želiš.' },
  loading: { en: 'Loading questions…', bs: 'Učitavam pitanja…' },
  loadFail: { en: 'The question bank didn’t load. Reload the page to try again.', bs: 'Pitanja se nisu učitala. Osvježi stranicu i pokušaj ponovo.' },
  live: { en: 'Live Wikidata questions on', bs: 'Uživo pitanja s Wikidate uključena' },
  sources: { en: 'Data: World Bank, GeoNames, Natural Earth country data, Wikipedia facts.', bs: 'Podaci: Svjetska banka, GeoNames, podaci o državama, činjenice s Wikipedije.' },
  compareTo: { en: 'For scale: {name} is {value}.', bs: 'Za poređenje: {name} — {value}.' },
  hintText: { en: '{name}: {value}', bs: '{name}: {value}' },
  doubled: { en: 'Doubled', bs: 'Udvostručeno' },
} satisfies Record<string, L10n>;

export type Key = keyof typeof S;
export const t = (lang: Lang, key: Key, vars?: Record<string, string | number>) => {
  let s = S[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
};

export const CATS = {
  building: { en: 'Buildings', bs: 'Građevine' },
  nature: { en: 'Nature', bs: 'Priroda' },
  animal: { en: 'Animals', bs: 'Životinje' },
  space: { en: 'Space', bs: 'Svemir' },
  history: { en: 'History', bs: 'Historija' },
  countries: { en: 'Countries', bs: 'Države' },
  distance: { en: 'Distances', bs: 'Udaljenosti' },
  science: { en: 'Science and body', bs: 'Nauka i tijelo' },
  fermi: { en: 'Estimates', bs: 'Procjene' },
  bosnia: { en: 'Bosnia and Herzegovina', bs: 'Bosna i Hercegovina' },
} satisfies Record<string, L10n>;
export type Pack = keyof typeof CATS;

const UNITS: Record<string, L10n> = {
  m: { en: 'm', bs: 'm' }, km: { en: 'km', bs: 'km' }, km2: { en: 'km²', bs: 'km²' }, kg: { en: 'kg', bs: 'kg' },
  kmh: { en: 'km/h', bs: 'km/h' }, kms: { en: 'km/s', bs: 'km/s' }, years: { en: 'years', bs: 'godina' }, months: { en: 'months', bs: 'mjeseci' },
  s: { en: 's', bs: 's' }, C: { en: '°C', bs: '°C' }, gcm3: { en: 'g/cm³', bs: 'g/cm³' }, l: { en: 'litres', bs: 'litara' },
  bpm: { en: 'beats/min', bs: 'otkucaja/min' }, people: { en: 'people', bs: 'stanovnika' }, x: { en: '×', bs: '×' }, '': { en: '', bs: '' },
};
export const unit = (lang: Lang, u: string) => (UNITS[u] ?? UNITS[''])[lang];

const BIG: Record<Lang, [number, string][]> = {
  en: [[1e9, 'billion'], [1e6, 'million']],
  bs: [[1e9, 'milijardi'], [1e6, 'miliona']],
};

/** Human number: full digits up to 10M, then "4.5 billion". */
export function fmtNum(lang: Lang, v: number, digits?: number): string {
  const loc = lang === 'en' ? 'en-US' : 'bs-BA';
  const abs = Math.abs(v);
  if (abs >= 1e7) {
    for (const [n, w] of BIG[lang]) if (abs >= n) return `${(v / n).toLocaleString(loc, { maximumFractionDigits: v / n < 10 ? 2 : 1 })} ${w}`;
  }
  const d = digits ?? (abs < 1 ? 2 : abs < 100 ? 1 : 0);
  return v.toLocaleString(loc, { maximumFractionDigits: d, minimumFractionDigits: 0 });
}

export function fmtYear(lang: Lang, y: number): string {
  const r = Math.round(y);
  if (r < 0) return lang === 'en' ? `${-r} BC` : `${-r}. p. n. e.`;
  if (r < 1000) return lang === 'en' ? `AD ${r}` : `${r}. n. e.`;
  return String(r);
}

export function fmtValue(lang: Lang, v: number, u: string, kind: 'log' | 'lin', digits?: number): string {
  if (kind === 'lin') return fmtYear(lang, v);
  const s = fmtNum(lang, v, digits);
  const un = unit(lang, u);
  if (!un) return s;
  return u === 'x' ? `${s}${un}` : `${s} ${un}`;
}
