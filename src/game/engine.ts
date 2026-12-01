import {
  BASE_ENERGY_REGEN,
  BASE_MAX_ENERGY,
  COMBO_WINDOW_MS,
  DAILY_COMBO_REWARD,
  DEFAULT_DAILY_COMBO,
  ENERGY_PER_LEVEL,
  FULL_ENERGY_COOLDOWN_MS,
  MAX_OFFLINE_SECONDS,
  RANKS,
  TASKS,
  TURBO_DURATION_MS,
  UPGRADES,
  VICTORY_RANK_LEVEL,
} from './data';
import type { GameSaveState, RankTier, TapOutcome, TaskDef, UpgradeDef, UpgradeOutcome } from './types';

export function createInitialGameState(now: number = Date.now()): GameSaveState {
  return {
    coins: 0,
    coinFraction: 0,
    totalEarned: 0,
    totalTaps: 0,
    goldenCaught: 0,
    tapPowerLevel: 1,
    energyLimitLevel: 1,
    energy: BASE_MAX_ENERGY,
    maxEnergy: BASE_MAX_ENERGY,
    energyRegenPerSec: BASE_ENERGY_REGEN,
    upgrades: {},
    dailyComboIds: [...DEFAULT_DAILY_COMBO],
    dailyComboCompleted: false,
    claimedTaskIds: [],
    fullEnergyCharges: 3,
    fullEnergyCooldownUntil: 0,
    turboCharges: 2,
    turboActiveUntil: 0,
    comboCount: 0,
    comboExpiresAt: 0,
    victoryShown: false,
    muted: false,
    lastTickAt: now,
  };
}

export function getTapPower(state: GameSaveState): number {
  return state.tapPowerLevel;
}

export function getMultitapCost(tapPowerLevel: number): number {
  return Math.round(100 * Math.pow(1.85, tapPowerLevel - 1));
}

export function getEnergyLimitCost(energyLimitLevel: number): number {
  return Math.round(150 * Math.pow(1.9, energyLimitLevel - 1));
}

export function getUpgradeLevel(state: GameSaveState, upgradeId: string): number {
  return state.upgrades[upgradeId] ?? 0;
}

export function getUpgradeCost(def: UpgradeDef, currentLevel: number): number {
  return Math.round(def.baseCost * Math.pow(def.costMultiplier, currentLevel));
}

export function getUpgradeProfitPerHour(def: UpgradeDef, level: number): number {
  if (level <= 0) return 0;
  // Each level adds diminishingly compounding income so early & mid levels feel rewarding
  return Math.round(def.baseProfitPerHour * level * (1 + (level - 1) * 0.12));
}

export function calculateTotalProfitPerHour(upgrades: Record<string, number>): number {
  let total = 0;
  for (const def of UPGRADES) {
    const level = upgrades[def.id] ?? 0;
    total += getUpgradeProfitPerHour(def, level);
  }
  return total;
}

export function getTotalUpgradesCount(upgrades: Record<string, number>): number {
  return Object.values(upgrades).reduce((sum, lvl) => sum + lvl, 0);
}

export function getRankForCoins(totalEarned: number): RankTier {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (totalEarned >= rank.minCoins) {
      current = rank;
    }
  }
  return current;
}

export function getNextRank(totalEarned: number): RankTier | null {
  const current = getRankForCoins(totalEarned);
  const next = RANKS.find((r) => r.level === current.level + 1);
  return next ?? null;
}

export function getComboMultiplier(comboCount: number): number {
  if (comboCount >= 35) return 4;
  if (comboCount >= 18) return 3;
  if (comboCount >= 7) return 2;
  return 1;
}

export function isTurboActive(state: GameSaveState, now: number): boolean {
  return state.turboActiveUntil > now;
}

export function processTap(state: GameSaveState, now: number = Date.now()): TapOutcome {
  const turbo = isTurboActive(state, now);
  const baseTap = getTapPower(state);
  const energyCost = turbo ? 0 : baseTap;

  if (!turbo && state.energy < 1) {
    return {
      nextState: state,
      coinsGained: 0,
      comboMultiplier: 1,
      isTurbo: false,
      blockedByEnergy: true,
      leveledUpRank: null,
    };
  }

  // If remaining energy is less than baseTap (and > 0), consume remaining energy for proportional tap
  const effectiveEnergySpent = turbo ? 0 : Math.min(state.energy, energyCost);
  const tapRatio = turbo ? 1 : effectiveEnergySpent / baseTap;

  const comboActive = now <= state.comboExpiresAt;
  const nextComboCount = comboActive ? state.comboCount + 1 : 1;
  const comboMultiplier = getComboMultiplier(nextComboCount);
  const turboMultiplier = turbo ? 3 : 1;

  const coinsGained = Math.max(1, Math.round(baseTap * tapRatio * comboMultiplier * turboMultiplier));
  const prevRank = getRankForCoins(state.totalEarned);
  const nextTotalEarned = state.totalEarned + coinsGained;
  const nextRank = getRankForCoins(nextTotalEarned);

  const nextState: GameSaveState = {
    ...state,
    coins: state.coins + coinsGained,
    totalEarned: nextTotalEarned,
    totalTaps: state.totalTaps + 1,
    energy: Math.max(0, state.energy - effectiveEnergySpent),
    comboCount: nextComboCount,
    comboExpiresAt: now + COMBO_WINDOW_MS,
  };

  return {
    nextState,
    coinsGained,
    comboMultiplier,
    isTurbo: turbo,
    blockedByEnergy: false,
    leveledUpRank: nextRank.level > prevRank.level ? nextRank : null,
  };
}

