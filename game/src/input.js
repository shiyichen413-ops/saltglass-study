// Mouse + keyboard input: hotspots, inventory, zoom buttons, shortcuts.
import { HOTSPOTS } from './config.js';
import { say } from './state.js';
import { useHint, useHotspot, zoomAction } from './puzzles.js';
import { inventorySlots } from './render.js';
import { ensureAudio, setMuted, sfx } from './audio.js';

export function hotspotAt(x, y) {
  // Later entries (door sub-locks) win over earlier ones.
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
  }
  return null;
}

export function attachInput(canvas, s, hooks) {
  const pos = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) / rect.width * 1280,
      y: (ev.clientY - rect.top) / rect.height * 720,
    };
  };

  canvas.addEventListener('mousemove', (ev) => {
    const p = pos(ev);
    s.hover = hotspotAt(p.x, p.y);
    canvas.style.cursor = (s.hover || s.zoom || s.screen !== 'play') ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (ev) => {
    ensureAudio(s.muted);
    const p = pos(ev);
    // Zoom / title / end buttons first.
    for (const b of s.buttons) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        if (b.action === 'start') hooks.start();
        else if (b.action === 'restart') hooks.restart();
        else zoomAction(s, b.action, b.arg);
        return;
      }
    }
    if (s.screen === 'title') { hooks.start(); return; }
    if (s.screen !== 'play' || s.zoom) return;
    // Inventory selection.
    for (const slot of inventorySlots(s)) {
      if (p.x >= slot.x && p.x <= slot.x + slot.w && p.y >= slot.y && p.y <= slot.y + slot.h) {
        s.selected = s.selected === slot.item ? null : slot.item;
        sfx('click', s.muted);
        return;
      }
    }
    const id = hotspotAt(p.x, p.y);
    if (id) useHotspot(s, id);
  });

  window.addEventListener('keydown', (ev) => {
    const k = ev.key;
    if (k === 'Tab') {
      ev.preventDefault();
      if (s.screen === 'play' && !s.zoom) s.focusIdx = (s.focusIdx + 1) % HOTSPOTS.length;
      return;
    }
    ensureAudio(s.muted);
    if (s.screen === 'title' && (k === 'Enter' || k === ' ')) { hooks.start(); return; }
    if (k === 'r' || k === 'R') { hooks.restart(); return; }
    if (k === 'm' || k === 'M') {
      s.muted = !s.muted; setMuted(s.muted);
      say(s, s.muted ? 'Sound off.' : 'Sound on — rain, clicks and lock clunks.');
      return;
    }
    if (s.screen !== 'play') return;
    if (k === 'Escape') { s.zoom = null; return; }
    if (s.zoom === 'safe' && /^[0-9]$/.test(k)) { zoomAction(s, 'key', k); return; }
    if (s.zoom === 'safe' && k === 'Enter') { zoomAction(s, 'trySafe', ''); return; }
    if (s.zoom) return;
    if (/^[1-7]$/.test(k)) {
      const item = s.inventory[Number(k) - 1];
      if (item) { s.selected = s.selected === item ? null : item; sfx('click', s.muted); }
      return;
    }
    if (k === 'e' || k === 'E') {
      if (s.selected) { s.zoomItem = s.selected; s.zoom = 'item'; }
      else say(s, 'Select an inventory item first (1–7), then press E to examine it.');
      return;
    }
    if (k === 'j' || k === 'J') { s.zoom = 'journal'; return; }
    if (k === 'h' || k === 'H') { useHint(s); return; }
    if (k === '?' || k === '/') { s.zoom = 'help'; return; }
    if (k === 'Enter' && s.focusIdx >= 0) useHotspot(s, HOTSPOTS[s.focusIdx].id);
  });
}
