// room-art.js — draws the whole signal room as one SVG frame.
// Pure function of state: same state in, same picture out. Hotspots are
// SVG groups carrying data-action; main.js turns clicks into actions.

import { SYMBOL_GLYPH, DIAL_ORDER, locksOpen } from './state.js';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function hotspot(action, x, y, w, h, label, inner, extra = '') {
  const chip = label ? `<g><rect x="${x + w / 2 - label.length * 4.6 - 10}" y="${y + h + 4}"
      width="${label.length * 9.2 + 20}" height="24" rx="12"
      fill="rgba(8,12,20,.88)" stroke="#8a6d3b"/>
    <text x="${x + w / 2}" y="${y + h + 21}" text-anchor="middle" font-size="15"
      fill="#ffd98a" font-family="Georgia,serif">${esc(label)}</text></g>` : '';
  return `<g class="hotspot" data-action="${action}" ${extra}>
    <rect class="glow" x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="14"
      fill="none" stroke="#ffd98a" stroke-width="3"/>
    ${inner}${chip}</g>`;
}

function timetable(s) {
  const rows = [
    ['05:12', 'MILLBROOK'], ['06:40', 'HARROWGATE'], ['07:05', 'ELDERFEN'],
    ['08:31', 'PORT SABLE'], ['09:57', 'KINGSBRIDGE'],
  ];
  const circled = ['4', '1', '9', '2'];
  let body = '';
  rows.forEach((r, i) => {
    const y = 168 + i * 34;
    body += `<text x="66" y="${y}" font-size="19" fill="#3a2f22" font-family="Courier New,monospace">${r[0]}</text>
      <text x="150" y="${y}" font-size="17" fill="#3a2f22" letter-spacing="1">${r[1]}</text>`;
  });
  circled.forEach((d, i) => {
    const x = 84 + i * 56, y = 372;
    body += `<circle cx="${x}" cy="${y - 12}" r="24" fill="none" stroke="#b3392e" stroke-width="4"/>
      <text x="${x}" y="${y}" text-anchor="middle" font-size="34" font-weight="bold"
        fill="#b3392e" font-family="Courier New,monospace">${d}</text>`;
  });
  const inner = `<rect x="44" y="86" width="262" height="330" rx="6" fill="#e9dcbc" stroke="#8a6d3b" stroke-width="5"/>
    <rect x="44" y="86" width="262" height="52" fill="#27405e"/>
    <text x="175" y="120" text-anchor="middle" font-size="23" fill="#ffd98a" letter-spacing="3">DEPARTURES</text>
    ${body}
    <text x="175" y="332" text-anchor="middle" font-size="14" font-style="italic" fill="#6b5836">last trains circled in red</text>`;
  return hotspot('open-timetable', 44, 86, 262, 330, 'timetable poster', inner);
}

function windowRain(s) {
  let rain = '';
  for (let i = 0; i < 46; i++) {
    const x = 348 + ((i * 53) % 196), y = 104 + ((i * 37) % 196);
    rain += `<line x1="${x}" y1="${y}" x2="${x - 7}" y2="${y + 22}" stroke="#9db8d8" stroke-width="2" opacity=".5"/>`;
  }
  const dawn = s.phase === 'escaped';
  return `<g>
    <rect x="336" y="92" width="224" height="238" rx="8" fill="${dawn ? '#f2c98a' : '#0e1a2e'}" stroke="#4a3826" stroke-width="10"/>
    <circle cx="508" cy="140" r="24" fill="${dawn ? '#fff3d6' : '#e8eef7'}"/>
    <path d="M336 292 L420 238 L486 276 L560 230 L560 330 L336 330 Z" fill="${dawn ? '#7a6a4a' : '#16263e'}"/>
    <rect x="392" y="196" width="8" height="72" fill="#0a1220"/>
    <circle cx="396" cy="188" r="9" fill="#e5484d"/><circle cx="396" cy="212" r="9" fill="#38c172"/>
    ${dawn ? '' : rain}
    <line x1="448" y1="92" x2="448" y2="330" stroke="#4a3826" stroke-width="8"/>
    <line x1="336" y1="211" x2="560" y2="211" stroke="#4a3826" stroke-width="8"/>
  </g>`;
}

function clock() {
  return `<g>
    <circle cx="622" cy="148" r="52" fill="#e9dcbc" stroke="#4a3826" stroke-width="8"/>
    ${[0, 90, 180, 270].map((a) => {
      const r = (a * Math.PI) / 180;
      return `<circle cx="${622 + 40 * Math.sin(r)}" cy="${148 - 40 * Math.cos(r)}" r="4" fill="#3a2f22"/>`;
    }).join('')}
    <line x1="622" y1="148" x2="622" y2="112" stroke="#3a2f22" stroke-width="6" stroke-linecap="round"/>
    <line x1="622" y1="148" x2="652" y2="164" stroke="#3a2f22" stroke-width="5" stroke-linecap="round"/>
    <circle cx="622" cy="148" r="6" fill="#b3392e"/>
    <text x="622" y="222" text-anchor="middle" font-size="14" fill="#b9c7dd" font-style="italic">stopped at midnight</text>
  </g>`;
}

