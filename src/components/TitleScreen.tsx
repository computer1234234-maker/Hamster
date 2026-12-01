import React, { useState } from 'react';
import { TITLE_BG_IMAGE } from '../game/assets';
import { formatInteger } from '../game/engine';
import { HamsterTitleEmblem } from './Icons';

interface TitleScreenProps {
  hasSavedProgress: boolean;
  savedCoins: number;
  savedRankName: string;
  onStart: (resetProgress: boolean) => void;
}

export function TitleScreen({
  hasSavedProgress,
  savedCoins,
  savedRankName,
  onStart,
}: TitleScreenProps) {
  const [bgError, setBgError] = useState(false);

  return (
    <main className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#161210] text-[#F5EFE6]">
      {/* Illustrated Key-Art Backdrop */}
      {!bgError ? (
        <img
          src={TITLE_BG_IMAGE}
          alt="Золотое хранилище Хомяка Магната"
          referrerPolicy="no-referrer"
          onError={() => setBgError(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_48%,#4A3219_0%,#1F1814_48%,#161210_100%)]"
        />
      )}

      {/* Calm negative-space contrast scrim on the left 45% */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#14100E] via-[#14100E]/82 to-[#14100E]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14100E]/90 via-transparent to-[#14100E]/45"
      />

      {/* Top safe spacer */}
      <div className="relative z-10 h-8 sm:h-12" />

      {/* Main Left-Third Lockup over Calm Negative Space */}
      <section className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-6 sm:px-12 lg:px-16">
        <div className="max-w-xl">
          <HamsterTitleEmblem className="mb-5 h-auto w-full max-w-[360px] sm:max-w-[420px]" />

          <p className="mb-8 max-w-md text-base leading-relaxed text-[#D6C7B8] sm:text-lg">
            Тапай золотую монету, нанимай команду и развивай собственную биржу, чтобы пройти путь от стажёра до Короля Монет.
          </p>

          {hasSavedProgress && (
            <div className="mb-5 flex items-center gap-2 text-sm text-[#C7B5A2]">
              <span>Сохранение: {savedRankName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-amber-300">{formatInteger(savedCoins)} монет</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              data-start="true"
              onClick={() => onStart(false)}
              className="min-h-[52px] cursor-pointer rounded-xl bg-amber-500 px-8 py-3.5 font-display text-lg font-bold text-[#1A130D] shadow-[0_8px_28px_rgba(245,158,11,0.35)] transition-transform duration-150 hover:bg-amber-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
            >
              {hasSavedProgress ? 'Продолжить игру' : 'Начать игру'}
            </button>

            {hasSavedProgress && (
              <button
                type="button"
                onClick={() => onStart(true)}
                className="min-h-[52px] cursor-pointer rounded-xl border border-[#4B3B2E] bg-[#241C17]/90 px-6 py-3.5 text-sm font-semibold text-[#E6D9CC] transition-colors duration-150 hover:border-amber-500/50 hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
              >
                Новая игра
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Single flat control-hint line in bottom safe margin */}
      <footer className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-6 sm:px-12 lg:px-16">
        <p className="text-xs tracking-wide text-[#9C8B7A] sm:text-sm">
          ЛКМ или Пробел — тапать · 1–3 — вкладки · M — звук · P / Esc — пауза
        </p>
      </footer>
    </main>
  );
}
