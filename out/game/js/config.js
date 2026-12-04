// VOIDLIGHT SURVEY — config.js
// Every tuning number and piece of fiction the game runs on, in one place.
// Nothing here is copied from another game: names, places and numbers are original.

export const WORLD = { width: 3200, height: 2000 };

export const STAR = {
  name: 'Surya',
  x: 700,
  y: 900,
  radius: 90,
  scoopRadius: 240,
  scoopRate: 9, // fuel per second while scooping
};

export const SHIP = {
  thrustAccel: 150, // px per second squared
  turnSpeed: 2.8, // radians per second
  brakeAccel: 110,
  maxSpeed: 430,
  fuelMax: 100,
  fuelDrain: 5.5, // per second of thrust
  hullMax: 100,
  radius: 14,
};

// Planets of the Cakrawala sector. Positions are fixed by design; the seed only
// jitters them a little so every run reads the same map with a fresh feel.
export const PLANETS = [
  {
    id: 'tirta', name: 'Tirta', kind: 'Ocean world',
    x: 1150, y: 620, radius: 64,
    colors: ['#0b3d66', '#1b6ca8', '#3fa7d6', '#7fd4e8'],
    blurb: 'A blue marble of open ocean. Tide-locked currents hide old wrecks.',
    discoveries: [
      { id: 'tirta-ore', name: 'Abyssal ore vein', text: 'Sonar picked up a dense ore vein under Tirta\u2019s western shelf.', ore: 12, credits: 25 },
      { id: 'tirta-life', name: 'Plankton bloom', text: 'A glowing plankton bloom drifts across Tirta\u2019s night side. First life sign of the survey.', relics: 0, credits: 40 },
    ],
  },
  {
    id: 'bara', name: 'Bara', kind: 'Volcanic world',
    x: 1850, y: 480, radius: 52,
    colors: ['#3d0d05', '#8a1f0d', '#e25822', '#ffb347'],
    blurb: 'Lava rivers cut black basalt plains. The ground itself is still cooling.',
    discoveries: [
      { id: 'bara-ore', name: 'Basalt ore field', text: 'Fresh lava flows exposed a rich basalt ore field on Bara.', ore: 15, credits: 30 },
      { id: 'bara-ruin', name: 'Obsidian ruin', text: 'A half-buried obsidian arch on Bara. Someone built here, long ago.', relics: 1, credits: 60 },
    ],
  },
  {
    id: 'rimba', name: 'Rimba', kind: 'Jungle world',
    x: 2350, y: 1050, radius: 70,
    colors: ['#0d3312', '#1d6b2a', '#43a047', '#a5d6a7'],
    blurb: 'Canopy from pole to pole. The jungle hums on every frequency.',
    discoveries: [
      { id: 'rimba-life', name: 'Canopy chorus', text: 'Rimba\u2019s canopy sings back at the scanner. A whole ecosystem, talking.', credits: 55 },
      { id: 'rimba-ruin', name: 'Temple of vines', text: 'Stone steps under the vines of Rimba, carved with star charts.', relics: 1, credits: 70 },
    ],
  },
  {
    id: 'pasir', name: 'Pasir', kind: 'Desert world',
    x: 1750, y: 1500, radius: 58,
    colors: ['#4d3319', '#a67c37', '#d9a441', '#f2d492'],
    blurb: 'Dunes like a frozen sea. Something metal glints under the sand.',
    discoveries: [
      { id: 'pasir-ore', name: 'Dune ore cache', text: 'A dune collapse on Pasir uncovered a cache of refined ore ingots.', ore: 18, credits: 35 },
      { id: 'pasir-ruin', name: 'Buried lander', text: 'An old lander sleeps under Pasir\u2019s dunes, its log intact. Xenofossil aboard.', relics: 1, credits: 65 },
    ],
  },
  {
    id: 'kabut', name: 'Kabut', kind: 'Gas giant',
    x: 2750, y: 650, radius: 110,
    colors: ['#3a2b4d', '#7a5c9e', '#c9a86a', '#e8dcc3'],
    blurb: 'Banded clouds wider than continents. Storms here outlive crews.',
    discoveries: [
      { id: 'kabut-gas', name: 'Helium-3 pocket', text: 'Kabut\u2019s upper clouds hold a harvestable helium-3 pocket.', ore: 10, credits: 45 },
      { id: 'kabut-storm', name: 'Eye of the storm', text: 'Inside Kabut\u2019s great storm, the scanner found a stable calm. And a signal.', relics: 1, credits: 80 },
    ],
  },
  {
    id: 'bayu', name: 'Bayu', kind: 'Storm world',
    x: 900, y: 1550, radius: 48,
    colors: ['#0d2b2b', '#14707a', '#4db6ac', '#cfebe8'],
    blurb: 'Winds that never stop. The sky is one long teal bruise.',
    discoveries: [
      { id: 'bayu-ore', name: 'Wind-carved ore', text: 'Bayu\u2019s winds stripped a cliff to bare ore. Easy pickings, if you can land the scan.', ore: 14, credits: 30 },
      { id: 'bayu-life', name: 'Sky plankton', text: 'Bayu\u2019s upper air carries drifting sky plankton. Life, riding the wind.', credits: 50 },
    ],
  },
];