function lampBoard(s) {
  const colors = ['#ffd98a', '#e8a13a', '#7ee2a0', '#7ab8e8'];
  let lamps = '';
  DIAL_ORDER.forEach((sym, i) => {
    const x = 736 + i * 62;
    const lit = s.lampsLit;
    lamps += `<circle cx="${x}" cy="152" r="26" fill="${lit ? colors[i] : '#26324a'}"
        stroke="#0d1522" stroke-width="5"/>
      ${lit ? `<circle cx="${x}" cy="152" r="38" fill="${colors[i]}" opacity=".22"/>` : ''}
      <text x="${x}" y="164" text-anchor="middle" font-size="30"
        fill="${lit ? '#1c2434' : '#5b6b82'}">${SYMBOL_GLYPH[sym]}</text>
      <text x="${x}" y="202" text-anchor="middle" font-size="13" letter-spacing="1"
        fill="${lit ? '#ffd98a' : '#5b6b82'}">${sym.toUpperCase()}</text>`;
  });
  return `<g>
    <rect x="692" y="92" width="288" height="132" rx="10" fill="#1a2639" stroke="#8a6d3b" stroke-width="4"/>
    <text x="836" y="120" text-anchor="middle" font-size="16" letter-spacing="3" fill="#ffd98a">SIGNAL LAMPS</text>
    ${lamps}
  </g>`;
}

function leverFrame(s) {
  const knob = ['#e5484d', '#e8a13a', '#38c172', '#e8eef7'];
  let levers = '';
  for (let i = 0; i < 4; i++) {
    const x = 392 + i * 66;
    const pulled = s.leversPulled.includes(i + 1) || s.safeOpen;
    const topY = pulled ? 540 : 494;
    levers += `<g class="hotspot" data-action="pull-lever" data-lever="${i + 1}">
      <rect class="glow" x="${x - 26}" y="476" width="52" height="140" rx="12" fill="none" stroke="#ffd98a" stroke-width="3"/>
      <rect x="${x - 16}" y="548" width="32" height="34" rx="5" fill="#2c3a52" stroke="#0d1522"/>
      <line x1="${x}" y1="556" x2="${x}" y2="${topY + 16}" stroke="#c9d4e6" stroke-width="9" stroke-linecap="round"/>
      <circle cx="${x}" cy="${topY}" r="19" fill="${knob[i]}" stroke="#0d1522" stroke-width="4"/>
      <text x="${x}" y="606" text-anchor="middle" font-size="24" font-weight="bold"
        fill="#ffd98a" font-family="Courier New,monospace">${i + 1}</text></g>`;
  }
  const compartment = s.safeOpen
    ? `<rect x="470" y="368" width="120" height="52" rx="8" fill="#0d1522" stroke="#c9a227" stroke-width="3"/>
       ${s.found.ironKey ? '<text x="530" y="402" text-anchor="middle" font-size="15" fill="#5b6b82">compartment empty</text>'
         : '<text x="530" y="406" text-anchor="middle" font-size="34" fill="#ffd98a">⚿</text>'}`
    : `<rect x="470" y="368" width="120" height="52" rx="8" fill="#22314a" stroke="#5b6b82" stroke-width="3"/>
       <text x="530" y="400" text-anchor="middle" font-size="14" fill="#8fa3bf">locked compartment</text>`;
  const inner = `<rect x="348" y="352" width="364" height="282" rx="12" fill="#18243a" stroke="#4a3826" stroke-width="6"/>
    <rect x="372" y="534" width="316" height="86" rx="8" fill="#101a2c"/>
    ${compartment}
    <rect x="408" y="428" width="244" height="44" rx="9" fill="#0d1522" stroke="#c9a227" stroke-width="3"/>
    <text x="530" y="458" text-anchor="middle" font-size="21" font-weight="bold" fill="#ffd98a"
      font-family="Courier New,monospace">PULL 3 – 1 – 4 – 2</text>
    ${levers}`;
  return inner;
}

