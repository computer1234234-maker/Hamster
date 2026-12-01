export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type AvatarTier = 'rookie' | 'ceo' | 'legend';

export type UpgradeCategory = 'markets' | 'team' | 'tech';

export interface RankTier {
  id: string;
  level: number;
  name: string;
  minCoins: number;
  avatarTier: AvatarTier;
  accentColor: string;
}

export interface UpgradeDef {
  id: string;
  name: string;
  description: string;
  category: UpgradeCategory;
  baseCost: number;
  costMultiplier: number;
  baseProfitPerHour: number;
  iconKey: string;
}

export interface TaskDef {
  id: string;
  title: string;
  description: string;
  reward: number;
  targetType: 'taps' | 'profitPerHour' | 'upgradesBought' | 'comboClaimed' | 'goldenCaught' | 'rankLevel';
  targetValue: number;
}

export interface GameSaveState {
  coins: number;
  coinFraction: number;
  totalEarned: number;
  totalTaps: number;
  goldenCaught: number;
  tapPowerLevel: number;
  energyLimitLevel: number;
  energy: number;
  maxEnergy: number;
  energyRegenPerSec: number;
  upgrades: Record<string, number>;
  dailyComboIds: string[];
  dailyComboCompleted: boolean;
  claimedTaskIds: string[];
  fullEnergyCharges: number;
  fullEnergyCooldownUntil: number;
  turboCharges: number;
  turboActiveUntil: number;
  comboCount: number;
  comboExpiresAt: number;
  victoryShown: boolean;
  muted: boolean;
  lastTickAt: number;
}

export interface TapOutcome {
  nextState: GameSaveState;
  coinsGained: number;
  comboMultiplier: number;
  isTurbo: boolean;
  blockedByEnergy: boolean;
  leveledUpRank: RankTier | null;
}

export interface UpgradeOutcome {
  success: boolean;
  nextState: GameSaveState;
  comboCompletedNow: boolean;
  comboReward: number;
  leveledUpRank: RankTier | null;
}
