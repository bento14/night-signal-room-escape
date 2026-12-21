// main.js — wires input to the state machine and re-renders.
// Input abstraction: mouse clicks, touch taps and keyboard keys are all
// translated into the same named actions that state.js applies, so the
// game plays identically however it is driven. Rendering is a pure
// repaint from state; a 1 s tick keeps the clock and hint honest.

import { freshState, applyAction, hintReady } from './state.js';
import { roomSvg } from './room-art.js';
import { locksHtml, inventoryHtml, statsText, objective, panelHtml, winHtml } from './panels.js';
import { playSound } from './audio.js';

const state = freshState();
const el = (id) => document.getElementById(id);
const roomEl = el('room'), objectiveEl = el('objective'), statsEl = el('stats');
const locksEl = el('locks'), logEl = el('log'), inventoryEl = el('inventory');
const panelEl = el('panel'), winEl = el('win'), hintBtn = el('hintbtn');

let shakePanel = false;

function render() {
  const now = Date.now();
  roomEl.innerHTML = roomSvg(state);
  objectiveEl.textContent = 'Objective: ' + objective(state);
  statsEl.textContent = statsText(state, now);
  locksEl.innerHTML = locksHtml(state);
  logEl.textContent = state.log;
  inventoryEl.innerHTML = inventoryHtml(state);
  const html = panelHtml(state);
  panelEl.hidden = !html;
  if (html) panelEl.innerHTML = html;
  panelEl.classList.toggle('shake', shakePanel);
  shakePanel = false;
  winEl.hidden = state.phase !== 'escaped';
  if (state.phase === 'escaped') winEl.innerHTML = winHtml(state, now);
  const ready = hintReady(state, now);
  hintBtn.disabled = !ready;
  hintBtn.textContent = ready ? 'Hint ready' : 'Hint (stuck 20s)';
}

function dispatch(action) {
  const result = applyAction(state, action) || {};
  if (result.shake) shakePanel = true;
  playSound(result.sound);
  render();
  return result;
}

// One delegated listener for every clickable thing in the room and HUD.
document.getElementById('stage').addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = { type: target.dataset.action };
  if (target.dataset.lever) action.lever = Number(target.dataset.lever);
  if (target.dataset.digit) action.digit = target.dataset.digit;
  if (target.dataset.index) action.index = Number(target.dataset.index);
  dispatch(action);
});

hintBtn.addEventListener('click', () => dispatch({ type: 'hint' }));

// Keyboard drives the same actions: digits into the keypad, H for hint,
// Escape closes a panel, R restarts after escaping.
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') dispatch({ type: 'close-panel' });
  else if (event.key >= '0' && event.key <= '9' && state.panel === 'keypad')
    dispatch({ type: 'keypad-digit', digit: event.key });
  else if (event.key === 'Backspace' && state.panel === 'keypad')
    dispatch({ type: 'keypad-clear' });
  else if (event.key.toLowerCase() === 'h') dispatch({ type: 'hint' });
  else if (event.key.toLowerCase() === 'r' && state.phase === 'escaped')
    dispatch({ type: 'restart' });
});

setInterval(render, 1000);
render();

// A tiny handle for automated play-testing; harmless in normal play.
window.__signalRoom = { state, dispatch };
