import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hashStr, mulberry32, shuffle, localDate, dailyNumber } from './rng';
import { potential, judge, glyph } from './scoring';
import { duelCode, parseDuel } from './game';
import { dailyStreak, calibration, recordAnswers, type Saved } from './store';
import { QuestionFactory, logDomain, type Bank, type Question } from './questions';

const bank = JSON.parse(readFileSync(new URL('../../public/data/bank.json', import.meta.url), 'utf8')) as Bank;

const q = (over: Partial<Question> = {}): Question =>
  ({ id: 'q', pack: 'building', kind: 'log', value: 100, unit: 'm', text: '', label: '', fact: '', domain: [1, 10000], ...over }) as Question;

const fresh = (): Saved => ({ v: 1, daily: {}, best: { endless: 0, speed: 0 }, games: 0, log: [], seenHelp: false });

test('rng is deterministic per seed', () => {
  const a = mulberry32(42), b = mulberry32(42), c = mulberry32(43);
  const xs = [a(), a(), a()];
  assert.deepEqual(xs, [b(), b(), b()]);
  assert.notDeepEqual(xs, [c(), c(), c()]);
  for (const x of xs) assert.ok(x >= 0 && x < 1);
  assert.equal(hashStr('hunch-daily-2026-12-10'), hashStr('hunch-daily-2026-12-10'));
});

test('shuffle keeps every element', () => {
  const arr = [1, 2, 3, 4, 5, 6];
  assert.deepEqual([...shuffle(mulberry32(1), arr)].sort(), arr);
});

test('dates and daily numbers', () => {
  assert.equal(localDate(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(dailyNumber(new Date(2026, 11, 1)), 1);
  assert.equal(dailyNumber(new Date(2026, 11, 10, 23, 59)), 10);
});

test('daily round is the same for everyone on a date', () => {
  const f = new QuestionFactory(bank);
  const seed = hashStr('hunch-daily-2026-12-10');
  const ids = (qs: Question[]) => qs.map((x) => x.id);
  assert.deepEqual(ids(f.round(seed, 7)), ids(new QuestionFactory(bank).round(seed, 7)));
  assert.equal(new Set(ids(f.round(seed, 7))).size, 7, 'no repeats within a round');
});

test('answer always sits inside its slider domain', () => {
  const f = new QuestionFactory(bank);
  for (let s = 0; s < 200; s++) {
    for (const x of f.round(s, 7)) {
      assert.ok(x.domain[0] <= x.value && x.value <= x.domain[1], `${x.id}: ${x.value} not in ${x.domain}`);
    }
  }
  const [lo, hi] = logDomain(mulberry32(5), 8848);
  assert.ok(lo < 8848 && 8848 < hi);
});

test('scoring rewards tight ranges and punishes misses', () => {
  assert.equal(potential(q(), 99, 101) > potential(q(), 50, 200), true);
  assert.equal(potential(q(), 1, 10000), 1);
  assert.equal(judge(q(), 50, 200, false, false).hit, true);
  assert.equal(judge(q(), 101, 200, false, false).points, 0);
  const hinted = judge(q(), 50, 200, true, false);
  assert.equal(hinted.points, Math.round(potential(q(), 50, 200) * 0.7));
  assert.equal(judge(q(), 101, 200, false, true).points, -50, 'missed double costs 50');
  assert.equal(glyph(judge(q(), 101, 200, false, false)), '×');
});

test('duel codes round-trip', () => {
  const code = duelCode(123456, 420);
  assert.deepEqual(parseDuel(code), { seed: 123456, score: 420 });
  assert.deepEqual(parseDuel(`#duel-${code}`), { seed: 123456, score: 420 });
  assert.equal(parseDuel('nonsense'), null);
  assert.equal(parseDuel('abc-99999'), null);
});

test('daily streak counts consecutive days, today optional', () => {
  const s = fresh();
  const rec = { score: 1, glyphs: '', answers: [] };
  s.daily = { '2026-12-08': rec, '2026-12-09': rec };
  assert.equal(dailyStreak(s, new Date(2026, 11, 10)), 2, 'today not played yet');
  s.daily['2026-12-10'] = rec;
  assert.equal(dailyStreak(s, new Date(2026, 11, 10)), 3);
  assert.equal(dailyStreak(s, new Date(2026, 11, 12)), 0, 'gap breaks it');
});

test('calibration flags overconfidence', () => {
  let s = fresh();
  assert.equal(calibration(s).verdict, 'need');
  const tightMisses = Array.from({ length: 25 }, () => judge(q(), 101, 102, false, false));
  s = recordAnswers(s, tightMisses);
  assert.equal(calibration(s).verdict, 'over');
  assert.equal(s.games, 1);
});
