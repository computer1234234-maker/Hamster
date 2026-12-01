import type { RankTier, TaskDef, UpgradeDef } from './types';

export const DAILY_COMBO_REWARD = 15000;
export const VICTORY_RANK_LEVEL = 8; // Король Монет (250,000 totalEarned)
export const BASE_MAX_ENERGY = 1000;
export const ENERGY_PER_LEVEL = 500;
export const BASE_ENERGY_REGEN = 4; // energy per second
export const TURBO_DURATION_MS = 10000;
export const FULL_ENERGY_COOLDOWN_MS = 45000;
export const COMBO_WINDOW_MS = 1600;
export const MAX_OFFLINE_SECONDS = 3 * 3600; // 3 hours max offline earnings

export const RANKS: RankTier[] = [
  { id: 'intern', level: 1, name: 'Стажёр', minCoins: 0, avatarTier: 'rookie', accentColor: '#CD7F32' },
  { id: 'trader', level: 2, name: 'Трейдер', minCoins: 150, avatarTier: 'rookie', accentColor: '#D97706' },
  { id: 'broker', level: 3, name: 'Брокер', minCoins: 1000, avatarTier: 'rookie', accentColor: '#EAB308' },
  { id: 'investor', level: 4, name: 'Инвестор', minCoins: 5000, avatarTier: 'ceo', accentColor: '#F59E0B' },
  { id: 'director', level: 5, name: 'Директор', minCoins: 20000, avatarTier: 'ceo', accentColor: '#FBBF24' },
  { id: 'vp', level: 6, name: 'Вице-президент', minCoins: 60000, avatarTier: 'ceo', accentColor: '#10B981' },
  { id: 'tycoon', level: 7, name: 'Магнат', minCoins: 130000, avatarTier: 'legend', accentColor: '#34D399' },
  { id: 'king', level: 8, name: 'Король Монет', minCoins: 250000, avatarTier: 'legend', accentColor: '#FDE047' },
];

export const UPGRADES: UpgradeDef[] = [
  // Рынки (Markets)
  {
    id: 'spot_trading',
    name: 'Спот-торги',
    description: 'Доход с каждой сделки',
    category: 'markets',
    baseCost: 50,
    costMultiplier: 1.55,
    baseProfitPerHour: 180,
    iconKey: 'chart',
  },
  {
    id: 'futures_desk',
    name: 'Фьючерсы',
    description: 'Контракты с высокой маржой',
    category: 'markets',
    baseCost: 320,
    costMultiplier: 1.6,
    baseProfitPerHour: 720,
    iconKey: 'layers',
  },
  {
    id: 'gold_index',
    name: 'Золотой индекс',
    description: 'Фонд золотых резервов',
    category: 'markets',
    baseCost: 1600,
    costMultiplier: 1.65,
    baseProfitPerHour: 2600,
    iconKey: 'crown',
  },

  // Команда (Team)
  {
    id: 'analyst',
    name: 'Аналитик',
    description: 'Поиск выгодных трендов',
    category: 'team',
    baseCost: 85,
    costMultiplier: 1.55,
    baseProfitPerHour: 240,
    iconKey: 'briefcase',
  },
  {
    id: 'marketing_team',
    name: 'Отдел роста',
    description: 'Приток новых участников',
    category: 'team',
    baseCost: 540,
    costMultiplier: 1.6,
    baseProfitPerHour: 1100,
    iconKey: 'megaphone',
  },
  {
    id: 'pr_agency',
    name: 'Медиа-холдинг',
    description: 'Рост бренда во всём мире',
    category: 'team',
    baseCost: 2400,
    costMultiplier: 1.65,
    baseProfitPerHour: 3900,
    iconKey: 'globe',
  },

  // Технологии (Tech)
  {
    id: 'server_farm',
    name: 'Серверная стойка',
    description: 'Быстрая обработка ордеров',
    category: 'tech',
    baseCost: 120,
    costMultiplier: 1.55,
    baseProfitPerHour: 320,
    iconKey: 'server',
  },
  {
    id: 'ai_bot',
    name: 'Торговый бот',
    description: 'Автоматические сделки 24/7',
    category: 'tech',
    baseCost: 850,
    costMultiplier: 1.6,
    baseProfitPerHour: 1650,
    iconKey: 'cpu',
  },
  {
    id: 'quantum_node',
    name: 'Квантовый узел',
    description: 'Сверхбыстрый расчёт сети',
    category: 'tech',
    baseCost: 3800,
    costMultiplier: 1.68,
    baseProfitPerHour: 5800,
    iconKey: 'atom',
  },
];

// One card from each category forms the daily combo
export const DEFAULT_DAILY_COMBO: string[] = ['spot_trading', 'analyst', 'server_farm'];

export const TASKS: TaskDef[] = [
  {
    id: 'task_taps_25',
    title: 'Разогрев лапок',
    description: 'Сделайте 25 тапов по монете хомяка.',
    reward: 250,
    targetType: 'taps',
    targetValue: 25,
  },
  {
    id: 'task_profit_500',
    title: 'Первый пассив',
    description: 'Достигните прибыли в час 500 монет.',
    reward: 600,
    targetType: 'profitPerHour',
    targetValue: 500,
  },
  {
    id: 'task_upgrades_5',
    title: 'Расширение биржи',
    description: 'Купите 5 уровней любых улучшений.',
    reward: 1200,
    targetType: 'upgradesBought',
    targetValue: 5,
  },
  {
    id: 'task_golden_1',
    title: 'Зоркий глаз',
    description: 'Поймайте Золотой жетон на арене.',
    reward: 2000,
    targetType: 'goldenCaught',
    targetValue: 1,
  },
  {
    id: 'task_rank_4',
    title: 'Уровень «Инвестор»',
    description: 'Откройте 4-й ранг и новый облик хомяка.',
    reward: 3500,
    targetType: 'rankLevel',
    targetValue: 4,
  },
  {
    id: 'task_combo_done',
    title: 'Мастер комбо',
    description: 'Соберите все 3 карты «Комбо дня».',
    reward: 5000,
    targetType: 'comboClaimed',
    targetValue: 1,
  },
];
