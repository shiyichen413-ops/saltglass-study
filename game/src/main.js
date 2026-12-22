// The Saltglass Study — boot, main loop, restart. One room, three locks,
// a twelve-step puzzle chain, and every clue hidden in plain sight.
// The tide timer only rises while the study is being played, never on the title.
import { createState } from './state.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { ensureAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let s = createState();
const shot = new URLSearchParams(location.search).get('shot');
const staged = applyShot(s, shot);

function start() {
  ensureAudio(s.muted);
  if (s.screen === 'title') {
    s.screen = 'play';
    s.startedAt = performance.now() / 1000;
  }
}

const live = s;
attachInput(canvas, live, {
  start,
  restart: () => {
    const fresh = createState();
    fresh.muted = live.muted;
    fresh.screen = 'play';
    fresh.startedAt = performance.now() / 1000;
    Object.assign(live, fresh);
  },
});
s = live;

let last = performance.now() / 1000;
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.1, now - last);
  last = now;
  if (s.screen === 'play' && !staged) s.elapsed += dt;
  draw(ctx, s, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for local play-testing and screenshot staging checks; harmless in play.
window.__saltglass = s;
