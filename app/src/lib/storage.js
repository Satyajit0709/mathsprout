// Saves players and scores in this browser (localStorage). There is no server.
import { useSyncExternalStore } from 'react';
import { POINTS, PREFS } from './config.js';

// The same key and format as the first version of the site, so saved scores carry over.
const KEY = 'mathsprout.v1';
const num = v => (Number.isFinite(v) && v >= 0 ? v : 0);

let saved = { data: { current: null, players: [] }, canSave: true };
const listeners = new Set();

function read() {
  if (!saved.canSave) return saved.data;
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (data && Array.isArray(data.players)) return data;
  } catch { /* unreadable data: keep what is in memory */ }
  return saved.data;
}
saved = { ...saved, data: read() };

// Re-read before each change, so two open tabs do not overwrite each other.
function change(edit) {
  const data = structuredClone(read());
  edit(data);
  let { canSave } = saved;
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { canSave = false; }
  saved = { data, canSave };
  listeners.forEach(tell => tell());
}

const subscribe = tell => { listeners.add(tell); return () => listeners.delete(tell); };
export const useSaved = () => useSyncExternalStore(subscribe, () => saved);
export const getPlayers = () => read().players;

const find = (data, id) => data.players.find(p => p.id === id);

// Fills in anything missing, so the rest of the app never has to check.
export function scoresOf(player) {
  return {
    score: num(player?.score), streak: num(player?.streak), best: num(player?.best),
    rounds: num(player?.rounds), correct: num(player?.correct),
  };
}
export function prefsOf(player) {
  const s = player?.prefs ?? {};
  return {
    size: s.size ?? PREFS.size,
    sound: s.sound ?? PREFS.sound,
    add: { ...PREFS.add, ...s.add },
    // Older saves used a different subtraction setup, without "digits"
    sub: { ...PREFS.sub, ...(s.sub && 'digits' in s.sub ? s.sub : {}) },
  };
}

export function addPlayer(name) {
  const same = read().players.find(p => p.name.toLowerCase() === name.toLowerCase());
  if (same) return same.id;
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  change(d => d.players.push({ id, name, ...scoresOf(null), prefs: prefsOf(null) }));
  return id;
}
export const setCurrent = id => change(d => { d.current = id; });
export const removePlayer = id => change(d => {
  d.players = d.players.filter(p => p.id !== id);
  if (d.current === id) d.current = null;
});
export const setPrefs = (id, edit) => change(d => {
  const player = find(d, id);
  if (player) player.prefs = edit(prefsOf(player));
});

// Saves one finished round, and returns the scores before and after it.
export function recordRound(id, ok) {
  let before = scoresOf(null), after = before;
  change(d => {
    const player = find(d, id);
    if (!player) return;
    before = scoresOf(player);
    const streak = ok ? before.streak + 1 : 0;
    after = {
      rounds: before.rounds + 1,
      correct: before.correct + (ok ? 1 : 0),
      score: before.score + (ok ? POINTS : 0),
      streak,
      best: Math.max(before.best, streak),
    };
    Object.assign(player, after);
  });
  return { before, after };
}
