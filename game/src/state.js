// Game state for The Saltglass Study: one plain object, mutated by puzzles.js.
import { CLUES } from './config.js';

export function createState() {
  return {
    screen: 'title', // title | play | end
    startedAt: 0,
    elapsed: 0,
    clicks: 0,
    hintsUsed: 0,
    score: 0,
    inventory: [],
    selected: null,
    clues: [],
    flags: {
      rugLifted: false, drawerOpen: false, paintingSeen: false, paintingMoved: false,
      cabinetOpen: false, crankFitted: false, orreryTurned: false,
      fuseIn: false, bulbIn: false, uvSeen: false, safeOpen: false,
      chainOiled: false, chainOpen: false, padlockOpen: false, dialsOpen: false,
    },
    cabinetDials: [0, 0, 0],
    doorDials: [0, 0, 0],
    keypad: '',
    zoom: null, // painting | cabinet | safe | doordials | journal | help | item
    zoomItem: null,
    message: '',
    messageUntil: 0,
    hover: null,
    focusIdx: -1,
    buttons: [],
    muted: false,
    solved: [],
    endStats: null,
  };
}

export function say(s, text, seconds = 4.5) {
  s.message = text;
  s.messageUntil = performance.now() / 1000 + seconds;
}

export function give(s, item) {
  if (!s.inventory.includes(item)) s.inventory.push(item);
}

export function learn(s, clueId) {
  if (!s.clues.includes(clueId)) {
    s.clues.push(clueId);
    return true;
  }
  return false;
}

export function solve(s, id, points) {
  if (!s.solved.includes(id)) {
    s.solved.push(id);
    s.score += points;
  }
}

export function locksOpen(s) {
  return [s.flags.chainOpen, s.flags.padlockOpen, s.flags.dialsOpen].filter(Boolean).length;
}

export function objective(s) {
  const f = s.flags;
  if (s.screen === 'end') return 'Out — before the tide bell.';
  if (!f.rugLifted) return 'Search the room. Something small is hidden in plain sight.';
  if (!f.drawerOpen) return 'The brass key must fit something on the desk.';
  if (!f.paintingSeen) return 'Read the room: the tide chart painting looks deliberate.';
  if (!f.cabinetOpen) return 'Set the cabinet dials in the order of the tide.';
  if (!f.orreryTurned) return 'Fit the crank to the orrery and turn it.';
  if (!f.uvSeen) return 'Power and violet light: fuse box, then the desk lamp.';
  if (!f.safeOpen) return 'A safe hides behind the painting. High water keeps its number.';
  if (locksOpen(s) < 3) return `Open the door's three locks (${locksOpen(s)}/3 open).`;
  return 'All three locks are open. Take the door.';
}

export function hintFor(s) {
  const f = s.flags;
  if (!f.rugLifted) return 'Hint: the rug corner curls up. Click the rug.';
  if (!f.drawerOpen) return 'Hint: select the brass key (1), then click the desk drawer.';
  if (!f.paintingSeen) return 'Hint: click the tide chart painting and read the glyphs under the moons.';
  if (!f.cabinetOpen) return 'Hint: cabinet dials — moon, wave, star (☾ ≈ ✦), then OPEN.';
  if (!f.orreryTurned) return 'Hint: select the crank, click the orrery, then click it again to turn.';
  if (!f.fuseIn) return 'Hint: select the glass fuse, click the fuse box by the door.';
  if (!f.uvSeen) return 'Hint: select the violet bulb, click the desk lamp.';
  if (!f.safeOpen) return 'Hint: click the painting to slide it aside; the safe code is high water, 0742.';
  if (!f.chainOpen) return 'Hint: select the lamp oil, click the rusted chain, then click it again.';
  if (!f.padlockOpen) return 'Hint: select the iron tide key, click the padlock.';
  if (!f.dialsOpen) return 'Hint: door dials remember the ebb — wave, moon, anchor (≈ ☾ ⚓).';
  return 'Hint: click the door.';
}

export function clueText(id) {
  return CLUES[id] || '';
}

export function finish(s) {
  s.screen = 'end';
  const mins = s.elapsed / 60;
  let grade = 'C';
  if (mins < 6 && s.hintsUsed === 0) grade = 'S';
  else if (mins < 9 && s.hintsUsed <= 2) grade = 'A';
  else if (mins < 14) grade = 'B';
  s.score += Math.max(0, 600 - Math.floor(s.elapsed)) + (s.hintsUsed === 0 ? 150 : 0);
  s.endStats = {
    time: s.elapsed, clicks: s.clicks, hints: s.hintsUsed,
    clues: s.clues.length, score: s.score, grade,
  };
}

export function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const ss = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
