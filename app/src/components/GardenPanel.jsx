import { GROW, VISITORS, kindOf } from '../lib/garden.js';
import { span } from '../lib/numbers.js';

export default function GardenPanel({ scores, canSave }) {
  const flowers = Math.floor(scores.correct / GROW), stage = scores.correct % GROW;
  const soon = VISITORS.find(v => scores.best < v.streak);
  return (
    <section className="panel" aria-labelledby="progTitle">
      <h2 id="progTitle">Your garden</h2>
      <p id="goal">{GROW - stage} more correct to grow a {kindOf(flowers).name}</p>
      <div className="drops" aria-hidden="true">{span(GROW, i => <span key={i} className={i < stage ? 'full' : ''} />)}</div>
      <p className="note">{soon ? `Get ${soon.streak} right in a row and a ${soon.name} moves in.` : 'All the garden visitors have moved in!'}</p>
      <dl className="facts">
        <div><dt>Points</dt><dd id="sScore">{scores.score}</dd></div>
        <div><dt>Flowers</dt><dd id="sFlowers">{flowers}</dd></div>
        <div><dt>Streak</dt><dd id="sStreak">{scores.streak}</dd></div>
        <div><dt>Best streak</dt><dd id="sBest">{scores.best}</dd></div>
      </dl>
      <p className="note">{scores.correct} / {scores.rounds} rounds correct</p>
      <p className="note">{canSave ? 'Saved in this browser, on this device only.' : 'This browser is not saving data, so scores will be lost when you close the page.'}</p>
    </section>
  );
}
