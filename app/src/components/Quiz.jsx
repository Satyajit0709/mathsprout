import { useEffect, useMemo, useRef, useState } from 'react';
import Counter from './Counter.jsx';
import Replay from './Replay.jsx';
import { POINTS } from '../lib/config.js';
import { problem } from '../lib/lessons.js';
import { asSum, fmt, makeNumbers } from '../lib/numbers.js';

// The Addition and Subtraction tabs: get ready, watch the numbers, answer, see the result.
export default function Quiz({ tab, settings, round, scores, talk, onStart, onAnswer, onStop, onShowSum }) {
  const area = useRef(null);
  const [replayAt, setReplayAt] = useState(null);       // null when the replay is closed, otherwise the step it shows
  const { state, numbers } = round;
  const replaying = state === 'result' && replayAt !== null;

  // Move the keyboard focus to the right control when the round moves on
  useEffect(() => {
    if (round.focus) document.getElementById(round.focus)?.focus({ preventScroll: true });
  }, [round.focus, round.focusTick]);
  useEffect(() => { if (state !== 'result') setReplayAt(null); }, [state]);

  function closeReplay() {
    setReplayAt(null);
    talk('happy', 'Ready for another one?');
  }

  return (
    <>
      <div className="play" id="quiz">
        {replaying
          ? <Counter count={numbers.length} done={Math.max(replayAt, 0)} now={replayAt} />
          : <Counter count={numbers.length || settings.count} done={round.done} now={round.now} />}
        <div className="area" ref={area}>
          {state === 'ready' && <Ready tab={tab} settings={settings} round={round} onStart={onStart} />}
          {state === 'flashing' && <Flash flash={round.flash} numbers={numbers} />}
          {state === 'answer' && <Answer question={tab === 'sub' && !settings.mix ? 'How much is left?' : 'What is the total?'} onAnswer={onAnswer} />}
          {state === 'result' && !replaying && (
            <Result round={round} scores={scores} onNext={onStart} onShowSum={onShowSum}
              onReplay={() => { setReplayAt(-1); talk('happy', 'Red beads are counting. A top bead is worth 5.'); }} />
          )}
          {replaying && <Replay numbers={numbers} at={replayAt} setAt={setReplayAt} onClose={closeReplay} />}
        </div>
      </div>
      {state === 'flashing' && <div className="row"><button className="ghost" id="stop" type="button" onClick={onStop}>Stop this round</button></div>}
    </>
  );
}

function Ready({ tab, settings, round, onStart }) {
  // New sample cards each time the round is reset or a setting changes
  const cards = useMemo(() => makeNumbers(tab, settings).slice(0, 3), [tab, round.deal, JSON.stringify(settings)]);
  const { count, mix } = settings;
  const text = tab === 'add'
    ? `${count} numbers will flash, one at a time. Add them all up.`
    : mix ? `${count} numbers will flash. Add them, but take away any with a minus sign.`
      : `${count} numbers will flash. Start with the first and take away the others.`;
  return (
    <div className="view" id="vReady">
      <div className="cards" id="cards" aria-hidden="true">{cards.map((n, i) => <span key={i}>{fmt(n)}</span>)}</div>
      <h2>{tab === 'add' ? 'Addition' : 'Subtraction'}</h2>
      <p>{text}</p>
      <p id="notice" role="status">{round.notice}</p>
      <button className="go" id="start" type="button" onClick={onStart}>Start</button>
    </div>
  );
}

function Flash({ flash, numbers }) {
  const chars = Math.max(2, ...numbers.map(n => fmt(n).length)); // so every number in the round has the same size
  return (
    <div className="flash" id="vFlash">
      {flash.kind === 'get-ready' && <span id="readyLabel">Get ready</span>}
      <span id="number" className={flash.kind} style={{ '--chars': chars }}>{flash.text}</span>
    </div>
  );
}

function Answer({ question, onAnswer }) {
  const [text, setText] = useState('');
  const [hint, setHint] = useState('');
  function submit(e) {
    e.preventDefault();
    if (!/^\d+$/.test(text.trim())) return setHint('Type your answer using numbers only.');
    onAnswer(Number(text));
  }
  return (
    <div className="view" id="vAnswer">
      <h3><label htmlFor="answer">{question}</label></h3>
      <form id="answerForm" autoComplete="off" onSubmit={submit}>
        <input id="answer" type="text" inputMode="numeric" maxLength="7" aria-describedby="answerHint" value={text} onChange={e => setText(e.target.value)} />
        <p id="answerHint" role="status">{hint}</p>
        <button className="go" type="submit">Check</button>
      </form>
    </div>
  );
}

function Result({ round, scores, onNext, onReplay, onShowSum }) {
  const { numbers, result: { ok, given, right } } = round;
  const [a, b] = numbers, op = b < 0 ? '-' : '+';
  const fitsBlocks = numbers.length === 2 && !problem(a, op, Math.abs(b));
  return (
    <div className="view" id="vResult">
      {/* The verdict takes the focus, not a button, so a second Enter does nothing */}
      <h3 className={'verdict ' + (ok ? 'right' : 'wrong')} id="verdict" tabIndex="-1">{ok ? `Correct! +${POINTS} points` : 'Wrong this time'}</h3>
      <dl className="totals">
        <div><dt>Your answer</dt><dd id="yours">{given}</dd></div>
        <div><dt>Right answer</dt><dd id="right">{right}</dd></div>
      </dl>
      <p className="sum" id="sum">{asSum(numbers)} = <b>{right}</b></p>
      <p>Total score: {scores.score}{ok && scores.streak > 1 && `. ${scores.streak} in a row!`}</p>
      <div className="row">
        <button className="go" id="next" type="button" onClick={onNext}>Next round</button>
        <button className="ghost" id="replay" type="button" onClick={onReplay}>Watch on the abacus</button>
        {fitsBlocks && <button className="ghost" id="toBlocks" type="button" onClick={() => onShowSum(a, op, Math.abs(b))}>See it with blocks</button>}
      </div>
    </div>
  );
}
