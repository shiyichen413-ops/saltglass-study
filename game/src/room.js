// Room rendering: the whole Saltglass Study in one frame, drawn with canvas paths.
import { SYMBOL_GLYPH } from './config.js';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
export { rr };

function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
}

// Deterministic pseudo-random for books / rain so frames are stable.
function rnd(seed) {
  let v = seed;
  return () => { v = (v * 16807) % 2147483647; return v / 2147483647; };
}

export function drawRoom(c, s, t) {
  const f = s.flags;
  // Back wall: deep teal panelling, darker at the edges.
  c.fillStyle = grad(c, 0, 54, 0, 586, [[0, '#274b4a'], [0.55, '#1d3a3c'], [1, '#14292c']]);
  c.fillRect(0, 54, 1280, 586);
  c.strokeStyle = 'rgba(0,0,0,0.25)';
  c.lineWidth = 2;
  for (let x = 0; x <= 1280; x += 160) { c.beginPath(); c.moveTo(x, 54); c.lineTo(x, 640); c.stroke(); }
  c.fillStyle = 'rgba(255,214,150,0.05)';
  c.fillRect(0, 54, 1280, 10);
  // Wainscot line.
  c.fillStyle = '#10201f'; c.fillRect(0, 452, 1280, 8);
  // Floor: perspective planks.
  c.fillStyle = grad(c, 0, 460, 0, 180, [[0, '#4a3421'], [1, '#2b1d12']]);
  c.beginPath(); c.moveTo(0, 640); c.lineTo(0, 470); c.lineTo(1280, 470); c.lineTo(1280, 640); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    c.beginPath(); c.moveTo(640 + i * 62, 470); c.lineTo(640 + i * 130, 640); c.stroke();
  }
  for (let y = 492; y < 640; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke(); }

  drawWindow(c, t);
  drawShelf(c);
  drawPainting(c, s);
  drawClock(c, s, t);
  drawCabinet(c, s);
  drawFuseBox(c, s);
  drawPlant(c, t);
  drawDesk(c, s, t);
  drawRug(c, s);
  drawDoor(c, s, t);

  // Violet wash + hidden writing once the bulb is lit.
  if (f.uvSeen) {
    c.fillStyle = 'rgba(122,72,220,0.13)';
    c.fillRect(0, 54, 1280, 586);
    c.save();
    c.translate(1058, 140);
    c.rotate(-0.02);
    c.font = '700 17px Georgia, serif';
    c.textAlign = 'center';
    c.fillStyle = 'rgba(216,180,255,0.95)';
    c.shadowColor = '#b07aff'; c.shadowBlur = 12;
    c.fillText('CHAIN drinks oil', 0, 0);
    c.fillText('PADLOCK eats iron', 0, 24);
    c.fillText('DIALS remember the ebb', 0, 48);
    c.restore();
  }
  // Warm lamp glow.
  const glow = c.createRadialGradient(440, 400, 20, 440, 400, 420);
  glow.addColorStop(0, f.uvSeen ? 'rgba(170,120,255,0.20)' : 'rgba(255,196,110,0.20)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = glow; c.fillRect(0, 54, 1280, 586);
  // Vignette.
  const vg = c.createRadialGradient(640, 340, 380, 640, 340, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.42)');
  c.fillStyle = vg; c.fillRect(0, 54, 1280, 586);
}

