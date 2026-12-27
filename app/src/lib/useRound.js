import { useRef, useState } from 'react';
import { beep, wakeAudio } from './sound.js';
import { fmt, makeNumbers, total } from './numbers.js';

// One round moves through these states:
// ready -> flashing -> answer -> result
const START = {
  state: 'ready',
  numbers: [],
  done: 0,                          // how many numbers have been shown
  now: -1,                          // which number is on screen, or -1
  flash: { text: '', kind: '' },    // what the big display shows
  notice: '',
  result: null,
  deal: 0,                          // goes up on every reset, to deal new sample cards
  focus: '', focusTick: 0,          // which control should get the keyboard focus next
};

const until = time => new Promise(done => setTimeout(done, Math.max(0, time - performance.now())));

export function useRound() {
  const [round, setRound] = useState(START);
  // Refs change at once, while state waits for the next render. The timing loop needs to know at once.
  const phase = useRef('ready');
  const run = useRef(0);

  function update(next) {
    if (next.state) phase.current = next.state;
    setRound(r => ({ ...r, ...next, focusTick: r.focusTick + (next.focus ? 1 : 0) }));
  }

  function reset({ notice = '', focus = '' } = {}) {
    run.current++;                  // stops a flashing round that is still going
    phase.current = 'ready';
    setRound(r => ({ ...START, notice, focus, deal: r.deal + 1, focusTick: r.focusTick + (focus ? 1 : 0) }));
  }

  async function play(tab, settings) {
    if (phase.current !== 'ready' && phase.current !== 'result') return;
    wakeAudio();
    const me = ++run.current, stopped = () => me !== run.current;
    const numbers = makeNumbers(tab, settings);
    update({ state: 'flashing', numbers, done: 0, now: -1, result: null, notice: '', focus: 'stop', flash: { text: '3', kind: 'get-ready' } });

    let time = performance.now();
    for (const n of [3, 2, 1]) {
      update({ flash: { text: String(n), kind: 'get-ready' } });
      beep(440);
      time += 700;
      await until(time);
      if (stopped()) return;
    }
    update({ flash: { text: '', kind: '' } });
    time += 400;
    await until(time);
    if (stopped()) return;

    // Each number gets its full time. The end of that time is blank, so repeats are easy to see.
    const slot = settings.speed * 1000, gap = Math.min(250, slot * 0.25);
    time = performance.now();
    for (let i = 0; i < numbers.length; i++) {
      update({ flash: { text: fmt(numbers[i]), kind: numbers[i] < 0 ? 'neg' : '' }, done: i, now: i });
      beep(numbers[i] < 0 ? 560 : 720);
      await until(time + slot - gap);
      if (stopped()) return;
      update({ flash: { text: '', kind: '' }, done: i + 1, now: -1 });
      time += slot;
      await until(time);
      if (stopped()) return;
    }
    update({ state: 'answer', focus: 'answer' });
  }

  // Returns the result, or null if this round was already answered. A round can only score once.
  function check(given) {
    if (phase.current !== 'answer') return null;
    const right = total(round.numbers), result = { given, right, ok: given === right };
    update({ state: 'result', result, focus: 'verdict' });
    return result;
  }

  return { round, phase, reset, play, check };
}
