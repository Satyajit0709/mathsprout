// Short beeps made by the browser, so there are no sound files.
let audio = null;
let on = true;

export const setSoundOn = value => { on = value; };

// Browsers only allow sound after a click or key press, so call this from one.
export function wakeAudio() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
  } catch { audio = null; }
}

export function beep(freq, delay = 0, length = 0.08) {
  if (!audio || !on) return;
  const tone = audio.createOscillator(), volume = audio.createGain(), start = audio.currentTime + delay;
  tone.frequency.value = freq;
  volume.gain.setValueAtTime(0.12, start);
  volume.gain.exponentialRampToValueAtTime(0.001, start + length);
  tone.connect(volume).connect(audio.destination);
  tone.start(start);
  tone.stop(start + length);
}

export const tune = notes => notes.forEach((freq, i) => beep(freq, i * 0.11, 0.22));
