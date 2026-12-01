import React, { useState } from 'react';
import { TASKS, UPGRADES } from '../game/data';
import {
  formatCompactNumber,
  formatInteger,
  getEnergyLimitCost,
  getMultitapCost,
  getTaskProgress,
  getUpgradeCost,
  getUpgradeLevel,
  getUpgradeProfitPerHour,
  isTurboActive,
} from '../game/engine';
import type { GameSaveState, UpgradeCategory } from '../game/types';
import { CoinEmblem, EnergyBoltIcon, ProfitIcon, UpgradeIcon } from './Icons';

export type DockTab = 'exchange' | 'boosts' | 'tasks';

interface ManagementDockProps {
  state: GameSaveState;
  activeTab: DockTab;
  now: number;
  onTabChange: (tab: DockTab) => void;
  onBuyUpgrade: (upgradeId: string, clientX: number, clientY: number) => void;
  onBuyMultitap: () => void;
  onBuyEnergyLimit: () => void;
  onUseFullEnergy: () => void;
  onUseTurbo: () => void;
  onClaimTask: (taskId: string, clientX: number, clientY: number) => void;
}

const CATEGORY_LABELS: { id: 'all' | UpgradeCategory; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'markets', label: 'Рынки' },
  { id: 'team', label: 'Команда' },
  { id: 'tech', label: 'Технологии' },
];

