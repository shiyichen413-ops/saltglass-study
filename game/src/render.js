// HUD, inventory, title/end screens and zoom panels for The Saltglass Study.
import { HOTSPOTS, ITEMS, SHORTCUTS, SYMBOLS, SYMBOL_GLYPH } from './config.js';
import { clueText, fmtTime, locksOpen, objective } from './state.js';
import { drawRoom, rr } from './room.js';

export function draw(c, s, t) {
  s.buttons = [];
  drawRoom(c, s, t);
  if (s.screen === 'title') { drawTitle(c, s); return; }
  drawHover(c, s);
  drawHud(c, s);
  drawInventory(c, s);
  drawMessage(c, s);
  if (s.zoom) drawZoom(c, s);
  if (s.screen === 'end') drawEnd(c, s);
}

function panel(c, x, y, w, h, fill = 'rgba(13,26,28,0.92)') {
  c.fillStyle = fill; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2.5; rr(c, x, y, w, h, 14); c.stroke();
}

function drawHud(c, s) {
  c.fillStyle = 'rgba(8,18,20,0.94)'; c.fillRect(0, 0, 1280, 54);
  c.fillStyle = '#c9a24d'; c.fillRect(0, 54, 1280, 2);
  c.textAlign = 'left';
  c.font = '700 21px Georgia, serif'; c.fillStyle = '#f2e3bb';
  c.fillText('THE SALTGLASS STUDY', 18, 34);
  c.font = 'italic 16px Georgia, serif'; c.fillStyle = '#bfe0d8';
  c.fillText(objective(s), 330, 34);
  c.textAlign = 'right';
  c.font = '700 19px "Courier New", monospace'; c.fillStyle = '#ffe9a8';
  c.fillText(`⏱ ${fmtTime(s.elapsed)}`, 1078, 34);
  c.font = '700 17px Georgia, serif'; c.fillStyle = '#f2e3bb';
  c.fillText(`locks ${locksOpen(s)}/3 · score ${s.score}`, 1262, 34);
  // Tide meter.
  const tide = Math.min(1, s.elapsed / 1200);
  c.fillStyle = '#1d3a3c'; rr(c, 330, 40, 420, 7, 3); c.fill();
  c.fillStyle = tide > 0.75 ? '#e05a4a' : '#4aa8c0';
  if (tide > 0.01) { rr(c, 330, 40, 420 * tide, 7, 3); c.fill(); }
}

function drawHover(c, s) {
  const id = s.hover || (s.focusIdx >= 0 ? HOTSPOTS[s.focusIdx].id : null);
  if (!id || s.zoom || s.screen !== 'play') return;
  const hs = HOTSPOTS.find((h) => h.id === id);
  if (!hs) return;
  c.strokeStyle = 'rgba(255,217,138,0.95)'; c.lineWidth = 3;
  c.setLineDash([8, 6]); rr(c, hs.x, hs.y, hs.w, hs.h, 10); c.stroke(); c.setLineDash([]);
  c.font = '700 16px Georgia, serif';
  const tw = c.measureText(hs.label).width + 24;
  const lx = Math.min(1280 - tw - 8, Math.max(8, hs.x + hs.w / 2 - tw / 2));
  const ly = Math.max(62, hs.y - 36);
  c.fillStyle = 'rgba(8,18,20,0.92)'; rr(c, lx, ly, tw, 28, 8); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 1.6; rr(c, lx, ly, tw, 28, 8); c.stroke();
  c.fillStyle = '#ffe9a8'; c.textAlign = 'center';
  c.fillText(hs.label, lx + tw / 2, ly + 20);
}

export function inventorySlots(s) {
  return s.inventory.map((item, i) => ({ item, x: 356 + i * 84, y: 650, w: 76, h: 60 }));
}

