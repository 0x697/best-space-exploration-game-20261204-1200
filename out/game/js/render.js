// VOIDLIGHT SURVEY — render.js
// Everything the eye sees, drawn in canvas code: parallax starfield, the star
// Surya, six hand-drawn planets, stations, derelicts, anomalies, the asteroid
// belt, and the SSV Cakrawala herself. No images, no external assets.

import { WORLD, STAR, HAZARDS } from './config.js';
import { scanRange } from './scan.js';

export function createCamera(viewW, viewH) {
  return { x: 0, y: 0, w: viewW, h: viewH };
}

// Keep the ship centred, clamped to the sector edges.
export function followCamera(cam, shipX, shipY) {
  cam.x = Math.max(0, Math.min(WORLD.width - cam.w, shipX - cam.w / 2));
  cam.y = Math.max(0, Math.min(WORLD.height - cam.h, shipY - cam.h / 2));
}

function drawStarfield(ctx, cam, stars, time) {
  for (const s of stars) {
    // Parallax: far stars move less with the camera.
    const px = (s.x - cam.x * s.depth) % WORLD.width;
    const py = (s.y - cam.y * s.depth) % WORLD.height;
    const sx = px < 0 ? px + WORLD.width : px;
    const sy = py < 0 ? py + WORLD.height : py;
    if (sx < -4 || sx > cam.w + 4 || sy < -4 || sy > cam.h + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(time * 1.7 + s.phase);
    ctx.globalAlpha = tw * (0.35 + 0.65 * s.depth);
    ctx.fillStyle = s.warm ? '#ffd9a0' : '#cfe4ff';
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, cam, star, time, flareActive) {
  const sx = star.x - cam.x;
  const sy = star.y - cam.y;
  const pulse = flareActive ? 1 + 0.12 * Math.sin(time * 9) : 1;
  const r = star.radius * pulse;
  const glow = ctx.createRadialGradient(sx, sy, r * 0.2, sx, sy, r * 3.2);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
  glow.addColorStop(0.35, 'rgba(255, 150, 60, 0.18)');
  glow.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(sx - r * 0.25, sy - r * 0.25, r * 0.1, sx, sy, r);
  body.addColorStop(0, '#fff7d6');
  body.addColorStop(0.55, '#ffcf6e');
  body.addColorStop(1, '#ff8c2e');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fill();
  // Flare radiation zone, drawn as a warning ring.
  if (flareActive) {
    ctx.strokeStyle = 'rgba(255, 90, 40, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(sx, sy, HAZARDS.flareRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SURYA', sx, sy + r + 20);
}

function drawPlanet(ctx, cam, planet, time) {
  const sx = planet.x - cam.x;
  const sy = planet.y - cam.y;
  const r = planet.radius;
  if (sx < -r - 40 || sx > cam.w + r + 40 || sy < -r - 40 || sy > cam.h + r + 40) return;
  // Atmosphere glow.
  const glow = ctx.createRadialGradient(sx, sy, r * 0.8, sx, sy, r * 1.35);
  glow.addColorStop(0, planet.colors[2] + '55');
  glow.addColorStop(1, planet.colors[2] + '00');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy, r * 1.35, 0, Math.PI * 2);
  ctx.fill();
  // Body: layered bands clipped to the disc, slowly rotating.
  ctx.save();
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = planet.colors[0];
  ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
  const drift = (time * planet.spin + planet.spinPhase) % (Math.PI * 2);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = planet.colors[1 + (i % 3)];
    ctx.globalAlpha = 0.55;
    const bandY = sy - r + (i * r * 2) / 5 + Math.sin(drift + i) * 5;
    ctx.beginPath();
    ctx.ellipse(sx, bandY, r * 1.05, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Surface detail spots.
  for (const spot of planet.spots) {
    ctx.fillStyle = planet.colors[spot.c];
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(sx + spot.dx, sy + spot.dy, spot.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Terminator: the night side, lit from the star's direction.
  const toStar = Math.atan2(STAR.y - planet.y, STAR.x - planet.x);
  const shade = ctx.createLinearGradient(
    sx + Math.cos(toStar) * r, sy + Math.sin(toStar) * r,
    sx - Math.cos(toStar) * r, sy - Math.sin(toStar) * r,
  );
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,10,0.5)');
  ctx.fillStyle = shade;
  ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
  ctx.restore();
  // Rim.
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.stroke();
  // Survey tick when fully charted.
  const done = planet.scanned >= planet.discoveries.length;
  ctx.fillStyle = done ? '#8dff9e' : '#e8f2ff';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${done ? '✓ ' : ''}${planet.name.toUpperCase()}`, sx, sy + r + 20);
  ctx.fillStyle = 'rgba(220, 232, 255, 0.65)';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(`${planet.kind} · ${planet.scanned}/${planet.discoveries.length} found`, sx, sy + r + 36);
}

function drawStation(ctx, cam, station, time) {
  const sx = station.x - cam.x;
  const sy = station.y - cam.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(Math.sin(time * 0.4) * 0.05);
  // Docking ring.
  ctx.strokeStyle = '#9fd8ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.stroke();
  // Spokes and hub.
  ctx.strokeStyle = '#5b7fa6';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + time * 0.08;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
    ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#d7e9ff';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e8f2ff';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(station.name.toUpperCase(), sx, sy + 52);
  ctx.fillStyle = 'rgba(220, 232, 255, 0.65)';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('Dock with F when slow and close', sx, sy + 68);
}

function drawDerelict(ctx, cam, derelict, time) {
  const sx = derelict.x - cam.x;
  const sy = derelict.y - cam.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(derelict.angle);
  ctx.fillStyle = '#6b7280';
  ctx.fillRect(-26, -7, 52, 14);
  ctx.fillStyle = '#4b5563';
  ctx.fillRect(14, -11, 14, 22);
  // A dying beacon blinks.
  const blink = Math.sin(time * 2.4) > 0.4;
  ctx.fillStyle = blink ? '#ff5a5a' : '#5a1f1f';
  ctx.beginPath();
  ctx.arc(-20, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = derelict.scanned >= derelict.discoveries.length ? '#8dff9e' : '#e8f2ff';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${derelict.scanned >= derelict.discoveries.length ? '✓ ' : ''}${derelict.name.toUpperCase()}`, sx, sy + 34);
}

function drawAnomaly(ctx, cam, anomaly, time) {
  const sx = anomaly.x - cam.x;
  const sy = anomaly.y - cam.y;
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.2 + anomaly.phase);
  const r = anomaly.radius * (1 + pulse * 0.35);
  const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, r * 2);
  glow.addColorStop(0, `rgba(190, 140, 255, ${0.5 + pulse * 0.3})`);
  glow.addColorStop(1, 'rgba(140, 80, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy, r * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a6ff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sx, sy, r, time * 0.8, time * 0.8 + Math.PI * 1.4);
  ctx.stroke();
  ctx.fillStyle = '#e9dcff';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${anomaly.scanned >= anomaly.discoveries.length ? '✓ ' : ''}${anomaly.name.toUpperCase()}`, sx, sy + r + 18);
}

function drawAsteroids(ctx, cam, asteroids) {
  for (const rock of asteroids) {
    const sx = rock.x - cam.x;
    const sy = rock.y - cam.y;
    if (sx < -30 || sx > cam.w + 30 || sy < -30 || sy > cam.h + 30) continue;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rock.rot);
    ctx.fillStyle = `rgba(${Math.floor(120 * rock.shade + 60)}, ${Math.floor(110 * rock.shade + 55)}, ${Math.floor(105 * rock.shade + 50)}, 1)`;
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const rr = rock.r * (0.8 + 0.25 * Math.sin(i * 2.7 + rock.rot));
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// The SSV Cakrawala: a dart-shaped survey skiff with a cyan canopy stripe.
export function drawShip(ctx, cam, ship, time) {
  const sx = ship.x - cam.x;
  const sy = ship.y - cam.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ship.angle + Math.PI / 2);
  // Engine flame while thrusting.
  if (ship.thrusting) {
    const flick = 14 + Math.random() * 10;
    const flame = ctx.createLinearGradient(0, 10, 0, 10 + flick + 12);
    flame.addColorStop(0, 'rgba(255, 220, 130, 0.95)');
    flame.addColorStop(0.5, 'rgba(255, 140, 60, 0.8)');
    flame.addColorStop(1, 'rgba(255, 80, 30, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-5, 10);
    ctx.lineTo(0, 10 + flick + 12);
    ctx.lineTo(5, 10);
    ctx.closePath();
    ctx.fill();
  }
  // Hull.
  ctx.fillStyle = '#dfe8f2';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(10, 8);
  ctx.lineTo(5, 12);
  ctx.lineTo(-5, 12);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5b7fa6';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Canopy.
  ctx.fillStyle = '#37e0ff';
  ctx.beginPath();
  ctx.ellipse(0, -6, 3.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing lights.
  ctx.fillStyle = '#ff5a5a';
  ctx.fillRect(-11, 6, 2, 2);
  ctx.fillStyle = '#8dff9e';
  ctx.fillRect(9, 6, 2, 2);
  ctx.restore();
  // Scan ring while a scan is running.
  // (drawn by main render below; kept here as the ship's own halo)
  void time;
}

// Full frame: background, bodies, ship, scan ring, flare tint.
export function renderFrame(ctx, game, cam, time) {
  const { sector, ship } = game;
  const w = cam.w;
  const h = cam.h;
  // Deep space.
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#04060f');
  bg.addColorStop(0.6, '#070b1a');
  bg.addColorStop(1, '#0a0e24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  drawStarfield(ctx, cam, sector.stars, time);
  drawStar(ctx, cam, sector.star, time, game.flare.active > 0);
  drawAsteroids(ctx, cam, sector.asteroids);
  for (const p of sector.planets) drawPlanet(ctx, cam, p, time);
  for (const s of sector.stations) drawStation(ctx, cam, s, time);
  for (const d of sector.derelicts) drawDerelict(ctx, cam, d, time);
  for (const a of sector.anomalies) drawAnomaly(ctx, cam, a, time);

  // Scan range ring around the ship when a scan is possible or running.
  if (game.scan.target || game.scanTarget) {
    const range = scanRange(game.upgrades);
    const sx = ship.x - cam.x;
    const sy = ship.y - cam.y;
    ctx.strokeStyle = 'rgba(55, 224, 255, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(sx, sy, range, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (game.scan.target) {
      const t = game.scan.target;
      const tx = t.x - cam.x;
      const ty = t.y - cam.y;
      const prog = game.scan.progress;
      ctx.strokeStyle = '#37e0ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tx, ty, (t.radius || 30) + 14, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#37e0ff';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`SCANNING ${t.name.toUpperCase()} ${Math.round(prog * 100)}%`, tx, ty - (t.radius || 30) - 22);
    }
  }

  drawShip(ctx, cam, ship, time);

  // Solar flare tint over the whole frame.
  if (game.flare.active > 0) {
    ctx.fillStyle = 'rgba(255, 90, 40, 0.08)';
    ctx.fillRect(0, 0, w, h);
  }
  if (game.flare.warning > 0) {
    ctx.fillStyle = 'rgba(255, 180, 60, 0.06)';
    ctx.fillRect(0, 0, w, h);
  }
}
