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

const CONTACT = 'begunicalem6@gmail.com';

export function About({ onBack }: { onBack: () => void }) {
  return (
    <main className="stats about">
      <Bar onBack={onBack} title="Privacy and credits" />
      <div className="stats-grid">
        <section>
          <h2>Privacy</h2>
          <p>Hunch is run by Alem Begunić, Tešanj, Bosnia and Herzegovina. Contact: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
          <ul>
            <li>There are no accounts, cookies, analytics or ads.</li>
            <li>Your scores, streaks and answers are saved only in your browser&rsquo;s local storage, under the key <b>hunch:v1</b>. They are never sent to us. Clear your browser&rsquo;s site data to delete them.</li>
            <li>When you start an Endless or Speed game, your browser asks Wikidata (run by the Wikimedia Foundation in the United States) for facts about buildings, mountains and rivers, to mix in live questions. Nothing is requested before that. Wikimedia receives your IP address and browser details with that request, under its own privacy policy. The request contains no game data.</li>
            <li>The site is hosted by Vercel, which receives your IP address and browser details when you open it and keeps request logs for as long as its <a href="https://vercel.com/legal/privacy-notice">privacy notice</a> describes. Vercel is certified under the EU-US Data Privacy Framework.</li>
            <li>The legal basis is our legitimate interest in running the game (GDPR Art. 6(1)(f)). You can ask for access to or deletion of data about you, or object, by email. You can also complain to a data protection authority: in Bosnia and Herzegovina, the Personal Data Protection Agency; in the EU, the authority where you live.</li>
          </ul>
        </section>
        <section>
          <h2>Credits</h2>
          <ul>
            <li>Population data &copy; World Bank, licensed under <a href="https://datacatalog.worldbank.org/public-licenses">CC BY 4.0</a>.</li>
            <li>City coordinates &copy; <a href="https://www.geonames.org/">GeoNames</a>, licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, via all-the-cities.</li>
            <li>Country areas from <a href="https://github.com/mledoze/countries">mledoze/countries</a>, licensed under the <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>.</li>
            <li>Element data from <a href="https://github.com/Bowserinator/Periodic-Table-JSON">Periodic-Table-JSON</a>, licensed under <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</li>
            <li>Live questions from <a href="https://www.wikidata.org/">Wikidata</a>, CC0. Facts checked against Wikipedia.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
