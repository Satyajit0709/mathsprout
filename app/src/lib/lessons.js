// Turns a sum into a list of steps. Each step holds the text to show and the place of every block.
// This file only works out the lesson. SumBlocks.jsx draws it.
import { MINUS, span } from './numbers.js';

const n1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export function problem(a, op, b) {
  if (![a, b].every(n => Number.isInteger(n) && n >= 0 && n <= 999)) return 'Type two whole numbers from 0 to 999.';
  if (op === '-' && b > a) return 'Put the bigger number first when you take away.';
  if (op === '+' && a + b > 999) return 'Pick numbers that add up to 999 or less.';
  return '';
}

// Small sums use ten-frames with big blocks. Bigger sums use smaller blocks in tens, then hundreds.
export function lesson(a, op, b) {
  if (op === '+') return a <= 10 && b <= 10 ? addSmall(a, b) : addBig(a, b);
  return a <= 20 ? subSmall(a, b) : subBig(a, b);
}

function newLesson(kind, view, a, op, b) {
  const blocks = {}, steps = [];
  return {
    kind, view, a, op, b, steps, top: {}, res: {}, bond: {},
    put(id, pos, cls = '') { blocks[id] = { pos, cls }; },
    mark(ids) { for (const id in blocks) blocks[id].cls = blocks[id].cls.replace(' mark', ''); ids.forEach(id => { blocks[id].cls += ' mark'; }); },
    step(eq, text) { steps.push(structuredClone({ eq, text, top: this.top, res: this.res, bond: this.bond, blocks })); },
  };
}

// Ten-frames: two frames of 10 squares, under a picture of how the number splits
export const LEFT = 30, RIGHT = 340, TOP = 138;
export const frame = (x, i) => [x + 4 + (i % 5) * 54, TOP + Math.floor(i / 5) * 54, 1];
const tray = i => [42 + i * 28, TOP + 164, .5];

function addSmall(a, b) {
  const L = newLesson('frames', [640, 250], a, '+', b), sum = a + b, eq = `${a} + ${b}`;
  for (let i = 0; i < a; i++) L.put('a' + i, frame(LEFT, i), 'a');
  for (let i = 0; i < b; i++) L.put('b' + i, frame(RIGHT, i), 'b hid');
  L.step(a, `Start with ${n1(a, 'blue block')}.`);
  for (let i = 0; i < b; i++) L.put('b' + i, frame(RIGHT, i), 'b');
  L.step(eq, `Add ${n1(b, 'orange block')}.`);
  if (sum <= 10) {
    for (let i = 0; i < b; i++) L.put('b' + i, frame(LEFT, a + i), 'b');
    if (sum === 10) L.bond = { join: true };
    L.step(`${eq} = ${sum}`, sum === 10 ? `${a} and ${b} are friends of 10. Together they fill the ten!` : `Slide them together and count: ${n1(sum, 'block')}.`);
    return L;
  }
  // The bigger number looks for its friend, as a teacher would show it
  const big = Math.max(a, b), small = Math.min(a, b), need = 10 - big, rest = small - need, fromB = a >= b;
  if (need) {
    const move = span(need, k => (fromB ? 'b' : 'a') + (small - 1 - k));
    L.mark(move);
    L.bond = { split: fromB ? 'b' : 'a', near: need, far: rest, link: true };
    L.step(eq, `${big} is looking for its friend. ${big} and ${need} make 10, so split the ${small} into ${need} and ${rest}.`);
    move.forEach((id, k) => L.put(id, frame(fromB ? LEFT : RIGHT, big + k), id[0]));
    L.step(`10 + ${rest}`, `The friends join up: ${big} + ${need} = 10. There ${rest === 1 ? 'is' : 'are'} ${rest} more.`);
  } else L.step(`10 + ${small}`, `One frame is already a full ten, with ${small} more.`);
  L.step(`${eq} = ${sum}`, `10 and ${rest} make ${sum}, so ${eq} = ${sum}.`);
  return L;
}

function subSmall(a, b) {
  const L = newLesson('frames', [640, 338], a, '-', b), left = a - b, eq = `${a} ${MINUS} ${b}`, loose = Math.max(0, a - 10);
  const place = i => (i < 10 ? frame(LEFT, i) : frame(RIGHT, i - 10));
  for (let i = 0; i < a; i++) L.put('a' + i, place(i), 'a');
  L.step(a, loose ? `Start with ${a}: one full ten and ${loose} more.` : `Start with ${n1(a, 'block')}.`);
  let taken = 0;
  const take = n => { for (let k = 0; k < n; k++) L.put('a' + (a - 1 - taken), tray(taken++), 'a gone'); };
  const next = n => span(n, k => 'a' + (a - 1 - taken - k));
  if (loose && b > loose) {
    const more = b - loose;
    L.mark(next(loose));
    L.bond = { split: 'b', near: loose, far: more };
    L.step(eq, `Only ${loose} ${loose === 1 ? 'is' : 'are'} outside the ten. So split ${b} into ${loose} and ${more}.`);
    take(loose);
    L.step(`${a} ${MINUS} ${loose} = 10`, `First take away the ${loose}. That leaves exactly 10.`);
    L.mark(next(more));
    L.step(`10 ${MINUS} ${more}`, `Now take ${more} from the ten. The friend of ${more} is ${10 - more}, so ${10 - more} will stay.`);
    take(more);
  } else {
    L.mark(next(b));
    L.step(eq, `Take away ${b}.` + (a === 10 ? ` The friend of ${b} is ${left}, so ${left} will stay.` : ''));
    take(b);
  }
  L.step(`${eq} = ${left}`, `${n1(left, 'block')} ${left === 1 ? 'is' : 'are'} left, so ${eq} = ${left}.`);
  return L;
}

