// The Saltglass Study — shared constants, items, clues and hotspot layout.
export const W = 1280;
export const H = 720;

export const SYMBOLS = ['sun', 'moon', 'wave', 'star', 'anchor'];
export const SYMBOL_GLYPH = { sun: '☀', moon: '☾', wave: '≈', star: '✦', anchor: '⚓' };
export const CABINET_CODE = ['moon', 'wave', 'star'];
export const DOOR_CODE = ['wave', 'moon', 'anchor'];
export const SAFE_CODE = '0742';

export const ITEMS = {
  brassKey: { name: 'Brass desk key', blurb: 'A small brass key, still warm from under the rug. Its bow is stamped with a wave.' },
  crank: { name: 'Orrery crank', blurb: 'A folding crank handle. The square socket matches the brass orrery on the desk.' },
  note: { name: 'Torn tide note', blurb: '“…the cabinet keeps the order of the tide: first the MOON rises…” The rest is torn away.' },
  oil: { name: 'Lamp oil', blurb: 'A tin of pale lamp oil. Good for lamps — and for anything rusted shut.' },
  fuse: { name: 'Glass fuse', blurb: 'A fat glass fuse with a copper ribbon inside. The wall fuse box is missing exactly this.' },
  bulb: { name: 'Violet bulb', blurb: 'A deep-violet bulb from the orrery globe. Archivists use these to read faded ink.' },
  tideKey: { name: 'Iron tide key', blurb: 'Heavy iron, teeth like a breaking wave. It must fit the door padlock.' },
};

export const CLUES = {
  painting: 'Tide chart: high water 7:42. Under the moons, three glyphs in a row — ☾ ≈ ✦.',
  note: 'Torn note: “the cabinet keeps the order of the tide: first the MOON rises…”',
  orrery: 'Orrery plate, revealed by cranking: ≈ ☾ ⚓ — “the door remembers the ebb.”',
  uv: 'Violet writing over the door: “CHAIN drinks oil · PADLOCK eats iron · DIALS remember the ebb.”',
  clock: 'The wall clock stopped at 7:42 — the minute the storm sealed the study.',
  window: 'Lighthouse flashes through the rain: two long, one short. The harbour is still out there.',
};

// Room hotspots: id, rect, label shown on hover. Door sub-locks come last so
// they win hit-testing over the door slab itself.
export const HOTSPOTS = [
  { id: 'window', x: 44, y: 92, w: 188, h: 272, label: 'Storm window' },
  { id: 'shelf', x: 252, y: 112, w: 178, h: 322, label: 'Archive shelves' },
  { id: 'painting', x: 456, y: 96, w: 196, h: 168, label: 'Tide chart painting' },
  { id: 'clock', x: 678, y: 92, w: 72, h: 214, label: 'Wall clock' },
  { id: 'cabinet', x: 772, y: 182, w: 130, h: 292, label: 'Symbol cabinet' },
  { id: 'fusebox', x: 910, y: 252, w: 46, h: 92, label: 'Fuse box' },
  { id: 'plant', x: 118, y: 452, w: 92, h: 148, label: 'Salt fern' },
  { id: 'lamp', x: 404, y: 356, w: 76, h: 104, label: 'Desk lamp' },
  { id: 'drawer', x: 486, y: 470, w: 150, h: 74, label: 'Desk drawer' },
  { id: 'orrery', x: 648, y: 344, w: 112, h: 128, label: 'Brass orrery' },
  { id: 'rug', x: 300, y: 580, w: 520, h: 58, label: 'Woven rug' },
  { id: 'door', x: 962, y: 82, w: 192, h: 520, label: 'Sealed door' },
  { id: 'chain', x: 962, y: 252, w: 192, h: 54, label: 'Rusted chain bolt' },
  { id: 'padlock', x: 1028, y: 372, w: 64, h: 76, label: 'Iron padlock' },
  { id: 'doordials', x: 1000, y: 468, w: 118, h: 62, label: 'Door dials' },
];

export const SHORTCUTS = 'Click inspect/use · 1–7 select item · E examine · J journal · H hint · Tab next hotspot · Enter use · M sound · R restart';
