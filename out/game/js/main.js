// VOIDLIGHT SURVEY — main.js
// The game loop: input, physics, scanning, hazards, contracts, rendering.
// W thrusts, A/D turn, S brakes, E scans, F docks, M mutes, P pauses, R restarts.

import { KEYS, STAR, HAZARDS, SHIP } from './config.js';
import { createGame, addLog, flashMessage, advanceClock, advanceFlare, computeScore, isSurveyComplete, endGame, saveGame, loadGame, clearSave } from './state.js';
import { buildSector, dist } from './sector.js';
import { stepShip, stepAsteroids, circlesHit } from './physics.js';
import { nearestScannable, advanceScan, surveyPercent, anomaliesCharted } from './scan.js';
import { completeContract, buyUpgrade, refuel, repair, sellOre, upgradeList } from './contracts.js';
import { createAudio, ensureAudio, setMuted, startHum, stopHum, playScanPing, playDiscovery, playDock, playPayout, playAlarm, playHit, playComplete } from './audio.js';
import { createCamera, followCamera, renderFrame } from './render.js';
import { updateHUD, updateLog, showStation, hideStation, showTitle, hideTitle, showEnd, hideEnd } from './ui.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');

const VIEW_W = 1280;
const VIEW_H = 720;
canvas.width = VIEW_W;
canvas.height = VIEW_H;

let game = createGame(seed);
let audio = createAudio();
let cam = createCamera(VIEW_W, VIEW_H);
let paused = false;
let lastTime = performance.now();
let pingTimer = 0;
let scanTarget = null; // site currently in scan range, for the range ring

const keys = {};

// ---- input ---------------------------------------------------------------

function keyIs(list, code) {
  return list.includes(code);
}

