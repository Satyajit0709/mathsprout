import { useEffect, useState } from 'react';
import { MINUS, total } from '../lib/numbers.js';

// Shows the round again slowly, with the running total on an abacus.
// "at" is the number being added, starting from -1 (nothing added yet).
export default function Replay({ numbers, at, setAt, onClose }) {
  const [playing, setPlaying] = useState(true);
  const last = numbers.length - 1, ended = at >= last;

  useEffect(() => {
    if (!playing || ended) return;
    const timer = setTimeout(() => setAt(at + 1), 2000);
    return () => clearTimeout(timer);
  }, [playing, ended, at, setAt]);
  useEffect(() => document.getElementById('rPlay').focus({ preventScroll: true }), []);

  const running = playing && !ended;
  const step = by => { setPlaying(false); setAt(at + by); };
  const toggle = () => { if (ended) setAt(-1); setPlaying(!running); };

  const totals = numbers.map((_, i) => total(numbers.slice(0, i + 1)));
  const sum = at < 0 ? 0 : totals[at];
  const rods = Math.max(2, ...totals.map(t => String(t).length));

  return (
    <div className="view" id="vReplay">
      <p className="step">{at < 0 ? 'Start at 0' : `${numbers[at] < 0 ? MINUS : '+'} ${Math.abs(numbers[at])}`}</p>
      <Abacus value={sum} rods={rods} />
      <p>Total so far: <b>{sum}</b></p>
      <div className="row">
        <button className="ghost" id="rBack" type="button" disabled={at < 0} onClick={() => step(-1)}>Back</button>
        <button className="ghost" id="rPlay" type="button" onClick={toggle}>{running ? 'Pause' : ended ? 'Play again' : 'Play'}</button>
        <button className="ghost" id="rNext" type="button" disabled={ended} onClick={() => step(1)}>Forward</button>
        <button className="ghost" id="rClose" type="button" onClick={onClose}>Close replay</button>
      </div>
    </div>
  );
}

// A soroban: on each rod the top bead is worth 5 and the four lower beads are worth 1 each.
function Abacus({ value, rods }) {
  const digits = [...String(value).padStart(rods, '0')].map(Number);
  return (
    <div>
      <div className="abacus" id="abacus" role="img" aria-label={`Abacus showing ${value}`}>
        {digits.map((digit, i) => (
          <div className="rod" key={i}>
            {[0, 1, 2, 3, 4].map(k => {
              const on = k === 0 ? digit >= 5 : k <= digit % 5;
              // The top bead moves down to count. The others move up.
              const y = k === 0 ? `calc(var(--b) * ${on ? 1 : 0})` : `calc(var(--b) * ${(on ? 1 : 2) + k} + 7px)`;
              return <div key={k} className={on ? 'bead on' : 'bead'} style={{ transform: `translateY(${y})` }} />;
            })}
          </div>
        ))}
      </div>
      <div className="digits" aria-hidden="true">{digits.map((d, i) => <span key={i}>{d}</span>)}</div>
    </div>
  );
}
