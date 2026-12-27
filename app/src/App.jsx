import { useEffect, useRef, useState } from 'react';
import Burst from './components/Burst.jsx';
import ExamplesPanel from './components/ExamplesPanel.jsx';
import GardenPanel from './components/GardenPanel.jsx';
import Header from './components/Header.jsx';
import PlayerDialog from './components/PlayerDialog.jsx';
import Quiz from './components/Quiz.jsx';
import Scene from './components/Scene.jsx';
import SeeHowItWorks from './components/SeeHowItWorks.jsx';
import SetupPanel from './components/SetupPanel.jsx';
import Toolbar from './components/Toolbar.jsx';
import { GIGGLES, PRAISE, TIPS } from './lib/config.js';
import { GROW, VISITORS, kindOf } from './lib/garden.js';
import { rand } from './lib/numbers.js';
import { beep, setSoundOn, tune, wakeAudio } from './lib/sound.js';
import { prefsOf, recordRound, scoresOf, setCurrent, setPrefs, useSaved } from './lib/storage.js';
import { useRound } from './lib/useRound.js';

const firstTab = () => {
  const asked = location.hash.slice(1);
  return TIPS[asked] ? asked : 'add';
};
const pick = list => list[rand(0, list.length - 1)];

export default function App() {
  const { data, canSave } = useSaved();
  const [playerId, setPlayerId] = useState(() => (data.players.some(p => p.id === data.current) ? data.current : null));
  const player = data.players.find(p => p.id === playerId);
  const prefs = prefsOf(player), scores = scoresOf(player);

  const [tab, setTab] = useState(firstTab);
  const [choosing, setChoosing] = useState(!playerId);
  const [big, setBig] = useState(false);
  const [bursts, setBursts] = useState([]);
  const [grew, setGrew] = useState(false);              // true once a plant has grown in this visit, so it can animate
  const [see, setSee] = useState({ mode: 'friends', sum: { a: 8, op: '+', b: 5, play: false }, key: 0 });
  const [pip, setPip] = useState({ mood: 'happy', text: TIPS[tab][0], jump: false, n: 0 });
  const tipAt = useRef(1);
  const stage = useRef(null);

  const { round, phase, reset, play, check } = useRound();
  const busy = round.state === 'flashing' || round.state === 'answer';

  const talk = (mood, text, jump = false) => setPip(p => ({ mood, text, jump, n: p.n + 1 }));
  const celebrate = count => setBursts(list => [...list, { id: Math.random(), count }]);

  function backToReady(options, forTab = tab) {
    reset(options);
    talk('happy', TIPS[forTab][tipAt.current++ % TIPS[forTab].length]);
  }

  /* ---------- What the student can do ---------- */
  function openTab(next) {
    tipAt.current = 0;
    setTab(next);
    if (next === 'see') setSee(s => ({ ...s, mode: 'friends' }));
    backToReady({}, next);
  }
  function choosePlayer(id) {
    setPlayerId(id);
    setCurrent(id);
    setGrew(false);
    setChoosing(false);
    backToReady({ focus: 'start' });
  }
  function start() {
    if (!player) return setChoosing(true);
    talk('watch', '');
    play(tab, prefs[tab]);
  }
  function answer(given) {
    const result = check(given);
    if (!result) return;
    const { before, after } = recordRound(playerId, result.ok);
    if (!result.ok) {
      talk('oops', 'Good try! Watch it slowly to see where it changed.');
      beep(300, 0, 0.18);
      beep(240, 0.16, 0.25);
      return;
    }
    setGrew(true);
    const flower = after.correct % GROW === 0;
    const visitor = VISITORS.find(v => v.streak === after.streak && after.streak > before.best);
    talk('cheer', flower ? `Look! You grew a ${kindOf(after.correct / GROW - 1).name}!`
      : visitor ? `${after.streak} in a row! A ${visitor.name} came to live in your garden!`
        : after.streak > 2 ? `${after.streak} in a row! Keep going!` : pick(PRAISE));
    tune([523, 659, 784, ...(flower || visitor ? [1047, 1319] : [])]);
    celebrate(flower || visitor ? 70 : 32);
  }
  function changeSetting(key, value) {
    if (!player) return setChoosing(true);
    setPrefs(playerId, p => ({ ...p, [tab]: { ...p[tab], [key]: value } }));
    backToReady();
  }
  function showSum(a, op, b) {
    if (tab !== 'see') openTab('see');
    setSee(s => ({ mode: 'sum', sum: { a, op, b, play: true }, key: s.key + 1 }));
    stage.current.scrollIntoView({ block: 'nearest' });
  }
  function tickle() {
    if (busy) return;
    wakeAudio();
    beep(700, 0, 0.07);
    beep(1000, 0.07, 0.09);
    talk('happy', pick(GIGGLES), true);
  }
  function enlarge(on) {
    setBig(on);
    // Some phones have no full screen mode; the board still fills the page there.
    if (on) stage.current.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  /* ---------- Keeping the browser in step ---------- */
  useEffect(() => setSoundOn(prefs.sound), [prefs.sound]);
  useEffect(() => {
    document.body.dataset.tab = tab;
    history.replaceState(null, '', '#' + tab);
  }, [tab]);
  useEffect(() => {
    const onFullscreen = () => { if (!document.fullscreenElement) setBig(false); };
    const onKey = e => {
      if (e.key === 'Escape') setBig(false);
      if (e.key === 'Enter' && e.repeat) e.preventDefault(); // holding Enter down does nothing extra
    };
    document.addEventListener('fullscreenchange', onFullscreen);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreen);
      document.removeEventListener('keydown', onKey);
    };
  }, []);
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && phase.current === 'flashing') backToReady({ notice: 'The round stopped because you left the page. Start again when you are ready.' });
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  });

  return (
    <>
      <PlayerDialog open={choosing} players={data.players} onClose={() => setChoosing(false)} onChoose={choosePlayer}
        onRemove={id => { if (id === playerId) { setPlayerId(null); backToReady(); } }} />
      <Header tab={tab} onTab={openTab} player={player} onSwitch={() => setChoosing(true)} busy={busy} inert={big} />
      <div className="page">
        <main id="stage" ref={stage} className={big ? 'stage big' : 'stage'} data-size={prefs.size} data-state={round.state}>
          <Toolbar size={prefs.size} sound={prefs.sound} showSound={tab !== 'see'} big={big} onEnlarge={() => enlarge(!big)}
            onSize={size => setPrefs(playerId, p => ({ ...p, size }))}
            onSound={() => setPrefs(playerId, p => ({ ...p, sound: !p.sound }))} />
          {tab === 'see'
            ? <SeeHowItWorks see={see} onMode={mode => setSee(s => ({ ...s, mode }))} talk={talk} celebrate={celebrate} />
            : <Quiz key={tab} tab={tab} settings={prefs[tab]} round={round} scores={scores} talk={talk} onStart={start} onAnswer={answer}
              onStop={() => backToReady({ notice: 'Round stopped. No points lost.', focus: 'start' })} onShowSum={showSum} />}
          <Scene pip={pip} scores={scores} grew={grew} onTickle={tickle} />
          {bursts.map(b => <Burst key={b.id} count={b.count} onDone={() => setBursts(list => list.filter(x => x.id !== b.id))} />)}
        </main>
        <aside className="side" id="side" inert={big}>
          <GardenPanel scores={scores} canSave={canSave} />
          {tab === 'see' ? <ExamplesPanel onShow={showSum} /> : <SetupPanel tab={tab} settings={prefs[tab]} busy={busy} onChange={changeSetting} />}
        </aside>
      </div>
    </>
  );
}
