// Puzzle logic: every hotspot action, zoom-panel action and the lock chain.
import { CABINET_CODE, DOOR_CODE, ITEMS, SAFE_CODE, SYMBOLS } from './config.js';
import { finish, give, hintFor, learn, locksOpen, say, solve } from './state.js';
import { sfx } from './audio.js';

function needSelected(s, item, where) {
  if (s.selected === item) return true;
  if (s.inventory.includes(item)) {
    say(s, `Select the ${ITEMS[item].name.toLowerCase()} in your inventory first (number keys work), then use it on ${where}.`);
  }
  return false;
}

export function useHotspot(s, id) {
  const f = s.flags;
  s.clicks++;
  const snd = (n) => sfx(n, s.muted);
  switch (id) {
    case 'window':
      learn(s, 'window');
      say(s, 'Rain hammers the glass. The lighthouse flashes two long, one short — the harbour is still out there.');
      snd('click'); break;
    case 'shelf':
      say(s, f.cabinetOpen
        ? 'Tide tables, 1891–2026. Someone underlined every high water in red.'
        : 'Tide tables and harbour logs. One spine is blank — a decoy, and empty.');
      snd('click'); break;
    case 'plant':
      say(s, 'A salt fern, thriving on neglect. Nothing hidden in the pot but shells.');
      snd('click'); break;
    case 'clock':
      learn(s, 'clock');
      say(s, 'The wall clock stopped at 7:42 — the minute the storm sealed the study.');
      snd('click'); break;
    case 'rug':
      if (!f.rugLifted) {
        f.rugLifted = true;
        give(s, 'brassKey');
        solve(s, 'rug', 100);
        say(s, 'Under the curled rug corner: a brass desk key, hidden in plain sight. Taken.');
        snd('pickup');
      } else say(s, 'Only dust and a pale rectangle where the key lay.');
      break;
    case 'drawer':
      if (f.drawerOpen) { say(s, 'The drawer holds the crank’s shadow and a smell of cedar.'); break; }
      if (!s.inventory.includes('brassKey')) { say(s, 'Locked. A small brass keyhole, stamped with a wave.'); snd('denied'); break; }
      if (!needSelected(s, 'brassKey', 'the drawer')) { snd('denied'); break; }
      f.drawerOpen = true;
      give(s, 'crank'); give(s, 'note');
      learn(s, 'note');
      solve(s, 'drawer', 150);
      say(s, 'The drawer slides open: an orrery crank and a torn tide note. Both taken — press E to read the note.');
      snd('unlock'); break;
    case 'painting':
      if (!f.paintingSeen) {
        f.paintingSeen = true;
        learn(s, 'painting');
        s.zoom = 'painting';
        solve(s, 'painting', 100);
        snd('click');
      } else if (!f.paintingMoved) {
        f.paintingMoved = true;
        s.zoom = 'safe';
        say(s, 'The painting swings aside on a hinge. Behind it: a keypad safe.');
        snd('creak');
      } else {
        s.zoom = 'safe';
        snd('click');
      }
      break;
    case 'cabinet':
      if (f.cabinetOpen) { say(s, 'Inside: an oil-shaped dust ring and one empty fuse clip.'); break; }
      s.zoom = 'cabinet'; snd('click'); break;
    case 'orrery':
      if (!f.crankFitted) {
        if (!s.inventory.includes('crank')) { say(s, 'A brass orrery: sun, moon and tide arms, frozen. A square socket waits for a crank.'); break; }
        if (!needSelected(s, 'crank', 'the orrery')) { snd('denied'); break; }
        f.crankFitted = true;
        say(s, 'The crank seats into the socket with a soft clunk. Click the orrery again to turn it.');
        snd('unlock');
      } else if (!f.orreryTurned) {
        f.orreryTurned = true;
        give(s, 'bulb');
        learn(s, 'orrery');
        solve(s, 'orrery', 200);
        say(s, 'Gears sigh; the moon arm swings and the globe pops open — a violet bulb inside. Taken. A plate reads: ≈ ☾ ⚓.');
        snd('unlock');
      } else say(s, 'The orrery ticks on, moon chasing tide. The plate reads ≈ ☾ ⚓ — “the door remembers the ebb.”');
      break;
    case 'fusebox':
      if (f.fuseIn) { say(s, 'The new fuse hums faintly. The room has power again.'); break; }
      if (!s.inventory.includes('fuse')) { say(s, 'The fuse box gapes: one glass fuse is missing, its clip empty.'); snd('denied'); break; }
      if (!needSelected(s, 'fuse', 'the fuse box')) { snd('denied'); break; }
      f.fuseIn = true;
      solve(s, 'fuse', 150);
      say(s, 'Fuse seated. Somewhere a relay clicks — the desk lamp can work now.');
      snd('unlock'); break;
    case 'lamp':
      if (f.uvSeen) { say(s, 'Violet light still washes the wall over the door.'); break; }
      if (!s.inventory.includes('bulb')) { say(s, 'The desk lamp’s bulb is shattered. It wants a replacement.'); break; }
      if (!f.fuseIn) { say(s, 'No power. The fuse box by the door is missing its fuse.'); snd('denied'); break; }
      if (!needSelected(s, 'bulb', 'the lamp')) { snd('denied'); break; }
      f.bulbIn = true; f.uvSeen = true;
      learn(s, 'uv');
      solve(s, 'uv', 200);
      say(s, 'Violet light floods the study — and writing blooms over the door: “CHAIN drinks oil · PADLOCK eats iron · DIALS remember the ebb.”');
      snd('unlock'); break;
    case 'chain':
      if (f.chainOpen) { say(s, 'The chain hangs slack, oiled and open.'); break; }
      if (!f.chainOiled) {
        if (!s.inventory.includes('oil')) { say(s, 'A rusted chain bolt. It will not move dry — it needs oil.'); snd('denied'); break; }
        if (!needSelected(s, 'oil', 'the chain')) { snd('denied'); break; }
        f.chainOiled = true;
        say(s, 'Oil seeps into every link. Click the chain again to draw the bolt.');
        snd('click');
      } else {
        f.chainOpen = true;
        solve(s, 'chain', 200);
        say(s, `The bolt draws with a wet scrape. Lock 1 of 3 open (${locksOpen(s)}/3).`);
        snd('unlock');
      }
      break;
    case 'padlock':
      if (f.padlockOpen) { say(s, 'The padlock hangs open, iron key still in it.'); break; }
      if (!s.inventory.includes('tideKey')) { say(s, 'A heavy iron padlock. Its keyway is shaped like a breaking wave.'); snd('denied'); break; }
      if (!needSelected(s, 'tideKey', 'the padlock')) { snd('denied'); break; }
      f.padlockOpen = true;
      solve(s, 'padlock', 200);
      say(s, `The tide key turns like it was poured for this lock. Lock 2 of 3 open (${locksOpen(s)}/3).`);
      snd('unlock'); break;
    case 'doordials':
      if (f.dialsOpen) { say(s, 'The three dials rest at ≈ ☾ ⚓. The mechanism is satisfied.'); break; }
      s.zoom = 'doordials'; snd('click'); break;
    case 'door':
      if (locksOpen(s) === 3) {
        solve(s, 'escape', 300);
        finish(s);
        snd('win');
      } else {
        say(s, `Sealed by three locks: chain ${f.chainOpen ? '✓' : '✗'} · padlock ${f.padlockOpen ? '✓' : '✗'} · dials ${f.dialsOpen ? '✓' : '✗'}.`);
        snd('denied');
      }
      break;
    default:
      snd('click');
  }
}