function drawInventory(c, s) {
  c.fillStyle = 'rgba(8,18,20,0.94)'; c.fillRect(0, 640, 1280, 80);
  c.fillStyle = '#c9a24d'; c.fillRect(0, 640, 1280, 2);
  c.textAlign = 'left';
  c.font = '700 15px Georgia, serif'; c.fillStyle = '#f2e3bb';
  c.fillText('INVENTORY', 18, 668);
  c.font = '12px Georgia, serif'; c.fillStyle = '#9fc4ba';
  c.fillText(s.selected ? `selected: ${ITEMS[s.selected].name}` : 'click an item to select it', 18, 690);
  if (s.inventory.length === 0) {
    c.font = 'italic 15px Georgia, serif'; c.fillStyle = '#7a9a94';
    c.fillText('— empty pockets. Search the room. —', 356, 686);
  }
  inventorySlots(s).forEach(({ item, x, y, w, h }, i) => {
    const sel = s.selected === item;
    c.fillStyle = sel ? '#3d3220' : '#16281f'; rr(c, x, y, w, h, 10); c.fill();
    c.strokeStyle = sel ? '#ffd98a' : '#4a6a62'; c.lineWidth = sel ? 3.4 : 1.8;
    rr(c, x, y, w, h, 10); c.stroke();
    drawItemIcon(c, item, x + w / 2, y + 24);
    c.font = '700 10.5px Georgia, serif'; c.textAlign = 'center';
    c.fillStyle = sel ? '#ffe9a8' : '#cfd8dc';
    const name = ITEMS[item].name.replace(' desk', '').replace(' tide', '').replace('Orrery ', '');
    c.fillText(name, x + w / 2, y + 52);
    c.font = '700 11px "Courier New", monospace'; c.fillStyle = '#9fc4ba'; c.textAlign = 'left';
    c.fillText(String(i + 1), x + 6, y + 15);
  });
  c.textAlign = 'right';
  c.font = '13px Georgia, serif'; c.fillStyle = '#9fc4ba';
  const lines = SHORTCUTS.split('·').map((p) => p.trim());
  c.fillText(lines.slice(0, 4).join(' · '), 1262, 668);
  c.fillText(lines.slice(4).join(' · '), 1262, 690);
}

export function drawItemIcon(c, item, cx, cy) {
  c.save(); c.translate(cx, cy);
  c.lineCap = 'round';
  if (item === 'brassKey' || item === 'tideKey') {
    c.strokeStyle = item === 'brassKey' ? '#ffd98a' : '#b8c4cc'; c.lineWidth = 4;
    c.beginPath(); c.arc(-10, 0, 8, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-3, 0); c.lineTo(18, 0); c.stroke();
    c.beginPath(); c.moveTo(12, 0); c.lineTo(12, 8); c.moveTo(18, 0); c.lineTo(18, 10); c.stroke();
  } else if (item === 'crank') {
    c.strokeStyle = '#c9a24d'; c.lineWidth = 4.4;
    c.beginPath(); c.moveTo(-16, 8); c.lineTo(2, 8); c.lineTo(2, -8); c.lineTo(16, -8); c.stroke();
    c.fillStyle = '#5a3d22'; c.beginPath(); c.arc(18, -8, 5.4, 0, 7); c.fill();
  } else if (item === 'note') {
    c.fillStyle = '#e8dcc0'; rr(c, -14, -13, 28, 26, 3); c.fill();
    c.strokeStyle = '#8a7a5c'; c.lineWidth = 1.8;
    [-6, 0, 6].forEach((dy) => { c.beginPath(); c.moveTo(-9, dy); c.lineTo(9, dy); c.stroke(); });
  } else if (item === 'oil') {
    c.fillStyle = '#7a8a4a'; rr(c, -10, -8, 20, 22, 4); c.fill();
    c.fillStyle = '#4a5a2e'; c.fillRect(-4, -15, 8, 8);
    c.fillStyle = '#ffe9a8'; c.font = '700 12px Georgia, serif'; c.textAlign = 'center';
    c.fillText('oil', 0, 8);
  } else if (item === 'fuse') {
    c.fillStyle = 'rgba(200,230,240,0.85)'; rr(c, -16, -7, 32, 14, 7); c.fill();
    c.strokeStyle = '#c97b3d'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-12, 0); c.lineTo(12, 0); c.stroke();
    c.fillStyle = '#9aa4ab'; c.fillRect(-19, -8, 6, 16); c.fillRect(13, -8, 6, 16);
  } else if (item === 'bulb') {
    c.fillStyle = '#b07aff'; c.shadowColor = '#b07aff'; c.shadowBlur = 12;
    c.beginPath(); c.arc(0, -3, 12, 0, 7); c.fill(); c.shadowBlur = 0;
    c.fillStyle = '#9aa4ab'; c.fillRect(-5, 8, 10, 7);
  }
  c.restore();
}

