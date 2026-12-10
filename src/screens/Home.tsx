import { useRef } from 'react';
import { useWikiImages } from '../components/Figure';
import { type Pack, APP_NAME, CATS, PACK_BLURB } from '../lib/i18n';
import { type Saved, dailyStreak } from '../lib/store';
import { dailyNumber, localDate } from '../lib/rng';

const PACK_IMG: Record<Pack, string> = {
  building: 'Burj_Khalifa', nature: 'Mount_Fuji', animal: 'Blue_whale', space: 'Moon', history: 'Gutenberg_Bible',
  countries: 'Earth', distance: 'Boeing_747', science: 'Gold', fermi: 'Abacus', bosnia: 'Stari_Most',
};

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
}

function PackTile({ pack, onPick }: { pack: Pack; onPick: (p: Pack) => void }) {
  const fig = useWikiImages([PACK_IMG[pack]]);
  const img = fig.status === 'ready' ? fig.imgs[0] : null;
  return (
    <button type="button" className={`pack ${img ? 'has-img' : fig.status === 'loading' ? 'loading' : 'no-img'}`} onClick={() => onPick(pack)}>
      {img && <img src={img.src} alt="" decoding="async" />}
      <span className="pack-text"><b>{CATS[pack]}</b><small>{PACK_BLURB[pack]}</small></span>
    </button>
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
    <main className="home">
      <header className="top">
        <span className="brand"><span className="seal-mark" aria-hidden="true">{APP_NAME[0]}</span>{APP_NAME}</span>
        <button type="button" className="link" onClick={p.onStats}>Your stats</button>
      </header>

      <section className="home-hero">
        <div className="pitch">
          <h1>Guess a range, not a number.</h1>
          <ol className="rules">
            <li><span><b>Bracket the answer.</b> Drag two handles to set a range you think holds it.</span></li>
            <li><span><b>Narrow pays.</b> A tighter range wins more points. Miss it and you get nothing.</span></li>
            <li><span><b>Two tools.</b> A hint shows a related number for 30% of the points. Once a game you can double down: twice the points, or minus 50.</span></li>
          </ol>
          {p.liveOn && <p className="note">Live questions from Wikidata are mixed into Endless and Speed.</p>}
        </div>

        <nav className="modes" aria-label="Game modes">
          <button type="button" className="mode daily" onClick={done ? p.onDailyResult : p.onDaily}>
            <span className="mode-main">
              <small>{dateLabel}</small>
              <b>Daily No. {dailyNumber()}</b>
              <span>7 questions, the same for everyone today{streak > 0 ? ` · ${streak}-day streak` : ''}</span>
            </span>
            <span className="mode-side">{done ? <><em>{done.score}</em>See result</> : <em className="go">Play</em>}</span>
          </button>
          <button type="button" className="mode" onClick={p.onEndless}>
            <span className="mode-main"><b>Endless</b><span>Keep going until you miss three times</span></span>
            {saved.best.endless > 0 && <span className="mode-side"><em>{saved.best.endless}</em>best</span>}
          </button>
          <button type="button" className="mode" onClick={p.onSpeed}>
            <span className="mode-main"><b>Speed round</b><span>As many as you can in 60 seconds</span></span>
            {saved.best.speed > 0 && <span className="mode-side"><em>{saved.best.speed}</em>best</span>}
          </button>
          <button type="button" className="mode" onClick={p.onDuel}>
            <span className="mode-main"><b>Duel</b><span>Play 7, send the code, see who wins</span></span>
          </button>
          <button type="button" className="mode" onClick={() => packsRef.current?.scrollIntoView({ behavior: 'smooth' })}>
            <span className="mode-main"><b>Topic packs</b><span>Ten themes, seven questions each</span></span>
          </button>
        </nav>
      </section>

      <section className="home-packs" ref={packsRef}>
        <h2>Topic packs</h2>
        <div className="pack-grid">
          {(Object.keys(CATS) as Pack[]).map((k) => <PackTile key={k} pack={k} onPick={p.onPack} />)}
        </div>
      </section>

      <footer className="home-foot">
        <p className="note">Data from the World Bank, GeoNames, the mledoze country dataset and Wikipedia. Photos load from Wikipedia and are credited under each one.</p>
      </footer>
    </main>
  );
}
