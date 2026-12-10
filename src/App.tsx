import { useEffect, useMemo, useState } from 'react';
import Home from './screens/Home';
import Play from './screens/Play';
import Result from './screens/Result';
import { Duel, Packs, Stats } from './screens/Extras';
import { type Bank, type Question, QuestionFactory } from './lib/questions';
import { type Lang, type Pack, t } from './lib/i18n';
import { type GameResult, type GameSpec, parseDuel } from './lib/game';
import { type Saved, dailyStreak, load, recordAnswers, save } from './lib/store';
import { glyph } from './lib/scoring';
import { dailyNumber, hashStr, localDate, mulberry32, randomSeed } from './lib/rng';
import { loadLive } from './lib/wikidata';

type Screen =
  | { name: 'home' } | { name: 'packs' } | { name: 'stats' } | { name: 'duel'; incoming?: string }
  | { name: 'play'; spec: GameSpec; key: number } | { name: 'result'; result: GameResult };

export default function App() {
  const [saved, setSaved] = useState<Saved>(load);
  const [bank, setBank] = useState<Bank | null>(null);
  const [error, setError] = useState(false);
  const [live, setLive] = useState<Question[]>([]);
  const [screen, setScreen] = useState<Screen>(() => {
    const h = typeof location !== 'undefined' ? location.hash.slice(1) : '';
    return h.startsWith('duel-') && parseDuel(h) ? { name: 'duel', incoming: h.slice(5) } : { name: 'home' };
  });
  const lang = saved.lang;

  useEffect(() => { save(saved); }, [saved]);
  useEffect(() => { document.documentElement.lang = lang === 'en' ? 'en' : 'bs'; }, [lang]);
  useEffect(() => {
    fetch('./data/bank.json').then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then(setBank).catch(() => setError(true));
    loadLive(mulberry32(randomSeed())).then(setLive).catch(() => {});
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);
  useEffect(() => {
    const onHash = () => { const h = location.hash.slice(1); if (h.startsWith('duel-') && parseDuel(h)) setScreen({ name: 'duel', incoming: h.slice(5) }); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const factory = useMemo(() => (bank ? new QuestionFactory(bank) : null), [bank]);
  const setLang = (l: Lang) => setSaved((s) => ({ ...s, lang: l }));
  const start = (spec: GameSpec) => {
    setSaved((s) => (s.seenHelp ? s : { ...s, seenHelp: true }));
    setScreen({ name: 'play', spec, key: Date.now() });
  };
  const today = localDate();
  const dailySpec = (): GameSpec => ({ mode: 'daily', seed: hashStr(`hunch-daily-${today}`), date: today, dailyNo: dailyNumber() });

  const done = (r: GameResult) => {
    setSaved((s) => {
      let n = recordAnswers(s, r.answers);
      if (r.spec.mode === 'daily' && r.spec.date && !n.daily[r.spec.date]) n = { ...n, daily: { ...n.daily, [r.spec.date]: { score: r.score, glyphs: r.answers.map(glyph).join(''), answers: r.answers } } };
      if (r.spec.mode === 'endless' || r.spec.mode === 'speed') n = { ...n, best: { ...n.best, [r.spec.mode]: Math.max(n.best[r.spec.mode], r.score) } };
      return n;
    });
    setScreen({ name: 'result', result: r });
  };

  const showDailyResult = () => {
    if (!factory) return;
    const rec = saved.daily[today];
    const spec = dailySpec();
    const questions = factory.round(spec.seed, rec.answers.length, 'mixed');
    setScreen({ name: 'result', result: { spec, questions, answers: rec.answers, score: rec.score } });
  };

  if (error) return <main className="center"><p>{t(lang, 'loadFail')}</p></main>;

  switch (screen.name) {
    case 'home':
      return <Home lang={lang} saved={saved} liveOn={live.length > 0} onLang={setLang}
        onDaily={() => factory && start(dailySpec())} onDailyResult={showDailyResult}
        onEndless={() => start({ mode: 'endless', seed: randomSeed() })}
        onSpeed={() => start({ mode: 'speed', seed: randomSeed() })}
        onDuel={() => setScreen({ name: 'duel' })} onPacks={() => setScreen({ name: 'packs' })} onStats={() => setScreen({ name: 'stats' })} />;
    case 'packs':
      return <Packs lang={lang} onBack={() => setScreen({ name: 'home' })} onPick={(p: Pack) => start({ mode: 'pack', pack: p, seed: randomSeed() })} />;
    case 'stats':
      return <Stats lang={lang} saved={saved} onBack={() => setScreen({ name: 'home' })} />;
    case 'duel':
      return <Duel lang={lang} incoming={screen.incoming} onBack={() => setScreen({ name: 'home' })}
        onCreate={() => start({ mode: 'duel', seed: randomSeed() % 2_000_000_000 })}
        onAccept={(seed, score) => start({ mode: 'duel', seed, rival: score })} />;
    case 'play':
      if (!factory) return <main className="center"><p>{t(lang, 'loading')}</p></main>;
      return <Play key={screen.key} spec={screen.spec} factory={factory} live={live} lang={lang} onDone={done} onQuit={() => setScreen({ name: 'home' })} />;
    case 'result': {
      const s = screen.result.spec;
      const again = s.mode === 'daily' ? null : () => start({ ...s, seed: s.mode === 'duel' ? s.seed : randomSeed(), rival: s.mode === 'duel' ? s.rival : undefined });
      return <Result lang={lang} result={screen.result} streak={dailyStreak(saved)} onHome={() => setScreen({ name: 'home' })} onAgain={s.mode === 'duel' ? null : again} />;
    }
  }
}
