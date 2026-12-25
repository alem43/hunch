import { useRef } from 'react';
import { type Pack, APP_NAME, CATS, PACK_BLURB } from '../lib/i18n';
import { type Saved, dailyStreak } from '../lib/store';
import { dailyNumber, localDate } from '../lib/rng';


interface Props {
  saved: Saved;
  liveOn: boolean;
  onDaily: () => void;
  onDailyResult: () => void;
  onEndless: () => void;
  onSpeed: () => void;
  onDuel: () => void;
  onPack: (p: Pack) => void;
  onStats: () => void;
  onAbout: () => void;
}

function PackTile({ pack, i, onPick }: { pack: Pack; i: number; onPick: (p: Pack) => void }) {
  return (
    <button type="button" style={{ '--i': i } as React.CSSProperties} className={`pack tone${i % 3}`} onClick={() => onPick(pack)}>
      <span className="pack-mark" aria-hidden="true">{CATS[pack][0]}</span>
      <span className="pack-text"><b>{CATS[pack]}</b><small>{PACK_BLURB[pack]}</small></span>
    </button>
  );
}

function HeroType() {
  return (
    <div className="collage-type">
      <span className="big-mark" aria-hidden="true">{APP_NAME}</span>
      <p>Seven questions a day. Drag two handles, bet on a range, see how close your hunch was.</p>
    </div>
  );
}

export default function Home(p: Props) {
  const { saved } = p;
  const today = localDate();
  const done = saved.daily[today];
  const streak = dailyStreak(saved);
  const packsRef = useRef<HTMLElement>(null);
  const dateLabel = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <main className="split-home">
      <section className="hero">
        <div className="hero-media"><HeroType /></div>
        <div className="hero-panel">
          <header className="hp-top">
            <span className="brand"><span className="seal-mark" aria-hidden="true">{APP_NAME[0]}</span>{APP_NAME}</span>
            <button type="button" className="link" onClick={p.onStats}>Your stats</button>
          </header>
          <h1>Guess a range, not a number.</h1>
          <p className="lede">Drag two handles to bracket the answer. The tighter your range, the more you score, but miss it and you get nothing.</p>

          <button type="button" className="daily" onClick={done ? p.onDailyResult : p.onDaily}>
            <span className="daily-main">
              <small>{dateLabel}{streak > 0 ? ` · ${streak}-day streak` : ''}</small>
              <b>Daily No. {dailyNumber()}</b>
            </span>
            <span className="daily-side">{done ? <><em>{done.score}</em>See result</> : 'Play today’s seven'}</span>
          </button>

          <nav className="modes" aria-label="Other modes">
            <button type="button" className="mode" onClick={p.onEndless}>
              <b>Endless</b><span>Until you miss three times</span>{saved.best.endless > 0 && <em>{saved.best.endless}</em>}
            </button>
            <button type="button" className="mode" onClick={p.onSpeed}>
              <b>Speed round</b><span>60 seconds, as many as you can</span>{saved.best.speed > 0 && <em>{saved.best.speed}</em>}
            </button>
            <button type="button" className="mode" onClick={p.onDuel}>
              <b>Duel</b><span>Same seven questions as a friend</span>
            </button>
            <button type="button" className="mode" onClick={() => packsRef.current?.scrollIntoView({ behavior: 'smooth' })}>
              <b>Topic packs</b><span>Nine themes to choose from</span>
            </button>
          </nav>
          {p.liveOn && <p className="note">Live Wikidata questions are mixed into Endless and Speed.</p>}
        </div>
      </section>

      <section className="home-packs" ref={packsRef}>
        <div className="wrap">
          <h2>Topic packs</h2>
          <p className="packs-lede">Seven questions from one theme. Play them as often as you like.</p>
          <div className="pack-grid">
            {(Object.keys(CATS) as Pack[]).map((k, i) => <PackTile key={k} pack={k} i={i} onPick={p.onPack} />)}
          </div>
          <ol className="rules">
            <li><span><b>Bracket the answer.</b> Drag the two handles on the rule to set a range you think holds it.</span></li>
            <li><span><b>Narrow pays.</b> A tighter range wins up to 100 points. If the answer falls outside, you get nothing.</span></li>
            <li><span><b>Two tools.</b> A hint shows a related number for 30% of the points. Once a game, double down: twice the points, or minus 50.</span></li>
          </ol>
          <p className="note">Data from the World Bank, GeoNames, the mledoze country dataset and Wikipedia. Facts checked against Wikipedia. <button type="button" className="link-btn" onClick={p.onAbout}>Privacy and credits</button></p>
        </div>
      </section>
    </main>
  );
}
