# Rooftop Rumble — Vera vs Bram

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/emasinves0-commits/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/emasinves0-commits/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

A complete, original two-player fighting game for the make.fun bounty
"Make the best two-player fighting game". Two fighters share one screen on
a neon rooftop in the fictional Halcyon City: **Vera**, the Skyline Fencer
(long reach, fast hands), against **Bram**, the Quake Brawler (short reach,
huge damage). Best of 3 rounds, 60-second timer, health bars, a meter that
charges a special move, blocks with chip damage, hitstop, screen shake and
hit sparks. Everything is drawn and synthesized in code — no copied art,
no copied names, no network requests.

## Play

Serve `game/` with any static server (`node serve.ts`, then open
http://localhost:8080) and press Enter — or click — to fight.

| | P1 — Vera | P2 — Bram |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Light attack | F | , |
| Heavy attack | G | . |
| Special (50 meter) | H | / |

## The match-up

- **Vera** wins the poke war: her Flick Thrust reaches 82px and recovers
  in 8 frames; her Skyline Lunge closes 168px in one dash.
- **Bram** wins every trade up close: his Rooftop Haymaker deals 16
  damage and his Quake Slam 19, but both are slow to start and long to
  recover — whiff one and Vera punishes.
- Blocking stops the damage but not the chip, and a blocked heavy still
  pushes you to the roof's edge. Meter builds when you deal and take hits;
  at 50, your special is ready.

## Layout

- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored library.
- `game/index.html` — the page; `game/src/` is the game, one job per file:
  `config` (numbers), `moves` (attack data), `input` (two keyboards),
  `fighter` (state machine), `combat` (hits + rounds), `effects`
  (sparks, shake, numbers), `audio` (synthesized sounds), `render`
  (stage, fighters, HUD), `shots` (deterministic screenshot staging),
  `main` (loop + wiring).
- `screenshots/` — 4 real renders of the game's own code (cover first).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `serve.ts` — local static server for play-testing.

## Screenshots

`shots.json` lists the staged shots: `1-clash` (both heavies connect),
`2-play` (Vera's thrust lands), `3-start` (title screen), `4-ko`
(Bram down, K.O. banner). Each is taken from the game itself with
`?shot=<name>` — the same code, the same frame, every time.
