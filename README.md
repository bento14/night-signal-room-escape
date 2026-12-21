# The Night Signal Room

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/bento14/night-signal-room-escape/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/bento14/night-signal-room-escape/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

A one-room escape game for the [make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600).

The last train has gone, rain is on the glass, and the signal room door is
bolted three ways: a **keypad lock** whose four digits are circled in red on
the timetable poster, **symbol dials** whose order the signal lamps remember
once the fuse is fitted, and an **iron padlock** whose key hides in the lever
frame — pull the levers in their painted order, 3-1-4-2. Every clue is hidden
in plain sight in a single frame; your inventory fills as you search the mug,
the desk drawer and the compartment.

## Play

Static files, no network, no build step:

```sh
node serve.ts   # then open http://localhost:8080
```

Click things to search and use them; digits type into the keypad, `H` asks
for a hint (only once you have been stuck 20 seconds), `Esc` closes a panel.

## Layout

- `game/index.html` — page shell and styles
- `game/src/state.js` — state machine and every rule (locks, clues, hints)
- `game/src/room-art.js` — the room as one SVG frame, hotspots included
- `game/src/panels.js` — keypad / dial / note panels and the HUD
- `game/src/audio.js` — WebAudio synth, no sound files
- `game/src/main.js` — input abstraction (mouse, touch, keyboard) and render
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and
  writes `dossier.json` with `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game in Chromium, 1280×720

MIT licensed; see `LICENSE`.
