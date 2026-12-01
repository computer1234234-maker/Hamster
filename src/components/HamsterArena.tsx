import React, { useEffect, useRef, useState } from 'react';
import { HAMSTER_AVATAR_IMAGES } from '../game/assets';
import { getComboMultiplier, isTurboActive } from '../game/engine';
import type { GameSaveState, RankTier } from '../game/types';
import { CoinEmblem, EnergyBoltIcon } from './Icons';

interface HamsterArenaProps {
  state: GameSaveState;
  rank: RankTier;
  nextRank: RankTier | null;
  now: number;
  goldenChipPos: { visible: boolean; xPct: number; yPct: number };
  onTap: (clientX: number, clientY: number) => void;
  onCatchGoldenChip: (clientX: number, clientY: number) => void;
}

export function HamsterArena({
  state,
  rank,
  nextRank,
  now,
  goldenChipPos,
  onTap,
  onCatchGoldenChip,
}: HamsterArenaProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [imgError, setImgError] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, scale: 1 });
  const resetTimerRef = useRef<number | null>(null);

  // Delayed trailing drain bar for energy
  const energyPct = Math.max(0, Math.min(100, (state.energy / state.maxEnergy) * 100));
  const [ghostPct, setGhostPct] = useState(energyPct);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setGhostPct(energyPct);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [energyPct]);

  useEffect(() => {
    setImgError(false);
  }, [rank.avatarTier]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const turbo = isTurboActive(state, now);
  const turboSecondsLeft = turbo ? Math.max(0, (state.turboActiveUntil - now) / 1000) : 0;
  const comboActive = state.comboCount > 0 && now <= state.comboExpiresAt;
  const comboMultiplier = comboActive ? getComboMultiplier(state.comboCount) : 1;
  const comboPct = comboActive ? Math.max(0, Math.min(100, ((state.comboExpiresAt - now) / 1600) * 100)) : 0;

  const rankBase = rank.minCoins;
  const rankTarget = nextRank ? nextRank.minCoins : rank.minCoins;
  const rankProgressPct = nextRank
    ? Math.max(0, Math.min(100, ((state.totalEarned - rankBase) / Math.max(1, rankTarget - rankBase)) * 100))
    : 100;

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

    setTilt({
      rx: Math.max(-1, Math.min(1, -dy)) * 11,
      ry: Math.max(-1, Math.min(1, dx)) * 11,
      scale: 0.93,
    });

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setTilt({ rx: 0, ry: 0, scale: 1 });
    }, 115);

    onTap(e.clientX, e.clientY);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      setTilt({ rx: 4, ry: 0, scale: 0.93 });
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setTilt({ rx: 0, ry: 0, scale: 1 });
      }, 115);
      onTap(rect.left + rect.width / 2, rect.top + rect.height * 0.35);
    }
  };

  const bezelRingClass = turbo
    ? 'border-emerald-400 shadow-[0_0_48px_rgba(16,185,129,0.4)]'
    : rank.avatarTier === 'legend'
      ? 'border-amber-300 shadow-[0_0_42px_rgba(251,191,36,0.28)]'
      : rank.avatarTier === 'ceo'
        ? 'border-amber-500 shadow-[0_0_32px_rgba(245,158,11,0.22)]'
        : 'border-[#B87333] shadow-[0_0_24px_rgba(184,115,51,0.2)]';

  return (
    <section
      aria-label="Арена тапания"
      className="relative flex flex-1 flex-col items-center justify-between px-4 py-4 sm:px-8 sm:py-6"
    >
      {/* Top Coin Balance & Rank Progression */}
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <div className="flex items-center gap-3">
          <CoinEmblem className="h-9 w-9 sm:h-11 sm:w-11 shrink-0" />
          <div
            data-testid="coin-balance"
            className="font-display text-4xl font-extrabold tracking-tight text-[#FFF8EB] tabular-nums sm:text-5xl"
          >
            {Math.floor(state.coins).toLocaleString('ru-RU')}
          </div>
        </div>

        {/* Clean Unboxed Rank Progress */}
        <div className="mt-3 w-full max-w-xs">
          <div className="mb-1.5 flex items-center justify-between text-xs text-[#C8B7A6]">
            <span className="font-semibold text-amber-300">
              {rank.level}. {rank.name}
            </span>
            <span className="tabular-nums">
              {nextRank ? `До «${nextRank.name}»: ${Math.max(0, nextRank.minCoins - Math.floor(state.totalEarned)).toLocaleString('ru-RU')}` : 'Максимальный ранг'}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#2A221C]">
            <div
              className="h-full rounded-full bg-amber-500 transition-[width] duration-200"
              style={{ width: `${rankProgressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Central Interactive Coin Medallion */}
      <div className="relative my-4 flex flex-col items-center justify-center sm:my-6">
        {/* Ambient spotlight halo behind medallion */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute h-72 w-72 rounded-full transition-opacity duration-300 sm:h-88 sm:w-88 ${
            turbo
              ? 'bg-[radial-gradient(circle,rgba(16,185,129,0.28)_0%,transparent_70%)]'
              : 'bg-[radial-gradient(circle,rgba(245,158,11,0.22)_0%,transparent_70%)]'
          }`}
        />

        {/* Turbo / Combo Status Line */}
        <div className="mb-3 flex h-7 items-center justify-center">
          {turbo ? (
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-300 tabular-nums">
              <span>Турбо x3</span>
              <span aria-hidden="true">·</span>
              <span>{turboSecondsLeft.toFixed(1)} с</span>
            </div>
          ) : comboMultiplier > 1 ? (
            <div className="flex items-center gap-2.5 text-sm font-bold text-amber-300 tabular-nums">
              <span>Комбо x{comboMultiplier}</span>
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#2E241D]">
                <div
                  className="h-full bg-amber-400 transition-[width] duration-75"
                  style={{ width: `${comboPct}%` }}
                />
              </div>
            </div>
          ) : (
            <span className="text-xs text-[#9E8C7A]">
              Тапай быстро, чтобы разогнать комбо
            </span>
          )}
        </div>

        <div className="relative flex items-center justify-center">
          {turbo && (
            <div
              aria-hidden="true"
              className="animate-pulse-ring pointer-events-none absolute -inset-4 rounded-full border-2 border-emerald-400/60"
            />
          )}

          <button
            ref={btnRef}
            type="button"
            data-testid="hamster-tap-button"
            aria-label="Тапнуть хомяка"
            onPointerDown={handlePointerDown}
            onKeyDown={handleKeyDown}
            style={{
              transform: `perspective(700px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.scale})`,
            }}
            className={`group relative h-56 w-56 cursor-pointer select-none overflow-hidden rounded-full border-[6px] bg-[#241B15] transition-transform duration-100 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 sm:h-68 sm:w-68 ${bezelRingClass}`}
          >
            {!imgError ? (
              <img
                src={HAMSTER_AVATAR_IMAGES[rank.avatarTier]}
                alt={`Хомяк ранга ${rank.name}`}
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="pointer-events-none h-full w-full scale-[1.03] object-cover object-center select-none"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#2C2118] text-amber-300">
                <CoinEmblem className="h-20 w-20" />
                <span className="mt-2 font-display text-lg font-bold">{rank.name}</span>
              </div>
            )}

            {/* Inner metallic bevel sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-inset ring-amber-200/25"
            />
          </button>

          {/* Golden Chip Bonus Event */}
          {goldenChipPos.visible && (
            <button
              type="button"
              data-testid="golden-chip-button"
              aria-label="Поймать Золотой жетон"
              onClick={(e) => onCatchGoldenChip(e.clientX, e.clientY)}
              style={{
                left: `${goldenChipPos.xPct}%`,
                top: `${goldenChipPos.yPct}%`,
              }}
              className="animate-float-bob absolute z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-amber-200 bg-amber-500 text-[#1A130D] shadow-[0_0_24px_rgba(251,191,36,0.75)] transition-transform duration-150 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-white"
            >
              <CoinEmblem className="h-7 w-7" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Energy Meter with Delayed Ghost Drain */}
      <div className="w-full max-w-sm">
        <div className="mb-1.5 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 font-semibold text-[#F5EFE6]">
            <EnergyBoltIcon className="h-4 w-4 shrink-0" />
            <span>Энергия</span>
          </div>
          <div data-testid="energy-readout" className="font-mono-num text-[#E4D5C5] tabular-nums">
            {Math.floor(state.energy)} / {state.maxEnergy}
            <span className="ml-2 text-[#9E8C7A]">· +{state.energyRegenPerSec}/с</span>
          </div>
        </div>
        <div className="relative h-3 w-full overflow-hidden rounded-full border border-[#3B2F26] bg-[#211A15]">
          {/* Delayed ghost trail */}
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-amber-200/35 transition-[width] duration-300"
            style={{ width: `${ghostPct}%` }}
          />
          {/* Live fill */}
          <div
            className={`relative h-full rounded-full transition-[width] duration-100 ${
              energyPct < 15 ? 'bg-rose-500' : 'bg-amber-400'
            }`}
            style={{ width: `${energyPct}%` }}
          />
        </div>
      </div>
    </section>
  );
}