function drawMessage(c, s) {
  if (!s.message || performance.now() / 1000 > s.messageUntil) return;
  c.font = '17px Georgia, serif';
  const words = s.message.split(' ');
  const lines = [];
  let line = '';
  words.forEach((w) => {
    if (c.measureText(`${line} ${w}`).width > 880 && line) { lines.push(line); line = w; }
    else line = line ? `${line} ${w}` : w;
  });
  if (line) lines.push(line);
  const h = 26 + lines.length * 23;
  panel(c, 170, 632 - h, 940, h, 'rgba(10,22,24,0.94)');
  c.fillStyle = '#f2e9d2'; c.textAlign = 'center';
  lines.forEach((l, i) => c.fillText(l, 640, 632 - h + 34 + i * 23));
}

function button(c, s, x, y, w, h, label, action, arg = '', accent = false) {
  c.fillStyle = accent ? '#7a5a22' : '#1d3a3c'; rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = accent ? '#ffd98a' : '#c9a24d'; c.lineWidth = 2; rr(c, x, y, w, h, 10); c.stroke();
  c.font = '700 17px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#ffe9a8';
  c.fillText(label, x + w / 2, y + h / 2 + 6);
  s.buttons.push({ x, y, w, h, action, arg });
}

function drawZoom(c, s) {
  c.fillStyle = 'rgba(4,10,12,0.62)'; c.fillRect(0, 54, 1280, 586);
  if (s.zoom === 'painting') zoomPainting(c, s);
  else if (s.zoom === 'cabinet') zoomDials(c, s, 'cabinet', 'THE SYMBOL CABINET', 'Set the order of the tide, then open.');
  else if (s.zoom === 'doordials') zoomDials(c, s, 'door', 'THE DOOR DIALS', 'The door remembers the ebb. Three glyphs.');
  else if (s.zoom === 'safe') zoomSafe(c, s);
  else if (s.zoom === 'journal') zoomJournal(c, s);
  else if (s.zoom === 'help') zoomHelp(c, s);
  else if (s.zoom === 'item') zoomItem(c, s);
}

function zoomPainting(c, s) {
  panel(c, 290, 110, 700, 470);
  c.textAlign = 'center';
  c.font = '700 26px Georgia, serif'; c.fillStyle = '#f2e3bb';
  c.fillText('THE TIDE CHART', 640, 158);
  c.fillStyle = '#e8dcc0'; rr(c, 360, 182, 560, 270, 6); c.fill();
  c.strokeStyle = '#2e5a6e'; c.lineWidth = 4;
  c.beginPath();
  for (let px = 0; px <= 500; px += 5) {
    const py = 320 - Math.sin(px / 500 * Math.PI * 2) * 62;
    px === 0 ? c.moveTo(390 + px, py) : c.lineTo(390 + px, py);
  }
  c.stroke();
  c.fillStyle = '#7a3b2e'; c.beginPath(); c.arc(500, 258, 8, 0, 7); c.fill();
  c.font = '700 34px Georgia, serif'; c.textAlign = 'left';
  c.fillText('7:42', 522, 252);
  c.font = '17px Georgia, serif'; c.fillStyle = '#5a4632';
  c.fillText('HIGH WATER — the study seals', 522, 280);
  c.font = '30px Georgia, serif'; c.fillStyle = '#33506e';
  ['○', '◐', '●', '◑', '○'].forEach((m, i) => c.fillText(m, 400 + i * 104, 228));
  c.font = '700 52px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#263f4a';
  c.fillText('☾    ≈    ✦', 640, 424);
  c.strokeStyle = 'rgba(122,59,46,0.8)'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(640, 406, 150, 38, 0, 0, 7); c.stroke();
  c.font = 'italic 17px Georgia, serif'; c.fillStyle = '#bfe0d8';
  c.fillText('A clue in plain sight, circled in red by the last archivist.', 640, 492);
  c.fillText('Click the painting again later — it may swing aside.', 640, 518);
  button(c, s, 560, 532, 160, 38, 'STEP BACK', 'close', '', true);
}

