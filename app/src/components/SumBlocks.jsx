import { useEffect, useState } from 'react';
import { LEFT, RIGHT, THREE, TOP, digits, frame, lesson, problem } from '../lib/lessons.js';
import { MINUS, span } from '../lib/numbers.js';

// How long to stay on a step, in milliseconds. The first one only shows the starting number, so it is quick.
// The others allow time to read: a short line gets about 1 second, a long one up to 2.4.
const stepTime = (at, text) => (at === 0 ? 500 : Math.min(2400, Math.max(900, 500 + text.length * 20)));

// Type a sum, then watch blocks solve it one step at a time.
export default function SumBlocks({ first }) {
  const [a, setA] = useState(String(first.a));
  const [b, setB] = useState(String(first.b));
  const [op, setOp] = useState(first.op);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState(() => lesson(first.a, first.op, first.b));
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(first.play);

  const last = plan.steps.length - 1, ended = at >= last, running = playing && !ended, step = plan.steps[at];
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setAt(at + 1), stepTime(at, step.text));
    return () => clearTimeout(timer);
  }, [running, at, plan, step]);

  function submit(e) {
    e.preventDefault();
    const [x, y] = [a, b].map(text => (/^\d+$/.test(text.trim()) ? Number(text) : NaN));
    const wrong = problem(x, op, y);
    setError(wrong);
    if (wrong) return;
    setPlan(lesson(x, op, y));
    setAt(0);
    setPlaying(true);
  }
  const move = by => { setPlaying(false); setAt(at + by); };
  const toggle = () => { if (ended) setAt(0); setPlaying(!running); };

  return (
    <div className="friends" id="sums" style={{ justifyItems: 'stretch' }}>
      <form className="try" id="seeForm" autoComplete="off" onSubmit={submit}>
        <input id="numA" inputMode="numeric" maxLength="3" aria-label="First number" value={a} onChange={e => setA(e.target.value)} />
        <div className="ops" role="group" aria-label="Add or take away">
          <button type="button" id="opAdd" aria-label="Add" aria-pressed={op === '+'} onClick={() => setOp('+')}>+</button>
          <button type="button" id="opSub" aria-label="Take away" aria-pressed={op === '-'} onClick={() => setOp('-')}>{MINUS}</button>
        </div>
        <input id="numB" inputMode="numeric" maxLength="3" aria-label="Second number" value={b} onChange={e => setB(e.target.value)} />
        <button className="go" type="submit">Show me</button>
      </form>
      <p id="seeError" role="alert">{error}</p>
      <div className="show">
        <Picture plan={plan} step={step} />
        {plan.kind === 'rods' && <WrittenSum plan={plan} step={step} />}
      </div>
      <div className="say" aria-live="polite"><p className="display" id="sayEq">{step.eq}</p><p id="sayText">{step.text}</p></div>
      <div className="row">
        <button className="ghost" id="sBack" type="button" disabled={at === 0} onClick={() => move(-1)}>Back</button>
        <button className="ghost" id="sPlay" type="button" onClick={toggle}>{running ? 'Pause' : ended ? 'Play again' : 'Play'}</button>
        <button className="ghost" id="sNext" type="button" disabled={ended} onClick={() => move(1)}>Next step</button>
      </div>
    </div>
  );
}

/* ---------- The picture ---------- */
const SHAPES = { H: [10, 10], R: [1, 10] };   // a hundred and a rod of ten. Anything else is one block.

