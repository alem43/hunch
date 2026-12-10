import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Scene from '../components/Scene';
import RangeSlider, { roundSig, scaleOf } from '../components/RangeSlider';
import type { Question, QuestionFactory } from '../lib/questions';
import { type Lang, CATS, fmtNum, fmtValue, fmtYear, t } from '../lib/i18n';
import { type Answer, judge, potential, glyph } from '../lib/scoring';
import { type GameResult, type GameSpec, FIXED_LEN, LIVES, Q_SECONDS, SPEED_SECONDS, isFixed } from '../lib/game';
import { mulberry32 } from '../lib/rng';

interface Props {
  spec: GameSpec;
  factory: QuestionFactory;
  live: Question[];
  lang: Lang;
  onDone: (r: GameResult) => void;
  onQuit: () => void;
}

function initialRange(q: Question): [number, number] {
  const s = scaleOf(q);
  const snap = (v: number) => (q.kind === 'log' ? roundSig(v, 2) : v);
  return [snap(s.toV(0.06)), snap(s.toV(0.94))];
}

export default function Play({ spec, factory, live, lang, onDone, onQuit }: Props) {
  const fixed = isFixed(spec.mode);
  const next = useMemo(() => {
    if (fixed) {
      const list = factory.round(spec.seed, FIXED_LEN, spec.mode === 'pack' ? spec.pack : 'mixed');
      let i = 0;
      return () => list[i++];
    }
    const r = mulberry32(spec.seed);
    const stream = factory.stream(r, 'mixed', new Set());
    const pool = live.slice();
    return () => (pool.length && r() < 0.25 ? pool.pop()! : stream());
  }, [factory, spec, fixed, live]);

  const [questions, setQuestions] = useState<Question[]>(() => [next()]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const q = questions[questions.length - 1];
  const [range, setRange] = useState<[number, number]>(() => initialRange(q));
  const [phase, setPhase] = useState<'ask' | 'reveal'>('ask');
  const [hint, setHint] = useState(false);
  const [armed, setArmed] = useState(false);
  const [doubleUsed, setDoubleUsed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [qStart, setQStart] = useState(() => Date.now());
  const gameStart = useRef(Date.now());
  const finished = useRef(false);

  const lives = LIVES - answers.filter((a) => !a.hit).length;
  const score = answers.reduce((s, a) => s + a.points, 0);
  const speed = spec.mode === 'speed';
  const left = speed ? SPEED_SECONDS - (now - gameStart.current) / 1000 : Q_SECONDS - (now - qStart) / 1000;

  const finish = useCallback((ended?: 'time' | 'lives', final = answers) => {
    if (finished.current) return;
    finished.current = true;
    const qs = questions.slice(0, final.length);
    onDone({ spec, questions: qs, answers: final, score: Math.max(0, final.reduce((s, a) => s + a.points, 0)), ended });
  }, [answers, questions, onDone, spec]);

  const lock = useCallback((timeout = false) => {
    if (phase !== 'ask') return;
    const a = judge(q, range[0], range[1], hint, armed, timeout);
    setAnswers((xs) => [...xs, a]);
    if (armed) setDoubleUsed(true);
    setArmed(false);
    setPhase('reveal');
  }, [phase, q, range, hint, armed]);

  const advance = useCallback(() => {
    const done = fixed ? answers.length >= FIXED_LEN : spec.mode === 'endless' ? lives <= 0 : left <= 0;
    if (done) return finish(spec.mode === 'endless' ? 'lives' : speed ? 'time' : undefined);
    const nq = next();
    setQuestions((xs) => [...xs, nq]);
    setRange(initialRange(nq));
    setHint(false);
    setPhase('ask');
    setQStart(Date.now());
  }, [fixed, answers.length, spec.mode, lives, left, finish, speed, next]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (left > 0) return;
    if (speed) { finish('time'); return; }
    if (phase === 'ask') lock(true);
  }, [left, speed, phase, lock, finish]);

  const advanceRef = useRef(advance);
  advanceRef.current = advance;
  useEffect(() => {
    if (!speed || phase !== 'reveal') return;
    const id = setTimeout(() => advanceRef.current(), 1300);
    return () => clearTimeout(id);
  }, [speed, phase, questions.length]);

  const last = answers[answers.length - 1];
  const reveal = phase === 'reveal' && last ? last : null;
  let pot = potential(q, range[0], range[1]);
  if (hint) pot = Math.round(pot * 0.7);
  if (armed) pot *= 2;
  const fmt = (v: number) => fmtValue(lang, v, q.unit, q.kind);
  const fmtBare = (v: number) => (q.kind === 'lin' ? fmtYear(lang, v) : fmtNum(lang, v));
  const isLast = fixed ? answers.length >= FIXED_LEN : spec.mode === 'endless' ? lives <= 0 : left <= 0;
  const header = spec.mode === 'pack' && spec.pack ? CATS[spec.pack][lang] : spec.mode === 'daily' ? `${t(lang, 'daily')} · ${spec.dailyNo}` : t(lang, spec.mode === 'duel' ? 'duel' : spec.mode === 'speed' ? 'speed' : 'endless');

  const hintText = q.anchor && ('lo' in q.anchor
    ? `${fmtBare(q.anchor.lo)} – ${fmt(q.anchor.hi)}`
    : t(lang, 'hintText', { name: q.anchor.label[lang], value: fmt(q.anchor.value) }));

  return (
    <main className="play">
      <header className="bar">
        <button type="button" className="ghost" onClick={onQuit} aria-label={t(lang, 'quit')}>✕</button>
        <span className="bar-title">{header}</span>
        <span className="bar-score">{fmtNum(lang, score)}</span>
      </header>

      <div className="progress" aria-label="progress">
        {fixed && Array.from({ length: FIXED_LEN }, (_, i) => <span key={i} className={`pip ${answers[i] ? (answers[i].hit ? 'hit' : 'miss') : i === answers.length ? 'now' : ''}`}>{answers[i] ? glyph(answers[i]) : ''}</span>)}
        {spec.mode === 'endless' && <span className="lives">{Array.from({ length: LIVES }, (_, i) => <span key={i} className={i < lives ? 'seal' : 'seal spent'} />)} <em>{lives} {t(lang, 'livesLeft')}</em></span>}
        {speed && <span className="speed-time">{Math.max(0, Math.ceil(left))}s</span>}
      </div>
      {!speed && phase === 'ask' && <div className="incense" aria-hidden="true"><span style={{ width: `${Math.max(0, left / Q_SECONDS) * 100}%` }} /></div>}

      <section className="stage">
        <div className="scene-wrap">
          <Scene scene={q.scene} seed={q.id} vertical={q.vertical} reveal={reveal ? { lo: reveal.lo, hi: reveal.hi, value: q.value } : null} />
          {reveal && (
            <div className={`stamp ${reveal.hit ? 'hit' : 'miss'}`} key={questions.length}>
              <b>{reveal.hit ? `+${reveal.points}` : reveal.double ? '−50' : '0'}</b>
              <span>{reveal.hit ? t(lang, 'hit') : reveal.timeout ? t(lang, 'timeUp') : t(lang, 'miss')}</span>
            </div>
          )}
        </div>
        <div className="qcard">
          {fixed && <small>{t(lang, 'question')} {Math.min(answers.length + (phase === 'ask' ? 1 : 0), FIXED_LEN)} {t(lang, 'of')} {FIXED_LEN}</small>}
          <h2>{q.text[lang]}</h2>
        </div>
      </section>

      {phase === 'ask' ? (
        <section className="controls">
          <div className="readout">
            <output>{fmtBare(range[0])} – {fmt(range[1])}</output>
            <span className={armed ? 'pot armed' : 'pot'}>{t(lang, 'winUpTo')} <b>{pot}</b></span>
          </div>
          <RangeSlider q={q} lang={lang} lo={range[0]} hi={range[1]} onChange={(a, b) => setRange([a, b])} />
          {hint && hintText && <p className="hint-text">{hintText}</p>}
          <div className="actions">
            <button type="button" className="plaque small" disabled={hint || !q.anchor} onClick={() => setHint(true)}>{t(lang, 'hint')} <em>{t(lang, 'hintCost')}</em></button>
            <button type="button" className={`plaque small${armed ? ' on' : ''}`} disabled={doubleUsed} aria-pressed={armed} onClick={() => setArmed((x) => !x)}>{doubleUsed ? t(lang, 'doubleUsed') : t(lang, 'double')}</button>
            <button type="button" className="plaque primary" onClick={() => lock(false)}>{t(lang, 'lockIn')}</button>
          </div>
        </section>
      ) : reveal && (
        <section className="controls reveal">
          <div className="answer">
            <small>{t(lang, 'answer')}</small>
            <strong>{fmt(q.value)}</strong>
            <span>{t(lang, 'yourRange')}: {fmtBare(reveal.lo)} – {fmt(reveal.hi)}{reveal.double ? ` · ${t(lang, 'doubled')}` : ''}</span>
          </div>
          <RangeSlider q={q} lang={lang} lo={reveal.lo} hi={reveal.hi} onChange={() => {}} disabled answer={q.value} />
          {q.fact ? <p className="fact">{q.fact[lang]}</p>
            : q.anchor && 'label' in q.anchor ? <p className="fact">{t(lang, 'compareTo', { name: q.anchor.label[lang], value: fmt(q.anchor.value) })}</p> : null}
          {!speed && <button type="button" className="plaque primary wide" onClick={advance} autoFocus>{isLast ? t(lang, 'finish') : t(lang, 'next')}</button>}
        </section>
      )}
    </main>
  );
}
