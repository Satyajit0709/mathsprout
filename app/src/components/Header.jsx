const Blocks = () => (
  <svg viewBox="0 0 18 18" fill="currentColor">
    <rect width="8" height="8" rx="2" /><rect x="10" width="8" height="8" rx="2" />
    <rect y="10" width="8" height="8" rx="2" /><rect x="10" y="10" width="8" height="8" rx="2" fill="#ffc93a" />
  </svg>
);
const TABS = [
  { id: 'add', name: 'Addition', colour: 'var(--green)', icon: '+' },
  { id: 'sub', name: 'Subtraction', colour: 'var(--violet)', icon: '\u2212' },
  { id: 'see', name: 'See how it works', colour: 'var(--blue)', icon: <Blocks /> },
];

export default function Header({ tab, onTab, player, onSwitch, busy, inert }) {
  return (
    <header className="top" id="top" inert={inert}>
      <div className="bar">
        <div className="brand">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#1b7f45" />
            <path d="M16 27V15M16 17C9 17 6 13 6 8c6 0 10 3 10 9zM16 15c0-5 4-8 10-8 0 5-4 8-10 8z" fill="#a5e065" stroke="#a5e065" strokeWidth="2" />
          </svg>
          <h1>MathSprout</h1>
        </div>
        <nav className="tabs" id="tabs" aria-label="Practice menu">
          {TABS.map(t => (
            <button key={t.id} type="button" data-go={t.id} aria-current={t.id === tab ? 'page' : undefined} onClick={() => onTab(t.id)}>
              <i style={{ '--c': t.colour }} aria-hidden="true">{t.icon}</i>{t.name}
            </button>
          ))}
        </nav>
        <button className="who" id="switchPlayer" type="button" disabled={busy} onClick={onSwitch}
          aria-label={player ? `Player: ${player.name}. Change player` : 'Choose player'}>
          <b aria-hidden="true">{player ? [...player.name][0] : '?'}</b>
          <span id="playerName">{player ? player.name : 'Choose player'}</span>
        </button>
      </div>
    </header>
  );
}