function drawWindow(c, t) {
  const x = 52, y = 100, w = 172, h = 256;
  c.fillStyle = '#0a1c26'; rr(c, x, y, w, h, 70); c.fill();
  c.save(); rr(c, x, y, w, h, 70); c.clip();
  c.fillStyle = grad(c, x, y, 0, h, [[0, '#12303f'], [0.7, '#0d2436'], [1, '#081826']]);
  c.fillRect(x, y, w, h);
  // Sea + waves.
  c.fillStyle = '#0e2c3a'; c.fillRect(x, y + h - 62, w, 62);
  c.strokeStyle = 'rgba(160,220,235,0.5)'; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + h - 52 + i * 14 + Math.sin(px / 18 + t * 2 + i) * 3;
      px === 0 ? c.moveTo(x + px, py) : c.lineTo(x + px, py);
    }
    c.stroke();
  }
  // Lighthouse + sweeping beam.
  c.fillStyle = '#d8cfc0';
  c.beginPath(); c.moveTo(x + 128, y + h - 58); c.lineTo(x + 136, y + 108); c.lineTo(x + 148, y + 108); c.lineTo(x + 156, y + h - 58); c.closePath(); c.fill();
  c.fillStyle = '#b4452f'; c.fillRect(x + 133, y + 140, 18, 16); c.fillRect(x + 130, y + 182, 24, 16);
  const sweep = Math.sin(t * 0.55) * 0.5;
  const beam = c.createLinearGradient(x + 142, y + 100, x + 142 + Math.sin(sweep) * 220, y + 100 + Math.cos(sweep) * 60);
  beam.addColorStop(0, 'rgba(255,236,170,0.55)'); beam.addColorStop(1, 'rgba(255,236,170,0)');
  c.fillStyle = beam;
  c.beginPath(); c.moveTo(x + 142, y + 100);
  c.lineTo(x + 142 + Math.sin(sweep - 0.16) * 240, y + 60 + Math.cos(sweep) * 90);
  c.lineTo(x + 142 + Math.sin(sweep + 0.16) * 240, y + 150 + Math.cos(sweep) * 90);
  c.closePath(); c.fill();
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x + 142, y + 100, 7, 0, 7); c.fill();
  // Rain streaks.
  const r = rnd(77);
  c.strokeStyle = 'rgba(190,225,240,0.4)'; c.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) {
    const rx = x + r() * w;
    const ry = y + ((r() * h + t * 260) % h);
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 13); c.stroke();
  }
  c.restore();
  c.strokeStyle = '#5a4028'; c.lineWidth = 9; rr(c, x, y, w, h, 70); c.stroke();
  c.strokeStyle = '#4a3421'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + w / 2, y + 4); c.lineTo(x + w / 2, y + h - 4); c.stroke();
  c.beginPath(); c.moveTo(x + 4, y + h / 2); c.lineTo(x + w - 4, y + h / 2); c.stroke();
  c.fillStyle = '#3c2a18'; c.fillRect(x - 8, y + h, w + 16, 12);
}

function drawShelf(c) {
  const x = 258, y = 118, w = 166, h = 316;
  c.fillStyle = '#3a2817'; rr(c, x, y, w, h, 6); c.fill();
  c.fillStyle = '#2a1c0f'; c.fillRect(x + 10, y + 10, w - 20, h - 20);
  const r = rnd(1234);
  const palette = ['#7a3b2e', '#2e5a5e', '#8a6a2f', '#4a3b63', '#5e2e3b', '#2f5e3a', '#946b4a', '#33506e'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 18 + shelf * 76;
    let bx = x + 16;
    while (bx < x + w - 30) {
      const bw = 12 + r() * 14;
      const bh = 46 + r() * 16;
      c.fillStyle = palette[Math.floor(r() * palette.length)];
      c.fillRect(bx, sy + 62 - bh, bw, bh);
      c.fillStyle = 'rgba(255,225,170,0.55)';
      c.fillRect(bx + 2, sy + 62 - bh + 6, bw - 4, 3);
      c.fillRect(bx + 2, sy + 62 - bh + 13, bw - 4, 2);
      bx += bw + 2;
      if (r() < 0.12) bx += 14;
    }
    c.fillStyle = '#4a3421'; c.fillRect(x + 8, sy + 62, w - 16, 8);
  }
  // A brass telescope resting on top shelf edge.
  c.save(); c.translate(x + 118, y + 8); c.rotate(-0.32);
  c.fillStyle = '#c9a24d'; c.fillRect(0, -5, 62, 10);
  c.fillStyle = '#8a6a2f'; c.fillRect(44, -7, 18, 14);
  c.restore();
}