export function applyPassiveTick(
  state: GameSaveState,
  dtSeconds: number,
  now: number = Date.now(),
): { nextState: GameSaveState; leveledUpRank: RankTier | null } {
  const clampedDt = Math.max(0, Math.min(dtSeconds, MAX_OFFLINE_SECONDS));
  const profitPerHour = calculateTotalProfitPerHour(state.upgrades);
  const passiveEarnedExact = (profitPerHour / 3600) * clampedDt + state.coinFraction;
  const wholeCoins = Math.floor(passiveEarnedExact);
  const nextFraction = passiveEarnedExact - wholeCoins;

  const nextEnergy = Math.min(state.maxEnergy, state.energy + state.energyRegenPerSec * clampedDt);
  const comboExpired = now > state.comboExpiresAt;

  const prevRank = getRankForCoins(state.totalEarned);
  const nextTotalEarned = state.totalEarned + wholeCoins;
  const nextRank = getRankForCoins(nextTotalEarned);

  const nextState: GameSaveState = {
    ...state,
    coins: state.coins + wholeCoins,
    coinFraction: nextFraction,
    totalEarned: nextTotalEarned,
    energy: nextEnergy,
    comboCount: comboExpired ? 0 : state.comboCount,
    comboExpiresAt: comboExpired ? 0 : state.comboExpiresAt,
    lastTickAt: now,
  };

  return {
    nextState,
    leveledUpRank: nextRank.level > prevRank.level ? nextRank : null,
  };
}

export function purchaseUpgrade(state: GameSaveState, upgradeId: string): UpgradeOutcome {
  const def = UPGRADES.find((u) => u.id === upgradeId);
  if (!def) {
    return { success: false, nextState: state, comboCompletedNow: false, comboReward: 0, leveledUpRank: null };
  }

  const currentLevel = getUpgradeLevel(state, upgradeId);
  const cost = getUpgradeCost(def, currentLevel);
  if (state.coins < cost) {
    return { success: false, nextState: state, comboCompletedNow: false, comboReward: 0, leveledUpRank: null };
  }

  const nextUpgrades = {
    ...state.upgrades,
    [upgradeId]: currentLevel + 1,
  };

  let coinsAfter = state.coins - cost;
  let totalEarnedAfter = state.totalEarned;
  let dailyComboCompleted = state.dailyComboCompleted;
  let comboCompletedNow = false;

  if (!dailyComboCompleted) {
    const allComboOwned = state.dailyComboIds.every((id) => (nextUpgrades[id] ?? 0) >= 1);
    if (allComboOwned) {
      dailyComboCompleted = true;
      comboCompletedNow = true;
      coinsAfter += DAILY_COMBO_REWARD;
      totalEarnedAfter += DAILY_COMBO_REWARD;
    }
  }

  const prevRank = getRankForCoins(state.totalEarned);
  const nextRank = getRankForCoins(totalEarnedAfter);

  const nextState: GameSaveState = {
    ...state,
    coins: coinsAfter,
    totalEarned: totalEarnedAfter,
    upgrades: nextUpgrades,
    dailyComboCompleted,
  };

  return {
    success: true,
    nextState,
    comboCompletedNow,
    comboReward: comboCompletedNow ? DAILY_COMBO_REWARD : 0,
    leveledUpRank: nextRank.level > prevRank.level ? nextRank : null,
  };
}

export function purchaseMultitap(state: GameSaveState): { success: boolean; nextState: GameSaveState } {
  const cost = getMultitapCost(state.tapPowerLevel);
  if (state.coins < cost) return { success: false, nextState: state };
  return {
    success: true,
    nextState: {
      ...state,
      coins: state.coins - cost,
      tapPowerLevel: state.tapPowerLevel + 1,
    },
  };
}

export function purchaseEnergyLimit(state: GameSaveState): { success: boolean; nextState: GameSaveState } {
  const cost = getEnergyLimitCost(state.energyLimitLevel);
  if (state.coins < cost) return { success: false, nextState: state };
  const nextMaxEnergy = BASE_MAX_ENERGY + state.energyLimitLevel * ENERGY_PER_LEVEL;
  return {
    success: true,
    nextState: {
      ...state,
      coins: state.coins - cost,
      energyLimitLevel: state.energyLimitLevel + 1,
      maxEnergy: nextMaxEnergy,
      energy: Math.min(nextMaxEnergy, state.energy + ENERGY_PER_LEVEL),
      energyRegenPerSec: BASE_ENERGY_REGEN + Math.floor(state.energyLimitLevel / 2),
    },
  };
}