function zoomDials(c, s, which, title, sub) {
  panel(c, 340, 130, 600, 430);
  c.textAlign = 'center';
  c.font = '700 27px Georgia, serif'; c.fillStyle = '#f2e3bb';
  c.fillText(title, 640, 182);
  c.font = 'italic 17px Georgia, serif'; c.fillStyle = '#bfe0d8';
  c.fillText(sub, 640, 212);
  const dials = which === 'cabinet' ? s.cabinetDials : s.doorDials;
  dials.forEach((d, i) => {
    const cx = 490 + i * 150, cy = 330;
    c.fillStyle = '#0f1c1a'; c.beginPath(); c.arc(cx, cy, 62, 0, 7); c.fill();
    c.strokeStyle = '#c9a24d'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, 62, 0, 7); c.stroke();
    c.fillStyle = '#ffe9a8'; c.font = '700 58px Georgia, serif';
    c.fillText(SYMBOL_GLYPH[SYMBOLS[d]], cx, cy + 21);
    c.font = '700 15px Georgia, serif'; c.fillStyle = '#9fc4ba';
    c.fillText(SYMBOLS[d].toUpperCase(), cx, cy + 92);
    s.buttons.push({ x: cx - 62, y: cy - 62, w: 124, h: 124, action: 'dial', arg: `${which}:${i}` });
  });
  c.font = '15px Georgia, serif'; c.fillStyle = '#9fc4ba';
  c.fillText('click a dial to turn it  ·  sun ☀  moon ☾  wave ≈  star ✦  anchor ⚓', 640, 452);
  button(c, s, 440, 478, 180, 44, which === 'cabinet' ? 'OPEN' : 'SET DIALS',
    which === 'cabinet' ? 'tryCabinet' : 'tryDoorDials', '', true);
  button(c, s, 650, 478, 180, 44, 'STEP BACK', 'close');
}

function zoomSafe(c, s) {
  panel(c, 390, 100, 500, 500);
  c.textAlign = 'center';
  c.font = '700 27px Georgia, serif'; c.fillStyle = '#f2e3bb';
  c.fillText(s.flags.safeOpen ? 'THE SAFE — OPEN' : 'THE KEYPAD SAFE', 640, 150);
  c.font = 'italic 16px Georgia, serif'; c.fillStyle = '#bfe0d8';
  c.fillText(s.flags.safeOpen ? 'The iron tide key is yours.' : 'Four digits. The room keeps repeating them.', 640, 178);
  c.fillStyle = '#0a1418'; rr(c, 490, 200, 300, 58, 10); c.fill();
  c.strokeStyle = '#4a6a62'; c.lineWidth = 2; rr(c, 490, 200, 300, 58, 10); c.stroke();
  c.font = '700 38px "Courier New", monospace'; c.fillStyle = '#7ee2a8';
  const shown = (s.flags.safeOpen ? '0742' : s.keypad.padEnd(4, '•')).split('').join(' ');
  c.fillText(shown, 640, 242);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((k, i) => {
    const x = 500 + (i % 3) * 100, y = 282 + Math.floor(i / 3) * 62;
    button(c, s, x, y, 80, 50, k, 'key', k === '⌫' ? 'C' : k);
  });
  button(c, s, 470, 540, 170, 44, 'ENTER', 'trySafe', '', true);
  button(c, s, 660, 540, 170, 44, 'STEP BACK', 'close');
}

