# VOIDLIGHT SURVEY

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/0x697/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/0x697/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

A complete space exploration game, built for the
[make.fun "Make the best space exploration game" bounty](https://make.fun/c/best-space-exploration-game-20261204-1200).

## The game

You fly the survey skiff **SSV Cakrawala** through the Cakrawala sector: six
original worlds (Tirta, Bara, Rimba, Pasir, Kabut, Bayu), two stations
(Halimun Station, Pelabuhan Senja), derelict ships, anomalies, and an
asteroid belt around the star Surya.

- **Fly Newtonian**: W thrusts, A/D turn, S brakes. Drift is real, and every
  burn costs fuel.
- **Scan to discover**: hold E near a planet, derelict or anomaly to chart it.
  Every discovery lands in the Captain's Log and pays credits, ore or
  Xenofossils.
- **Contracts with deadlines**: station bulletins pay for deliveries before a
  Sol runs out. Fuel, time and route are one decision.
- **Hazards**: asteroid collisions, solar flares with a warning and a radiation
  zone, and the oldest danger of all — running dry far from help.
- **Progression**: credits buy a bigger tank, a deep scanner and a shield at
  stations. Survey 100% of the sector and dock home to complete the mission.

Score = credits + survey% + discoveries + contracts. All art is drawn in
canvas code and all sound is synthesised live with WebAudio — no external
assets, no network requests.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

W thrust · A/D turn · S brake · E hold to scan · F dock · M mute · P pause · R restart

## Files

- `game/index.html` — the page, HUD and panels
- `game/css/style.css` — the interface
- `game/js/config.js` — tuning, planets, contracts, upgrades
- `game/js/random.js` — seeded RNG
- `game/js/sector.js` — sector generation
- `game/js/physics.js` — Newtonian ship movement
- `game/js/scan.js` — hold-to-scan and survey progress
- `game/js/contracts.js` — contracts and the station shop
- `game/js/audio.js` — synthesised WebAudio sounds
- `game/js/state.js` — game state, save/load, score
- `game/js/render.js` — canvas drawing
- `game/js/ui.js` — HUD, Captain's Log, station and end screens
- `game/js/shots.js` — posed demo states for screenshots
- `game/js/main.js` — game loop and input
- `main.ts` — the make.fun entrypoint (builds the dossier)
- `screenshots/` — four real renders of the game

## License

MIT — see [LICENSE](LICENSE).
