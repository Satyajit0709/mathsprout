import Pip from './Pip.jsx';
import { Plant, Visitor } from './Plants.jsx';
import { GROW, VISITORS, kindOf } from '../lib/garden.js';

const MOST = 16; // only the newest flowers are drawn

// The hills at the bottom of the board, with Pip and the student's garden.
export default function Scene({ pip, scores, grew, onTickle }) {
  const flowers = Math.floor(scores.correct / GROW), stage = scores.correct % GROW;
  const visitors = VISITORS.filter(v => scores.best >= v.streak);
  const label = `Your garden: ${flowers} flower${flowers === 1 ? '' : 's'}${visitors.map(v => `, a ${v.name}`).join('')}`;

  // Newest first, so on a small screen the oldest are the ones that do not fit
  const grown = [];
  for (let i = flowers - 1; i >= Math.max(0, flowers - MOST); i--) {
    grown.push(<Plant key={`flower ${i}`} stage={GROW} kind={kindOf(i)} isNew={grew && stage === 0 && i === flowers - 1} />);
  }

  return (
    <div className="band" id="band">
      <svg className="hills" viewBox="0 0 800 108" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 46C140 4 270 0 420 32S690 56 800 14V108H0Z" fill="var(--hill1)" />
        <path d="M0 74C160 40 330 54 480 68S700 74 800 50V108H0Z" fill="var(--hill2)" />
      </svg>
      <Pip pip={pip} onClick={onTickle} />
      <p className="bubble" id="bubble" aria-live="polite">{keepSums(pip.text)}</p>
      <div className="plants" id="plants" role="img" aria-label={label}>
        <Plant key={`growing ${flowers} ${stage}`} stage={stage} kind={kindOf(flowers)} isNew={grew && stage > 0} />
        {grown}
      </div>
      <div aria-hidden="true">{visitors.map(v => <Visitor key={v.name} name={v.name} />)}</div>
    </div>
  );
}

// Uses spaces that do not break, so "16 - 8" always stays on one line
const keepSums = text => text.replace(/ ([+\u2212]) /g, '\u00a0$1\u00a0');
