import { useEffect, useRef, useState } from 'react';
import { rand, span } from '../lib/numbers.js';
import { beep, tune, wakeAudio } from '../lib/sound.js';

const COLOURS = ['#e5484d', '#f08a12', '#2fa84f', '#2f86d4', '#8553ea', '#d6409f'];
const arcOf = n => Math.min(n, 10 - n);   // 3 and 7 share arc 3
const x = n => (n + 0.5) * 100;           // the middle of each number's column

// The number rainbow: every arc joins two numbers that make 10.
export default function FriendsOfTen({ talk, celebrate }) {
  const [number, setNumber] = useState(7);
  const [guess, setGuess] = useState(null);     // the student's choice in the game
  const [asking, setAsking] = useState(false);
  const found = useRef(0);
  const buttons = useRef([]), nextButton = useRef(null);

  const other = asking ? guess : 10 - number;
  const sum = number + (other ?? 0), solved = asking && guess !== null && sum === 10;
  useEffect(() => { if (solved) nextButton.current.focus({ preventScroll: true }); }, [solved]);

  function ask() {
    let next;
    do next = rand(1, 9); while (next === number);
    setNumber(next); setGuess(null); setAsking(true);
    buttons.current[0].focus({ preventScroll: true });
  }
  function stop() {
    setAsking(false);
    buttons.current[number].focus();
  }
  function tap(n) {
    if (!asking) return setNumber(n);
    if (solved) return;
    wakeAudio();
    setGuess(n);
    if (number + n === 10) {
      found.current++;
      talk('cheer', found.current === 1 ? 'You found a friend!' : `${found.current} friends found!`);
      tune([523, 659, 784]);
      celebrate(24);
    } else {
      talk('oops', 'Nearly! Look at the ten again.');
      beep(300, 0, 0.15);
    }
  }

  let text;
  if (!asking) text = number === 5 ? '5 is its own best friend. Two 5s fill the ten!' : `${number} and ${10 - number} are friends. Together they fill the ten!`;
  else if (guess === null) text = 'Hint: count the empty squares.';
  else if (solved) text = `Yes! ${number} and ${guess} are friends of 10.`;
  else text = `${number} + ${guess} is ${sum}. That is ${Math.abs(10 - sum)} too ${sum > 10 ? 'many' : 'few'}. Try again!`;

  return (
    <div className="friends" id="friends">
      <h3 id="frAsk">{asking ? `${number} is looking for its friend. Who makes 10?` : 'Tap a number to meet its friend'}</h3>
      <div className={asking ? 'rainbow quiz' : 'rainbow'} id="rainbow">
        <svg viewBox="0 0 1100 372" aria-hidden="true">
          {COLOURS.map((colour, i) => (
            <path key={i} style={{ '--c': colour }} className={(!asking || solved) && i === arcOf(number) ? 'lit' : ''}
              d={i < 5 ? `M${x(i)} 372A${(5 - i) * 100} ${(5 - i) * 70} 0 0 1 ${x(10 - i)} 372` : 'M550 372V350'} />
          ))}
        </svg>
        <div className="nums" id="nums">
          {span(11, n => (
            <button key={n} ref={el => { buttons.current[n] = el; }} type="button" style={{ '--c': COLOURS[arcOf(n)] }}
              className={n === number ? 'one' : n === other ? 'two' : ''} onClick={() => tap(n)}>{n}</button>
          ))}
        </div>
      </div>
      <div className="duo">
        <div className="ten" aria-hidden="true">
          {span(10, i => <span key={i} style={{ '--i': i }} className={i < number ? 'a' : i < sum ? 'b' : ''} />)}
        </div>
        <p id="frEq">{number} + {other ?? '?'} = {other === null ? 10 : sum}</p>
      </div>
      <p id="frText" aria-live="polite">{text}</p>
      <div className="row">
        {(!asking || solved) && <button className="go" id="frPlay" ref={nextButton} type="button" onClick={ask}>{asking ? 'Next number' : 'Play: find my friend'}</button>}
        {asking && <button className="ghost" id="frStop" type="button" onClick={stop}>Back to the rainbow</button>}
      </div>
    </div>
  );
}
