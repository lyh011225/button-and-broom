// Button & Broom — tiny generated WebAudio blips. No audio files are shipped;
// every sound is synthesized at play time, and audio is optional: if the
// browser has no AudioContext (or the player never interacts), this is silent.
let actx = null;

export function blip(freq, dur, vol) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.frequency.value = freq;
    g.gain.value = vol || 0.06;
    o.connect(g);
    g.connect(actx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.stop(actx.currentTime + dur);
  } catch (e) {
    // Audio is optional; a browser without it still plays the game silently.
  }
}
