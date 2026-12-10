import { useState } from 'react';
import { type Saved, calibration, dailyStreak } from '../lib/store';
import { parseDuel } from '../lib/game';

const Bar = ({ onBack, title }: { onBack: () => void; title: string }) => (
  <header className="bar"><button type="button" className="ghost" onClick={onBack} aria-label="Back">←</button><span className="bar-title">{title}</span><span /></header>
);

export function Duel({ onBack, onCreate, onAccept, incoming }: { onBack: () => void; onCreate: () => void; onAccept: (seed: number, score: number) => void; incoming?: string }) {
  const [code, setCode] = useState(incoming ?? '');
  const [err, setErr] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseDuel(code);
    if (!parsed) { setErr(true); return; }
    onAccept(parsed.seed, parsed.score);
  };
  return (
    <main className="duel">
      <Bar onBack={onBack} title="Duel" />
      <div className="duel-grid">
        <section className="panel">
          <h2>Start a duel</h2>
          <p>Play seven questions. At the end you get a code with your score. Send it to a friend and they play the exact same seven.</p>
          <button type="button" className="btn primary wide" onClick={onCreate}>Play</button>
        </section>
        <form className="panel" onSubmit={submit}>
          <h2>Got a code?</h2>
          <label htmlFor="code">Enter it to play the same questions and try to beat their score.</label>
          <input id="code" value={code} onChange={(e) => { setCode(e.target.value); setErr(false); }} placeholder="k3j9x-412" autoComplete="off" spellCheck={false} />
          {err && <span className="err">That code doesn&rsquo;t look right. It should look like k3j9x-412.</span>}
          <button type="submit" className="btn wide">Accept the duel</button>
        </form>
      </div>
    </main>
  );
}

export function Stats({ saved, onBack }: { saved: Saved; onBack: () => void }) {
  const cal = calibration(saved);
  const days = Object.entries(saved.daily).sort((a, b) => b[0].localeCompare(a[0]));
  const avg = days.length ? Math.round(days.reduce((s, [, d]) => s + d.score, 0) / days.length) : 0;
  const verdict = {
    need: `Answer ${Math.max(0, 20 - cal.total)} more questions to see how well calibrated you are.`,
    over: 'You’re overconfident. Your tight ranges miss too often, so widen them a little.',
    under: 'You’re playing it safe. Your wide ranges almost always hit, so tighten them for more points.',
    good: 'Well calibrated. Your confidence matches how often you’re right.',
  }[cal.verdict];
  const row = (name: string, b: { n: number; rate: number }) => (
    <div className="cal-row" key={name}>
      <span>{name}</span>
      <div className="cal-bar"><span style={{ width: `${Math.round(b.rate * 100)}%` }} /></div>
      <b>{b.n ? `${Math.round(b.rate * 100)}%` : '–'}</b>
      <small>{b.n} answered</small>
    </div>
  );
  return (
    <main className="stats">
      <Bar onBack={onBack} title="Your stats" />
      <div className="stats-grid">
        <div className="stat-grid">
          <div><b>{saved.games}</b><span>Games played</span></div>
          <div><b>{saved.log.length}</b><span>Questions answered</span></div>
          <div><b>{dailyStreak(saved)}</b><span>Daily streak</span></div>
          <div><b>{avg || '–'}</b><span>Average daily</span></div>
          <div><b>{saved.best.endless || '–'}</b><span>Best endless</span></div>
          <div><b>{saved.best.speed || '–'}</b><span>Best speed round</span></div>
        </div>
        <section className="cal">
          <h2>Calibration</h2>
          <p>{verdict}</p>
          {row('Tight ranges', cal.tight)}{row('Medium ranges', cal.medium)}{row('Wide ranges', cal.wide)}
          <small>Hit rate by how bold the range was. Tight could win 70+ points, wide under 40.</small>
        </section>
        <section className="hist">
          <h2>Recent dailies</h2>
          {days.length === 0 ? <p>No dailies yet. Today&rsquo;s is waiting.</p> : (
            <ul>{days.slice(0, 14).map(([d, r]) => <li key={d}><span>{d}</span><span className="g">{r.glyphs}</span><b>{r.score}</b></li>)}</ul>
          )}
        </section>
      </div>
    </main>
  );
}
