import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { PauseModal, VictoryModal } from './components/GameModals';
import { HamsterArena } from './components/HamsterArena';
import { CoinEmblem, ProfitIcon } from './components/Icons';
import { DockTab, ManagementDock } from './components/ManagementDock';
import { ParticleCanvas, ParticleCanvasHandle } from './components/ParticleCanvas';
import { TitleScreen } from './components/TitleScreen';
import {
  activateFullEnergy,
  activateTurbo,
  applyPassiveTick,
  calculateTotalProfitPerHour,
  claimTaskReward,
  collectGoldenChip,
  createInitialGameState,
  formatCompactNumber,
  formatInteger,
  getNextRank,
  getRankForCoins,
  getTapPower,
  hasReachedVictory,
  processTap,
  purchaseEnergyLimit,
  purchaseMultitap,
  purchaseUpgrade,
} from './game/engine';
import type { GameSaveState, GameScreenState } from './game/types';

const STORAGE_KEY = 'hamster_tycoon_save_v1';

function loadSavedState(): { state: GameSaveState; hasSaved: boolean } {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: createInitialGameState(now), hasSaved: false };
    }
    const parsed = JSON.parse(raw) as Partial<GameSaveState>;
    const base = createInitialGameState(now);
    const merged: GameSaveState = {
      ...base,
      ...parsed,
      upgrades: parsed.upgrades ?? {},
      claimedTaskIds: Array.isArray(parsed.claimedTaskIds) ? parsed.claimedTaskIds : [],
      dailyComboIds:
        Array.isArray(parsed.dailyComboIds) && parsed.dailyComboIds.length === 3
          ? parsed.dailyComboIds
          : base.dailyComboIds,
    };

    const elapsedSec = Math.max(0, (now - (merged.lastTickAt || now)) / 1000);
    const ticked = applyPassiveTick(merged, elapsedSec, now).nextState;
    const hasSaved = ticked.totalEarned > 0 || ticked.totalTaps > 0 || Object.keys(ticked.upgrades).length > 0;
    return { state: ticked, hasSaved };
  } catch {
    return { state: createInitialGameState(now), hasSaved: false };
  }
}