function drawPainting(c, s) {
  const f = s.flags;
  const x = 462, y = 102, w = 184, h = 156;
  if (f.paintingMoved) {
    // Safe revealed behind, painting swung to the side.
    c.fillStyle = '#23282c'; rr(c, x + 26, y + 14, 132, 128, 8); c.fill();
    c.strokeStyle = '#4b545c'; c.lineWidth = 4; rr(c, x + 26, y + 14, 132, 128, 8); c.stroke();
    c.fillStyle = f.safeOpen ? '#10181c' : '#2e353b';
    rr(c, x + 40, y + 28, 104, 100, 6); c.fill();
    if (f.safeOpen) {
      c.strokeStyle = '#c9a24d'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(x + 144, y + 28); c.lineTo(x + 168, y + 44); c.lineTo(x + 168, y + 116); c.lineTo(x + 144, y + 128); c.stroke();
      c.fillStyle = '#ffe9a8'; c.font = '700 15px Georgia, serif'; c.textAlign = 'center';
      c.fillText('empty', x + 92, y + 82);
    } else {
      c.fillStyle = '#7ee2a8'; c.font = '700 20px "Courier New", monospace'; c.textAlign = 'center';
      c.fillText('• • • •', x + 92, y + 62);
      c.fillStyle = '#cfd8dc';
      for (let r2 = 0; r2 < 3; r2++) for (let col = 0; col < 3; col++) {
        rr(c, x + 62 + col * 22, y + 76 + r2 * 18, 16, 13, 3); c.fill();
      }
    }
    c.save(); c.translate(x - 6, y + h / 2); c.rotate(0.5); c.scale(0.55, 1);
    paintingFace(c, -w / 2, -h / 2, w, h);
    c.restore();
    return;
  }
  paintingFace(c, x, y, w, h);
}

function paintingFace(c, x, y, w, h) {
  c.fillStyle = '#8a6a2f'; rr(c, x - 7, y - 7, w + 14, h + 14, 6); c.fill();
  c.fillStyle = '#c9a24d'; rr(c, x - 3, y - 3, w + 6, h + 6, 4); c.fill();
  c.fillStyle = grad(c, x, y, 0, h, [[0, '#e8dcc0'], [1, '#d9c69c']]);
  c.fillRect(x, y, w, h);
  // Tide curve + moons.
  c.strokeStyle = '#2e5a6e'; c.lineWidth = 3;
  c.beginPath();
  for (let px = 0; px <= w - 24; px += 4) {
    const py = y + 74 - Math.sin(px / (w - 24) * Math.PI * 2) * 30;
    px === 0 ? c.moveTo(x + 12 + px, py) : c.lineTo(x + 12 + px, py);
  }
  c.stroke();
  c.fillStyle = '#7a3b2e';
  c.beginPath(); c.arc(x + 52, y + 44, 5, 0, 7); c.fill();
  c.font = '700 19px Georgia, serif'; c.textAlign = 'left';
  c.fillText('7:42', x + 64, y + 38);
  c.font = '13px Georgia, serif'; c.fillStyle = '#5a4632';
  c.fillText('HIGH WATER', x + 64, y + 56);
  const moons = ['○', '◐', '●', '◑', '○'];
  c.font = '20px Georgia, serif'; c.fillStyle = '#33506e';
  moons.forEach((m, i) => c.fillText(m, x + 20 + i * 34, y + 28));
  // The clue in plain sight: three glyphs.
  c.font = '700 30px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#263f4a';
  c.fillText('☾   ≈   ✦', x + w / 2, y + h - 22);
  c.strokeStyle = 'rgba(122,59,46,0.7)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(x + w / 2, y + h - 32, 66, 22, 0, 0, 7); c.stroke();
}

function drawClock(c, s, t) {
  const x = 686, y = 98, w = 56;
  c.fillStyle = '#3a2817'; rr(c, x, y, w, 208, 24); c.fill();
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 3; rr(c, x, y, w, 208, 24); c.stroke();
  c.fillStyle = '#efe3c8'; c.beginPath(); c.arc(x + w / 2, y + 44, 24, 0, 7); c.fill();
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 3; c.beginPath(); c.arc(x + w / 2, y + 44, 24, 0, 7); c.stroke();
  // Hands stopped at 7:42.
  const cx = x + w / 2, cy = y + 44;
  const hand = (angle, len, width) => {
    c.strokeStyle = '#26303a'; c.lineWidth = width; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy);
    c.lineTo(cx + Math.sin(angle) * len, cy - Math.cos(angle) * len); c.stroke();
  };
  hand(((7 + 42 / 60) / 12) * Math.PI * 2, 13, 4);
  hand((42 / 60) * Math.PI * 2, 19, 3);
  c.fillStyle = '#26303a'; c.beginPath(); c.arc(cx, cy, 3, 0, 7); c.fill();
  c.font = '700 11px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#5a4632';
  c.fillText('7:42', cx, cy + 40);
  // Pendulum, still.
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx, y + 92); c.lineTo(cx + 8, y + 168); c.stroke();
  c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(cx + 9, y + 176, 11, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.10)'; rr(c, x + 8, y + 86, w - 16, 104, 10); c.fill();
}

