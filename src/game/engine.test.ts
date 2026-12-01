import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activateFullEnergy,
  activateTurbo,
  applyPassiveTick,
  calculateTotalProfitPerHour,
  claimTaskReward,
  collectGoldenChip,
  createInitialGameState,
  getRankForCoins,
  getUpgradeCost,
  hasReachedVictory,
  processTap,
  purchaseEnergyLimit,
  purchaseMultitap,
  purchaseUpgrade,
} from './engine';
import { DAILY_COMBO_REWARD, UPGRADES } from './data';

test('tapping adds coins, reduces energy, and builds combo multiplier', () => {
  let state = createInitialGameState(1000);
  let now = 1000;

  // First 6 taps are x1
  for (let i = 0; i < 6; i++) {
    const res = processTap(state, now);
    assert.equal(res.blockedByEnergy, false);
    assert.equal(res.coinsGained, 1);
    assert.equal(res.comboMultiplier, 1);
    state = res.nextState;
    now += 100;
  }

  // 7th rapid tap hits x2 combo
  const seventh = processTap(state, now);
  assert.equal(seventh.comboMultiplier, 2);
  assert.equal(seventh.coinsGained, 2);
  assert.equal(seventh.nextState.totalTaps, 7);
  assert.equal(seventh.nextState.energy, 1000 - 7);
});

test('tapping is blocked when energy is zero unless turbo is active', () => {
  let state = createInitialGameState(1000);
  state = { ...state, energy: 0 };

  const blocked = processTap(state, 1000);
  assert.equal(blocked.blockedByEnergy, true);
  assert.equal(blocked.coinsGained, 0);

  const turboRes = activateTurbo(state, 1000);
  assert.equal(turboRes.success, true);

  const turboTap = processTap(turboRes.nextState, 1100);
  assert.equal(turboTap.blockedByEnergy, false);
  assert.equal(turboTap.isTurbo, true);
  assert.equal(turboTap.coinsGained, 3);
  assert.equal(turboTap.nextState.energy, 0);
});

test('purchasing upgrades deducts coins, scales cost, increases profit/hr, and awards daily combo', () => {
  let state = createInitialGameState(1000);
  state = { ...state, coins: 1000, totalEarned: 1000 };

  const spotDef = UPGRADES.find((u) => u.id === 'spot_trading')!;
  const cost1 = getUpgradeCost(spotDef, 0);
  const res1 = purchaseUpgrade(state, 'spot_trading');
  assert.equal(res1.success, true);
  assert.equal(res1.nextState.coins, 1000 - cost1);
  assert.equal(res1.nextState.upgrades['spot_trading'], 1);
  assert.equal(res1.comboCompletedNow, false);

  const cost2 = getUpgradeCost(spotDef, 1);
  assert.ok(cost2 > cost1);

  // Buy remaining 2 combo cards
  const res2 = purchaseUpgrade(res1.nextState, 'analyst');
  assert.equal(res2.success, true);
  assert.equal(res2.comboCompletedNow, false);

  const res3 = purchaseUpgrade(res2.nextState, 'server_farm');
  assert.equal(res3.success, true);
  assert.equal(res3.comboCompletedNow, true);
  assert.equal(res3.comboReward, DAILY_COMBO_REWARD);
  assert.equal(res3.nextState.dailyComboCompleted, true);
  assert.ok(calculateTotalProfitPerHour(res3.nextState.upgrades) >= 740);
});

test('passive tick accrues fractional coins cleanly and regenerates energy', () => {
  let state = createInitialGameState(1000);
  state = {
    ...state,
    energy: 100,
    upgrades: { spot_trading: 1 }, // 180/hr = 0.05 coins/sec
  };

  // 10 seconds -> 0.5 coins (0 whole, 0.5 fraction)
  const tick1 = applyPassiveTick(state, 10, 11000);
  assert.equal(tick1.nextState.coins, 0);
  assert.equal(Math.round(tick1.nextState.coinFraction * 100), 50);
  assert.equal(tick1.nextState.energy, 140);

  // Another 10 seconds -> 1 whole coin
  const tick2 = applyPassiveTick(tick1.nextState, 10, 21000);
  assert.equal(tick2.nextState.coins, 1);
  assert.equal(Math.round(tick2.nextState.coinFraction * 100), 0);
});

test('boosters, golden chip, tasks, and rank victory behave deterministically', () => {
  let state = createInitialGameState(1000);
  state = { ...state, coins: 1000, totalEarned: 1000, totalTaps: 30, energy: 200 };

  const multi = purchaseMultitap(state);
  assert.equal(multi.success, true);
  assert.equal(multi.nextState.tapPowerLevel, 2);

  const limit = purchaseEnergyLimit(multi.nextState);
  assert.equal(limit.success, true);
  assert.equal(limit.nextState.maxEnergy, 1500);

  const refill = activateFullEnergy(limit.nextState, 2000);
  assert.equal(refill.success, true);
  assert.equal(refill.nextState.energy, 1500);
  assert.equal(refill.nextState.fullEnergyCharges, 2);

  const chip = collectGoldenChip(refill.nextState);
  assert.ok(chip.bonusCoins >= 150);
  assert.equal(chip.nextState.goldenCaught, 1);

  const taskClaim = claimTaskReward(chip.nextState, 'task_taps_25');
  assert.equal(taskClaim.success, true);
  assert.equal(taskClaim.reward, 250);

  // Second claim is rejected
  const duplicateClaim = claimTaskReward(taskClaim.nextState, 'task_taps_25');
  assert.equal(duplicateClaim.success, false);

  // Rank & Victory
  const kingState = { ...taskClaim.nextState, totalEarned: 250000 };
  assert.equal(getRankForCoins(kingState.totalEarned).name, 'Король Монет');
  assert.equal(hasReachedVictory(kingState), true);
});
