// Makes the numbers for each round.
export const MINUS = '\u2212';
export const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const total = list => list.reduce((a, b) => a + b, 0);
export const fmt = n => (n < 0 ? MINUS + -n : String(n));
export const span = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// 7, 8, -9 becomes "7 + 8 - 9", using a proper minus sign
export const asSum = list => list.map((n, i) => (i ? (n < 0 ? ` ${MINUS} ` : ' + ') : '') + Math.abs(n)).join('');

export function makeAddition({ digits, count }) {
  return Array.from({ length: count }, () => rand(10 ** (digits - 1), 10 ** digits - 1));
}
// Plus and minus: every number has the chosen digits. With 1 digit, the running total stays from 0 to 20.
// Only minus: the first number is big enough to take all the others away.
function trySubtraction({ digits, mix, count }) {
  const lo = 10 ** (digits - 1), hi = 10 ** digits - 1, k = count - 1;
  if (!mix) {
    const takes = Array.from({ length: k }, () => rand(lo, hi));
    return [total(takes) + rand(0, hi), ...takes.map(n => -n)];
  }
  const top = digits === 1 ? 20 : hi * 2, out = [rand(lo, hi)];
  let sum = out[0];
  for (let i = 0; i < k; i++) {
    const canAdd = sum + lo <= top, minus = sum >= lo && (!canAdd || Math.random() < .55);
    const n = minus ? -rand(lo, Math.min(hi, sum)) : rand(lo, Math.min(hi, top - sum));
    out.push(n); sum += n;
  }
  return out;
}
// At least half the steps take away, and one of them goes down past a ten, such as 16 - 8:
// that is the skill behind borrowing. (9 - 4, with just two single digits, cannot.)
export function makeSubtraction(p) {
  let best;
  for (let i = 0; i < 400; i++) {
    const out = trySubtraction(p);
    if (out.filter(n => n < 0).length < Math.ceil((p.count - 1) / 2)) continue;
    best = out;
    let sum = out[0];
    if (out.slice(1).some(n => { const was = sum; sum += n; return n < 0 && sum % 10 > was % 10; })) break;
  }
  return best;
}

export const makeNumbers = (tab, settings) => (tab === 'sub' ? makeSubtraction(settings) : makeAddition(settings));