export default function App() {
  const initialRef = useRef<{ state: GameSaveState; hasSaved: boolean } | null>(null);
  if (initialRef.current === null) {
    initialRef.current = loadSavedState();
  }

  const [gameState, setGameState] = useState<GameSaveState>(initialRef.current.state);
  const [hasSavedProgress, setHasSavedProgress] = useState<boolean>(initialRef.current.hasSaved);
  const [screen, setScreen] = useState<GameScreenState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'playing';
      }
    }
    return 'title';
  });
  const [activeTab, setActiveTab] = useState<DockTab>('exchange');
  const [now, setNow] = useState<number>(() => Date.now());
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [goldenChip, setGoldenChip] = useState<{ visible: boolean; xPct: number; yPct: number }>({
    visible: false,
    xPct: 85,
    yPct: 22,
  });

  const particleRef = useRef<ParticleCanvasHandle | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  const showBanner = useCallback((text: string) => {
    setBannerMsg(text);
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setBannerMsg(null);
    }, 3200);
  }, []);

  // Sync mute state to audio engine
  useEffect(() => {
    soundEngine.setMuted(gameState.muted);
  }, [gameState.muted]);

  // Mirror game state machine to body[data-state]
  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  // Persist save state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch {
      // Ignore storage quota errors
    }
  }, [gameState]);

  // Simulation tick (250ms interval for smooth passive income, energy regen & UI timers)
  useEffect(() => {
    if (screen !== 'playing') return;

    const interval = window.setInterval(() => {
      const tickNow = Date.now();
      setNow(tickNow);
      setGameState((prev) => {
        const dt = Math.max(0, (tickNow - prev.lastTickAt) / 1000);
        const { nextState, leveledUpRank } = applyPassiveTick(prev, dt, tickNow);
        if (leveledUpRank) {
          soundEngine.playCelebration();
          showBanner(`Новый ранг: ${leveledUpRank.name}!`);
        }
        return nextState;
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, [screen, showBanner]);

  // Trigger Victory modal when reaching final rank for the first time
  useEffect(() => {
    if (screen === 'playing' && !gameState.victoryShown && hasReachedVictory(gameState)) {
      soundEngine.playCelebration();
      setGameState((prev) => ({ ...prev, victoryShown: true }));
      setScreen('gameover');
    }
  }, [screen, gameState]);

  // Periodic Golden Chip spawn during active play
  useEffect(() => {
    if (screen !== 'playing') {
      setGoldenChip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    let hideTimer: number | null = null;
    const spawnTimer = window.setInterval(() => {
      const spots = [
        { xPct: 12, yPct: 18 },
        { xPct: 88, yPct: 18 },
        { xPct: 12, yPct: 82 },
        { xPct: 88, yPct: 82 },
      ];
      const pick = spots[Math.floor(Math.random() * spots.length)];
      setGoldenChip({ visible: true, xPct: pick.xPct, yPct: pick.yPct });

      if (hideTimer !== null) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        setGoldenChip((prev) => ({ ...prev, visible: false }));
      }, 8000);
    }, 22000);

    return () => {
      window.clearInterval(spawnTimer);
      if (hideTimer !== null) window.clearTimeout(hideTimer);
    };
  }, [screen]);

  const handleStartGame = useCallback((resetProgress: boolean) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const startNow = Date.now();
    if (resetProgress) {
      const fresh = createInitialGameState(startNow);
      setGameState(fresh);
      setHasSavedProgress(false);
    } else {
      setGameState((prev) => ({ ...prev, lastTickAt: startNow }));
    }
    setNow(startNow);
    setScreen('playing');
  }, []);

  const handleRestart = useCallback(() => {
    const startNow = Date.now();
    setGameState(createInitialGameState(startNow));
    setHasSavedProgress(false);
    setNow(startNow);
    setActiveTab('exchange');
    setScreen('playing');
  }, []);

  const handleToggleMute = useCallback(() => {
    setGameState((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const handleTap = useCallback(
    (clientX: number, clientY: number) => {
      if (screen !== 'playing') return;
      const tapNow = Date.now();
      setNow(tapNow);

      setGameState((prev) => {
        const res = processTap(prev, tapNow);
        if (res.blockedByEnergy) {
          soundEngine.playEmptyEnergy();
          particleRef.current?.spawnTapBurst(clientX, clientY, 'Нет энергии', 1, false);
          return prev;
        }
        soundEngine.playTap(res.comboMultiplier, res.isTurbo);
        const label = res.comboMultiplier > 1 ? `+${res.coinsGained} x${res.comboMultiplier}` : `+${res.coinsGained}`;
        particleRef.current?.spawnTapBurst(clientX, clientY, label, res.comboMultiplier, res.isTurbo);

        if (res.leveledUpRank) {
          soundEngine.playCelebration();
          showBanner(`Новый ранг: ${res.leveledUpRank.name}!`);
        }
        return res.nextState;
      });
      setHasSavedProgress(true);
    },
    [screen, showBanner],
  );

  const handleCatchGoldenChip = useCallback(
    (clientX: number, clientY: number) => {
      setGoldenChip((prev) => ({ ...prev, visible: false }));
      setGameState((prev) => {
        const res = collectGoldenChip(prev);
        soundEngine.playCelebration();
        particleRef.current?.spawnCelebration(clientX, clientY, `+${formatInteger(res.bonusCoins)}`);
        showBanner(`Золотой жетон: +${formatInteger(res.bonusCoins)} монет и +25% энергии!`);
        if (res.leveledUpRank) {
          showBanner(`Новый ранг: ${res.leveledUpRank.name}!`);
        }
        return res.nextState;
      });
    },
    [showBanner],
  );

  const handleBuyUpgrade = useCallback(
    (upgradeId: string, clientX: number, clientY: number) => {
      setGameState((prev) => {
        const res = purchaseUpgrade(prev, upgradeId);
        if (!res.success) return prev;

        if (res.comboCompletedNow) {
          soundEngine.playCelebration();
          particleRef.current?.spawnCelebration(clientX, clientY, `+${formatInteger(res.comboReward)} КОМБО!`);
          showBanner(`Комбо дня собрано! +${formatInteger(res.comboReward)} монет!`);
        } else {
          soundEngine.playPurchase();
          particleRef.current?.spawnTapBurst(clientX, clientY, 'Куплено', 2, false);
        }

        if (res.leveledUpRank) {
          showBanner(`Новый ранг: ${res.leveledUpRank.name}!`);
        }
        return res.nextState;
      });
    },
    [showBanner],
  );

  const handleBuyMultitap = useCallback(() => {
    setGameState((prev) => {
      const res = purchaseMultitap(prev);
      if (res.success) {
        soundEngine.playPurchase();
        showBanner(`Сила тапа увеличена до +${res.nextState.tapPowerLevel}`);
      }
      return res.nextState;
    });
  }, [showBanner]);

  const handleBuyEnergyLimit = useCallback(() => {
    setGameState((prev) => {
      const res = purchaseEnergyLimit(prev);
      if (res.success) {
        soundEngine.playPurchase();
        showBanner(`Запас энергии: ${formatInteger(res.nextState.maxEnergy)}`);
      }
      return res.nextState;
    });
  }, [showBanner]);

  const handleUseFullEnergy = useCallback(() => {
    const clickNow = Date.now();
    setNow(clickNow);
    setGameState((prev) => {
      const res = activateFullEnergy(prev, clickNow);
      if (res.success) {
        soundEngine.playBooster();
        showBanner('Энергия полностью восстановлена!');
      }
      return res.nextState;
    });
  }, [showBanner]);

  const handleUseTurbo = useCallback(() => {
    const clickNow = Date.now();
    setNow(clickNow);
    setGameState((prev) => {
      const res = activateTurbo(prev, clickNow);
      if (res.success) {
        soundEngine.playBooster();
        showBanner('Турбо-режим x3 на 10 секунд!');
      }
      return res.nextState;
    });
  }, [showBanner]);

  const handleClaimTask = useCallback(
    (taskId: string, clientX: number, clientY: number) => {
      setGameState((prev) => {
        const res = claimTaskReward(prev, taskId);
        if (!res.success) return prev;
        soundEngine.playCelebration();
        particleRef.current?.spawnCelebration(clientX, clientY, `+${formatInteger(res.reward)}`);
        if (res.leveledUpRank) {
          showBanner(`Новый ранг: ${res.leveledUpRank.name}!`);
        }
        return res.nextState;
      });
    },
    [showBanner],
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartGame(false);
        }
        return;
      }

      if (screen === 'paused') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P' || e.key === 'з' || e.key === 'З') {
          e.preventDefault();
          setScreen('playing');
        }
        return;
      }

      if (screen === 'playing') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P' || e.key === 'з' || e.key === 'З') {
          e.preventDefault();
          setScreen('paused');
          return;
        }
        if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') {
          e.preventDefault();
          handleToggleMute();
          return;
        }
        if (e.key === '1') {
          setActiveTab('exchange');
          return;
        }
        if (e.key === '2') {
          setActiveTab('boosts');
          return;
        }
        if (e.key === '3') {
          setActiveTab('tasks');
          return;
        }
        if (e.key === ' ' && !(document.activeElement instanceof HTMLButtonElement)) {
          e.preventDefault();
          if (!e.repeat) {
            const tapBtn = document.querySelector('[data-testid="hamster-tap-button"]');
            if (tapBtn) {
              const rect = tapBtn.getBoundingClientRect();
              handleTap(rect.left + rect.width / 2, rect.top + rect.height * 0.4);
            }
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, handleStartGame, handleToggleMute, handleTap]);

  const currentRank = getRankForCoins(gameState.totalEarned);
  const nextRank = getNextRank(gameState.totalEarned);
  const profitPerHour = calculateTotalProfitPerHour(gameState.upgrades);
  const tapPower = getTapPower(gameState);

  if (screen === 'title') {
    return (
      <TitleScreen
        hasSavedProgress={hasSavedProgress}
        savedCoins={gameState.coins}
        savedRankName={currentRank.name}
        onStart={handleStartGame}
      />
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[#161210] text-[#F5EFE6] lg:h-screen lg:overflow-hidden">
      <ParticleCanvas ref={particleRef} />

      {/* Top World-Matched Perimeter HUD */}
      <header className="relative z-20 flex items-center justify-between gap-2 border-b border-[#342921] bg-[#1B1511] px-3 py-2.5 sm:gap-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-7">
          {/* Brand Mark */}
          <div className="flex items-center gap-2 shrink-0">
            <CoinEmblem className="h-6 w-6 shrink-0" />
            <span className="font-display text-sm font-extrabold tracking-tight text-amber-200 whitespace-nowrap sm:text-base">
              Хомяк Магнат
            </span>
          </div>

          {/* Live Telemetry Readouts */}
          <div className="flex items-center gap-3 sm:gap-6">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <ProfitIcon className="hidden h-4 w-4 shrink-0 sm:block" />
              <div className="leading-tight">
                <div className="text-[10px] font-semibold tracking-wider text-[#9E8C7A] uppercase whitespace-nowrap">
                  Доход/ч
                </div>
                <div data-testid="profit-per-hour" className="font-mono-num text-xs font-bold text-emerald-400 tabular-nums whitespace-nowrap sm:text-sm">
                  +{formatCompactNumber(profitPerHour)}
                </div>
              </div>
            </div>

            <div className="leading-tight">
              <div className="text-[10px] font-semibold tracking-wider text-[#9E8C7A] uppercase whitespace-nowrap">
                За тап
              </div>
              <div data-testid="tap-power" className="font-mono-num text-xs font-bold text-amber-300 tabular-nums whitespace-nowrap sm:text-sm">
                +{tapPower}
              </div>
            </div>
          </div>
        </div>

        {/* Utility Icon Buttons */}
        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            tabIndex={-1}
            aria-label={gameState.muted ? 'Включить звук' : 'Выключить звук'}
            title={gameState.muted ? 'Включить звук (M)' : 'Выключить звук (M)'}
            onClick={(e) => {
              e.currentTarget.blur();
              handleToggleMute();
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#3C2F26] bg-[#251D17] text-[#E6D9CC] transition-colors hover:border-amber-500/50 hover:text-amber-300 sm:h-10 sm:w-10"
          >
            {gameState.muted ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M22 9l-6 6M16 9l6 6" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Пауза"
            title="Пауза (P / Esc)"
            onClick={(e) => {
              e.currentTarget.blur();
              setScreen('paused');
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#3C2F26] bg-[#251D17] text-[#E6D9CC] transition-colors hover:border-amber-500/50 hover:text-amber-300 sm:h-10 sm:w-10"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5" fill="currentColor">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          </button>
        </div>
      </header>

      {/* Non-blocking Milestone Toast */}
      {bannerMsg && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed top-16 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-amber-400/50 bg-[#241B14] px-4 py-2 text-center text-xs font-bold text-amber-200 shadow-lg sm:text-sm"
        >
          {bannerMsg}
        </div>
      )}

      {/* Main Split Playfield: Central Arena + Unified Management Dock */}
      <main className="relative z-10 flex flex-1 flex-col lg:flex-row lg:overflow-hidden">
        <HamsterArena
          state={gameState}
          rank={currentRank}
          nextRank={nextRank}
          now={now}
          goldenChipPos={goldenChip}
          onTap={handleTap}
          onCatchGoldenChip={handleCatchGoldenChip}
        />

        <ManagementDock
          state={gameState}
          activeTab={activeTab}
          now={now}
          onTabChange={setActiveTab}
          onBuyUpgrade={handleBuyUpgrade}
          onBuyMultitap={handleBuyMultitap}
          onBuyEnergyLimit={handleBuyEnergyLimit}
          onUseFullEnergy={handleUseFullEnergy}
          onUseTurbo={handleUseTurbo}
          onClaimTask={handleClaimTask}
        />
      </main>

      {screen === 'paused' && (
        <PauseModal
          onResume={() => setScreen('playing')}
          onRestart={handleRestart}
          onExitToTitle={() => setScreen('title')}
        />
      )}

      {screen === 'gameover' && (
        <VictoryModal
          state={gameState}
          profitPerHour={profitPerHour}
          onContinueEndless={() => setScreen('playing')}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
