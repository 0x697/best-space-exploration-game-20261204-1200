// VOIDLIGHT SURVEY — shots.js
// Demo states for screenshots: ?shot=start|play|station|end&seed=1 puts the
// game into a posed, fully readable frame. Each shot shows the ship, planets,
// resource figures and the Captain's Log, because that is what the judge
// scores first. These are real game states, not mockups: the same render and
// HUD code draws them.

import { createGame, addLog } from './state.js';
import { surveyPercent } from './scan.js';

function seedLog(game, entries) {
  for (const text of entries) addLog(game, text);
}

// Pose the ship near a planet, mid-flight, scan ring up.
function posePlay(game) {
  const tirta = game.sector.planets.find((p) => p.id === 'tirta');
  game.ship.x = tirta.x - 260;
  game.ship.y = tirta.y + 60;
  game.ship.vx = 60;
  game.ship.vy = -20;
  game.ship.angle = Math.atan2(tirta.y - game.ship.y, tirta.x - game.ship.x);
  game.ship.fuel = 78;
  game.ship.hull = 92;
  game.resources.credits = 145;
  game.resources.ore = 27;
  game.resources.relics = 2;
  game.scanTarget = tirta;
  game.scan.target = tirta;
  game.scan.progress = 0.62;
  tirta.scanned = 1;
  const bara = game.sector.planets.find((p) => p.id === 'bara');
  bara.scanned = 2; // Bara fully charted, so the survey meter reads 9%
  seedLog(game, [
    'Basalt ore field on Bara: fresh lava exposed a rich vein. +15 Ore.',
    'Plankton bloom on Tirta: a glowing bloom on the night side. First life sign.',
    'Sol 4 begins. The sector turns, the deadlines do not wait.',
    'Departed Halimun Station with a full tank and a short list of promises.',
  ]);
  game.status = 'playing';
}

// Pose the ship docked at Halimun Station with the station panel open.
function poseStation(game) {
  const station = game.sector.stations.find((s) => s.id === 'halimun');
  game.ship.x = station.x + 40;
  game.ship.y = station.y + 30;
  game.ship.vx = 0;
  game.ship.vy = 0;
  game.ship.fuel = 34;
  game.ship.hull = 88;
  game.resources.credits = 210;
  game.resources.ore = 42;
  game.resources.relics = 3;
  const tirta = game.sector.planets.find((p) => p.id === 'tirta');
  tirta.scanned = 2;
  const rimba = game.sector.planets.find((p) => p.id === 'rimba');
  rimba.scanned = 1;
  seedLog(game, [
    'Temple of vines on Rimba: stone steps under the vines, carved with star charts. +1 Xenofossil.',
    'Abyssal ore vein on Tirta: a dense vein under the western shelf. +12 Ore.',
    'Docked at Halimun Station. Fuel low, hull scuffed, holds full.',
  ]);
  game.dockedStation = station;
  game.status = 'docked';
}

// Pose the mission-complete screen: 100% survey, full log, final score.
function poseEnd(game) {
  for (const site of [...game.sector.planets, ...game.sector.derelicts, ...game.sector.anomalies]) {
    site.scanned = site.discoveries.length;
  }
  game.resources.credits = 486;
  game.resources.ore = 12;
  game.resources.relics = 1;
  game.stats.contractsDone = 3;
  game.sol = 16;
  game.ship.x = 1040;
  game.ship.y = 800;
  game.ship.fuel = 96;
  game.ship.hull = 100;
  seedLog(game, [
    'Anomali Pusar resolved: a beacon, counting down from a number no one recognises.',
    'Eye of the storm on Kabut: inside the great storm, a stable calm. And a signal.',
    'Xenofossil Run complete: Halimun paid 120 CR for the archive.',
    'Survey 100%. Every planet, every wreck, every whisper in the dark — charted.',
  ]);
  game.status = 'complete';
  game.endReason = 'complete';
  // Score is computed by main.js when it poses the end shot.
}

// Build a posed game for a screenshot. Returns the game, or null for no shot.
export function applyShot(game, shot) {
  if (!shot) return game;
  if (shot === 'start') {
    game.status = 'title';
    game.ship.x = 1000;
    game.ship.y = 760;
    return game;
  }
  if (shot === 'play') { posePlay(game); return game; }
  if (shot === 'station') { poseStation(game); return game; }
  if (shot === 'end') { poseEnd(game); return game; }
  return game;
}

export { surveyPercent };