function drawCabinet(c, s) {
  const f = s.flags;
  const x = 778, y = 188, w = 118, h = 286;
  c.fillStyle = '#2e4a44'; rr(c, x, y, w, h, 8); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; rr(c, x, y, w, h, 8); c.stroke();
  c.fillStyle = '#24403a'; rr(c, x + 10, y + 10, w - 20, h - 20, 6); c.fill();
  if (f.cabinetOpen) {
    c.fillStyle = '#0f1c1a'; rr(c, x + 16, y + 16, w - 32, h - 32, 5); c.fill();
    c.fillStyle = '#4a6a62'; c.fillRect(x + 16, y + 150, w - 32, 6);
    c.font = 'italic 14px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#9fc4ba';
    c.fillText('oil & fuse', x + w / 2, y + 110);
    c.fillText('were here', x + w / 2, y + 132);
    // Door swung open.
    c.save(); c.translate(x + w, y); c.transform(0.42, 0.1, 0, 1, 0, 0);
    c.fillStyle = '#356055'; rr(c, 0, 0, w, h, 8); c.fill();
    c.restore();
    return;
  }
  c.font = '700 15px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#e8d9ae';
  c.fillText('TIDE ORDER', x + w / 2, y + 42);
  // Three symbol dials.
  for (let i = 0; i < 3; i++) {
    const cy = y + 92 + i * 62;
    c.fillStyle = '#16281f'; c.beginPath(); c.arc(x + w / 2, cy, 26, 0, 7); c.fill();
    c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.beginPath(); c.arc(x + w / 2, cy, 26, 0, 7); c.stroke();
    c.fillStyle = '#ffe9a8'; c.font = '700 28px Georgia, serif';
    c.fillText(SYMBOL_GLYPH[['sun', 'moon', 'wave', 'star', 'anchor'][s.cabinetDials[i]]], x + w / 2, cy + 10);
  }
  c.font = '12px Georgia, serif'; c.fillStyle = '#9fc4ba';
  c.fillText('click to turn dials', x + w / 2, y + h - 18);
}

function drawFuseBox(c, s) {
  const f = s.flags;
  const x = 914, y = 258, w = 38, h = 80;
  c.fillStyle = '#3c444a'; rr(c, x, y, w, h, 5); c.fill();
  c.strokeStyle = '#79828a'; c.lineWidth = 2; rr(c, x, y, w, h, 5); c.stroke();
  c.fillStyle = f.fuseIn ? '#7ee2a8' : '#e05a4a';
  c.beginPath(); c.arc(x + w / 2, y + 16, 6, 0, 7); c.fill();
  if (f.fuseIn) { c.shadowColor = '#7ee2a8'; c.shadowBlur = 10; c.beginPath(); c.arc(x + w / 2, y + 16, 6, 0, 7); c.fill(); c.shadowBlur = 0; }
  c.fillStyle = '#cfd8dc'; rr(c, x + 11, y + 32, 16, 34, 7); c.fill();
  c.fillStyle = f.fuseIn ? '#c97b3d' : '#20262b'; c.fillRect(x + 17, y + 36, 4, 26);
  c.font = '700 10px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#aeb8be';
  c.fillText('FUSE', x + w / 2, y + h - 6);
}

function drawPlant(c, t) {
  const sway = Math.sin(t * 0.8) * 2;
  c.fillStyle = '#8a4a32';
  c.beginPath(); c.moveTo(138, 548); c.lineTo(196, 548); c.lineTo(186, 604); c.lineTo(148, 604); c.closePath(); c.fill();
  c.fillStyle = '#a85a3c'; c.fillRect(132, 534, 70, 16);
  c.strokeStyle = '#2f6e46'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    const len = 62 + (i % 3) * 16;
    c.beginPath(); c.moveTo(167, 538);
    c.quadraticCurveTo(167 + Math.cos(a) * len * 0.6 + sway, 538 + Math.sin(a) * len * 0.7,
      167 + Math.cos(a) * len + sway * 2, 538 + Math.sin(a) * len + 18);
    c.stroke();
  }
  c.fillStyle = '#3f8a58';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.3;
    c.beginPath();
    c.ellipse(167 + Math.cos(a) * 66 + sway * 2, 520 + Math.sin(a) * 58, 15, 6, a, 0, 7);
    c.fill();
  }
}

