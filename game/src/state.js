// state.js — the whole game state and its rules, no drawing here.
// State machine: phase 'playing' -> 'escaped'; at most one panel open.
// Every player input (mouse, touch, keyboard) is first turned into a
// named action by main.js, then applied here, so the rules live in
// exactly one place.

export const KEYPAD_CODE = '4192';            // circled on the timetable
export const DIAL_ORDER = ['moon', 'bell', 'star', 'wave']; // lit lamps
export const LEVER_ORDER = [3, 1, 4, 2];      // painted on the lever frame
export const SYMBOLS = ['moon', 'bell', 'star', 'wave', 'key', 'sun'];
export const SYMBOL_GLYPH = { moon: '☾', bell: '♪', star: '★', wave: '≈', key: '⚿', sun: '☀' };

export const ITEMS = {
  drawerKey: { icon: '🗝', name: 'Brass drawer key' },
  fuse: { icon: '▦', name: 'Signal fuse' },
  note: { icon: '✉', name: "Signalman's note" },
  ironKey: { icon: '⚿', name: 'Iron door key' },
};

export function freshState() {
  return {
    phase: 'playing',          // 'playing' | 'escaped'
    panel: null,               // null | 'keypad' | 'dials' | 'note' | 'timetable'
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
    moves: 0,
    hintsUsed: 0,
    wrongTries: 0,
    inventory: [],             // item ids, in pickup order
    found: { drawerKey: false, fuse: false, note: false, ironKey: false },
    drawerOpen: false,
    fuseFitted: false,
    lampsLit: false,
    leversPulled: [],          // lever numbers in pull order, current attempt
    safeOpen: false,
    locks: { keypad: false, dials: false, padlock: false },
    keypadEntry: '',
    dials: ['sun', 'key', 'wave', 'moon'],
    log: 'The last train has gone. The signal room door is bolted three ways — and the night is not getting younger.',
  };
}

export const locksOpen = (s) =>
  [s.locks.keypad, s.locks.dials, s.locks.padlock].filter(Boolean).length;

export function objective(s) {
  if (s.phase === 'escaped') return 'Out into the rain-washed dawn.';
  const n = locksOpen(s);
  if (n === 3) return 'All three locks are open — push the door!';
  if (!s.found.drawerKey) return 'Search the room — something small hides in plain sight.';
  if (!s.drawerOpen) return 'A brass key, a locked desk drawer. Try them together.';
  if (!s.fuseFitted) return 'The lamps are dark. Feed the fuse box.';
  if (!s.locks.dials) return 'The lamps remember an order. Set the dials.';
  if (!s.safeOpen) return 'The lever frame is painted with numbers. Pull in order.';
  if (!s.locks.padlock) return 'An iron key for the padlock.';
  return 'One lock left: four circled digits.';
}

// A hint is offered only once the room has stalled (20 s without progress).
export const hintReady = (s, now) =>
  s.phase === 'playing' && now - s.lastProgressAt >= 20000;

export function hintText(s) {
  if (!s.found.drawerKey) return 'Hint: the signalman kept his drawer key where he kept his tea — look in the mug on the desk.';
  if (!s.drawerOpen) return 'Hint: click the desk drawer; the brass key does the rest.';
  if (!s.fuseFitted) return 'Hint: click the fuse box beside the door to fit the signal fuse.';
  if (!s.locks.dials) return 'Hint: read the lit lamps left to right — moon, bell, star, wave — and click each door dial to turn it.';
  if (!s.safeOpen) return 'Hint: the numbers painted over the levers are the pull order: 3, then 1, then 4, then 2.';
  if (!s.found.ironKey) return 'Hint: the lever frame has sprung a compartment. Take what is inside.';
  if (!s.locks.padlock) return 'Hint: click the padlock on the door; the iron key fits it.';
  if (!s.locks.keypad) return 'Hint: the timetable poster circles four departure digits: 4, 1, 9, 2.';
  return 'Hint: click the door.';
}

function progress(s, message) {
  s.log = message;
  s.lastProgressAt = Date.now();
  return { sound: 'good' };
}

function refuse(s, message) {
  s.log = message;
  return { sound: 'bad' };
}