window.addEventListener('keydown', (e) => {
  if (keyIs(KEYS.thrust, e.code) || keyIs(KEYS.scan, e.code)) e.preventDefault();
  keys[e.code] = true;
  ensureAudio(audio);
  if (keyIs(KEYS.mute, e.code)) {
    audio.muted = !audio.muted;
    setMuted(audio, audio.muted);
    flashMessage(game, audio.muted ? 'Sound muted.' : 'Sound on.');
  }
  if (keyIs(KEYS.pause, e.code) && game.status === 'playing') {
    paused = !paused;
    flashMessage(game, paused ? 'Paused. Press P to resume.' : 'Resumed.');
  }
  if (e.code === 'KeyR' && (game.status === 'complete' || game.status === 'gameover')) {
    restart();
  }
  if (e.code === 'Enter' && game.status === 'title') {
    startGame();
  }
  if (keyIs(KEYS.dock, e.code)) {
    if (game.status === 'playing') tryDock();
    else if (game.status === 'docked') undock();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

window.addEventListener('voidlight-restart', () => restart());

canvas.addEventListener('pointerdown', () => {
  ensureAudio(audio);
  if (game.status === 'title') startGame();
});

function inputState() {
  return {
    left: KEYS.left.some((c) => keys[c]),
    right: KEYS.right.some((c) => keys[c]),
    thrust: KEYS.thrust.some((c) => keys[c]),
    brake: KEYS.brake.some((c) => keys[c]),
    scan: KEYS.scan.some((c) => keys[c]),
  };
}

// ---- flow ----------------------------------------------------------------

function startGame() {
  hideTitle();
  game.status = 'playing';
  addLog(game, 'Departed Halimun Station. SSV Cakrawala is underway, Sol 1.');
  flashMessage(game, 'Survey the sector: hold E near a planet to scan it.');
}

function restart() {
  clearSave();
  game = createGame(seed);
  paused = false;
  hideEnd();
  hideStation();
  showTitle();
  updateHUD(game);
  updateLog(game);
}

// Try to dock at a nearby station: close and slow.
function tryDock() {
  for (const station of game.sector.stations) {
    const d = dist(game.ship.x, game.ship.y, station.x, station.y);
    if (d < 90 && game.ship.speed < 60) {
      game.dockedStation = station;
      game.status = 'docked';
      game.ship.vx = 0;
      game.ship.vy = 0;
      stopHum(audio);
      playDock(audio);
      addLog(game, `Docked at ${station.name}. Fuel low, hull scuffed, holds full.`);
      // Survey done and home at last: the mission is complete.
      if (isSurveyComplete(game)) {
        endGame(game, 'complete');
        playComplete(audio);
        showEnd(game);
        saveGame(game);
        return;
      }
      showStation(game, station, stationHandlers);
      return;
    }
  }
  flashMessage(game, 'No station in docking range. Get close and slow down first.');
}

function undock() {
  if (!game.dockedStation) return;
  addLog(game, `Undocked from ${game.dockedStation.name}. Back to the dark.`);
  game.dockedStation = null;
  game.status = 'playing';
  hideStation();
}

const stationHandlers = {
  handIn(contractId) {
    const c = game.contracts.find((x) => x.id === contractId);
    if (!c || !game.dockedStation) return;
    const paid = completeContract(c, game);
    if (paid > 0) {
      playPayout(audio);
      addLog(game, `${c.title} complete: ${game.dockedStation.name} paid ${paid} CR.`);
      flashMessage(game, `Contract complete: +${paid} CR.`);
      saveGame(game);
    }
    showStation(game, game.dockedStation, stationHandlers);
    updateHUD(game);
    updateLog(game);
  },
  buy(upgradeId) {
    const u = upgradeList().find((x) => x.id === upgradeId);
    if (!u) return;
    if (buyUpgrade(u, game)) {
      playPayout(audio);
      addLog(game, `Installed ${u.name} at ${game.dockedStation.name}.`);
      flashMessage(game, `${u.name} installed.`);
      saveGame(game);
    } else {
      flashMessage(game, 'Cannot buy that: not enough credits, or a prerequisite is missing.');
    }
    showStation(game, game.dockedStation, stationHandlers);
    updateHUD(game);
  },
  stationAction(action) {
    if (!game.dockedStation) return;
    if (action === 'refuel') {
      const n = refuel(game);
      flashMessage(game, n > 0 ? `Refuelled ${n} units.` : 'Tank already full, or no credits.');
    } else if (action === 'repair') {
      const n = repair(game);
      flashMessage(game, n > 0 ? `Hull repaired +${n}.` : 'Hull already sound, or no credits.');
    } else if (action === 'sell') {
      const paid = sellOre(game);
      if (paid > 0) {
        playPayout(audio);
        flashMessage(game, `Sold ore for ${paid} CR.`);
      }
    } else if (action === 'undock') {
      undock();
      return;
    }
    saveGame(game);
    showStation(game, game.dockedStation, stationHandlers);
    updateHUD(game);
  },
};

// ---- per-frame update -----------------------------------------------------

function update(dt) {
  if (game.status !== 'playing') return;
  const input = inputState();

  // Mission clock and flare cycle.
  const failed = advanceClock(game, dt);
  for (const c of failed) {
    addLog(game, `Contract expired: ${c.title} missed its Sol ${c.deadlineSol} deadline.`);
    flashMessage(game, `Contract expired: ${c.title}.`);
  }
  const flareState = advanceFlare(game, dt);
  if (flareState === 'warned') {
    playAlarm(audio);
    addLog(game, 'WARNING: Surya is flaring. Radiation zone forming — stay clear!');
  }
  if (flareState === 'started') {
    addLog(game, 'Solar flare! Radiation burns around Surya.');
  }

  // Ship.
  const report = stepShip(game.ship, input, dt);
  if (report.burned) startHum(audio);
  else stopHum(audio);
  if (report.scooped) {
    pingTimer -= dt;
    if (pingTimer <= 0) {
      pingTimer = 0.5;
      flashMessage(game, 'Ramscoop drinking plasma from Surya… fuel rising.', 1);
    }
  }

  stepAsteroids(game.sector.asteroids, dt);

  // Asteroid collisions: damage, bounce, knock.
  for (const rock of game.sector.asteroids) {
    if (circlesHit(game.ship.x, game.ship.y, SHIP.radius, rock.x, rock.y, rock.r)) {
      const dmg = game.upgrades.shield ? HAZARDS.collisionDamage / 2 : HAZARDS.collisionDamage;
      game.ship.hull -= dmg;
      playHit(audio);
      // Push the ship away from the rock and kill some velocity.
      const dx = game.ship.x - rock.x;
      const dy = game.ship.y - rock.y;
      const d = Math.hypot(dx, dy) || 1;
      game.ship.x = rock.x + (dx / d) * (rock.r + SHIP.radius + 2);
      game.ship.y = rock.y + (dy / d) * (rock.r + SHIP.radius + 2);
      game.ship.vx = (dx / d) * 120;
      game.ship.vy = (dy / d) * 120;
      addLog(game, `Asteroid strike! Hull -${Math.round(dmg)}. The belt does not forgive.`);
      flashMessage(game, `Asteroid hit! Hull ${Math.max(0, Math.ceil(game.ship.hull))}.`);
      break;
    }
  }

  // Planet collisions: a soft bounce, no damage, just embarrassment.
  for (const p of game.sector.planets) {
    if (circlesHit(game.ship.x, game.ship.y, SHIP.radius, p.x, p.y, p.radius)) {
      const dx = game.ship.x - p.x;
      const dy = game.ship.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      game.ship.x = p.x + (dx / d) * (p.radius + SHIP.radius + 1);
      game.ship.y = p.y + (dy / d) * (p.radius + SHIP.radius + 1);
      game.ship.vx = (dx / d) * Math.abs(game.ship.vx) * 0.4;
      game.ship.vy = (dy / d) * Math.abs(game.ship.vy) * 0.4;
    }
  }

  // Flare radiation: hull drains inside the zone around the star.
  if (game.flare.active > 0) {
    const dStar = dist(game.ship.x, game.ship.y, STAR.x, STAR.y);
    if (dStar < HAZARDS.flareRadius) {
      game.ship.hull -= HAZARDS.flareHullDrain * dt;
    }
  }

  // Scanning: hold E inside range of a site with something left to find.
  scanTarget = nearestScannable(game.sector, game.ship.x, game.ship.y, game.upgrades);
  game.scanTarget = scanTarget;
  if (input.scan && scanTarget) {
    const found = advanceScan(game.scan, scanTarget, dt, game.upgrades);
    pingTimer -= dt;
    if (pingTimer <= 0) {
      pingTimer = 0.35;
      playScanPing(audio, game.scan.progress);
    }
    if (found) {
      game.resources.ore += found.ore || 0;
      game.resources.relics += found.relics || 0;
      game.resources.credits += found.credits || 0;
      game.stats.discoveries += 1;
      playDiscovery(audio);
      addLog(game, `${found.name} on ${scanTarget.name}: ${found.text}`);
      flashMessage(game, `Discovery: ${found.name}! +${found.credits || 0} CR${found.ore ? `, +${found.ore} Ore` : ''}${found.relics ? `, +${found.relics} Xenofossil` : ''}`, 5);
      saveGame(game);
    }
  } else {
    game.scan.target = null;
    game.scan.progress = 0;
  }

  // Stranded: no fuel, barely moving, far from help.
  const nearHelp = game.sector.stations.some((s) => dist(game.ship.x, game.ship.y, s.x, s.y) < 200)
    || dist(game.ship.x, game.ship.y, STAR.x, STAR.y) < STAR.scoopRadius + 40;
  if (game.ship.fuel <= 0 && game.ship.speed < 8 && !nearHelp) {
    game.strandedTimer += dt;
    if (game.strandedTimer > 1) {
      flashMessage(game, `STRANDED — no fuel, no drift. ${Math.ceil(10 - game.strandedTimer)}s to call it.`, 1);
    }
    if (game.strandedTimer >= 10) {
      endGame(game, 'stranded');
    }
  } else {
    game.strandedTimer = 0;
  }

  // Hull zero: the run ends.
  if (game.ship.hull <= 0) {
    game.ship.hull = 0;
    endGame(game, game.flare.active > 0 ? 'flare' : 'hull');
  }

  // Survey complete + docked at a station = mission complete. Checked at dock,
  // and here in case the last scan finishes while already docked.
  if (isSurveyComplete(game) && game.status === 'playing') {
    flashMessage(game, 'SURVEY 100%! Return to any station to complete the mission.', 5);
  }

  if (game.messageTimer > 0) game.messageTimer -= dt;
}

// ---- render ---------------------------------------------------------------

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!paused && !shot) update(dt);
  followCamera(cam, game.ship.x, game.ship.y);
  // Station shot: shift the view so the docked ship sits right of the panel.
  if (shot === 'station') cam.x = Math.max(0, cam.x - 300);
  renderFrame(ctx, game, cam, now / 1000);
  if (game.status === 'complete' || game.status === 'gameover') {
    // End screen is drawn once, by the DOM, the first frame after the end.
    if (!frame.endShown) {
      frame.endShown = true;
      playComplete(audio);
      showEnd(game);
    }
  } else {
    frame.endShown = false;
  }
  updateHUD(game);
  updateLog(game);
  requestAnimationFrame(frame);
}

// ---- boot -----------------------------------------------------------------

if (shot) {
  applyShot(game, shot);
  if (shot === 'station' && game.dockedStation) {
    showStation(game, game.dockedStation, stationHandlers);
  }
  if (shot === 'end') {
    game.endScore = computeScore(game);
    showEnd(game);
  }
  if (shot === 'start') {
    showTitle();
  }
  hideTitleIfShot(shot);
} else {
  // Try to resume a saved run; otherwise the title screen.
  const saved = loadGame();
  if (saved) {
    game = saved;
    addLog(game, 'Resumed the survey. The sector waited for no one.');
  } else {
    showTitle();
  }
}

function hideTitleIfShot(s) {
  if (s === 'play' || s === 'station' || s === 'end') hideTitle();
}

updateHUD(game);
updateLog(game);
requestAnimationFrame(frame);

// Expose a tiny debug handle for play-testing from the console.
window.__voidlight = { get game() { return game; }, surveyPercent: () => surveyPercent(game.sector) };
