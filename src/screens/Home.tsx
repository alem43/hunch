import Scene from '../components/Scene';
import { type Lang, APP_NAME, t } from '../lib/i18n';
import type { Saved } from '../lib/store';
import { dailyStreak } from '../lib/store';
import { dailyNumber, localDate } from '../lib/rng';

interface Props {
  lang: Lang;
  saved: Saved;
  liveOn: boolean;
  onLang: (l: Lang) => void;
  onDaily: () => void;
  onDailyResult: () => void;
  onEndless: () => void;
  onSpeed: () => void;
  onDuel: () => void;
  onPacks: () => void;
  onStats: () => void;
}

export function LangToggle({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  return (
    <div className="lang" role="group" aria-label="Language">
      {(['en', 'bs'] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => onLang(l)}>{l.toUpperCase()}</button>)}
    </div>
  );
}

export default function Home(p: Props) {
  const { lang, saved } = p;
  const today = localDate();
  const done = saved.daily[today];
  const streak = dailyStreak(saved);
  const dateLabel = new Date().toLocaleDateString(lang === 'en' ? 'en-GB' : 'bs-BA', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <main className="home">
      <section className="hero">
        <Scene scene="peak" seed={today} />
        <div className="vcart" aria-hidden="true">{APP_NAME.toUpperCase()}</div>
        <LangToggle lang={lang} onLang={p.onLang} />
      </section>
      <section className="intro">
        <h1>{t(lang, 'tagline')}</h1>
      </section>

      <section className="modes">
        <button type="button" className="mode daily" onClick={done ? p.onDailyResult : p.onDaily}>
          <span className="mode-main">
            <b>{t(lang, 'daily')} · {dailyNumber()}</b>
            <small>{dateLabel}{streak > 0 ? ` · ${t(lang, 'streak')} ${streak}` : ''}</small>
          </span>
          <span className="mode-side">{done ? <><em>{done.score}</em>{t(lang, 'seeResult')}</> : t(lang, 'play')}</span>
        </button>
        <button type="button" className="mode" onClick={p.onEndless}>
          <span className="mode-main"><b>{t(lang, 'endless')}</b><small>{t(lang, 'endlessSub')}</small></span>
          {saved.best.endless > 0 && <span className="mode-side"><em>{saved.best.endless}</em>{t(lang, 'best')}</span>}
        </button>
        <button type="button" className="mode" onClick={p.onSpeed}>
          <span className="mode-main"><b>{t(lang, 'speed')}</b><small>{t(lang, 'speedSub')}</small></span>
          {saved.best.speed > 0 && <span className="mode-side"><em>{saved.best.speed}</em>{t(lang, 'best')}</span>}
        </button>
        <button type="button" className="mode" onClick={p.onDuel}>
          <span className="mode-main"><b>{t(lang, 'duel')}</b><small>{t(lang, 'duelSub')}</small></span>
        </button>
        <button type="button" className="mode" onClick={p.onPacks}>
          <span className="mode-main"><b>{t(lang, 'packs')}</b><small>{t(lang, 'packSub')}</small></span>
        </button>
      </section>

      <section className="foot">
        <button type="button" className="link" onClick={p.onStats}>{t(lang, 'stats')}</button>
        <details open={!saved.seenHelp}>
          <summary>{t(lang, 'howTo')}</summary>
          <ol><li>{t(lang, 'rule1')}</li><li>{t(lang, 'rule2')}</li><li>{t(lang, 'rule3')}</li></ol>
        </details>
        {p.liveOn && <p className="note">{t(lang, 'live')}</p>}
        <p className="note">{t(lang, 'sources')}</p>
      </section>
    </main>
  );
}