// applyAction(state, action) -> { sound } ; mutates state.
export function applyAction(s, action) {
  if (s.phase === 'escaped' && action.type !== 'restart') return {};
  if (action.type !== 'tick') s.moves += 1;

  switch (action.type) {
    case 'restart': {
      const keep = s.startedAt;
      Object.assign(s, freshState());
      s.startedAt = keep;
      return { sound: 'good' };
    }
    case 'close-panel':
      s.panel = null; s.keypadEntry = '';
      return { sound: 'click' };
    case 'open-timetable':
      s.panel = 'timetable';
      return { sound: 'paper' };
    case 'open-note':
      if (!s.found.note) return refuse(s, 'Nothing to read there yet.');
      s.panel = 'note';
      return { sound: 'paper' };
    case 'search-mug': {
      if (s.found.drawerKey) return refuse(s, 'Only cold tea dregs in the mug now.');
      s.found.drawerKey = true;
      s.inventory.push('drawerKey');
      return progress(s, 'In the tea mug: a brass drawer key, warm from nobody. Taken.');
    }
    case 'open-drawer': {
      if (s.drawerOpen) return refuse(s, 'The drawer hangs open, empty but for dust and timetables.');
      if (!s.found.drawerKey) return refuse(s, 'The desk drawer is locked. A small brass keyhole winks at you.');
      s.drawerOpen = true;
      s.found.fuse = true; s.found.note = true;
      s.inventory.push('fuse', 'note');
      s.panel = 'note';
      return progress(s, 'The drawer slides open: a signal fuse and a folded note. Both taken.');
    }
    case 'fit-fuse': {
      if (s.fuseFitted) return refuse(s, 'The fuse hums contentedly. The lamps are lit.');
      if (!s.found.fuse) return refuse(s, 'The fuse box gapes empty — one fuse missing, lamps dark.');
      s.fuseFitted = true; s.lampsLit = true;
      return progress(s, 'Fuse fitted. The signal lamps wake: ☾ moon, ♪ bell, ★ star, ≈ wave.');
    }
    case 'pull-lever': {
      const n = action.lever;
      if (s.safeOpen) return refuse(s, 'The levers rest. The compartment already gave up its key.');
      s.leversPulled.push(n);
      const want = LEVER_ORDER[s.leversPulled.length - 1];
      if (n !== want) {
        s.leversPulled = [];
        s.wrongTries += 1;
        return refuse(s, `Lever ${n} clunks and the frame resets with a sigh. Wrong order.`);
      }
      if (s.leversPulled.length === LEVER_ORDER.length) {
        s.safeOpen = true;
        return progress(s, '3-1-4-2. Somewhere in the lever frame, a compartment springs open — an iron key inside!');
      }
      s.log = `Lever ${n} throws with a satisfying weight. ${s.leversPulled.length} of 4.`;
      s.lastProgressAt = Date.now();
      return { sound: 'lever' };
    }
    case 'take-iron-key': {
      if (!s.safeOpen) return refuse(s, 'The lever frame is solid iron and secrets.');
      if (s.found.ironKey) return refuse(s, 'The compartment is empty now.');
      s.found.ironKey = true;
      s.inventory.push('ironKey');
      return progress(s, 'Iron door key taken. It is heavier than it looks.');
    }
    case 'open-keypad':
      if (s.locks.keypad) return refuse(s, 'The keypad bolt is already drawn. Green light, quiet room.');
      s.panel = 'keypad'; s.keypadEntry = '';
      return { sound: 'click' };
    case 'keypad-digit': {
      if (s.panel !== 'keypad') return {};
      s.keypadEntry = (s.keypadEntry + action.digit).slice(0, 4);
      if (s.keypadEntry.length < 4) return { sound: 'beep' };
      if (s.keypadEntry === KEYPAD_CODE) {
        s.locks.keypad = true; s.panel = null; s.keypadEntry = '';
        return progress(s, `4-1-9-2. The keypad bolt draws back with a thunk. ${locksOpen(s)} of 3 locks open.`);
      }
      s.wrongTries += 1; s.keypadEntry = '';
      return { ...refuse(s, 'The keypad buzzes red. Four circled digits, somewhere in this room…'), shake: true };
    }
    case 'keypad-clear':
      s.keypadEntry = '';
      return { sound: 'beep' };
    case 'open-dials':
      if (s.locks.dials) return refuse(s, 'The symbol dials sit at moon-bell-star-wave, bolt drawn.');
      s.panel = 'dials';
      return { sound: 'click' };
    case 'turn-dial': {
      if (s.panel !== 'dials') return {};
      const i = action.index;
      const at = SYMBOLS.indexOf(s.dials[i]);
      s.dials[i] = SYMBOLS[(at + 1) % SYMBOLS.length];
      if (s.dials.join() === DIAL_ORDER.join()) {
        s.locks.dials = true; s.panel = null;
        return progress(s, `Moon, bell, star, wave — the dial bolt slides home. ${locksOpen(s)} of 3 locks open.`);
      }
      s.log = `Dial ${i + 1} turns to ${s.dials[i]}.`;
      return { sound: 'dial' };
    }
    case 'open-padlock': {
      if (s.locks.padlock) return refuse(s, 'The padlock hangs open on its chain.');
      if (!s.found.ironKey) return refuse(s, 'A fat iron padlock. It wants a fat iron key.');
      s.locks.padlock = true;
      return progress(s, `The iron key turns like it was oiled yesterday. Padlock open — ${locksOpen(s)} of 3 locks open.`);
    }
    case 'push-door': {
      if (locksOpen(s) < 3)
        return refuse(s, `The door holds fast: ${3 - locksOpen(s)} of its three locks still shut — keypad, symbol dials, padlock.`);
      s.phase = 'escaped'; s.panel = null;
      return progress(s, 'The door swings out onto wet gravel and first light. You are out.');
    }
    case 'hint': {
      if (!hintReady(s, Date.now()))
        return refuse(s, 'No hint yet — the room believes in you. (Hints unlock after 20 s stuck.)');
      s.hintsUsed += 1;
      s.log = hintText(s);
      s.lastProgressAt = Date.now();
      return { sound: 'paper' };
    }
    default:
      return {};
  }
}

export function grade(s, now) {
  const secs = Math.round((now - s.startedAt) / 1000);
  if (s.hintsUsed === 0 && s.wrongTries <= 1 && secs <= 240) return 'S — Signal Master';
  if (s.hintsUsed <= 1 && secs <= 420) return 'A — Night Signalman';
  if (s.hintsUsed <= 3) return 'B — Relief Porter';
  return 'C — Out, eventually';
}

export const clockText = (s, now) => {
  const secs = Math.max(0, Math.floor((now - s.startedAt) / 1000));
  return `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
};
