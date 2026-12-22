// Tiny synthesized audio: rain hush, clicks, chimes, lock clunks. No assets.
let ctx = null;
let rainGain = null;

export function ensureAudio(muted) {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    // Looping filtered noise as rain against the window.
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 900;
    rainGain = ctx.createGain();
    rainGain.gain.value = muted ? 0 : 0.05;
    src.connect(filter).connect(rainGain).connect(ctx.destination);
    src.start();
  } catch (e) { ctx = null; }
}

export function setMuted(muted) {
  if (rainGain) rainGain.gain.value = muted ? 0 : 0.05;
}

function tone(freq, dur, type = 'sine', vol = 0.12, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export function sfx(name, muted) {
  if (muted || !ctx) return;
  if (name === 'click') tone(660, 0.06, 'triangle', 0.06);
  else if (name === 'pickup') { tone(880, 0.12, 'sine', 0.1); tone(1318, 0.16, 'sine', 0.08, 0.07); }
  else if (name === 'unlock') { tone(220, 0.14, 'square', 0.07); tone(440, 0.2, 'triangle', 0.1, 0.1); tone(880, 0.3, 'sine', 0.09, 0.2); }
  else if (name === 'denied') tone(164, 0.22, 'sawtooth', 0.05);
  else if (name === 'dial') tone(520 + Math.random() * 160, 0.07, 'triangle', 0.08);
  else if (name === 'key') tone(1046, 0.07, 'sine', 0.07);
  else if (name === 'creak') { tone(98, 0.5, 'sawtooth', 0.035); tone(147, 0.4, 'sawtooth', 0.025, 0.12); }
  else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.11, i * 0.16));
}
