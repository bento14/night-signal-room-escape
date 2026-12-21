// panels.js — the close-up panels (keypad, symbol dials, note,
// timetable) and the HUD strips. Drawing only; clicks are reported
// back to main.js through data-action attributes.

import { ITEMS, SYMBOL_GLYPH, objective, locksOpen, clockText, grade } from './state.js';

export function locksHtml(s) {
  const row = (done, label) =>
    `<div class="${done ? 'open' : 'shut'}">${done ? '🔓' : '🔒'} ${label} — ${done ? 'OPEN' : 'locked'}</div>`;
  return `<b>DOOR LOCKS ${locksOpen(s)}/3</b>` +
    row(s.locks.keypad, 'Keypad bolt') +
    row(s.locks.dials, 'Symbol dials') +
    row(s.locks.padlock, 'Iron padlock');
}

export function inventoryHtml(s) {
  const slots = s.inventory.map((id) =>
    `<div class="slot"><span class="ico">${ITEMS[id].icon}</span><span>${ITEMS[id].name}</span></div>`);
  while (slots.length < 4) slots.push('<div class="slot empty">empty</div>');
  return `<span class="label">INVENTORY</span>` + slots.join('');
}

export function statsText(s, now) {
  return `⏱ ${clockText(s, now)} · moves ${s.moves} · hints ${s.hintsUsed} · wrong ${s.wrongTries}`;
}

export { objective };

function shell(title, body) {
  return `<button class="close" data-action="close-panel" aria-label="Close">✕</button>
    <h2>${title}</h2>${body}`;
}

export function panelHtml(s) {
  if (!s.panel) return '';
  if (s.panel === 'keypad') {
    const dots = '●'.repeat(s.keypadEntry.length) + '○'.repeat(4 - s.keypadEntry.length);
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map((d) => `<button data-action="keypad-digit" data-digit="${d}">${d}</button>`).join('');
    return shell('Keypad Lock', `
      <p>Four digits. The signalman circled them somewhere in plain sight —
      look at the <b>timetable poster</b>.</p>
      <div id="codedots">${dots}</div>
      <div class="pad">${keys}
        <button data-action="keypad-clear">⌫</button>
        <button data-action="keypad-digit" data-digit="0">0</button>
        <button data-action="close-panel">✕</button>
      </div>`);
  }
  if (s.panel === 'dials') {
    const dials = s.dials.map((sym, i) =>
      `<button data-action="turn-dial" data-index="${i}">${SYMBOL_GLYPH[sym]}<small>${sym.toUpperCase()}</small></button>`).join('');
    return shell('Symbol Dials', `
      <p>Click a dial to turn it. ${s.lampsLit
        ? 'The lit signal lamps read, left to right: <b>☾ moon · ♪ bell · ★ star · ≈ wave</b>.'
        : 'The signal lamps are dark — this lock keeps its order until they light.'}</p>
      <div class="dialrow">${dials}</div>
      <p style="font-size:14px;color:#b9c7dd">The bolt slides the moment all four agree.</p>`);
  }
  if (s.panel === 'note') {
    return shell("The Signalman's Note", `
      <p style="text-align:left;font-style:italic">“If you're reading this, the door's
      bolted itself again. Sorry. The lamps remember the dial order once the fuse is in.
      The levers like their painted numbers. And I circled the last trains on the
      timetable for a reason — four digits, red ink.”</p>
      <button class="bigbtn" data-action="close-panel">Pocket the note</button>`);
  }
  if (s.panel === 'timetable') {
    return shell('Timetable Poster', `
      <p>Departures to Millbrook, Harrowgate, Elderfen, Port Sable, Kingsbridge…
      and at the foot of the poster, four digits circled hard in red ink:</p>
      <div id="codedots" style="color:#ffd98a">4 1 9 2</div>
      <p style="font-size:14px;color:#b9c7dd">Hidden in plain sight, like everything here.</p>
      <button class="bigbtn" data-action="close-panel">Step back</button>`);
  }
  return '';
}

export function winHtml(s, now) {
  return `<h2>You Escaped</h2>
    <p>The night signal room lets you go: keypad, dials and padlock all open,
    wet gravel underfoot, first train of the morning whistling somewhere beyond the hill.</p>
    <div class="grade">Grade ${grade(s, now)}</div>
    <p style="font-family:'Courier New',monospace;font-size:17px">
      time ${clockText(s, now)} · moves ${s.moves} · hints ${s.hintsUsed} · wrong tries ${s.wrongTries}</p>
    <button class="bigbtn" data-action="restart">Play again</button>`;
}