function drawDesk(c, s, t) {
  const f = s.flags;
  // Desk body.
  c.fillStyle = grad(c, 0, 452, 0, 130, [[0, '#5a3d22'], [1, '#3a2817']]);
  rr(c, 372, 452, 392, 26, 5); c.fill();
  c.fillStyle = '#452f1a'; c.fillRect(388, 478, 360, 104);
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2;
  c.strokeRect(398, 488, 150, 84); c.strokeRect(560, 488, 176, 84);
  // Drawer face.
  c.fillStyle = f.drawerOpen ? '#241708' : '#503619';
  rr(c, 492, 476, 138, 62, 5); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2; rr(c, 492, 476, 138, 62, 5); c.stroke();
  if (f.drawerOpen) {
    c.fillStyle = '#6a4a28'; rr(c, 492, 520, 138, 30, 4); c.fill();
    c.font = 'italic 13px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#d9c69c';
    c.fillText('crank & note taken', 561, 508);
  } else {
    c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(561, 507, 7, 0, 7); c.fill();
    c.fillStyle = '#241708'; c.beginPath(); c.arc(561, 505, 3, 0, 7); c.fill();
    c.fillRect(559.5, 505, 3, 7);
  }
  // Papers + inkwell on the desk.
  c.save(); c.translate(540, 448); c.rotate(-0.06);
  c.fillStyle = '#e8dcc0'; c.fillRect(-52, -8, 104, 16);
  c.strokeStyle = '#8a7a5c'; c.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-44, -3 + i * 5); c.lineTo(40, -3 + i * 5); c.stroke(); }
  c.restore();
  c.fillStyle = '#1c2733'; rr(c, 606, 432, 20, 18, 4); c.fill();
  // Lamp.
  const lampGlow = f.uvSeen ? '#c9a0ff' : (f.fuseIn ? '#ffd98a' : '#8a7a5c');
  c.strokeStyle = '#2c2c30'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(440, 452); c.lineTo(440, 398); c.lineTo(462, 378); c.stroke();
  c.fillStyle = '#2c2c30'; c.beginPath(); c.ellipse(440, 454, 26, 7, 0, 0, 7); c.fill();
  c.fillStyle = f.uvSeen ? '#5a3a8a' : '#2e5a4a';
  c.beginPath(); c.moveTo(436, 398); c.lineTo(492, 398); c.lineTo(476, 362); c.lineTo(452, 362); c.closePath(); c.fill();
  c.fillStyle = lampGlow;
  c.beginPath(); c.ellipse(464, 400, 26, 7, 0, 0, 7); c.fill();
  if (f.fuseIn || f.uvSeen) {
    c.shadowColor = lampGlow; c.shadowBlur = 26;
    c.beginPath(); c.ellipse(464, 400, 18, 5, 0, 0, 7); c.fill();
    c.shadowBlur = 0;
  }
  drawOrrery(c, s, t);
  // Chair silhouette.
  c.fillStyle = '#2b1d12';
  rr(c, 300, 470, 16, 112, 6); c.fill();
  rr(c, 300, 470, 64, 14, 6); c.fill();
  c.fillRect(308, 552, 56, 10);
  c.fillRect(316, 562, 9, 44); c.fillRect(348, 562, 9, 44);
}