/* Hundreds, tens and ones. A piece is one shape on screen: C = 1 block, R = a rod of 10, H = a square of 100.
   A ten can also be 10 loose blocks, and a hundred can be 10 tens, so they can join up or open. */
const TWO = { u: 15, view: [430, 378], x: { t: 18, o: 292 }, gap: { t: 25, o: 23 }, y1: 34, y2: 218, bars: [266] };
export const THREE = { u: 8, view: [580, 262], x: { h: 16, t: 262, o: 500 }, gap: { h: 17, t: 11, o: 12 }, y1: 36, y2: 166, bars: [247, 484] };
export const digits = n => ({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 });
const say = n => { const d = digits(n); return [d.h && n1(d.h, 'hundred'), d.t && n1(d.t, 'ten'), (d.o || !n) && n1(d.o, 'one')].filter(Boolean).join(' and '); };

function bigLesson(a, op, b) {
  const G = Math.max(a, op === '+' ? a + b : a) > 99 ? THREE : TWO, L = newLesson('rods', G.view, a, op, b);
  L.grid = G;
  const set = (item, x, y, cls) => {
    if (typeof item === 'string') return L.put(item, [x, y, 1], item[1] + cls);
    item.parts.forEach((p, k) => (item.kind === 't' ? set(p, x, y + k * G.u, cls) : set(p, x + k * G.u, y, cls)));
  };
  // Lay out one column of the picture: hundreds overlap like cards, tens stand side by side, ones go in fives
  L.row = (place, items, y, cls = '') => items.forEach((it, i) => (place === 'o'
    ? set(it, G.x.o + (i % 5) * G.gap.o, y + Math.floor(i / 5) * G.gap.o, cls)
    : set(it, G.x[place] + i * G.gap[place], y, cls)));
  L.ids = item => (typeof item === 'string' ? [item] : item.parts.flatMap(L.ids));
  return L;
}
const ten = parts => ({ kind: 't', parts }), hundred = parts => ({ kind: 'h', parts });
const pieces = (c, d) => ({ h: span(d.h, i => 'H' + c + i), t: span(d.t, i => 'R' + c + i), o: span(d.o, i => 'C' + c + i) });

function addBig(a, b) {
  const L = bigLesson(a, '+', b), G = L.grid, sum = a + b, eq = `${a} + ${b}`, A = digits(a), B = digits(b), S = digits(sum);
  const p = pieces('a', A), q = pieces('b', B), both = (cls, pq, y) => { for (const k of 'hto') L.row(k, pq[k], y, cls); };
  both('', p, G.y1); both(' hid', q, G.y2);
  L.step(a, `${a} is ${say(a)}.`);
  both('', q, G.y2);
  L.step(eq, `Add ${b}, which is ${say(b)}.`);

  // Ones. The bigger one goes first, so its friend can fill up the ten.
  const join = (x, y, X, Y) => (X >= Y ? [...x, ...y] : [...y, ...x]);
  const buddy = (X, Y, what) => { const m = Math.max(X, Y), n = Math.min(X, Y); return `The friend of ${m} is ${10 - m}, so take ${10 - m} from the ${n}. That makes 10 ${what} and ${n - 10 + m} more.`; };
  let ones = join(p.o, q.o, A.o, B.o);
  const n = A.o + B.o, c1 = n > 9;
  L.row('o', ones, G.y1);
  if (c1) L.mark(ones.slice(0, 10)); else L.res.o = n;
  L.step(`${A.o} + ${B.o} = ${n}`, 'Ones first. ' + (c1 ? buddy(A.o, B.o, 'ones') : `${A.o} and ${B.o} make ${n}.`));
  let tens = [...p.t], carried = [];
  if (c1) {
    carried = [ten(ones.slice(0, 10))]; ones = ones.slice(10);
    tens.push(...carried);
    L.row('t', tens, G.y1); L.row('o', ones, G.y1);
    L.top.t = 1; L.res.o = n - 10;
    L.step(`${n} = 10 + ${n - 10}`, `Ten ones join up into 1 ten. Carry it to the tens. ${n1(n - 10, 'one')} ${n === 11 ? 'stays' : 'stay'} behind.`);
  }
  tens.push(...q.t);
  const m = tens.length, c2 = m > 9;
  L.row('t', tens, G.y1);
  if (c2) L.mark(tens.slice(0, 10).flatMap(L.ids)); else L.res.t = m;
  L.step(`${A.t} + ${B.t}${c1 ? ' + 1' : ''} = ${m}`, `Now the tens: ${A.t} and ${B.t}${c1 ? ', and the 1 we carried,' : ''} make ${n1(m, 'ten')}.`);
  const huns = [...p.h];
  if (c2) {
    huns.push(hundred(tens.slice(0, 10)));
    L.row('h', huns, G.y1); L.row('t', tens.slice(10), G.y1);
    L.mark([]);
    L.top.h = 1; L.res.t = m - 10;
    L.step(`${m} tens`, `Ten tens join up into 1 hundred. Carry it to the hundreds. ${n1(m - 10, 'ten')} ${m === 11 ? 'stays' : 'stay'} behind.`);
  }
  huns.push(...q.h);
  L.row('h', huns, G.y1);
  if (G === THREE) L.res.h = huns.length;
  if (A.h + B.h) L.step(`${A.h} + ${B.h}${c2 ? ' + 1' : ''} = ${huns.length}`, `Now the hundreds: ${A.h} and ${B.h}${c2 ? ', and the 1 we carried,' : ''} make ${n1(S.h, 'hundred')}.`);
  L.step(`${eq} = ${sum}`, `${say(sum)} make ${sum}.`);
  return L;
}

