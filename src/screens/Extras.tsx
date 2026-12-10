import { useState } from 'react';
import Scene from '../components/Scene';
import type { SceneKey } from '../lib/questions';
import { type Lang, type Pack, CATS, t } from '../lib/i18n';
import { type Saved, calibration, dailyStreak } from '../lib/store';
import { parseDuel } from '../lib/game';

const PACK_SCENE: Record<Pack, SceneKey> = {
  building: 'tower', nature: 'peak', animal: 'crane', space: 'moon', history: 'scroll', countries: 'map',
  distance: 'route', science: 'flask', fermi: 'abacus', bosnia: 'bridge',
};

const Bar = ({ lang, onBack, title }: { lang: Lang; onBack: () => void; title: string }) => (
  <header className="bar"><button type="button" className="ghost" onClick={onBack} aria-label={t(lang, 'back')}>←</button><span className="bar-title">{title}</span><span /></header>
);

export function Packs({ lang, onBack, onPick }: { lang: Lang; onBack: () => void; onPick: (p: Pack) => void }) {
  return (
    <main className="packs">
      <Bar lang={lang} onBack={onBack} title={t(lang, 'packs')} />
      <p className="lede">{t(lang, 'packSub')}</p>
      <div className="pack-grid">
        {(Object.keys(CATS) as Pack[]).map((p) => (
          <button key={p} type="button" className="pack" onClick={() => onPick(p)}>
            <Scene scene={PACK_SCENE[p]} seed={p} small />
            <span>{CATS[p][lang]}</span>
          </button>
        ))}
      </div>
    </main>
  );
}

export function Duel({ lang, onBack, onCreate, onAccept, incoming }: { lang: Lang; onBack: () => void; onCreate: () => void; onAccept: (seed: number, score: number) => void; incoming?: string }) {
  const [code, setCode] = useState(incoming ?? '');
  const [err, setErr] = useState(false);
  const parsed = parseDuel(code);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsed) { setErr(true); return; }
    onAccept(parsed.seed, parsed.score);
  };
  return (
    <main className="duel">
      <Bar lang={lang} onBack={onBack} title={t(lang, 'duel')} />
      <section className="duel-box">
        <p>{t(lang, 'duelSub')}</p>
        <button type="button" className="plaque primary wide" onClick={onCreate}>{t(lang, 'play')}</button>
      </section>
      <form className="duel-box" onSubmit={submit}>
        <label htmlFor="code">{t(lang, 'duelIncoming')}</label>
        <input id="code" value={code} onChange={(e) => { setCode(e.target.value); setErr(false); }} placeholder="k3j9x-412" autoComplete="off" spellCheck={false} />
        {err && <span className="err">{lang === 'en' ? 'That code doesn’t look right. It should look like k3j9x-412.' : 'Kod nije ispravan. Treba izgledati ovako: k3j9x-412.'}</span>}
        <button type="submit" className="plaque wide">{t(lang, 'accept')}</button>
      </form>
    </main>
  );
}

export function Stats({ lang, saved, onBack }: { lang: Lang; saved: Saved; onBack: () => void }) {
  const cal = calibration(saved);
  const days = Object.entries(saved.daily).sort((a, b) => b[0].localeCompare(a[0]));
  const avg = days.length ? Math.round(days.reduce((s, [, d]) => s + d.score, 0) / days.length) : 0;
  const verdictText = cal.verdict === 'need' ? t(lang, 'needMore', { n: 20 - cal.total }) : t(lang, cal.verdict);
  const row = (key: 'tight' | 'medium' | 'wide', b: { n: number; rate: number }) => (
    <div className="cal-row" key={key}>
      <span>{t(lang, key)}</span>
      <div className="cal-bar"><span style={{ width: `${Math.round(b.rate * 100)}%` }} /></div>
      <b>{b.n ? `${Math.round(b.rate * 100)}%` : '–'}</b>
    </div>
  );
  return (
    <main className="stats">
      <Bar lang={lang} onBack={onBack} title={t(lang, 'stats')} />
      <div className="stat-grid">
        <div><b>{saved.games}</b><span>{t(lang, 'played')}</span></div>
        <div><b>{saved.log.length}</b><span>{t(lang, 'answered')}</span></div>
        <div><b>{dailyStreak(saved)}</b><span>{t(lang, 'streak')}</span></div>
        <div><b>{avg || '–'}</b><span>{t(lang, 'avgScore')}</span></div>
        <div><b>{saved.best.endless || '–'}</b><span>{t(lang, 'endless')}</span></div>
        <div><b>{saved.best.speed || '–'}</b><span>{t(lang, 'speed')}</span></div>
      </div>
      <section className="cal">
        <h2>{t(lang, 'calibration')}</h2>
        <p>{verdictText}</p>
        {row('tight', cal.tight)}{row('medium', cal.medium)}{row('wide', cal.wide)}
        <small>{lang === 'en' ? 'Tight means the range could win 70+ points, wide means under 40.' : 'Uski znači da raspon može donijeti 70+ bodova, široki ispod 40.'}</small>
      </section>
      <section className="hist">
        <h2>{t(lang, 'history')}</h2>
        {days.length === 0 ? <p>{t(lang, 'noneYet')}</p> : (
          <ul>{days.slice(0, 14).map(([d, r]) => <li key={d}><span>{d}</span><span className="g">{r.glyphs}</span><b>{r.score}</b></li>)}</ul>
        )}
      </section>
    </main>
  );
}