function Picture({ plan, step }) {
  return (
    <svg id="blocks" className={plan.grid === THREE ? 'three' : undefined} viewBox={`0 0 ${plan.view.join(' ')}`} role="img" aria-labelledby="sayEq sayText">
      {plan.kind === 'frames' ? <TenFrames plan={plan} bond={step.bond} /> : <Columns plan={plan} />}
      {/* Each block keeps its id from step to step, so the styles can slide it to its new place */}
      <g key={`${plan.a}${plan.op}${plan.b}`}>
        {Object.entries(step.blocks).map(([id, { pos: [x, y, size], cls }]) => {
          const [w, h] = SHAPES[id[0]] ?? [1, 1];
          return (
            <g key={id} className={`blk ${cls}`} data-w={w} data-h={h} style={{ transform: `translate(${x}px, ${y}px) scale(${size})` }}>
              {plan.kind === 'frames' ? <rect width="46" height="46" rx="8" /> : <path d={squares(w, h, plan.grid.u)} />}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
const squares = (w, h, u) => span(w * h, i => `M${(i % w) * u} ${Math.floor(i / w) * u}h${u}v${u}h-${u}z`).join('');

function TenFrames({ plan, bond }) {
  return (
    <>
      {[LEFT, RIGHT].map(side => span(10, i => {
        const [x, y] = frame(side, i);
        return <rect key={`${side} ${i}`} className="cell" x={x - 4} y={y - 4} width="54" height="54" />;
      }))}
      {plan.op === '-' && <text x="32" y={TOP + 140}>Taken away</text>}
      {plan.op === '-' && <rect className="tray" x="30" y={TOP + 151} width="580" height="46" rx="10" />}
      <NumberBond plan={plan} bond={bond} />
    </>
  );
}

function Columns({ plan }) {
  const { x, y2, bars, view } = { ...plan.grid };
  return (
    <>
      {[['h', 'Hundreds'], ['t', 'Tens'], ['o', 'Ones']].map(([k, name]) => x[k] !== undefined && <text key={k} x={x[k]} y="22">{name}</text>)}
      {bars.map(bar => <path key={bar} className="tray" d={`M${bar} 8V${view[1] - 8}`} />)}
      {plan.op === '-' && <text x="16" y={y2 - 8}>Taken away</text>}
    </>
  );
}

const Ball = ({ x, y, r, n, side }) => (
  <>
    <circle cx={x} cy={y} r={r} className={side} />
    <text x={x} y={y + 1}>{n}</text>
  </>
);

// Above the ten-frames: one number splits in two, so that a friend of 10 can be made.
function NumberBond({ plan, bond: { split, near, far, link, join } }) {
  const at = { a: 220, b: 420 };
  const dir = split === 'b' ? -1 : 1, parent = at[split], close = parent + 50 * dir, away = parent - 50 * dir;
  const other = split === 'b' ? at.a : at.b;
  return (
    <g id="bond">
      {split && <path d={`M${parent} 54L${close} 74M${parent} 54L${away} 74`} />}
      {link && <path className="link" d={`M${other} 58Q${other - 12 * dir} 102 ${close + 26 * dir} 94`} />}
      {link && <text className="label" x={other + 5 * dir} y="112" style={{ textAnchor: dir < 0 ? 'end' : 'start' }}>friends of 10</text>}
      {join && <path className="link" d="M220 58Q320 116 420 58" />}
      {join && <text className="label" x="320" y="112">friends of 10</text>}
      {split && <Ball x={close} y={94} r={21} n={near} side={split} />}
      {split && <Ball x={away} y={94} r={21} n={far} side={split} />}
      <Ball x={at.a} y={30} r={26} n={plan.a} side="a" />
      <Ball x={at.b} y={30} r={26} n={plan.b} side="b" />
      <text x="320" y="31">{plan.op === '+' ? '+' : MINUS}</text>
    </g>
  );
}

/* ---------- The same sum written in columns, filled in as the blocks move ---------- */
const PLACE = { h: 100, t: 10, o: 1 };
const shown = (d, n, k) => (k === 'o' || n >= PLACE[k] ? d[k] : ''); // no zeros in front: 78, not 078

function WrittenSum({ plan, step }) {
  const cols = plan.grid === THREE ? ['h', 't', 'o'] : ['t', 'o'];
  const minus = plan.op === '-', A = digits(plan.a), B = digits(plan.b), answer = minus ? plan.a - plan.b : plan.a + plan.b;
  return (
    <div className="written" id="written" aria-hidden="true" style={{ '--cols': cols.length + 1 }}>
      <small />{cols.map(k => <small key={k}>{step.top[k]}</small>)}
      <span />{cols.map(k => {
        const Digit = minus && step.top[k] !== undefined ? 's' : 'span'; // cross out a digit that was borrowed from
        return <Digit key={k}>{shown(A, plan.a, k)}</Digit>;
      })}
      <span>{minus ? MINUS : '+'}</span>{cols.map(k => <span key={k}>{shown(B, plan.b, k)}</span>)}
      <span className="total" />{cols.map(k => <span key={k} className="total">{step.res[k] === undefined ? '' : shown(step.res, answer, k)}</span>)}
    </div>
  );
}
