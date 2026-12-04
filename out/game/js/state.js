// VOIDLIGHT SURVEY — state.js
// The whole game in one object: the sector, the ship, the crew's holds, the
// mission clock, the log. Also save/load (localStorage) and the score, so the
// rest of the game never has to know how any of it is stored.

import { SHIP, SCORE, SOL_SECONDS, HAZARDS } from './config.js';
import { buildSector } from './sector.js';
import { surveyPercent, discoveryCount } from './scan.js';
import { createShip } from './physics.js';
import { createContracts, createUpgrades, expireContracts } from './contracts.js';

export const SAVE_KEY = 'voidlight-survey-save-v1';

export function createGame(seed) {
  const sector = buildSector(seed);
  const ship = createShip();
  // Start parked beside Halimun Station, the crew's home port.
  ship.x = 1000;
  ship.y = 760;
  return {
    seed,
    sector,
    ship,
    status: 'title', // title | playing | docked | complete | gameover
    time: 0, // seconds of flight
    sol: 1,
    solClock: 0, // seconds into the current Sol
    resources: { credits: 40, ore: 0, relics: 0 },
    contracts: createContracts(),
    upgrades: createUpgrades(),
    log: [],
    scan: { target: null, progress: 0 },
    dockedStation: null,
    flare: { nextIn: 70, warning: 0, active: 0 },
    strandedTimer: 0,
    message: '',
    messageTimer: 0,
    stats: { contractsDone: 0, discoveries: 0, flaresSurvived: 0 },
    endReason: '',
    endScore: 0,
  };
}

// Write one line into the Captain's Log. Newest first, capped at 40 entries.
export function addLog(game, text) {
  game.log.unshift({ sol: game.sol, text });
  if (game.log.length > 40) game.log.length = 40;
}

// A toast message over the viewport, shown for a few seconds.
export function flashMessage(game, text, seconds = 4) {
  game.message = text;
  game.messageTimer = seconds;
}

// Advance the mission clock. Returns contracts that just failed.
export function advanceClock(game, dt) {
  game.time += dt;
  game.solClock += dt;
  if (game.solClock >= SOL_SECONDS) {
    game.solClock -= SOL_SECONDS;
    game.sol += 1;
    addLog(game, `Sol ${game.sol} begins. The sector turns, the deadlines do not wait.`);
  }
  return expireContracts(game.contracts, game.sol);
}

// Solar flare cycle: quiet, warning, then the star burns for a while.
export function advanceFlare(game, dt) {
  const f = game.flare;
  if (f.active > 0) {
    f.active -= dt;
    if (f.active <= 0) {
      f.nextIn = HAZARDS.flareInterval;
      game.stats.flaresSurvived += 1;
      addLog(game, 'The flare burns out. Surya goes quiet again.');
    }
    return 'active';
  }
  if (f.warning > 0) {
    f.warning -= dt;
    if (f.warning <= 0) {
      f.active = HAZARDS.flareSeconds;
      return 'started';
    }
    return 'warning';
  }
  f.nextIn -= dt;
  if (f.nextIn <= 0) {
    f.warning = HAZARDS.flareWarnSeconds;
    return 'warned';
  }
  return 'quiet';
}

// The final score: credits, survey progress, discoveries, contracts done.
export function computeScore(game) {
  const survey = surveyPercent(game.sector);
  return Math.round(
    game.resources.credits * SCORE.perCredit
    + survey * SCORE.perSurveyPercent
    + discoveryCount(game.sector) * SCORE.perDiscovery
    + game.stats.contractsDone * SCORE.perContract,
  );
}

// Survey is done when every site is fully charted.
export function isSurveyComplete(game) {
  return surveyPercent(game.sector) >= 100;
}

// End the run: freeze the game, record why and the score.
export function endGame(game, reason) {
  game.status = reason === 'complete' ? 'complete' : 'gameover';
  game.endReason = reason;
  game.endScore = computeScore(game);
}

// Save the run to localStorage so a crew can pick it up later.
export function saveGame(game) {
  try {
    const data = {
      seed: game.seed,
      time: game.time,
      sol: game.sol,
      ship: game.ship,
      resources: game.resources,
      upgrades: game.upgrades,
      contracts: game.contracts,
      log: game.log,
      stats: game.stats,
      sector: {
        planets: game.sector.planets.map((p) => ({ id: p.id, scanned: p.scanned, discoveries: p.discoveries.map((d) => d.found) })),
        derelicts: game.sector.derelicts.map((d) => ({ id: d.id, scanned: d.scanned })),
        anomalies: game.sector.anomalies.map((a) => ({ id: a.id, scanned: a.scanned })),
      },
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

// Load a saved run, rebuilding the sector from its seed first.
export function loadGame() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const game = createGame(data.seed);
    game.time = data.time || 0;
    game.sol = data.sol || 1;
    Object.assign(game.ship, data.ship);
    Object.assign(game.resources, data.resources);
    Object.assign(game.upgrades, data.upgrades);
    game.contracts = data.contracts;
    game.log = data.log || [];
    Object.assign(game.stats, data.stats);
    for (const saved of data.sector.planets) {
      const p = game.sector.planets.find((x) => x.id === saved.id);
      if (p) {
        p.scanned = saved.scanned;
        p.discoveries.forEach((d, i) => { d.found = !!saved.discoveries[i]; });
      }
    }
    for (const saved of data.sector.derelicts) {
      const d = game.sector.derelicts.find((x) => x.id === saved.id);
      if (d) d.scanned = saved.scanned;
    }
    for (const saved of data.sector.anomalies) {
      const a = game.sector.anomalies.find((x) => x.id === saved.id);
      if (a) a.scanned = saved.scanned;
    }
    game.status = 'playing';
    return game;
  } catch (e) {
    return null;
  }
}

export function clearSave() {
  try { window.localStorage.removeItem(SAVE_KEY); } catch (e) { /* no storage */ }
}
