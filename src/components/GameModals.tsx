import React from 'react';
import { formatInteger } from '../game/engine';
import type { GameSaveState } from '../game/types';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onExitToTitle: () => void;
}

export function PauseModal({ onResume, onRestart, onExitToTitle }: PauseModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#44362B] bg-[#1F1814] p-6 shadow-2xl">
        <h2 id="pause-title" className="font-display text-2xl font-extrabold text-[#FFF8EB]">
          Пауза
        </h2>
        <p className="mt-1 text-sm text-[#A59483]">
          Ваш прогресс и баланс надёжно сохранены.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[46px] w-full cursor-pointer rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-[#1A130D] transition-colors hover:bg-amber-400"
          >
            Продолжить
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[46px] w-full cursor-pointer rounded-xl border border-[#3E3126] bg-[#282019] px-5 py-3 text-sm font-semibold text-[#F5EFE6] transition-colors hover:border-amber-500/40"
          >
            Начать заново
          </button>
          <button
            type="button"
            onClick={onExitToTitle}
            className="min-h-[46px] w-full cursor-pointer rounded-xl border border-[#3E3126] bg-transparent px-5 py-3 text-sm font-semibold text-[#B8A695] transition-colors hover:text-white"
          >
            На главный экран
          </button>
        </div>
      </div>
    </div>
  );
}

interface VictoryModalProps {
  state: GameSaveState;
  profitPerHour: number;
  onContinueEndless: () => void;
  onRestart: () => void;
}

export function VictoryModal({
  state,
  profitPerHour,
  onContinueEndless,
  onRestart,
}: VictoryModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-amber-500/50 bg-[#1F1814] p-6 shadow-2xl">
        <p className="text-xs font-bold tracking-wider text-amber-400 uppercase">
          Высший титул достигнут
        </p>
        <h2 id="victory-title" className="mt-1 font-display text-3xl font-extrabold text-[#FFF8EB]">
          Король Монет!
        </h2>
        <p className="mt-2 text-sm text-[#C7B5A2]">
          Ваша хомячья биржа достигла вершины рейтинга. Можете продолжить копить капитал или начать новую игру.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[#382C23] bg-[#16110E] p-3">
            <div className="text-[11px] text-[#9E8C7A]">Всего монет</div>
            <div className="mt-1 font-mono-num text-sm font-bold text-amber-300 tabular-nums">
              {formatInteger(state.totalEarned)}
            </div>
          </div>
          <div className="rounded-xl border border-[#382C23] bg-[#16110E] p-3">
            <div className="text-[11px] text-[#9E8C7A]">Прибыль/час</div>
            <div className="mt-1 font-mono-num text-sm font-bold text-emerald-400 tabular-nums">
              {formatInteger(profitPerHour)}
            </div>
          </div>
          <div className="rounded-xl border border-[#382C23] bg-[#16110E] p-3">
            <div className="text-[11px] text-[#9E8C7A]">Тапов</div>
            <div className="mt-1 font-mono-num text-sm font-bold text-[#F5EFE6] tabular-nums">
              {formatInteger(state.totalTaps)}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            data-start="true"
            onClick={onContinueEndless}
            className="min-h-[46px] flex-1 cursor-pointer rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-[#1A130D] transition-colors hover:bg-amber-400"
          >
            Продолжить игру
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[46px] cursor-pointer rounded-xl border border-[#3E3126] bg-[#282019] px-5 py-3 text-sm font-semibold text-[#F5EFE6] transition-colors hover:border-amber-500/40"
          >
            Новая игра
          </button>
        </div>
      </div>
    </div>
  );
}
