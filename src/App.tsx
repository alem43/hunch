import { useEffect, useMemo, useRef, useState } from 'react';
import Home from './screens/Home';
import Play from './screens/Play';
import Result from './screens/Result';
import { About, Duel, Stats } from './screens/Extras';
import { type Bank, type Question, QuestionFactory } from './lib/questions';
import type { Pack } from './lib/i18n';
import { type GameResult, type GameSpec, parseDuel } from './lib/game';
import { type Saved, dailyStreak, load, recordAnswers, save } from './lib/store';
import { glyph } from './lib/scoring';
import { dailyNumber, hashStr, localDate, mulberry32, randomSeed } from './lib/rng';
import { loadLive } from './lib/wikidata';

type Screen =
  | { name: 'home' } | { name: 'stats' } | { name: 'about' } | { name: 'duel'; incoming?: string }
  | { name: 'play'; spec: GameSpec; key: number } | { name: 'result'; result: GameResult };

const duelFromHash = (): Screen | null => {
  const h = typeof location !== 'undefined' ? location.hash.slice(1) : '';
  return h.startsWith('duel-') && parseDuel(h) ? { name: 'duel', incoming: h.slice(5) } : null;
};

export default function App() {
  const [saved, setSaved] = useState<Saved>(load);
  const [bank, setBank] = useState<Bank | null>(null);
  const [error, setError] = useState(false);
  const [live, setLive] = useState<Question[]>([]);
  const [screen, setScreen] = useState<Screen>(() => duelFromHash() ?? { name: 'home' });

  useEffect(() => { save(saved); }, [saved]);
  useEffect(() => {
    fetch('./data/bank.json').then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then(setBank).catch(() => setError(true));
    const onHash = () => { const s = duelFromHash(); if (s) setScreen(s); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  const factory = useMemo(() => (bank ? new QuestionFactory(bank) : null), [bank]);
  const liveRequested = useRef(false);
  const start = (spec: GameSpec) => {
    if ((spec.mode === 'endless' || spec.mode === 'speed') && !liveRequested.current) {
      liveRequested.current = true;
      loadLive(mulberry32(randomSeed())).then(setLive).catch(() => {});
    }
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
    setScreen({ name: 'result', result: { spec, questions: factory.round(spec.seed, rec.answers.length, 'mixed'), answers: rec.answers, score: rec.score } });
  };

  if (error) return <main className="center"><p>The question bank didn&rsquo;t load. Reload the page to try again.</p></main>;

  switch (screen.name) {
    case 'home':
      return <Home saved={saved} liveOn={live.length > 0}
        onDaily={() => factory && start(dailySpec())} onDailyResult={showDailyResult}
        onEndless={() => start({ mode: 'endless', seed: randomSeed() })}
        onSpeed={() => start({ mode: 'speed', seed: randomSeed() })}
        onDuel={() => setScreen({ name: 'duel' })}
        onPack={(p: Pack) => start({ mode: 'pack', pack: p, seed: randomSeed() })}
        onStats={() => setScreen({ name: 'stats' })}
        onAbout={() => setScreen({ name: 'about' })} />;
    case 'about':
      return <About onBack={() => setScreen({ name: 'home' })} />;
    case 'stats':
      return <Stats saved={saved} onBack={() => setScreen({ name: 'home' })} />;
    case 'duel':
      return <Duel incoming={screen.incoming} onBack={() => setScreen({ name: 'home' })}
        onCreate={() => start({ mode: 'duel', seed: randomSeed() % 2_000_000_000 })}
        onAccept={(seed, score) => start({ mode: 'duel', seed, rival: score })} />;
    case 'play':
      if (!factory) return <main className="center"><p>Loading questions…</p></main>;
      return <Play key={screen.key} spec={screen.spec} factory={factory} live={live} onDone={done} onQuit={() => setScreen({ name: 'home' })} />;
    case 'result': {
      const s = screen.result.spec;
      const again = s.mode === 'daily' || s.mode === 'duel' ? null : () => start({ ...s, seed: randomSeed() });
      return <Result result={screen.result} streak={dailyStreak(saved)} onHome={() => setScreen({ name: 'home' })} onAgain={again} />;
    }
  }
}