function desk(s) {
  const drawer = s.drawerOpen
    ? `<rect x="70" y="540" width="210" height="62" rx="6" fill="#0d1522" stroke="#c9a227" stroke-width="3"/>
       <text x="175" y="578" text-anchor="middle" font-size="15" fill="#7ee2a0">drawer open — fuse + note taken</text>`
    : `<rect x="70" y="540" width="210" height="62" rx="6" fill="#5a422a" stroke="#33241a" stroke-width="4"/>
       <circle cx="175" cy="571" r="11" fill="#c9a227" stroke="#33241a" stroke-width="3"/>
       <circle cx="175" cy="568" r="4" fill="#33241a"/>`;
  const mugInner = `<path d="M96 452 h52 v44 a10 10 0 0 1 -10 10 h-32 a10 10 0 0 1 -10 -10 Z" fill="#b3392e" stroke="#5e1f1a" stroke-width="3"/>
    <path d="M148 462 q30 8 0 30" fill="none" stroke="#b3392e" stroke-width="8"/>
    <ellipse cx="122" cy="452" rx="26" ry="7" fill="#3a2418"/>
    ${s.found.drawerKey ? '' : '<text x="122" y="444" text-anchor="middle" font-size="26" fill="#ffd98a">🗝</text>'}`;
  return `<g>
    <rect x="44" y="506" width="286" height="26" rx="6" fill="#6e5133" stroke="#33241a" stroke-width="3"/>
    <rect x="56" y="532" width="262" height="104" fill="#4a3826"/>
    ${hotspot('search-mug', 92, 420, 86, 90, 'tea mug', mugInner)}
    <g><ellipse cx="252" cy="494" rx="52" ry="20" fill="#2c3a52"/>
      <circle cx="296" cy="482" r="17" fill="#46597a"/>
      <path d="M286 470 l-4 -14 l14 8 Z M306 470 l4 -14 l-14 8 Z" fill="#46597a"/>
      <path d="M204 496 q-26 4 -30 -16" fill="none" stroke="#46597a" stroke-width="9" stroke-linecap="round"/>
      <text x="252" y="470" text-anchor="middle" font-size="15" fill="#8fa3bf" font-style="italic">z z</text></g>
    ${hotspot('open-drawer', 70, 540, 210, 62, '', drawer)}
  </g>`;
}

function fuseBox(s) {
  const inner = `<rect x="742" y="286" width="150" height="118" rx="10" fill="#22314a" stroke="#8a6d3b" stroke-width="4"/>
    <text x="817" y="314" text-anchor="middle" font-size="15" letter-spacing="2" fill="#ffd98a">FUSE BOX</text>
    <rect x="782" y="328" width="70" height="34" rx="6" fill="${s.fuseFitted ? '#38c172' : '#0d1522'}" stroke="#5b6b82" stroke-width="3"/>
    <text x="817" y="352" text-anchor="middle" font-size="17" fill="${s.fuseFitted ? '#0d2a18' : '#5b6b82'}">${s.fuseFitted ? '▦ LIVE' : '— empty —'}</text>
    <path d="M770 382 l14 -18 l-8 0 l16 -20" fill="none" stroke="#ffd98a" stroke-width="4"/>`;
  return hotspot('fit-fuse', 742, 286, 150, 118, 'fuse box', inner);
}

