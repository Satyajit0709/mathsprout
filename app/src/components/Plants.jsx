import { span } from '../lib/numbers.js';

const OUTLINE = { stroke: '#22304f', strokeOpacity: 0.25 };
const HEIGHTS = [0, 20, 38, 54, 68, 76];

const Leaves = ({ y }) => <path d={`M30 ${y}q-17 1-18-13 17-1 18 13zM30 ${y}q17 1 18-13-17-1-18 13z`} fill="#4fae45" />;

// Stages 0 to 4 are the plant growing from a seed. Stage 5 is the open flower.
export function Plant({ stage, kind, isNew }) {
  const y = 104 - HEIGHTS[stage];
  return (
    <svg viewBox="0 0 60 110" aria-hidden="true" className={isNew ? 'new' : undefined}>
      <ellipse cx="30" cy="104" rx="15" ry="5" fill="#8a5a34" />
      {stage === 0 && <ellipse cx="30" cy="99" rx="5" ry="6" fill="#ffc244" />}
      {stage > 0 && <path d={`M30 104V${y}`} stroke="#2c8a3d" strokeWidth="4" strokeLinecap="round" />}
      {stage > 0 && <Leaves y={stage === 1 ? y + 3 : 88} />}
      {stage > 2 && <Leaves y={70} />}
      {(stage === 3 || stage === 4) && <ellipse cx="30" cy={y} rx={stage * 2} ry={stage * 2.6} fill={kind.petal} {...OUTLINE} />}
      {stage === 5 && <Flower kind={kind} y={y} />}
    </svg>
  );
}

function Flower({ kind, y }) {
  if (!kind.n) { // the tulip is one cup, not a ring of petals
    return <path d={`M14 ${y - 16}q8 3 9 10 1-10 7-14 6 4 7 14 1-7 9-10 3 28-16 30-19-2-16-30z`} fill={kind.petal} {...OUTLINE} />;
  }
  return (
    <>
      {span(kind.n, i => (
        <ellipse key={i} cx="30" cy={y - 13} rx={kind.w} ry="10" fill={kind.petal} {...OUTLINE} transform={`rotate(${(i * 360) / kind.n} 30 ${y})`} />
      ))}
      <circle cx="30" cy={y} r={kind.r ?? 7} fill={kind.mid} />
    </>
  );
}

const DARK = '#22304f';
const ART = {
  ladybird: (
    <svg viewBox="0 0 40 30">
      <circle cx="8" cy="19" r="6" fill={DARK} /><path d="M6 26a15 15 0 0 1 30 0z" fill="#e2352b" />
      <path d="M21 11v15" stroke={DARK} strokeWidth="2" /><circle cx="15" cy="19" r="2.5" fill={DARK} /><circle cx="28" cy="19" r="2.5" fill={DARK} />
    </svg>
  ),
  butterfly: (
    <svg viewBox="0 0 40 34">
      <path d="M20 17C16 2 2 0 3 11c1 7 9 8 17 6-8 2-11 7-8 12 4 5 8-3 8-12zM20 17c4-15 18-17 17-6-1 7-9 8-17 6 8 2 11 7 8 12-4 5-8-3-8-12z" fill="#ec5fa8" stroke="#a02a70" strokeWidth="1.5" />
      <path d="M20 10v16" stroke={DARK} strokeWidth="3" strokeLinecap="round" />
    </svg>
  ),
  bee: (
    <svg viewBox="0 0 40 32">
      <ellipse cx="17" cy="9" rx="6" ry="8" fill="#fff" stroke="#9db4cc" /><ellipse cx="26" cy="9" rx="6" ry="8" fill="#fff" stroke="#9db4cc" />
      <ellipse cx="21" cy="20" rx="14" ry="9" fill="#ffc22e" /><path d="M16 12v16M24 12v16" stroke={DARK} strokeWidth="4" /><circle cx="31" cy="18" r="1.8" fill={DARK} />
    </svg>
  ),
};
export const Visitor = ({ name }) => <span className={`visitor ${name}`}>{ART[name]}</span>;
