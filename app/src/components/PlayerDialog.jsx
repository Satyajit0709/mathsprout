import { useEffect, useRef, useState } from 'react';
import { addPlayer, removePlayer, scoresOf } from '../lib/storage.js';

export default function PlayerDialog({ open, players, onClose, onChoose, onRemove }) {
  const dialog = useRef(null);

  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal();
    if (!open && dialog.current.open) dialog.current.close();
  }, [open]);

  function remove(player) {
    if (!confirm(`Remove ${player.name} and their score from this device?`)) return;
    removePlayer(player.id);
    onRemove(player.id);
  }

  return (
    <dialog id="players" ref={dialog} aria-labelledby="playersTitle" onClose={onClose}>
      <h2 id="playersTitle">Who is playing?</h2>
      <div className="list" id="playerList">
        {players.map(p => (
          <div key={p.id}>
            <button type="button" className="pick" onClick={() => onChoose(p.id)}>{p.name} ({scoresOf(p).score} points)</button>
            <button type="button" aria-label={`Remove ${p.name}`} onClick={() => remove(p)}>Remove</button>
          </div>
        ))}
      </div>
      {/* Only there while the dialog is open, so it always starts empty */}
      {open && <NewPlayer onAdd={onChoose} />}
    </dialog>
  );
}

function NewPlayer({ onAdd }) {
  const [name, setName] = useState('');
  const [hint, setHint] = useState('Pick a fun nickname, not your full name.');

  function submit(e) {
    e.preventDefault();
    const nickname = name.trim().replace(/\s+/g, ' ');
    if (!nickname) return setHint('Type a nickname first.');
    onAdd(addPlayer(nickname));
  }

  return (
    <form className="newbie" id="newPlayer" autoComplete="off" onSubmit={submit}>
      <label htmlFor="nick">New nickname</label>
      <input id="nick" maxLength="14" required value={name} onChange={e => setName(e.target.value)} />
      <p className="note">{hint}</p>
      <button className="go" type="submit">Play</button>
    </form>
  );
}