function zoomJournal(c, s) {
  panel(c, 290, 100, 700, 500);
  c.textAlign = 'center';
  c.font = '700 27px Georgia, serif'; c.fillStyle = '#f2e3bb';
  c.fillText('CLUE JOURNAL  (J)', 640, 150);
  c.textAlign = 'left';
  if (s.clues.length === 0) {
    c.font = 'italic 18px Georgia, serif'; c.fillStyle = '#bfe0d8';
    c.fillText('Nothing noted yet. Examine the painting, the clock, the window…', 350, 210);
  }
  s.clues.forEach((id, i) => {
    c.font = '700 17px Georgia, serif'; c.fillStyle = '#ffd98a';
    c.fillText(`${i + 1}.`, 350, 204 + i * 58);
    c.font = '16.5px Georgia, serif'; c.fillStyle = '#f2e9d2';
    wrap(c, clueText(id), 384, 204 + i * 58, 540, 22, 2);
  });
  c.font = 'italic 15px Georgia, serif'; c.fillStyle = '#9fc4ba'; c.textAlign = 'center';
  c.fillText(`clues found ${s.clues.length}/6 · puzzles solved ${s.solved.length} · hints used ${s.hintsUsed}`, 640, 540);
  button(c, s, 560, 552, 160, 38, 'CLOSE', 'close', '', true);
}

function zoomHelp(c, s) {
  panel(c, 315, 110, 650, 480);
  c.textAlign = 'center';
  c.font = '700 27px Georgia, serif'; c.fillStyle = '#f2e3bb';
  c.fillText('HOW TO ESCAPE', 640, 160);
  const rows = [
    ['Click', 'inspect / use a hotspot or dial'],
    ['1 – 7', 'select an inventory item'],
    ['E', 'examine the selected item'],
    ['J', 'clue journal'],
    ['H', 'hint (−25 score)'],
    ['Tab / Enter', 'cycle hotspots / use focused'],
    ['M · R', 'sound on/off · restart'],
    ['Esc', 'close panel'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 208 + i * 40;
    c.font = '700 18px "Courier New", monospace'; c.fillStyle = '#ffd98a'; c.textAlign = 'right';
    c.fillText(k, 560, y);
    c.font = '17px Georgia, serif'; c.fillStyle = '#f2e9d2'; c.textAlign = 'left';
    c.fillText(v, 590, y);
  });
  c.textAlign = 'center'; c.font = 'italic 16px Georgia, serif'; c.fillStyle = '#bfe0d8';
  c.fillText('Three locks seal the door: chain, padlock, dials. The tide is rising.', 640, 540);
  button(c, s, 560, 552, 160, 38, 'CLOSE', 'close', '', true);
}

function zoomItem(c, s) {
  const item = s.zoomItem;
  if (!item) return;
  panel(c, 365, 170, 550, 360);
  c.textAlign = 'center';
  drawItemIcon(c, item, 640, 262);
  c.font = '700 26px Georgia, serif'; c.fillStyle = '#f2e3bb';
  c.fillText(ITEMS[item].name.toUpperCase(), 640, 340);
  c.font = '17px Georgia, serif'; c.fillStyle = '#f2e9d2';
  wrap(c, ITEMS[item].blurb, 640, 382, 460, 25, 3, true);
  button(c, s, 560, 472, 160, 38, 'CLOSE', 'close', '', true);
}

function wrap(c, text, x, y, maxW, lh, maxLines, center = false) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  words.forEach((w) => {
    if (c.measureText(`${line} ${w}`).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? `${line} ${w}` : w;
  });
  if (line) lines.push(line);
  const prev = c.textAlign;
  if (center) c.textAlign = 'center';
  lines.slice(0, maxLines).forEach((l, i) => c.fillText(l, x, y + i * lh));
  c.textAlign = prev;
}