export function zoomAction(s, action, arg) {
  const f = s.flags;
  const snd = (n) => sfx(n, s.muted);
  if (action === 'close') { s.zoom = null; snd('click'); return; }
  if (action === 'dial') {
    const [which, idx] = arg.split(':');
    const dials = which === 'cabinet' ? s.cabinetDials : s.doorDials;
    dials[Number(idx)] = (dials[Number(idx)] + 1) % SYMBOLS.length;
    snd('dial'); return;
  }
  if (action === 'tryCabinet') {
    const got = s.cabinetDials.map((i) => SYMBOLS[i]);
    if (got.join() === CABINET_CODE.join()) {
      f.cabinetOpen = true;
      give(s, 'oil'); give(s, 'fuse');
      solve(s, 'cabinet', 200);
      s.zoom = null;
      say(s, '☾ ≈ ✦ — the cabinet sighs open: a tin of lamp oil and a glass fuse. Both taken.');
      snd('unlock');
    } else { say(s, 'The dials resist. That is not the order of the tide.'); snd('denied'); }
    return;
  }
  if (action === 'tryDoorDials') {
    const got = s.doorDials.map((i) => SYMBOLS[i]);
    if (got.join() === DOOR_CODE.join()) {
      f.dialsOpen = true;
      solve(s, 'dials', 200);
      s.zoom = null;
      say(s, `≈ ☾ ⚓ — deep in the door, tumblers settle. Lock 3 of 3 open (${locksOpen(s)}/3).`);
      snd('unlock');
    } else { say(s, 'The dials grind and refuse. The door remembers a different ebb.'); snd('denied'); }
    return;
  }
  if (action === 'key') {
    if (arg === 'C') s.keypad = '';
    else if (s.keypad.length < 4) s.keypad += arg;
    snd('key'); return;
  }
  if (action === 'trySafe') {
    if (f.safeOpen) { s.zoom = null; return; }
    if (s.keypad === SAFE_CODE) {
      f.safeOpen = true;
      give(s, 'tideKey');
      solve(s, 'safe', 250);
      s.zoom = null;
      say(s, '0742 — high water. The safe opens on an iron tide key. Taken.');
      snd('unlock');
    } else {
      s.keypad = '';
      say(s, 'The keypad blinks red. Four digits — something the room keeps repeating.');
      snd('denied');
    }
    return;
  }
}

export function useHint(s) {
  s.hintsUsed++;
  s.score = Math.max(0, s.score - 25);
  say(s, hintFor(s), 6);
  sfx('click', s.muted);
}