function drawOrrery(c, s, t) {
  const f = s.flags;
  const cx = 704, cy = 404;
  c.fillStyle = '#3a2817'; c.beginPath(); c.ellipse(cx, 452, 52, 10, 0, 0, 7); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(cx, 452); c.lineTo(cx, cy + 22); c.stroke();
  // Orbit rings.
  c.strokeStyle = 'rgba(201,162,77,0.75)'; c.lineWidth = 2;
  [46, 34, 22].forEach((r) => { c.beginPath(); c.ellipse(cx, cy, r, r * 0.42, 0, 0, 7); c.stroke(); });
  // Sun globe (opens after cranking).
  const sun = c.createRadialGradient(cx - 6, cy - 8, 3, cx, cy, 20);
  sun.addColorStop(0, '#ffe9a8'); sun.addColorStop(1, '#c97b3d');
  c.fillStyle = sun; c.beginPath(); c.arc(cx, cy, 17, 0, 7); c.fill();
  if (f.orreryTurned) {
    c.strokeStyle = '#8a5a2a'; c.lineWidth = 3;
    c.beginPath(); c.arc(cx, cy, 17, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
  }
  // Arms: frozen until turned, then they sweep.
  const spin = f.orreryTurned ? t * 0.35 : 0.7;
  const bodies = [
    { r: 46, a: spin, col: '#9fc4d8', rad: 8, glyph: '☾' },
    { r: 34, a: spin * 1.6 + 2, col: '#7ab8a0', rad: 6, glyph: '≈' },
    { r: 22, a: spin * 2.3 + 4, col: '#d8b48a', rad: 5, glyph: '⚓' },
  ];
  bodies.forEach((b) => {
    const bx = cx + Math.cos(b.a) * b.r;
    const by = cy + Math.sin(b.a) * b.r * 0.42;
    c.strokeStyle = '#c9a24d'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(bx, by); c.stroke();
    c.fillStyle = b.col; c.beginPath(); c.arc(bx, by, b.rad, 0, 7); c.fill();
  });
  if (f.crankFitted) {
    c.strokeStyle = '#8a6a2f'; c.lineWidth = 5; c.lineCap = 'round';
    const a = f.orreryTurned ? t * 0.35 : 0.6;
    c.beginPath(); c.moveTo(cx + 44, 442);
    c.lineTo(cx + 44 + Math.cos(a) * 18, 442 + Math.sin(a) * 18); c.stroke();
    c.fillStyle = '#5a3d22';
    c.beginPath(); c.arc(cx + 44 + Math.cos(a) * 20, 442 + Math.sin(a) * 20, 6, 0, 7); c.fill();
  }
  if (f.orreryTurned) {
    c.font = '700 15px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#ffe9a8';
    c.fillText('≈ ☾ ⚓', cx, 356);
  }
}

function drawRug(c, s) {
  const f = s.flags;
  c.save();
  c.beginPath();
  c.moveTo(320, 640); c.lineTo(372, 584); c.lineTo(792, 584); c.lineTo(852, 640); c.closePath();
  c.clip();
  c.fillStyle = '#5e2e3b'; c.fillRect(300, 580, 580, 64);
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3;
  c.strokeRect(340, 590, 492, 44);
  c.strokeStyle = 'rgba(233,201,140,0.5)'; c.lineWidth = 2;
  for (let x = 380; x < 820; x += 44) {
    c.beginPath();
    c.moveTo(x, 596); c.lineTo(x + 16, 612); c.lineTo(x, 628); c.lineTo(x - 16, 612); c.closePath(); c.stroke();
  }
  c.restore();
  if (!f.rugLifted) {
    // Curled corner with a glint beneath.
    c.fillStyle = '#7a4250';
    c.beginPath(); c.moveTo(320, 640); c.lineTo(372, 584); c.lineTo(428, 584); c.lineTo(386, 640); c.closePath(); c.fill();
    c.fillStyle = '#ffe9a8';
    c.shadowColor = '#ffd98a'; c.shadowBlur = 12;
    c.beginPath(); c.arc(392, 622, 5, 0, 7); c.fill();
    c.shadowBlur = 0;
  }
}

function drawDoor(c, s, t) {
  const f = s.flags;
  const x = 968, y = 88, w = 180, h = 514;
  c.fillStyle = '#241708'; rr(c, x - 10, y - 10, w + 20, h + 14, 10); c.fill();
  const doorGrad = grad(c, x, y, w, 0, [[0, '#4a3421'], [0.5, '#5d422a'], [1, '#3c2a18']]);
  c.fillStyle = doorGrad; rr(c, x, y, w, h, 8); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 2;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x + i * w / 5, y + 6); c.lineTo(x + i * w / 5, y + h - 6); c.stroke(); }
  // Iron bands + rivets.
  [150, 330, 540].forEach((by) => {
    c.fillStyle = '#2c3136'; c.fillRect(x, by, w, 18);
    c.fillStyle = '#79828a';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + 18 + i * 30, by + 9, 3.4, 0, 7); c.fill(); }
  });
  // Round porthole with storm light.
  c.fillStyle = '#0d2436'; c.beginPath(); c.arc(x + w / 2, y + 74, 34, 0, 7); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 6; c.beginPath(); c.arc(x + w / 2, y + 74, 34, 0, 7); c.stroke();
  c.fillStyle = `rgba(255,236,170,${0.25 + 0.2 * Math.sin(t * 0.55)})`;
  c.beginPath(); c.arc(x + w / 2 - 10, y + 64, 13, 0, 7); c.fill();
  // Handle.
  c.strokeStyle = '#c9a24d'; c.lineWidth = 6;
  c.beginPath(); c.arc(x + w - 30, 348, 16, 0, 7); c.stroke();
  c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(x + w - 30, 330, 6, 0, 7); c.fill();

  // Lock 1: chain bolt.
  const chainY = 272;
  c.strokeStyle = f.chainOpen ? '#6a7a72' : '#4a4038';
  c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath();
  if (f.chainOpen) { c.moveTo(x + 6, chainY); c.quadraticCurveTo(x + 40, chainY + 44, x + 78, chainY + 30); }
  else { c.moveTo(x - 4, chainY); c.quadraticCurveTo(x + w / 2, chainY + 26, x + w + 4, chainY); }
  c.stroke();
  c.strokeStyle = 'rgba(220,230,235,0.35)'; c.lineWidth = 2;
  c.beginPath();
  if (f.chainOpen) { c.moveTo(x + 6, chainY - 3); c.quadraticCurveTo(x + 40, chainY + 40, x + 78, chainY + 27); }
  else { c.moveTo(x - 4, chainY - 3); c.quadraticCurveTo(x + w / 2, chainY + 22, x + w + 4, chainY - 3); }
  c.stroke();
  lockBadge(c, x + 22, chainY - 26, f.chainOpen, '1');

  // Lock 2: padlock.
  const px = x + w / 2, py = 402;
  c.strokeStyle = '#9aa4ab'; c.lineWidth = 7;
  c.beginPath(); c.arc(px, py - 16, 17, Math.PI, f.padlockOpen ? Math.PI * 1.75 : 0); c.stroke();
  c.fillStyle = f.padlockOpen ? '#5e6a62' : '#8a6a2f';
  rr(c, px - 26, py - 16, 52, 46, 8); c.fill();
  c.strokeStyle = '#5a4632'; c.lineWidth = 2; rr(c, px - 26, py - 16, 52, 46, 8); c.stroke();
  c.fillStyle = '#241708'; c.beginPath(); c.arc(px, py + 2, 6, 0, 7); c.fill();
  c.fillRect(px - 2.5, py + 2, 5, 13);
  lockBadge(c, px - 44, py - 34, f.padlockOpen, '2');

  // Lock 3: symbol dials.
  const dy = 496;
  c.fillStyle = '#1d2a2c'; rr(c, x + 34, dy - 30, w - 68, 62, 10); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2.5; rr(c, x + 34, dy - 30, w - 68, 62, 10); c.stroke();
  for (let i = 0; i < 3; i++) {
    const dx = x + 62 + i * 34;
    c.fillStyle = '#0f1c1a'; c.beginPath(); c.arc(dx, dy, 15, 0, 7); c.fill();
    c.strokeStyle = f.dialsOpen ? '#7ee2a8' : '#c9a24d'; c.lineWidth = 2.4;
    c.beginPath(); c.arc(dx, dy, 15, 0, 7); c.stroke();
    c.fillStyle = '#ffe9a8'; c.font = '700 17px Georgia, serif'; c.textAlign = 'center';
    c.fillText(SYMBOL_GLYPH[['sun', 'moon', 'wave', 'star', 'anchor'][s.doorDials[i]]], dx, dy + 6);
  }
  lockBadge(c, x + 22, dy - 44, f.dialsOpen, '3');

  // Water seeping under the door, rising with time.
  const rise = Math.min(16, 3 + s.elapsed / 45);
  c.fillStyle = 'rgba(70,150,175,0.5)';
  c.beginPath(); c.ellipse(x + w / 2, y + h + 4, w * 0.62, rise, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(170,225,240,0.6)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(x + w / 2, y + h + 2, w * 0.5, rise * 0.6, 0, 0, 7); c.stroke();
}

function lockBadge(c, x, y, open, num) {
  c.fillStyle = open ? '#2f7a4a' : '#7a3b2e';
  c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill();
  c.strokeStyle = '#e8d9ae'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 13, 0, 7); c.stroke();
  c.fillStyle = '#fff'; c.font = '700 13px Georgia, serif'; c.textAlign = 'center';
  c.fillText(open ? '✓' : num, x, y + 5);
}
