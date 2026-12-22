// Screenshot presets (?shot=play|keypad|clue|end): real game states, staged
// mid-puzzle so the dossier shows the room, inventory, locks and debrief.
export function applyShot(s, name) {
  if (!name) return false;
  s.screen = 'play';
  s.elapsed = 214;
  s.clicks = 23;
  s.score = 850;
  const f = s.flags;
  const midGame = () => {
    f.rugLifted = true; f.drawerOpen = true; f.paintingSeen = true;
    f.cabinetOpen = true; f.crankFitted = true; f.orreryTurned = true;
    f.fuseIn = true; f.bulbIn = true; f.uvSeen = true;
    s.inventory = ['brassKey', 'crank', 'note', 'oil', 'fuse', 'bulb'];
    s.selected = 'oil';
    s.clues = ['painting', 'note', 'orrery', 'uv', 'clock'];
    s.solved = ['rug', 'drawer', 'painting', 'cabinet', 'orrery', 'fuse', 'uv'];
    s.cabinetDials = [1, 2, 3];
    s.doorDials = [2, 1, 4];
    s.hover = 'chain';
    s.message = 'Violet writing over the door: “CHAIN drinks oil · PADLOCK eats iron · DIALS remember the ebb.” Select the lamp oil and use it on the chain.';
    s.messageUntil = performance.now() / 1000 + 999;
  };
  if (name === 'play') { midGame(); return true; }
  if (name === 'keypad') {
    midGame();
    f.paintingMoved = true;
    s.zoom = 'safe';
    s.keypad = '074';
    s.message = '';
    return true;
  }
  if (name === 'clue') {
    f.rugLifted = true; f.drawerOpen = true; f.paintingSeen = true;
    s.inventory = ['brassKey', 'crank', 'note'];
    s.selected = 'note';
    s.clues = ['painting', 'note'];
    s.solved = ['rug', 'drawer', 'painting'];
    s.score = 350; s.elapsed = 96; s.clicks = 9;
    s.zoom = 'painting';
    return true;
  }
  if (name === 'end') {
    midGame();
    f.paintingMoved = true; f.safeOpen = true;
    f.chainOiled = true; f.chainOpen = true; f.padlockOpen = true; f.dialsOpen = true;
    s.inventory.push('tideKey');
    s.selected = null; s.hover = null; s.message = '';
    s.clues.push('window');
    s.solved.push('safe', 'chain', 'padlock', 'dials', 'escape');
    s.screen = 'end';
    s.elapsed = 372; s.clicks = 41; s.hintsUsed = 1; s.score = 2138;
    s.endStats = { time: 372, clicks: 41, hints: 1, clues: 6, score: 2138, grade: 'A' };
    return true;
  }
  return false;
}
