import { useEffect, useRef } from 'react';
import { rand, span } from '../lib/numbers.js';

const COLOURS = ['#ffc22e', '#f2506b', '#3f7cf0', '#8553ea', '#2fa84f', '#ff8a1f'];

// A shower of petals for a correct answer. It removes itself when it has finished.
export default function Burst({ count, onDone }) {
  const box = useRef(null);
  const done = useRef(onDone);

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const moves = calm ? [] : [...box.current.children].map(bit => {
      const x = rand(-420, 420), up = rand(80, 260);
      return bit.animate([
        { transform: 'translate(0, 0) scale(.4)' },
        { transform: `translate(${x * 0.7}px, ${-up}px) rotate(${rand(90, 300)}deg)`, offset: 0.35 },
        { transform: `translate(${x}px, 460px) rotate(${rand(400, 900)}deg)`, opacity: 0.9 },
      ], { duration: rand(1300, 2100), easing: 'ease-out', fill: 'forwards' });
    });
    if (calm) box.current.hidden = true;
    const timer = setTimeout(() => done.current(), calm ? 0 : 2200);
    return () => { clearTimeout(timer); moves.forEach(m => m.cancel()); };
  }, []);

  return (
    <div className="burst" ref={box} aria-hidden="true">
      {span(count, i => <i key={i} style={{ background: COLOURS[i % COLOURS.length] }} />)}
    </div>
  );
}
