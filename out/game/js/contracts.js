// VOIDLIGHT SURVEY — contracts.js
// Station bulletin: contracts with Sol deadlines, and the upgrade shop.
// A contract is a promise with a clock on it. Miss the deadline and it is
// gone; meet it at the right station and the credits land.

import { CONTRACTS, UPGRADES, ECONOMY } from './config.js';

// Fresh contract instances for a new game: status open, nothing delivered.
export function createContracts() {
  return CONTRACTS.map((c) => ({
    ...c,
    status: 'open', // open | done | failed
  }));
}

// Can this contract still be completed? (deadline not passed, still open)
export function contractAlive(contract, sol) {
  return contract.status === 'open' && sol < contract.deadlineSol;
}

// Check a contract's requirements against the crew's holds.
// `holds` is {ore, relics} and `anomalies` is the count charted.
export function contractReady(contract, holds, anomalies) {
  if (contract.need.relics) return holds.relics >= contract.need.relics;
  if (contract.need.ore) return holds.ore >= contract.need.ore;
  if (contract.need.anomalies) return anomalies >= contract.need.anomalies;
  return false;
}

// Human-readable requirement line for the bulletin board.
export function contractNeedText(contract) {
  if (contract.need.relics) return `${contract.need.relics} Xenofossils`;
  if (contract.need.ore) return `${contract.need.ore} Ore`;
  if (contract.need.anomalies) return `Chart ${contract.need.anomalies} anomalies`;
  return '';
}

// Hand a contract in at its station. Takes the goods, pays the reward.
// Returns the credits paid, or 0 when the hand-in is not possible.
export function completeContract(contract, state) {
  if (contract.status !== 'open') return 0;
  if (contract.need.relics) state.resources.relics -= contract.need.relics;
  if (contract.need.ore) state.resources.ore -= contract.need.ore;
  contract.status = 'done';
  state.resources.credits += contract.reward;
  state.stats.contractsDone += 1;
  return contract.reward;
}

// Mark contracts whose deadline passed as failed.
export function expireContracts(contracts, sol) {
  const failed = [];
  for (const c of contracts) {
    if (c.status === 'open' && sol >= c.deadlineSol) {
      c.status = 'failed';
      failed.push(c);
    }
  }
  return failed;
}

// Fresh upgrade ownership for a new game.
export function createUpgrades() {
  return { tank1: false, tank2: false, scanner: false, shield: false };
}

// Can this upgrade be bought right now? (prerequisite owned, not owned yet)
export function upgradeBuyable(upgrade, owned) {
  if (owned[upgrade.id]) return false;
  if (upgrade.requires && !owned[upgrade.requires]) return false;
  return true;
}

// Buy an upgrade: deduct credits, apply its effect to the ship/state.
export function buyUpgrade(upgrade, state) {
  if (!upgradeBuyable(upgrade, state.upgrades)) return false;
  if (state.resources.credits < upgrade.cost) return false;
  state.resources.credits -= upgrade.cost;
  state.upgrades[upgrade.id] = true;
  if (upgrade.id === 'tank1' || upgrade.id === 'tank2') {
    state.ship.fuelMax += 50;
    state.ship.fuel = state.ship.fuelMax;
  }
  return true;
}

// Refuel at a station: pay 1 credit per unit, up to a full tank.
export function refuel(state) {
  const need = Math.ceil(state.ship.fuelMax - state.ship.fuel);
  if (need <= 0) return 0;
  const afford = Math.min(need, state.resources.credits);
  if (afford <= 0) return 0;
  state.ship.fuel += afford;
  state.resources.credits -= afford * ECONOMY.refuelCostPerUnit;
  return afford;
}

// Repair hull at a station: 2 credits per hull point.
export function repair(state) {
  const need = Math.ceil(state.ship.hullMax - state.ship.hull);
  if (need <= 0) return 0;
  const afford = Math.min(need, Math.floor(state.resources.credits / ECONOMY.repairCostPerUnit));
  if (afford <= 0) return 0;
  state.ship.hull += afford;
  state.resources.credits -= afford * ECONOMY.repairCostPerUnit;
  return afford;
}

// Sell all ore at a station for credits.
export function sellOre(state) {
  const ore = state.resources.ore;
  if (ore <= 0) return 0;
  const paid = ore * ECONOMY.oreSellPrice;
  state.resources.ore = 0;
  state.resources.credits += paid;
  return paid;
}

// Upgrade catalogue, for the shop panel.
export function upgradeList() {
  return UPGRADES;
}