export const STATIONS = [
  {
    id: 'halimun', name: 'Halimun Station', x: 1000, y: 830,
    blurb: 'A quiet research ring above Tirta. The crew trades in stories and spare parts.',
  },
  {
    id: 'senja', name: 'Pelabuhan Senja', x: 2050, y: 1330,
    blurb: 'A working port over Pasir. Ore in, credits out, no questions asked.',
  },
];

export const DERELICTS = [
  { id: 'derelict-1', name: 'Derelict KRI Nusa', x: 2600, y: 1500, blurb: 'A dead freighter, lights out, cargo doors open to the dark.' },
  { id: 'derelict-2', name: 'Derelict Pelita', x: 520, y: 420, blurb: 'A survey ship that never came home. Its beacon still blinks.' },
];

export const ANOMALIES = [
  { id: 'anomaly-1', name: 'Anomali Sinar', x: 1500, y: 950 },
  { id: 'anomaly-2', name: 'Anomali Gema', x: 2900, y: 1200 },
  { id: 'anomaly-3', name: 'Anomali Pusar', x: 620, y: 1300 },
];

// Contracts handed out at stations. Deadlines are in Sols; 1 Sol = 60 s of flight.
export const CONTRACTS = [
  {
    id: 'c-fossil', stationId: 'halimun', title: 'Xenofossil Run',
    text: 'Halimun wants 3 Xenofossils for the archive. Bring them before Sol 12.',
    need: { relics: 3 }, reward: 120, deadlineSol: 12,
  },
  {
    id: 'c-ore', stationId: 'senja', title: 'Ore Haul',
    text: 'Pelabuhan Senja needs 40 Ore to finish a hull. Deliver before Sol 18.',
    need: { ore: 40 }, reward: 150, deadlineSol: 18,
  },
  {
    id: 'c-anomaly', stationId: 'halimun', title: 'Anomaly Report',
    text: 'Chart 2 anomalies for Halimun\u2019s science desk. Due before Sol 15.',
    need: { anomalies: 2 }, reward: 100, deadlineSol: 15,
  },
];

export const UPGRADES = [
  { id: 'tank1', name: 'Fuel Tank Mk II', cost: 80, text: '+50 max fuel. Fly further between stops.' },
  { id: 'tank2', name: 'Fuel Tank Mk III', cost: 120, text: '+50 max fuel. Requires Mk II.', requires: 'tank1' },
  { id: 'scanner', name: 'Deep Scanner', cost: 90, text: 'Scan 40% faster, +60 scan range.' },
  { id: 'shield', name: 'Ablative Shield', cost: 100, text: 'Asteroid hits hurt half as much.' },
];

export const ECONOMY = {
  refuelCostPerUnit: 1, // 1 credit per fuel unit at a station
  repairCostPerUnit: 2, // 2 credits per hull point
  oreSellPrice: 2, // credits per ore when sold at a station
};

export const HAZARDS = {
  asteroidCount: 64,
  asteroidBelt: { cx: 700, cy: 900, rMin: 460, rMax: 720 },
  collisionDamage: 9,
  flareWarnSeconds: 8,
  flareSeconds: 12,
  flareInterval: 95, // seconds between flares
  flareRadius: 520, // radiation zone around the star while flaring
  flareHullDrain: 2.2, // hull per second inside the zone
};

export const SOL_SECONDS = 60;
export const SCAN = {
  baseRange: 260,
  baseSeconds: 3.0,
  scannerRangeBonus: 60,
  scannerTimeFactor: 0.6,
};

export const SCORE = {
  perCredit: 1,
  perSurveyPercent: 5,
  perDiscovery: 20,
  perContract: 50,
};

export const KEYS = {
  thrust: ['KeyW', 'ArrowUp'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  brake: ['KeyS', 'ArrowDown'],
  scan: ['KeyE', 'Space'],
  dock: ['KeyF'],
  mute: ['KeyM'],
  pause: ['KeyP', 'Escape'],
};
