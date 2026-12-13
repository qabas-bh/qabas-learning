const assert = require('node:assert/strict');
const {test} = require('node:test');
require('../qabas-profile-achievements.js');
const {evaluate} = globalThis.QabasProfileAchievements;
const id = 'timss4science';
const date = Date.UTC(2026, 11, 5, 22);
const stamp = offset => date + offset * 86400000;
const attempt = (offset, extra = {}) => ({id, date: stamp(offset), mode: 'practice', total: 4, score: 2, ...extra});
const result = (data, grade = 4) => Object.fromEntries(evaluate(data, grade).badges.map(row => [row.id, row]));
const stages = Object.fromEntries(Array.from({length: 6}, (_, index) => [index, {done: true, best: 100}]));
const lab = offset => ({path: id, lab: 'water', date: stamp(offset), sessionOrdinal: offset + 1});

test('nine ordered badges use actual evidence and isolate grades', () => {
  const data = {
    attempts: [
      ...[0, 1, 2, 5, 6].map(offset => attempt(offset)),
      attempt(1),
      attempt(7, {mode: 'simulation', score: 4}),
      attempt(8, {kind: 'skills', mode: 'simulation', skillResults: [{level: 'master', evidence: 2}]}),
    ],
    evidence: Array.from({length: 10}, (_, i) => [
      {path: id, item: String(i), date: stamp(0), correct: false},
      {path: id, item: String(i), date: stamp(2), correct: true},
      {path: id, item: String(i), date: stamp(3), correct: true},
    ]).flat(),
    labHistory: [lab(1), lab(2), lab(2), lab(3)],
    games: {
      'science-timss4science-1-drive': {stages},
      'science-timss4science-2-drive': {stages},
      'science-timss4science-1-treasures': {stages},
    },
  };
  const badges = result(data);
  assert.equal(evaluate(data, 4).counts.badges, 9);
  assert.equal(evaluate(data, 4).counts.days, 5);
  assert.equal(evaluate(data, 4).counts.corrections, 10);
  assert.equal(badges.flame.date, stamp(2));
  assert.equal(badges.compass.date, stamp(3));
  assert.equal(badges.cup.date, undefined);
  assert.ok(Object.values(result(data, 8)).every(row => !row.earned));
  assert.ok(Object.values(result({})).every(row => !row.earned));
});

test('Bahrain calendar, unknown mastery, partial tests and hinted corrections cannot award badges', () => {
  const data = {
    attempts: [
      attempt(0, {date: Date.UTC(2026, 11, 5, 20, 59)}),
      attempt(0, {date: Date.UTC(2026, 11, 5, 21)}),
      attempt(1, {mode: 'simulation', score: 4, presented: 5}),
      attempt(2, {mode: 'simulation', kind: 'diagnostic', score: 4}),
      attempt(3, {mode: 'simulation', kind: 'skills', score: 4, skillResults: [{level: 'master', evidence: 0}]}),
    ],
    evidence: [
      {path: id, item: 'same', date, correct: false},
      {path: id, item: 'same', date, correct: true},
      {path: id, item: 'same', date: stamp(1), correct: true, hint: true},
    ],
    games: {'science-timss4science-1-drive': {stages: {0: {done: true}}}},
  };
  const badges = result(data);
  assert.ok(badges.pearl.earned);
  assert.equal(badges.sail.count, 2);
  assert.equal(badges.flame.count, 2);
  for (const key of ['castle', 'summit', 'palm', 'cup']) assert.equal(badges[key].count, 0, key);
  assert.equal(badges.flag.count, 1);
  assert.equal(badges.flag.earned, false);
});