function door(s) {
  const open = s.phase === 'escaped';
  const bolt = (done, y, label) =>
    `<rect x="1046" y="${y}" width="${done ? 34 : 92}" height="20" rx="6"
       fill="${done ? '#38c172' : '#8a3b34'}" stroke="#0d1522" stroke-width="3"/>
     <text x="1150" y="${y + 16}" font-size="14" fill="${done ? '#7ee2a0' : '#e8a0a0'}">${label}</text>`;
  const keypadInner = `<rect x="1052" y="252" width="92" height="118" rx="10" fill="#101a2c" stroke="${s.locks.keypad ? '#38c172' : '#c9a227'}" stroke-width="4"/>
    <rect x="1064" y="264" width="68" height="26" rx="4" fill="${s.locks.keypad ? '#1d4a30' : '#26324a'}"/>
    <text x="1098" y="283" text-anchor="middle" font-size="16" fill="${s.locks.keypad ? '#7ee2a0' : '#ffd98a'}"
      font-family="Courier New,monospace">${s.locks.keypad ? 'OPEN' : '• • • •'}</text>
    ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
      `<circle cx="${1076 + c * 22}" cy="${308 + r * 20}" r="7" fill="#3a4c6e" stroke="#8fa3bf"/>`).join('')).join('')}`;
  const dialsInner = `<rect x="1052" y="404" width="176" height="86" rx="10" fill="#101a2c" stroke="${s.locks.dials ? '#38c172' : '#c9a227'}" stroke-width="4"/>
    ${s.dials.map((sym, i) => `<circle cx="${1078 + i * 42}" cy="440" r="18" fill="#26324a" stroke="#8fa3bf" stroke-width="3"/>
      <text x="${1078 + i * 42}" y="449" text-anchor="middle" font-size="21" fill="#ffd98a">${SYMBOL_GLYPH[sym]}</text>
      <text x="${1078 + i * 42}" y="478" text-anchor="middle" font-size="10" fill="#8fa3bf">${sym.toUpperCase()}</text>`).join('')}`;
  const padlockInner = `<path d="M1080 548 v-26 a18 18 0 0 1 36 0 v26" fill="none"
      stroke="${s.locks.padlock ? '#38c172' : '#c9d4e6'}" stroke-width="9"
      ${s.locks.padlock ? 'transform="rotate(-24 1080 548)"' : ''}/>
    <rect x="1068" y="546" width="60" height="50" rx="9" fill="${s.locks.padlock ? '#2c6e46' : '#8a6d3b'}" stroke="#0d1522" stroke-width="4"/>
    <circle cx="1098" cy="566" r="7" fill="#0d1522"/>
    <rect x="1095" y="566" width="6" height="14" fill="#0d1522"/>`;
  return `<g>
    <rect x="1022" y="72" width="226" height="574" rx="10" fill="${open ? '#f2c98a' : '#33455f'}" stroke="#241a10" stroke-width="10"/>
    ${open ? '<path d="M1022 646 L1248 646 L1248 72 L1150 110 L1150 610 Z" fill="#8a6a42" opacity=".85"/>'
      : `<rect x="1046" y="182" width="178" height="36" rx="8" fill="#2a3a52" stroke="#1a2639" stroke-width="5"/>
         <text x="1135" y="207" text-anchor="middle" font-size="21" fill="#ffd98a">three locks · ${locksOpen(s)} / 3 open</text>`}
    ${bolt(s.locks.keypad, 228, 'keypad bolt')}
    ${hotspot('open-keypad', 1052, 252, 92, 118, '', keypadInner)}
    ${bolt(s.locks.dials, 380, 'dial bolt')}
    ${hotspot('open-dials', 1052, 404, 176, 86, '', dialsInner)}
    ${hotspot('open-padlock', 1062, 510, 74, 92, 'padlock', padlockInner)}
    <g class="hotspot" data-action="push-door">
      <rect class="glow" x="1150" y="510" width="86" height="92" rx="12" fill="none" stroke="#ffd98a" stroke-width="3"/>
      <circle cx="1193" cy="552" r="17" fill="#c9a227" stroke="#0d1522" stroke-width="4"/>
      <text x="1193" y="592" text-anchor="middle" font-size="14" fill="#ffd98a">push door</text></g>
  </g>`;
}

export function roomSvg(s) {
  const floor = Array.from({ length: 9 }, (_, i) =>
    `<line x1="0" y1="${648 + i * 9}" x2="1280" y2="${648 + i * 9}" stroke="#241a10" stroke-width="2" opacity=".6"/>`).join('');
  return `<svg viewBox="0 0 1280 720" role="img" aria-label="The night signal room">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b3c58"/><stop offset=".72" stop-color="#1d2a42"/>
      <stop offset="1" stop-color="#141e30"/>
    </linearGradient>
    <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffd98a" stop-opacity=".34"/>
      <stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#wall)"/>
  <rect y="646" width="1280" height="74" fill="#3a2a1a"/>
  ${floor}
  <ellipse cx="640" cy="300" rx="560" ry="330" fill="url(#lampGlow)"/>
  <line x1="640" y1="54" x2="640" y2="96" stroke="#0d1522" stroke-width="5"/>
  <path d="M606 128 L640 92 L674 128 Z" fill="#27405e" stroke="#c9a227" stroke-width="3"/>
  <circle cx="640" cy="132" r="13" fill="#ffe6b0"/>
  ${timetable(s)}
  ${windowRain(s)}
  ${clock()}
  ${lampBoard(s)}
  ${fuseBox(s)}
  ${desk(s)}
  ${leverFrame(s)}
  <g class="hotspot" data-action="take-iron-key">
    <rect class="glow" x="464" y="362" width="132" height="64" rx="12" fill="none" stroke="#ffd98a" stroke-width="3"/>
    <rect x="464" y="362" width="132" height="64" fill="transparent"/></g>
  ${door(s)}
  <text x="836" y="470" text-anchor="middle" font-size="16" font-style="italic" fill="#8fa3bf">
    rain on the glass, last train gone,</text>
  <text x="836" y="494" text-anchor="middle" font-size="16" font-style="italic" fill="#8fa3bf">
    three locks between you and dawn.</text>
  <rect x="742" y="520" width="188" height="104" rx="10" fill="#18243a" stroke="#4a3826" stroke-width="4"/>
  <text x="836" y="548" text-anchor="middle" font-size="14" letter-spacing="2" fill="#ffd98a">HOW IT WORKS</text>
  <text x="836" y="574" text-anchor="middle" font-size="14" fill="#dfe7f2">click things · read the room</text>
  <text x="836" y="596" text-anchor="middle" font-size="14" fill="#dfe7f2">every clue is in plain sight</text>
  </svg>`;
}
