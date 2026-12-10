import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Figure, { useWikiImages } from '../components/Figure';
import RangeSlider, { roundSig, scaleOf } from '../components/RangeSlider';
import { type Question, type QuestionFactory, topicOf } from '../lib/questions';
import { CATS, fmtBare, fmtNum, fmtValue } from '../lib/i18n';
import { type Answer, judge, potential, glyph } from '../lib/scoring';
import { type GameResult, type GameSpec, FIXED_LEN, LIVES, Q_SECONDS, SPEED_SECONDS, isFixed } from '../lib/game';
import { prefetch } from '../lib/images';
import { mulberry32 } from '../lib/rng';
import { useCountUp } from '../lib/anim';

interface Props {
  spec: GameSpec;
  factory: QuestionFactory;
  live: Question[];
  onDone: (r: GameResult) => void;
  onQuit: () => void;
}

function initialRange(q: Question): [number, number] {
  const s = scaleOf(q);
  const snap = (v: number) => (q.kind === 'log' ? roundSig(v, 2) : v);
  return [snap(s.toV(0.06)), snap(s.toV(0.94))];
}

const TITLES: Record<string, string> = { daily: 'Daily', duel: 'Duel', speed: 'Speed round', endless: 'Endless' };

export default function Play({ spec, factory, live, onDone, onQuit }: Props) {
  const fixed = isFixed(spec.mode);
  const fixedList = useMemo(() => (fixed ? factory.round(spec.seed, FIXED_LEN, spec.mode === 'pack' ? spec.pack : 'mixed') : null), [factory, spec, fixed]);
  const next = useMemo(() => {
    if (fixedList) { let i = 0; return () => fixedList[i++]; }
    const r = mulberry32(spec.seed);
    const stream = factory.stream(r, 'mixed', new Set());
    const pool = live.slice();
    return () => (pool.length && r() < 0.25 ? pool.pop()! : stream());
  }, [factory, spec, fixedList, live]);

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
  const fig = useWikiImages(q.img);

  // Warm images for the whole fixed round up front
  useEffect(() => { if (fixedList) prefetch(fixedList.flatMap((x) => x.img)); }, [fixedList]);

  const lives = LIVES - answers.filter((a) => !a.hit).length;
  const score = answers.reduce((s, a) => s + a.points, 0);
  const speed = spec.mode === 'speed';
  const left = speed ? SPEED_SECONDS - (now - gameStart.current) / 1000 : Q_SECONDS - (now - qStart) / 1000;

  const finish = useCallback((ended?: 'time' | 'lives') => {
    if (finished.current) return;
    finished.current = true;
    onDone({ spec, questions: questions.slice(0, answers.length), answers, score: Math.max(0, answers.reduce((s, a) => s + a.points, 0)), ended });
  }, [answers, questions, onDone, spec]);

  const lock = useCallback((timeout = false) => {
    if (phase !== 'ask') return;
    setAnswers((xs) => [...xs, judge(q, range[0], range[1], hint, armed, timeout)]);
    if (armed) setDoubleUsed(true);
    setArmed(false);
    setPhase('reveal');
  }, [phase, q, range, hint, armed]);

  const isLast = fixed ? answers.length >= FIXED_LEN : spec.mode === 'endless' ? lives <= 0 : left <= 0;
  const advance = useCallback(() => {
    if (isLast) return finish(spec.mode === 'endless' ? 'lives' : speed ? 'time' : undefined);
    const nq = next();
    setQuestions((xs) => [...xs, nq]);
    setRange(initialRange(nq));
    setHint(false);
    setPhase('ask');
    setQStart(Date.now());
    if (!fixed) prefetch(nq.img);
  }, [isLast, finish, spec.mode, speed, next, fixed]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (left > 0) return;
    if (speed) finish('time');
    else if (phase === 'ask') lock(true);
  }, [left, speed, phase, lock, finish]);

  const advanceRef = useRef(advance);
  advanceRef.current = advance;
  useEffect(() => {
    if (!speed || phase !== 'reveal') return;
    const id = setTimeout(() => advanceRef.current(), 1300);
    return () => clearTimeout(id);
  }, [speed, phase, questions.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== 'Enter' || (el.tagName === 'BUTTON' && el.getAttribute('role') !== 'slider')) return;
      if (phase === 'ask') lock(false); else if (!speed) advance();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, lock, advance, speed]);

  const last = answers[answers.length - 1];
  const reveal = phase === 'reveal' && last ? last : null;
  let pot = potential(q, range[0], range[1]);
  if (hint) pot = Math.round(pot * 0.7);
  if (armed) pot *= 2;
  const fmt = (v: number) => fmtValue(v, q.unit, q.kind);
  const bare = (v: number) => fmtBare(v, q.kind);
  const header = spec.mode === 'pack' && spec.pack ? CATS[spec.pack] : spec.mode === 'daily' ? `Daily · No. ${spec.dailyNo}` : TITLES[spec.mode];
  const hintText = q.anchor && ('lo' in q.anchor ? `The answer is between ${bare(q.anchor.lo)} and ${fmt(q.anchor.hi)}.` : `${q.anchor.label}: ${fmt(q.anchor.value)}`);
  const hasFig = fig.status !== 'none';
  const shown = useCountUp(q.value, !!reveal, q.kind === 'log' ? q.domain[0] : q.domain[0], q.kind === 'log');
  const shownText = q.kind === 'log' ? fmtValue(shown === q.value ? q.value : roundSig(shown, 3), q.unit, q.kind) : fmtValue(Math.round(shown), q.unit, q.kind);

  const stamp = reveal && (
    <div className={`stamp ${reveal.hit ? 'hit' : 'miss'}`} key={questions.length}>
      <b>{reveal.hit ? `+${reveal.points}` : reveal.double ? '−50' : '0'}</b>
      <span>{reveal.hit ? 'Hit' : reveal.timeout ? 'Time’s up' : 'Miss'}</span>
    </div>
  );

  return (
    <main className="split play">
      <section className={`split-media${hasFig ? '' : ' typeset'}`} key={`m${questions.length}`}>
        {hasFig ? (
          <Figure state={fig} captions={q.img.length > 1 ? q.label.split(/ – | ÷ /) : []}>{stamp}</Figure>
        ) : (
          <div className="type-q">
            <small>{topicOf(q)}</small>
            <h2>{q.text}</h2>
            {stamp}
          </div>
        )}
      </section>

      <section className="split-panel">
        <header className="pbar">
          <button type="button" className="ghost" onClick={onQuit} aria-label="Leave game">✕</button>
          <span className="pbar-title">{header}</span>
          <span className="pbar-score" aria-label="score">{fmtNum(score)}</span>
        </header>

        <div className="meter">
          {fixed && <div className="pips">{Array.from({ length: FIXED_LEN }, (_, i) => <span key={i} className={`pip ${answers[i] ? (answers[i].hit ? 'hit' : 'miss') : i === answers.length ? 'now' : ''}`}>{answers[i] ? glyph(answers[i]) : ''}</span>)}</div>}
          {spec.mode === 'endless' && <div className="lives">{Array.from({ length: LIVES }, (_, i) => <span key={i} className={i < lives ? 'seal' : 'seal spent'} />)}<em>{lives} {lives === 1 ? 'miss' : 'misses'} left</em></div>}
          {speed && <div className="speed-time">{Math.max(0, Math.ceil(left))}<small>s</small></div>}
          {!speed && <div className="incense" aria-hidden="true"><span style={{ width: `${phase === 'ask' ? Math.max(0, left / Q_SECONDS) * 100 : 0}%` }} /></div>}
        </div>

        <div className="panel-body" key={questions.length}>
          {hasFig && (
            <div className="question">
              <small>{topicOf(q)}{fixed ? ` · ${Math.min(answers.length + (phase === 'ask' ? 1 : 0), FIXED_LEN)} of ${FIXED_LEN}` : ''}</small>
              <h2>{q.text}</h2>
            </div>
          )}
          {!hasFig && fixed && <small className="qcount">Question {Math.min(answers.length + (phase === 'ask' ? 1 : 0), FIXED_LEN)} of {FIXED_LEN}</small>}

          {phase === 'ask' ? (
            <section className="controls">
              <div className="readout">
                <output>{bare(range[0])} – {fmt(range[1])}</output>
                <span className={armed ? 'pot armed' : 'pot'}>Win up to <b>{pot}</b></span>
              </div>
              <RangeSlider q={q} lo={range[0]} hi={range[1]} onChange={(a, b) => setRange([a, b])} />
              {hint && hintText && <p className="hint-text">{hintText}</p>}
              <div className="actions">
                <button type="button" className="btn" disabled={hint || !q.anchor} onClick={() => setHint(true)}>Hint <em>−30%</em></button>
                <button type="button" className={`btn${armed ? ' on' : ''}`} disabled={doubleUsed} aria-pressed={armed} onClick={() => setArmed((x) => !x)}>{doubleUsed ? 'Double used' : armed ? 'Doubled ×2' : 'Double down'}</button>
                <button type="button" className="btn primary" onClick={() => lock(false)}>Lock in</button>
              </div>
            </section>
          ) : reveal && (
            <section className="controls reveal">
              <div className="answer">
                <small>Answer</small>
                <strong>{shownText}</strong>
                <span>Your range {bare(reveal.lo)} – {fmt(reveal.hi)}{reveal.double ? ' · doubled' : ''}{reveal.hint ? ' · hint used' : ''}</span>
              </div>
              <RangeSlider q={q} lo={reveal.lo} hi={reveal.hi} onChange={() => {}} disabled answer={q.value} />
              {q.fact ? <p className="fact">{q.fact}</p>
                : q.anchor && 'label' in q.anchor ? <p className="fact">For scale: {q.anchor.label} is {fmt(q.anchor.value)}.</p> : null}
              {!speed && <button type="button" className="btn primary wide" onClick={advance} autoFocus>{isLast ? 'See result' : 'Next question'}</button>}
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
