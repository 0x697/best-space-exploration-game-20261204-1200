// VOIDLIGHT SURVEY — scan.js
// Hold-to-scan: park inside a site's scan range, hold the scan key, and the
// ping answers. Each site hides discoveries; the first scan finds the first,
// the next finds the next. A finished site is surveyed, and the Captain's Log
// keeps the story.

import { SCAN } from './config.js';
import { allSites, dist } from './sector.js';

// How far the scanner reaches, with the Deep Scanner upgrade fitted.
export function scanRange(upgrades) {
  return SCAN.baseRange + (upgrades.scanner ? SCAN.scannerRangeBonus : 0);
}

// How long one scan takes, with the Deep Scanner upgrade fitted.
export function scanSeconds(upgrades) {
  return SCAN.baseSeconds * (upgrades.scanner ? SCAN.scannerTimeFactor : 1);
}

// The nearest site with an undiscovered find inside scan range, or null.
export function nearestScannable(sector, x, y, upgrades) {
  const range = scanRange(upgrades);
  let best = null;
  let bestD = Infinity;
  for (const site of allSites(sector)) {
    if (site.scanned >= site.discoveries.length) continue;
    const d = dist(x, y, site.x, site.y) - (site.radius || 0);
    if (d < range && d < bestD) {
      best = site;
      bestD = d;
    }
  }
  return best;
}

// Advance an in-progress scan. Returns the discovery that completed, or null.
// `scan` is the mutable scan state {target, progress}; `dt` seconds elapsed.
export function advanceScan(scan, target, dt, upgrades) {
  if (!target) {
    scan.target = null;
    scan.progress = 0;
    return null;
  }
  if (scan.target !== target) {
    scan.target = target;
    scan.progress = 0;
  }
  scan.progress += dt / scanSeconds(upgrades);
  if (scan.progress >= 1) {
    scan.progress = 0;
    scan.target = null;
    const found = target.discoveries[target.scanned];
    target.scanned += 1;
    if (found) found.found = true;
    return found || null;
  }
  return null;
}

// Survey progress across the whole sector: 0..100.
export function surveyPercent(sector) {
  const sites = allSites(sector);
  let done = 0;
  for (const site of sites) {
    if (site.scanned >= site.discoveries.length) done += 1;
  }
  return Math.round((done / sites.length) * 100);
}

// How many discoveries the crew has logged in total.
export function discoveryCount(sector) {
  let n = 0;
  for (const site of allSites(sector)) n += site.scanned;
  return n;
}

// How many anomalies have been fully charted (for the Anomaly Report contract).
export function anomaliesCharted(sector) {
  let n = 0;
  for (const a of sector.anomalies) {
    if (a.scanned >= a.discoveries.length) n += 1;
  }
  return n;
}
