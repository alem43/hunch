import { useState } from 'react';
import { type Lang, APP_NAME, CATS, fmtNum, fmtValue, fmtYear, t } from '../lib/i18n';
import { glyph } from '../lib/scoring';
import { type GameResult, duelCode } from '../lib/game';

interface Props { lang: Lang; result: GameResult; streak: number; onHome: () => void; onAgain: (() => void) | null }

export default function Result({ lang, result, streak, onHome, onAgain }: Props) {
  const { spec, answers, questions, score } = result;
  const [copied, setCopied] = useState<string | null>(null);
  const [fallback, setFallback] = useState<string | null>(null);
  const glyphs = answers.map(glyph).join('');
  const title = spec.mode === 'daily' ? `${t(lang, 'daily')} · ${spec.dailyNo}`
    : spec.mode === 'pack' && spec.pack ? CATS[spec.pack][lang]
    : t(lang, spec.mode === 'duel' ? 'duel' : spec.mode === 'speed' ? 'speed' : 'endless');
  const hits = answers.filter((a) => a.hit).length;
  const code = spec.mode === 'duel' ? duelCode(spec.seed, score) : null;

  const copy = async (text: string, key: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(key); setFallback(null); setTimeout(() => setCopied(null), 1800); }
    catch { setFallback(text); }
  };
  const shareText = `${APP_NAME} · ${title} · ${score}\n${glyphs}${code ? `\n${lang === 'en' ? 'Duel code' : 'Kod za dvoboj'}: ${code}` : ''}`;

  let duelLine: string | null = null;
  if (spec.mode === 'duel' && spec.rival != null) duelLine = score > spec.rival ? t(lang, 'duelWin') : score < spec.rival ? t(lang, 'duelLose') : t(lang, 'duelTie');

  return (
    <main className="result">
      <header className="bar"><button type="button" className="ghost" onClick={onHome} aria-label={t(lang, 'home')}>✕</button><span className="bar-title">{title}</span><span /></header>
      <section className="score-hero">
        <small>{t(lang, 'score')}</small>
        <strong>{fmtNum(lang, score)}</strong>
        <div className="glyphs" aria-label={glyphs}>{answers.map((a, i) => <span key={i} className={`tile ${a.hit ? (a.potential >= 70 ? 't1' : a.potential >= 40 ? 't2' : 't3') : 'tx'}`} />)}</div>
        <p>{answers.length} {t(lang, 'questionsAnswered')} · {hits} {t(lang, 'hits')}{spec.mode === 'daily' && streak > 0 ? ` · ${t(lang, 'streak')} ${streak}` : ''}</p>
        {result.ended === 'lives' && <p className="sub">{t(lang, 'gameOver')}</p>}
        {result.ended === 'time' && <p className="sub">{t(lang, 'timeUp')}</p>}
        {spec.rival != null && <p className="duel-line">{t(lang, 'duelBeat')} {spec.rival}. {duelLine}</p>}
      </section>

      <section className="actions-col">
        <button type="button" className="plaque primary wide" onClick={() => copy(shareText, 'share')}>{copied === 'share' ? t(lang, 'copied') : t(lang, 'share')}</button>
        {code && <button type="button" className="plaque wide" onClick={() => copy(code, 'code')}>{copied === 'code' ? t(lang, 'copied') : `${t(lang, 'duelLink')} · ${code}`}</button>}
        {fallback && <label className="fallback">{t(lang, 'copyFailed')}<textarea readOnly value={fallback} onFocus={(e) => e.currentTarget.select()} /></label>}
        <div className="row">
          {onAgain && <button type="button" className="plaque" onClick={onAgain}>{t(lang, 'again')}</button>}
          <button type="button" className="plaque" onClick={onHome}>{t(lang, 'home')}</button>
        </div>
      </section>

      <ol className="review">
        {answers.map((a, i) => {
          const q = questions[i];
          const f = (v: number) => (q.kind === 'lin' ? fmtYear(lang, v) : fmtNum(lang, v));
          return (
            <li key={i} className={a.hit ? 'hit' : 'miss'}>
              <span className="rv-q">{q.text[lang]}</span>
              <span className="rv-a">{fmtValue(lang, q.value, q.unit, q.kind)}</span>
              <span className="rv-r">{f(a.lo)} – {f(a.hi)}</span>
              <span className="rv-p">{a.points > 0 ? `+${a.points}` : a.points}</span>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
