// VOIDLIGHT SURVEY — audio.js
// All sound is synthesised live with WebAudio: no audio files, no network.
// A low engine hum while thrusting, a rising ping while scanning, a chime
// when a discovery lands, a clunk when docking, an alarm for solar flares.

export function createAudio() {
  return {
    ctx: null,
    muted: false,
    hum: null, // {osc, gain} while the engine burns
    master: null,
  };
}

// Browsers only let audio start after a user gesture; call this from one.
export function ensureAudio(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio.ctx = new Ctx();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = 0.5;
  audio.master.connect(audio.ctx.destination);
}

export function setMuted(audio, muted) {
  audio.muted = muted;
  if (audio.master) audio.master.gain.value = muted ? 0 : 0.5;
  if (muted) stopHum(audio);
}

// A short beep: frequency, duration, waveform, volume.
function blip(audio, freq, seconds, type, volume, when = 0) {
  if (!audio.ctx || audio.muted) return;
  const t = audio.ctx.currentTime + when;
  const osc = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(t);
  osc.stop(t + seconds + 0.05);
}

// Engine hum: a sawtooth + low sine that lives while the ship thrusts.
export function startHum(audio) {
  if (!audio.ctx || audio.muted || audio.hum) return;
  const osc = audio.ctx.createOscillator();
  const osc2 = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.value = 52;
  osc2.type = 'sine';
  osc2.frequency.value = 104;
  gain.gain.value = 0.0;
  gain.gain.linearRampToValueAtTime(0.12, audio.ctx.currentTime + 0.15);
  osc.connect(gain);
  osc2.connect(gain);
  gain.connect(audio.master);
  osc.start();
  osc2.start();
  audio.hum = { osc, osc2, gain };
}

export function stopHum(audio) {
  if (!audio.hum) return;
  const { osc, osc2, gain } = audio.hum;
  try {
    gain.gain.linearRampToValueAtTime(0.0001, audio.ctx.currentTime + 0.1);
    osc.stop(audio.ctx.currentTime + 0.15);
    osc2.stop(audio.ctx.currentTime + 0.15);
  } catch (e) { /* already stopped */ }
  audio.hum = null;
}

// The scan ping, rising with progress: call once per scan tick.
export function playScanPing(audio, progress) {
  blip(audio, 620 + progress * 420, 0.09, 'sine', 0.16);
}

// Discovery lands: a two-note chime, low then high.
export function playDiscovery(audio) {
  blip(audio, 523.25, 0.22, 'sine', 0.22);
  blip(audio, 783.99, 0.4, 'sine', 0.2, 0.12);
}

// Docking clunk: a low thud.
export function playDock(audio) {
  blip(audio, 110, 0.25, 'triangle', 0.3);
  blip(audio, 82, 0.3, 'sine', 0.25, 0.05);
}

// Contract paid: a bright coin arpeggio.
export function playPayout(audio) {
  blip(audio, 659.25, 0.12, 'square', 0.1);
  blip(audio, 830.61, 0.12, 'square', 0.1, 0.09);
  blip(audio, 987.77, 0.25, 'square', 0.1, 0.18);
}

// Solar flare alarm: two warning tones.
export function playAlarm(audio) {
  blip(audio, 440, 0.3, 'sawtooth', 0.14);
  blip(audio, 440, 0.3, 'sawtooth', 0.14, 0.4);
}

// Hull hit: a dull knock.
export function playHit(audio) {
  blip(audio, 90, 0.18, 'triangle', 0.3);
  blip(audio, 60, 0.22, 'sine', 0.28, 0.02);
}

// Mission complete: a slow rising chord.
export function playComplete(audio) {
  blip(audio, 261.63, 0.5, 'sine', 0.2);
  blip(audio, 329.63, 0.5, 'sine', 0.2, 0.15);
  blip(audio, 392.0, 0.7, 'sine', 0.2, 0.3);
  blip(audio, 523.25, 0.9, 'sine', 0.22, 0.45);
}