function subBig(a, b) {
  const L = bigLesson(a, '-', b), G = L.grid, left = a - b, eq = `${a} ${MINUS} ${b}`, A = digits(a), B = digits(b);
  // Work out first which ten and which hundred will be opened, so they are drawn as parts from the start
  const openTen = A.o < B.o, openHun = A.t - (openTen ? 1 : 0) < B.t, p = pieces('a', A);
  const loose = () => ten(span(10, i => 'Ca' + (20 + i)));
  if (openHun) p.h[A.h - 1] = hundred(span(10, i => (openTen && !A.t && i === 9 ? loose() : 'Ra' + (20 + i))));
  if (openTen && A.t) p.t[A.t - 1] = loose();
  let { h, t, o } = p;
  const draw = () => { L.row('h', h, G.y1); L.row('t', t, G.y1); L.row('o', o, G.y1); };
  draw();
  L.step(a, `${a} is ${say(a)}.`);
  L.step(eq, `We need to take away ${b}, which is ${say(b)}.`);
  const breakHundred = why => {
    L.mark(L.ids(h.at(-1)));
    L.step(`${t.length} ${MINUS} ${why}`, t.length ? `Now the tens. We cannot take ${why} from ${t.length}, so borrow one hundred.` : `${B.t === why && !openTen ? 'Now the tens. ' : ''}There are no tens to use, so borrow one hundred.`);
    t = [...t, ...h.at(-1).parts]; h = h.slice(0, -1);
    draw(); L.mark([]);
    L.top.h = h.length; L.top.t = t.length;
    L.step('100 = 10 tens', `Open the hundred into 10 tens. Now there are ${t.length} tens.`);
  };
  if (openTen) {
    if (!A.t) breakHundred(1);
    L.mark(L.ids(t.at(-1)));
    L.step(`${A.o} ${MINUS} ${B.o}`, `Ones first. We cannot take ${B.o} from ${A.o}, so borrow one ten.`);
    o = [...o, ...t.at(-1).parts]; t = t.slice(0, -1);
    draw(); L.mark([]);
    L.top.t = t.length; L.top.o = o.length;
    L.step(`${A.o} + 10 = ${o.length}`, `Open the ten into 10 ones. Now there are ${o.length} ones.`);
  }
  const takeOff = (place, list, n) => { const cut = list.length - n; L.row(place, list.slice(cut), G.y2, ' gone'); L.row(place, list.slice(0, cut), G.y1); L.res[place] = cut; return list.slice(0, cut); };
  const had = o.length;
  o = takeOff('o', o, B.o);
  L.step(`${had} ${MINUS} ${B.o} = ${o.length}`, openTen
    ? `Take ${B.o} from the new ten. The friend of ${B.o} is ${10 - B.o}, so ${10 - B.o} ${B.o === 9 ? 'stays' : 'stay'}.` + (A.o ? ` Then ${10 - B.o} + ${A.o} = ${o.length}.` : '')
    : `${openTen ? '' : 'Ones first. '}Take away ${n1(B.o, 'one')}. That leaves ${o.length}.`);
  if (openHun && h.length === A.h) breakHundred(B.t);
  const tens = t.length;
  t = takeOff('t', t, B.t);
  L.step(`${tens} ${MINUS} ${B.t} = ${t.length}`, `Now the tens: take away ${n1(B.t, 'ten')}. That leaves ${t.length}.`);
  if (G === THREE) {
    const huns = h.length;
    h = takeOff('h', h, B.h);
    if (B.h) L.step(`${huns} ${MINUS} ${B.h} = ${h.length}`, `Now the hundreds: take away ${n1(B.h, 'hundred')}. That leaves ${h.length}.`);
  }
  L.step(`${eq} = ${left}`, `${say(left)} ${left === 1 ? 'is' : 'are'} left, so ${eq} = ${left}.`);
  return L;
}
