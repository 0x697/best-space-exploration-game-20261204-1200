// VOIDLIGHT SURVEY — physics.js
// The ship flies Newtonian: thrust adds velocity, nothing stops it except the
// brake, and drift is the whole game. Fuel only leaves the tank while the
// engine burns, so every burn is a decision.

import { SHIP, WORLD, STAR } from './config.js';

export function createShip() {
  return {
    x: 1000,
    y: 700,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2, // nose up, leaving Halimun Station
    fuel: SHIP.fuelMax,
    fuelMax: SHIP.fuelMax,
    hull: SHIP.hullMax,
    hullMax: SHIP.hullMax,
    thrusting: false,
    speed: 0,
  };
}

// One physics step. `input` is {left, right, thrust, brake} booleans.
// Returns a small report the audio and render layers use.
export function stepShip(ship, input, dt) {
  const report = { burned: false, scooped: false, bounced: false };
  if (input.left) ship.angle -= SHIP.turnSpeed * dt;
  if (input.right) ship.angle += SHIP.turnSpeed * dt;

  if (input.thrust && ship.fuel > 0) {
    const ax = Math.cos(ship.angle) * SHIP.thrustAccel;
    const ay = Math.sin(ship.angle) * SHIP.thrustAccel;
    ship.vx += ax * dt;
    ship.vy += ay * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelDrain * dt);
    ship.thrusting = true;
    report.burned = true;
  } else {
    ship.thrusting = false;
  }

  if (input.brake) {
    // Retro burn: kill velocity along the direction of travel.
    const sp = Math.hypot(ship.vx, ship.vy);
    if (sp > 1) {
      const kill = Math.min(sp, SHIP.brakeAccel * dt);
      ship.vx -= (ship.vx / sp) * kill;
      ship.vy -= (ship.vy / sp) * kill;
      if (ship.fuel > 0) ship.fuel = Math.max(0, ship.fuel - SHIP.fuelDrain * 0.5 * dt);
    }
  }

  // Soft speed cap: space is big, but the ship is not a missile.
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.speed = Math.hypot(ship.vx, ship.vy);

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // The sector edge is a hard wall: bounce back in, gently, so nobody is lost.
  if (ship.x < 30) { ship.x = 30; ship.vx = Math.abs(ship.vx) * 0.6; report.bounced = true; }
  if (ship.x > WORLD.width - 30) { ship.x = WORLD.width - 30; ship.vx = -Math.abs(ship.vx) * 0.6; report.bounced = true; }
  if (ship.y < 30) { ship.y = 30; ship.vy = Math.abs(ship.vy) * 0.6; report.bounced = true; }
  if (ship.y > WORLD.height - 30) { ship.y = WORLD.height - 30; ship.vy = -Math.abs(ship.vy) * 0.6; report.bounced = true; }

  // Scooping: close to the star, the ramscoop drinks plasma for free.
  const dStar = Math.hypot(ship.x - STAR.x, ship.y - STAR.y);
  if (dStar < STAR.scoopRadius && ship.fuel < ship.fuelMax) {
    ship.fuel = Math.min(ship.fuelMax, ship.fuel + STAR.scoopRate * dt);
    report.scooped = true;
  }
  return report;
}

// Move the asteroids one step and keep them inside the sector.
export function stepAsteroids(asteroids, dt) {
  for (const rock of asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.rot += rock.rotSpeed * dt;
    if (rock.x < 20) { rock.x = 20; rock.vx = Math.abs(rock.vx); }
    if (rock.x > WORLD.width - 20) { rock.x = WORLD.width - 20; rock.vx = -Math.abs(rock.vx); }
    if (rock.y < 20) { rock.y = 20; rock.vy = Math.abs(rock.vy); }
    if (rock.y > WORLD.height - 20) { rock.y = WORLD.height - 20; rock.vy = -Math.abs(rock.vy); }
  }
}

// Circle-vs-circle test used for ship/asteroid and ship/planet collisions.
export function circlesHit(ax, ay, ar, bx, by, br) {
  const dx = ax - bx;
  const dy = ay - by;
  const r = ar + br;
  return dx * dx + dy * dy < r * r;
}