export function ManagementDock({
  state,
  activeTab,
  now,
  onTabChange,
  onBuyUpgrade,
  onBuyMultitap,
  onBuyEnergyLimit,
  onUseFullEnergy,
  onUseTurbo,
  onClaimTask,
}: ManagementDockProps) {
  const [category, setCategory] = useState<'all' | UpgradeCategory>('all');

  const claimableTasksCount = TASKS.filter(
    (t) => !state.claimedTaskIds.includes(t.id) && getTaskProgress(state, t).completed,
  ).length;

  const filteredUpgrades =
    category === 'all' ? UPGRADES : UPGRADES.filter((u) => u.category === category);

  const multitapCost = getMultitapCost(state.tapPowerLevel);
  const energyLimitCost = getEnergyLimitCost(state.energyLimitLevel);
  const fullEnergyCooldownSec = Math.max(0, Math.ceil((state.fullEnergyCooldownUntil - now) / 1000));
  const turboActive = isTurboActive(state, now);

  const discoveredComboCount = state.dailyComboIds.filter((id) => (state.upgrades[id] ?? 0) >= 1).length;

  return (
    <aside
      aria-label="Управление империей"
      className="flex w-full flex-col border-t border-[#3A2E25] bg-[#1D1713] lg:h-full lg:w-[440px] lg:shrink-0 lg:border-t-0 lg:border-l"
    >
      {/* Unified Segmented Tab Bar */}
      <div className="border-b border-[#342921] p-3">
        <div role="tablist" aria-label="Разделы управления" className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#14100D] p-1">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'exchange'}
            onClick={() => onTabChange('exchange')}
            className={`min-h-[42px] cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'exchange'
                ? 'bg-[#2E241C] text-amber-300 shadow-sm'
                : 'text-[#A99888] hover:text-[#F5EFE6]'
            }`}
          >
            Биржа
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'boosts'}
            onClick={() => onTabChange('boosts')}
            className={`min-h-[42px] cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'boosts'
                ? 'bg-[#2E241C] text-amber-300 shadow-sm'
                : 'text-[#A99888] hover:text-[#F5EFE6]'
            }`}
          >
            Бусты
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tasks'}
            onClick={() => onTabChange('tasks')}
            className={`min-h-[42px] cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'tasks'
                ? 'bg-[#2E241C] text-amber-300 shadow-sm'
                : 'text-[#A99888] hover:text-[#F5EFE6]'
            }`}
          >
            Задания{claimableTasksCount > 0 ? ` (${claimableTasksCount})` : ''}
          </button>
        </div>
      </div>

      {/* Scrollable Content Panel */}
      <div className="vault-scroll flex-1 overflow-y-auto p-4">
        {activeTab === 'exchange' && (
          <div className="space-y-4">
            {/* Daily Combo Strip */}
            <div className="rounded-xl border border-[#3E3126] bg-[#241C16] p-3.5">
              <div className="mb-2.5 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#F5EFE6]">Комбо дня</h2>
                  <p className="text-xs text-[#A59483]">
                    {state.dailyComboCompleted
                      ? 'Собрано · Награда получена'
                      : `Соберите 3 карты (${discoveredComboCount}/3) · +15 000`}
                  </p>
                </div>
                <span className="font-mono-num text-xs font-bold text-amber-400">
                  {state.dailyComboCompleted ? 'Готово' : '+15 000'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {state.dailyComboIds.map((comboId) => {
                  const def = UPGRADES.find((u) => u.id === comboId)!;
                  const unlocked = (state.upgrades[comboId] ?? 0) >= 1;
                  const catLabel =
                    def.category === 'markets'
                      ? 'Рынки'
                      : def.category === 'team'
                        ? 'Команда'
                        : 'Технологии';
                  return (
                    <div
                      key={comboId}
                      className={`flex flex-col items-center justify-center rounded-lg border px-2 py-2 text-center ${
                        unlocked
                          ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                          : 'border-[#382C23] bg-[#1B1511] text-[#9E8C7A]'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <UpgradeIcon iconKey={def.iconKey} className="mb-1 h-5 w-5" />
                          <span className="w-full truncate text-[11px] font-semibold">{def.name}</span>
                        </>
                      ) : (
                        <>
                          <span className="font-display text-base font-bold text-amber-400/80">?</span>
                          <span className="mt-0.5 text-[11px]">{catLabel}</span>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category Filter Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {CATEGORY_LABELS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[36px] cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    category === cat.id
                      ? 'bg-amber-500 text-[#1A130D]'
                      : 'bg-[#282019] text-[#B8A695] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Upgrades List */}
            <div className="space-y-2.5">
              {filteredUpgrades.map((def) => {
                const level = getUpgradeLevel(state, def.id);
                const cost = getUpgradeCost(def, level);
                const currentProfit = getUpgradeProfitPerHour(def, level);
                const nextProfit = getUpgradeProfitPerHour(def, level + 1);
                const profitDelta = nextProfit - currentProfit;
                const canAfford = state.coins >= cost;

                return (
                  <div
                    key={def.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#382C23] bg-[#241C16] p-3 transition-colors hover:border-[#4D3D31]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#1A1410] border border-[#382C23]">
                        <UpgradeIcon iconKey={def.iconKey} className="h-6 w-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-sm font-bold text-[#F5EFE6]">{def.name}</h3>
                          <span className="text-xs text-[#9E8C7A] tabular-nums shrink-0">
                            · Ур. {level}
                          </span>
                        </div>
                        <p className="truncate text-xs text-[#A59483]">{def.description}</p>
                        <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-400 tabular-nums">
                          <ProfitIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>+{formatCompactNumber(profitDelta)}/ч</span>
                          {level > 0 && (
                            <span className="text-[#8E7D6D] font-normal">
                              (всего {formatCompactNumber(currentProfit)}/ч)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        onBuyUpgrade(def.id, rect.left + rect.width / 2, rect.top);
                      }}
                      className={`min-h-[44px] min-w-[96px] cursor-pointer rounded-lg px-3.5 py-2 text-xs font-bold transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                        canAfford
                          ? 'bg-amber-500 text-[#1A130D] hover:bg-amber-400 active:scale-[0.98]'
                          : 'cursor-not-allowed border border-[#3E3126] bg-[#2D241D] text-[#A89685]'
                      }`}
                    >
                      {formatCompactNumber(cost)}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'boosts' && (
          <div className="space-y-4">
            <div>
              <h2 className="mb-2.5 text-xs font-semibold tracking-wider text-[#A59483] uppercase">
                Активные бусты
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {/* Full Energy */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#382C23] bg-[#241C16] p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1A1410] border border-[#382C23]">
                      <EnergyBoltIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#F5EFE6]">Полная энергия</h3>
                      <p className="text-xs text-[#A59483] tabular-nums">
                        Зарядов: {state.fullEnergyCharges} / 3
                        {fullEnergyCooldownSec > 0 ? ` · Ждать ${fullEnergyCooldownSec}с` : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={
                      state.fullEnergyCharges <= 0 ||
                      fullEnergyCooldownSec > 0 ||
                      state.energy >= state.maxEnergy
                    }
                    onClick={onUseFullEnergy}
                    className={`min-h-[44px] cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      state.fullEnergyCharges > 0 &&
                      fullEnergyCooldownSec === 0 &&
                      state.energy < state.maxEnergy
                        ? 'bg-emerald-500 text-[#052E16] hover:bg-emerald-400'
                        : 'cursor-not-allowed border border-[#3E3126] bg-[#2D241D] text-[#A89685]'
                    }`}
                  >
                    Восстановить
                  </button>
                </div>

                {/* Turbo Mode */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#382C23] bg-[#241C16] p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1A1410] border border-[#382C23]">
                      <CoinEmblem className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#F5EFE6]">Турбо x3 (10 сек)</h3>
                      <p className="text-xs text-[#A59483] tabular-nums">
                        Зарядов: {state.turboCharges} / 2 · Без траты энергии
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={state.turboCharges <= 0 || turboActive}
                    onClick={onUseTurbo}
                    className={`min-h-[44px] cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      state.turboCharges > 0 && !turboActive
                        ? 'bg-amber-500 text-[#1A130D] hover:bg-amber-400'
                        : 'cursor-not-allowed border border-[#3E3126] bg-[#2D241D] text-[#A89685]'
                    }`}
                  >
                    {turboActive ? 'Активно' : 'Включить'}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <h2 className="mb-2.5 text-xs font-semibold tracking-wider text-[#A59483] uppercase">
                Постоянная прокачка
              </h2>
              <div className="space-y-2.5">
                {/* Multitap */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#382C23] bg-[#241C16] p-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[#F5EFE6]">Мультитап</h3>
                      <span className="text-xs text-[#9E8C7A] tabular-nums">· Ур. {state.tapPowerLevel}</span>
                    </div>
                    <p className="text-xs text-[#A59483] tabular-nums">
                      +1 монета за каждый тап (сейчас +{state.tapPowerLevel})
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={state.coins < multitapCost}
                    onClick={onBuyMultitap}
                    className={`min-h-[44px] min-w-[96px] cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                      state.coins >= multitapCost
                        ? 'bg-amber-500 text-[#1A130D] hover:bg-amber-400'
                        : 'cursor-not-allowed border border-[#3E3126] bg-[#2D241D] text-[#A89685]'
                    }`}
                  >
                    {formatCompactNumber(multitapCost)}
                  </button>
                </div>

                {/* Energy Limit */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#382C23] bg-[#241C16] p-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[#F5EFE6]">Лимит энергии</h3>
                      <span className="text-xs text-[#9E8C7A] tabular-nums">· Ур. {state.energyLimitLevel}</span>
                    </div>
                    <p className="text-xs text-[#A59483] tabular-nums">
                      +500 к запасу энергии (сейчас {formatInteger(state.maxEnergy)})
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={state.coins < energyLimitCost}
                    onClick={onBuyEnergyLimit}
                    className={`min-h-[44px] min-w-[96px] cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                      state.coins >= energyLimitCost
                        ? 'bg-amber-500 text-[#1A130D] hover:bg-amber-400'
                        : 'cursor-not-allowed border border-[#3E3126] bg-[#2D241D] text-[#A89685]'
                    }`}
                  >
                    {formatCompactNumber(energyLimitCost)}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-2.5">
            {TASKS.map((task) => {
              const claimed = state.claimedTaskIds.includes(task.id);
              const progress = getTaskProgress(state, task);
              const pct = Math.round((progress.current / progress.target) * 100);

              return (
                <div
                  key={task.id}
                  className="rounded-xl border border-[#382C23] bg-[#241C16] p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#F5EFE6]">{task.title}</h3>
                      <p className="mt-0.5 text-xs text-[#A59483]">{task.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={claimed || !progress.completed}
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        onClaimTask(task.id, rect.left + rect.width / 2, rect.top);
                      }}
                      className={`min-h-[42px] cursor-pointer rounded-lg px-3.5 py-2 text-xs font-bold transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                        claimed
                          ? 'cursor-default bg-emerald-950/50 text-emerald-400'
                          : progress.completed
                            ? 'bg-emerald-500 text-[#052E16] hover:bg-emerald-400'
                            : 'cursor-not-allowed border border-[#3E3126] bg-[#2D241D] text-[#A89685]'
                      }`}
                    >
                      {claimed ? 'Получено' : `+${formatCompactNumber(task.reward)}`}
                    </button>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2.5">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#16110D]">
                      <div
                        className={`h-full rounded-full transition-[width] duration-200 ${
                          claimed || progress.completed ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-[11px] text-[#A59483] tabular-nums">
                      {formatInteger(progress.current)} / {formatInteger(progress.target)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
