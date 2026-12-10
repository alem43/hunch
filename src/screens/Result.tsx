import { useState } from 'react';
import { APP_NAME, CATS, fmtBare, fmtNum, fmtValue } from '../lib/i18n';
import { glyph } from '../lib/scoring';
import { type GameResult, duelCode } from '../lib/game';
import { useCountUp } from '../lib/anim';

interface Props { result: GameResult; streak: number; onHome: () => void; onAgain: (() => void) | null }

const TITLES: Record<string, string> = { duel: 'Duel', speed: 'Speed round', endless: 'Endless' };

export default function Result({ result, streak, onHome, onAgain }: Props) {
  const { spec, answers, questions, score } = result;
  const [copied, setCopied] = useState<string | null>(null);
  const [fallback, setFallback] = useState<string | null>(null);
  const glyphs = answers.map(glyph).join('');
  const title = spec.mode === 'daily' ? `Daily No. ${spec.dailyNo}` : spec.mode === 'pack' && spec.pack ? CATS[spec.pack] : TITLES[spec.mode];
  const hits = answers.filter((a) => a.hit).length;
  const shownScore = useCountUp(score, true, 0, false, 900);
  const code = spec.mode === 'duel' ? duelCode(spec.seed, score) : null;

  const copy = async (text: string, key: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(key); setFallback(null); setTimeout(() => setCopied(null), 1800); }
    catch { setFallback(text); }
  };
  const shareText = `${APP_NAME} · ${title} · ${score}\n${glyphs}${code ? `\nDuel code: ${code}` : ''}`;
  const duelLine = spec.mode === 'duel' && spec.rival != null
    ? `Your friend scored ${spec.rival}. ${score > spec.rival ? 'You win the duel.' : score < spec.rival ? 'They win this one.' : 'It’s a tie.'}` : null;

  return (
    <main className="split result">
      <section className="split-panel score-col">
        <header className="pbar"><button type="button" className="ghost" onClick={onHome} aria-label="Home">✕</button><span className="pbar-title">{title}</span><span /></header>
          <div className="score-hero">
            <small>Score</small>
            <strong>{fmtNum(Math.round(shownScore))}</strong>
            <div className="glyphs" aria-label={glyphs}>{answers.map((a, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} className={`tile ${a.hit ? (a.potential >= 70 ? 't1' : a.potential >= 40 ? 't2' : 't3') : 'tx'}`} title={questions[i]?.label} />)}</div>
            <p>{hits} of {answers.length} hit{spec.mode === 'daily' && streak > 0 ? ` · ${streak}-day streak` : ''}{result.ended === 'lives' ? ' · out of misses' : result.ended === 'time' ? ' · time’s up' : ''}</p>
            {duelLine && <p className="duel-line">{duelLine}</p>}
            <p className="legend"><span className="tile t1" /> tight hit <span className="tile t2" /> medium <span className="tile t3" /> wide <span className="tile tx" /> miss</p>
          </div>
          <div className="actions-col">
            <button type="button" className="btn primary wide" onClick={() => copy(shareText, 'share')}>{copied === 'share' ? 'Copied' : 'Copy result'}</button>
            {code && <button type="button" className="btn wide" onClick={() => copy(code, 'code')}>{copied === 'code' ? 'Copied' : `Copy duel code · ${code}`}</button>}
            {fallback && <label className="fallback">Copy this:<textarea readOnly value={fallback} onFocus={(e) => e.currentTarget.select()} /></label>}
            <div className="row">
              {onAgain && <button type="button" className="btn" onClick={onAgain}>Play again</button>}
              <button type="button" className="btn" onClick={onHome}>Home</button>
            </div>
          </div>
      </section>

      <section className="split-media review-side">
        <h2>Your answers</h2>
        <ol className="review" aria-label="Your answers">
          {answers.map((a, i) => {
            const q = questions[i];
            return (
              <li key={i} className={a.hit ? 'hit' : 'miss'} style={{ '--i': i } as React.CSSProperties}>
                <span className="rv-q">{q.text}</span>
                <span className="rv-p">{a.points > 0 ? `+${a.points}` : a.points}</span>
                <span className="rv-r">You said {fmtBare(a.lo, q.kind)} – {fmtBare(a.hi, q.kind)}</span>
                <span className="rv-a">{fmtValue(q.value, q.unit, q.kind)}</span>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