function drawTitle(c, s) {
  c.fillStyle = 'rgba(5,13,16,0.55)'; c.fillRect(0, 0, 1280, 720);
  panel(c, 265, 118, 750, 470, 'rgba(10,24,26,0.94)');
  c.textAlign = 'center';
  c.font = '700 54px Georgia, serif'; c.fillStyle = '#f2e3bb';
  c.fillText('THE SALTGLASS STUDY', 640, 208);
  c.font = 'italic 20px Georgia, serif'; c.fillStyle = '#bfe0d8';
  c.fillText('an escape room in one frame', 640, 242);
  c.font = '18px Georgia, serif'; c.fillStyle = '#f2e9d2';
  wrap(c, 'The storm surge has sealed the tidal observatory study. Three locks hold the door — a rusted chain, an iron padlock, and a ring of symbol dials. Every clue you need is hidden in plain sight.', 640, 292, 620, 27, 3, true);
  const feats = ['🔍 12-step puzzle chain', '🎒 7-item inventory', '🔐 keypad safe + 2 dial locks', '📓 clue journal & hints'];
  c.font = '700 16px Georgia, serif'; c.fillStyle = '#ffd98a';
  feats.forEach((f, i) => c.fillText(f, 445 + (i % 2) * 390, 402 + Math.floor(i / 2) * 34));
  button(c, s, 490, 478, 300, 56, '▶  BEGIN — CLICK OR ENTER', 'start', '', true);
  c.font = '14px Georgia, serif'; c.fillStyle = '#9fc4ba';
  c.fillText(SHORTCUTS, 640, 566);
}

function drawEnd(c, s) {
  const st = s.endStats || { time: s.elapsed, clicks: s.clicks, hints: s.hintsUsed, clues: s.clues.length, score: s.score, grade: 'B' };
  c.fillStyle = 'rgba(5,13,16,0.5)'; c.fillRect(0, 54, 1280, 586);
  panel(c, 300, 92, 680, 520, 'rgba(10,24,26,0.95)');
  c.textAlign = 'center';
  c.font = '700 44px Georgia, serif'; c.fillStyle = '#ffe9a8';
  c.fillText('🌊 YOU ESCAPED 🌊', 640, 158);
  c.font = 'italic 18px Georgia, serif'; c.fillStyle = '#bfe0d8';
  c.fillText('Chain, padlock and dials — all open before the tide bell.', 640, 190);
  c.font = '700 84px Georgia, serif'; c.fillStyle = '#ffd98a';
  c.fillText(st.grade, 640, 292);
  c.font = '700 15px Georgia, serif'; c.fillStyle = '#9fc4ba';
  c.fillText('ARCHIVIST GRADE', 640, 318);
  const rows = [
    ['Escape time', fmtTime(st.time)],
    ['Final score', String(st.score)],
    ['Clicks', String(st.clicks)],
    ['Hints used', String(st.hints)],
    ['Clues found', `${st.clues} / 6`],
    ['Puzzles solved', `${s.solved.length} / 12`],
    ['Locks opened', '3 / 3 ✓✓✓'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 356 + i * 31;
    c.font = '17px Georgia, serif'; c.fillStyle = '#bfe0d8'; c.textAlign = 'right';
    c.fillText(k, 620, y);
    c.font = '700 18px "Courier New", monospace'; c.fillStyle = '#ffe9a8'; c.textAlign = 'left';
    c.fillText(v, 650, y);
  });
  // Restart button inside panel bounds.
  const bx = 500, by = 560;
  c.fillStyle = '#7a5a22'; rr(c, bx, by, 280, 40, 10); c.fill();
  c.strokeStyle = '#ffd98a'; c.lineWidth = 2; rr(c, bx, by, 280, 40, 10); c.stroke();
  c.font = '700 17px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#ffe9a8';
  c.fillText('↻ PLAY AGAIN (R)', 640, by + 26);
  s.buttons.push({ x: bx, y: by, w: 280, h: 40, action: 'restart', arg: '' });
}
