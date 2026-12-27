// Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { THREE, lesson, problem } from './lessons.js';
import { makeAddition, makeSubtraction, total } from './numbers.js';

const COUNTS = [2, 3, 4, 5, 6, 8, 10, 15, 20];

test('addition numbers have the chosen digits', () => {
  for (const digits of [1, 2, 3, 4]) for (const count of COUNTS) for (let i = 0; i < 100; i++) {
    const list = makeAddition({ digits, count });
    assert.equal(list.length, count);
    assert.ok(list.every(n => n > 0 && String(n).length === digits), String(list));
  }
});

test('subtraction never goes below zero and always takes away', () => {
  for (const digits of [1, 2, 3, 4]) for (const mix of [1, 0]) for (const count of COUNTS) for (let i = 0; i < 100; i++) {
    const list = makeSubtraction({ digits, mix, count }), steps = list.slice(1), name = String(list);
    assert.equal(list.length, count);
    assert.ok(steps.every(n => String(Math.abs(n)).length === digits), name);
    assert.ok(steps.filter(n => n < 0).length >= Math.ceil((count - 1) / 2), name);
    if (!mix) assert.ok(steps.every(n => n < 0), name);
    let sum = list[0], pastTen = false;
    for (const n of steps) {
      const was = sum;
      sum += n;
      assert.ok(sum >= 0, name);
      if (mix && digits === 1) assert.ok(sum <= 20, name);
      if (n < 0 && sum % 10 > was % 10) pastTen = true;
    }
    if (digits === 1 && count > 2) assert.ok(pastTen, 'no step past a ten: ' + name);
  }
});

const sizeOf = id => ({ H: [10, 10], R: [1, 10] }[id[0]] ?? [1, 1]);

function checkLesson(a, op, b) {
  const plan = lesson(a, op, b), name = `${a} ${op} ${b}`, answer = op === '+' ? a + b : a - b, unit = plan.grid?.u ?? 46;
  for (const step of plan.steps) {
    assert.doesNotMatch(step.eq + step.text, /undefined|NaN| 0 stay|\b1 (ones|tens|hundreds|blocks)\b/, name);
    const places = new Set();
    for (const [id, { pos: [x, y, scale], cls }] of Object.entries(step.blocks)) {
      if (cls.includes('hid')) continue;
      const [w, h] = sizeOf(id), place = [w, h, x, y].join();
      assert.ok(x >= 0 && y >= 0 && x + w * unit * scale <= plan.view[0] && y + h * unit * scale <= plan.view[1], `${name}: ${id} is outside the picture`);
      assert.ok(!places.has(place), `${name}: ${id} is on top of another block`);
      places.add(place);
    }
  }
  const end = plan.steps.at(-1), left = Object.entries(end.blocks).filter(([, k]) => !/gone|hid/.test(k.cls)).map(([id]) => sizeOf(id)[0] * sizeOf(id)[1]);
  assert.equal(total(left), answer, name + ': wrong number of blocks left');
  assert.ok(String(end.eq).endsWith(`= ${answer}`), name + ': wrong last line');
  if (plan.kind === 'rods') {
    const { h = 0, t = 0, o = 0 } = end.res;
    assert.equal((plan.grid === THREE ? h * 100 : 0) + t * 10 + o, answer, name + ': wrong written sum');
  }
}

test('every block lesson is right', () => {
  for (let a = 0; a <= 99; a++) for (let b = 0; b <= 99; b++) {
    checkLesson(a, '+', b);
    if (b <= a) checkLesson(a, '-', b);
  }
  for (let a = 100; a <= 999; a += 7) for (let b = a % 13; b <= a; b += 41) {
    if (a + b <= 999) checkLesson(a, '+', b);
    checkLesson(a, '-', b);
  }
  for (const [a, b] of [[300, 145], [500, 1], [999, 999], [100, 99], [205, 107], [101, 2]]) checkLesson(a, '-', b);
});

test('sums that cannot be shown are refused', () => {
  assert.ok(problem(5, '-', 9));
  assert.ok(problem(600, '+', 600));
  assert.ok(problem(NaN, '+', 3));
  assert.equal(problem(8, '+', 8), '');
});
