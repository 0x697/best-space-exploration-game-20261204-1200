// VOIDLIGHT SURVEY — sector.js
// Builds the Cakrawala sector from a seed: planets, stations, derelicts,
// anomalies, the asteroid belt and the starfield. Fixed design positions with a
// small seeded jitter, so the map is the same every run but never pixel-identical.

import { WORLD, STAR, PLANETS, STATIONS, DERELICTS, ANOMALIES, HAZARDS } from './config.js';
import { mulberry32, range } from './random.js';

// A star is just a point with a size and a twinkle phase.
function makeStarfield(rng, count) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: range(rng, 0, WORLD.width),
      y: range(rng, 0, WORLD.height),
      r: range(rng, 0.6, 2.2),
      phase: range(rng, 0, Math.PI * 2),
      // depth 0 = far (slow parallax), 1 = near (fast parallax)
      depth: range(rng, 0.15, 1),
      warm: rng() < 0.18,
    });
  }
  return stars;
}

function makeAsteroids(rng) {
  const rocks = [];
  const belt = HAZARDS.asteroidBelt;
  for (let i = 0; i < HAZARDS.asteroidCount; i++) {
    const angle = range(rng, 0, Math.PI * 2);
    const dist = range(rng, belt.rMin, belt.rMax);
    rocks.push({
      x: belt.cx + Math.cos(angle) * dist,
      y: belt.cy + Math.sin(angle) * dist,
      r: range(rng, 6, 20),
      vx: range(rng, -6, 6),
      vy: range(rng, -6, 6),
      rot: range(rng, 0, Math.PI * 2),
      rotSpeed: range(rng, -0.4, 0.4),
      shade: range(rng, 0.35, 0.75),
    });
  }
  // A few strays drift through open space so the route is never safe.
  for (let i = 0; i < 18; i++) {
    rocks.push({
      x: range(rng, 200, WORLD.width - 200),
      y: range(rng, 200, WORLD.height - 200),
      r: range(rng, 5, 14),
      vx: range(rng, -9, 9),
      vy: range(rng, -9, 9),
      rot: range(rng, 0, Math.PI * 2),
      rotSpeed: range(rng, -0.5, 0.5),
      shade: range(rng, 0.35, 0.7),
    });
  }
  return rocks;
}

// Turn a planet definition into a live body: jittered position, a slow spin,
// surface detail dots and its two discoveries waiting to be found.
function makePlanet(def, rng) {
  const jitter = 26;
  const spots = [];
  for (let i = 0; i < 14; i++) {
    const a = range(rng, 0, Math.PI * 2);
    const d = range(rng, 0, def.radius * 0.75);
    spots.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, r: range(rng, 3, 9), c: Math.floor(range(rng, 0, def.colors.length)) });
  }
  return {
    id: def.id,
    name: def.name,
    kind: def.kind,
    x: def.x + range(rng, -jitter, jitter),
    y: def.y + range(rng, -jitter, jitter),
    radius: def.radius,
    colors: def.colors,
    blurb: def.blurb,
    spin: range(rng, 0.02, 0.09),
    spinPhase: range(rng, 0, Math.PI * 2),
    spots,
    discoveries: def.discoveries.map((d) => ({ ...d, found: false })),
    scanned: 0, // discoveries found so far
  };
}

export function buildSector(seed) {
  const rng = mulberry32(seed);
  const planets = PLANETS.map((def) => makePlanet(def, rng));
  const stations = STATIONS.map((s) => ({ ...s, docked: false }));
  const derelicts = DERELICTS.map((d) => ({
    ...d,
    x: d.x + range(rng, -20, 20),
    y: d.y + range(rng, -20, 20),
    angle: range(rng, 0, Math.PI * 2),
    discoveries: [{
      id: `${d.id}-salvage`,
      name: `${d.name} salvage`,
      text: `Boarded ${d.name}. Its hold still carries sealed cargo and a captain's log.`,
      ore: 10, credits: 50, relics: 0,
    }],
    scanned: 0,
  }));
  const anomalies = ANOMALIES.map((a) => ({
    ...a,
    radius: 26,
    phase: range(rng, 0, Math.PI * 2),
    discoveries: [{
      id: `${a.id}-reading`,
      name: `${a.name} reading`,
      text: `${a.name} resolved into a stable signal: a beacon, counting down from a number no one recognises.`,
      credits: 45, relics: 0, ore: 0,
    }],
    scanned: 0,
  }));
  return {
    seed,
    star: { ...STAR },
    planets,
    stations,
    derelicts,
    anomalies,
    asteroids: makeAsteroids(rng),
    stars: makeStarfield(rng, 340),
  };
}

// Every scannable site in the sector, in one list, for the survey counter.
export function allSites(sector) {
  return [...sector.planets, ...sector.derelicts, ...sector.anomalies];
}

// Distance between two points.
export function dist(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}