export function activateFullEnergy(state: GameSaveState, now: number = Date.now()): { success: boolean; nextState: GameSaveState } {
  if (state.fullEnergyCharges <= 0 || now < state.fullEnergyCooldownUntil || state.energy >= state.maxEnergy) {
    return { success: false, nextState: state };
  }
  return {
    success: true,
    nextState: {
      ...state,
      energy: state.maxEnergy,
      fullEnergyCharges: state.fullEnergyCharges - 1,
      fullEnergyCooldownUntil: now + FULL_ENERGY_COOLDOWN_MS,
    },
  };
}

export function activateTurbo(state: GameSaveState, now: number = Date.now()): { success: boolean; nextState: GameSaveState } {
  if (state.turboCharges <= 0 || isTurboActive(state, now)) {
    return { success: false, nextState: state };
  }
  return {
    success: true,
    nextState: {
      ...state,
      turboCharges: state.turboCharges - 1,
      turboActiveUntil: now + TURBO_DURATION_MS,
    },
  };
}

export function collectGoldenChip(state: GameSaveState): {
  nextState: GameSaveState;
  bonusCoins: number;
  leveledUpRank: RankTier | null;
} {
  const profitPerHour = calculateTotalProfitPerHour(state.upgrades);
  const rank = getRankForCoins(state.totalEarned);
  const bonusCoins = Math.max(150, Math.round(profitPerHour * 0.12 + rank.level * 120 + state.tapPowerLevel * 60));
  const prevRank = rank;
  const nextTotalEarned = state.totalEarned + bonusCoins;
  const nextRank = getRankForCoins(nextTotalEarned);

  return {
    bonusCoins,
    leveledUpRank: nextRank.level > prevRank.level ? nextRank : null,
    nextState: {
      ...state,
      coins: state.coins + bonusCoins,
      totalEarned: nextTotalEarned,
      goldenCaught: state.goldenCaught + 1,
      energy: Math.min(state.maxEnergy, state.energy + Math.round(state.maxEnergy * 0.25)),
    },
  };
}

export function getTaskProgress(state: GameSaveState, task: TaskDef): { current: number; target: number; completed: boolean } {
  let current = 0;
  switch (task.targetType) {
    case 'taps':
      current = state.totalTaps;
      break;
    case 'profitPerHour':
      current = calculateTotalProfitPerHour(state.upgrades);
      break;
    case 'upgradesBought':
      current = getTotalUpgradesCount(state.upgrades);
      break;
    case 'goldenCaught':
      current = state.goldenCaught;
      break;
    case 'rankLevel':
      current = getRankForCoins(state.totalEarned).level;
      break;
    case 'comboClaimed':
      current = state.dailyComboCompleted ? 1 : 0;
      break;
  }
  return {
    current: Math.min(current, task.targetValue),
    target: task.targetValue,
    completed: current >= task.targetValue,
  };
}

export function claimTaskReward(state: GameSaveState, taskId: string): {
  success: boolean;
  nextState: GameSaveState;
  reward: number;
  leveledUpRank: RankTier | null;
} {
  const task = TASKS.find((t) => t.id === taskId);
  if (!task || state.claimedTaskIds.includes(taskId)) {
    return { success: false, nextState: state, reward: 0, leveledUpRank: null };
  }
  const progress = getTaskProgress(state, task);
  if (!progress.completed) {
    return { success: false, nextState: state, reward: 0, leveledUpRank: null };
  }

  const prevRank = getRankForCoins(state.totalEarned);
  const nextTotalEarned = state.totalEarned + task.reward;
  const nextRank = getRankForCoins(nextTotalEarned);

  return {
    success: true,
    reward: task.reward,
    leveledUpRank: nextRank.level > prevRank.level ? nextRank : null,
    nextState: {
      ...state,
      coins: state.coins + task.reward,
      totalEarned: nextTotalEarned,
      claimedTaskIds: [...state.claimedTaskIds, taskId],
    },
  };
}

export function hasReachedVictory(state: GameSaveState): boolean {
  const rank = getRankForCoins(state.totalEarned);
  return rank.level >= VICTORY_RANK_LEVEL;
}

export function formatInteger(value: number): string {
  return Math.round(value).toLocaleString('ru-RU');
}

export function formatCompactNumber(value: number): string {
  const rounded = Math.round(value);
  if (rounded >= 1_000_000) {
    return `${(rounded / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
  }
  if (rounded >= 100_000) {
    return `${(rounded / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return rounded.toLocaleString('ru-RU');
}
