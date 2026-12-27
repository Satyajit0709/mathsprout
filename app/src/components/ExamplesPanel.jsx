import { EXAMPLES } from '../lib/config.js';
import { MINUS } from '../lib/numbers.js';

export default function ExamplesPanel({ onShow }) {
  return (
    <section className="panel" id="examples" aria-labelledby="exTitle">
      <h2 id="exTitle">Try these</h2>
      {EXAMPLES.map(([title, sums]) => (
        <fieldset key={title}>
          <legend>{title}</legend>
          <div className="chips wide">
            {sums.map(([a, op, b]) => (
              <button key={`${a}${op}${b}`} type="button" onClick={() => onShow(a, op, b)}>{a} {op === '-' ? MINUS : '+'} {b}</button>
            ))}
          </div>
        </fieldset>
      ))}
    </section>
  );
}
