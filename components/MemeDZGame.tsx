"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  EndTier,
  GameHistoryEntry,
  MEMEDZ_DATA,
  MemeVideo,
} from "@/lib/data";
import { HomeMusicStatus, memeAudio } from "@/lib/audio";
import { MemeEffects } from "@/lib/effects";

const STORAGE_KEY = "memedz_games_history_v1";

type ScreenName = "home" | "game" | "end";
type GamePhase =
  | "idle"
  | "click_continue"
  | "playing_setup"
  | "quiz"
  | "feedback"
  | "playing_punchline";

interface RoundResult {
  title: string;
  correct: boolean;
}

interface FeedbackState {
  visible: boolean;
  isCorrect: boolean;
  emoji: string;
  title: string;
  sub: string;
  correctHint: string;
}

const AMBIENT_STICKERS = [
  { emoji: "😂", left: "8%", top: "16%", dur: "8s", delay: "0s" },
  { emoji: "💀", left: "84%", top: "24%", dur: "10.2s", delay: "-1.4s" },
  { emoji: "🔥", left: "14%", top: "76%", dur: "12.4s", delay: "-2.8s" },
  { emoji: "🇩🇿", left: "82%", top: "74%", dur: "14.6s", delay: "-4.2s" },
  { emoji: "⚡", left: "26%", top: "30%", dur: "16.8s", delay: "-5.6s" },
  { emoji: "👑", left: "72%", top: "52%", dur: "8s", delay: "-7s" },
  { emoji: "🤡", left: "48%", top: "12%", dur: "10.2s", delay: "-8.4s" },
  { emoji: "💥", left: "54%", top: "85%", dur: "12.4s", delay: "-9.8s" },
];

const QUADRANT_CLASSES = [
  "zone-quadrant zone-quadrant-red",
  "zone-quadrant zone-quadrant-green",
  "zone-quadrant zone-quadrant-blue",
  "zone-quadrant zone-quadrant-yellow",
];

const EMPTY_HISTORY: GameHistoryEntry[] = [];
let cachedHistoryRaw: string | null = null;
let cachedHistoryList: GameHistoryEntry[] = EMPTY_HISTORY;
const historyListeners = new Set<() => void>();

function subscribeHistory(callback: () => void) {
  historyListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    historyListeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function notifyHistoryChange() {
  historyListeners.forEach((cb) => cb());
}

function getHistorySnapshot(): GameHistoryEntry[] {
  if (typeof window === "undefined") return EMPTY_HISTORY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedHistoryRaw) return cachedHistoryList;
    cachedHistoryRaw = raw;
    const parsed = raw ? JSON.parse(raw) : [];
    cachedHistoryList = Array.isArray(parsed) ? parsed : EMPTY_HISTORY;
    return cachedHistoryList;
  } catch {
    return EMPTY_HISTORY;
  }
}

function getHistoryServerSnapshot(): GameHistoryEntry[] {
  return EMPTY_HISTORY;
}

function loadHistoryFromStorage(): GameHistoryEntry[] {
  return getHistorySnapshot();
}

export default function MemeDZGame() {
  // Screens & modals
  const [currentScreen, setCurrentScreen] = useState<ScreenName>("home");
  const [selectedPackId, setSelectedPackId] = useState<string>(
    MEMEDZ_DATA.packs[0].id
  );
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [gamesModalOpen, setGamesModalOpen] = useState(false);
  const [gamesTab, setGamesTab] = useState<"tab-history" | "tab-packs">(
    "tab-history"
  );
  const history = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getHistoryServerSnapshot
  );

  // Home interactions
  const [hoverQuote, setHoverQuote] = useState(MEMEDZ_DATA.hoverQuotes[0]);
  const [playClicking, setPlayClicking] = useState(false);
  const [homeShaking, setHomeShaking] = useState(false);
  const [gameShaking, setGameShaking] = useState(false);

  // Game state
  const [videos, setVideos] = useState<MemeVideo[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [muted, setMuted] = useState(false);
  const [musicStatus, setMusicStatus] = useState<HomeMusicStatus>(() =>
    memeAudio.getHomeMusicStatus()
  );
  const [timelineStatus, setTimelineStatus] = useState("▶ PRÊT");
  const [timelineClock, setTimelineClock] = useState("0.0s / 6.0s");
  const [timelinePct, setTimelinePct] = useState(0);
  const [pauseDotPct, setPauseDotPct] = useState(50);

  // Feedback overlay
  const [feedback, setFeedback] = useState<FeedbackState>({
    visible: false,
    isCorrect: true,
    emoji: "🔥",
    title: "SAHHA !",
    sub: "T'as le vrai flair DZ !",
    correctHint: "",
  });

  // End screen state
  const [endTier, setEndTier] = useState<EndTier>(
    MEMEDZ_DATA.endTiers[MEMEDZ_DATA.endTiers.length - 1]
  );
  const [displayedEndScore, setDisplayedEndScore] = useState(0);

  // DOM & engine refs
  const effectsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const effectsRef = useRef<MemeEffects | null>(null);
  const hoverOrbitRef = useRef<HTMLDivElement | null>(null);
  const playBtnRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Mutable refs for timers, RAF, and instant event sync
  const hoverIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const quoteIdxRef = useRef(0);
  const pendingTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const scoreCounterTimerRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const videoRafRef = useRef<number | null>(null);
  const answerLockedRef = useRef(false);
  const phaseRef = useRef<GamePhase>("idle");
  const currentScreenRef = useRef<ScreenName>("home");
  const videosRef = useRef<MemeVideo[]>([]);
  const currentIndexRef = useRef(0);
  const scoreRef = useRef(0);
  const roundResultsRef = useRef<RoundResult[]>([]);
  const selectedPackIdRef = useRef(MEMEDZ_DATA.packs[0].id);
  const mutedRef = useRef(false);
  const loadTokenRef = useRef(0);

  // Sync refs
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    currentScreenRef.current = currentScreen;
  }, [currentScreen]);
  useEffect(() => {
    selectedPackIdRef.current = selectedPackId;
  }, [selectedPackId]);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const safeTimeout = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      pendingTimersRef.current = pendingTimersRef.current.filter(
        (t) => t !== id
      );
      fn();
    }, ms);
    pendingTimersRef.current.push(id);
    return id;
  }, []);

  const clearPendingTimers = useCallback(() => {
    pendingTimersRef.current.forEach((id) => clearTimeout(id));
    pendingTimersRef.current = [];
    if (scoreCounterTimerRef.current) {
      clearInterval(scoreCounterTimerRef.current);
      scoreCounterTimerRef.current = null;
    }
  }, []);

  const stopVideoLoop = useCallback(() => {
    if (videoRafRef.current !== null) {
      cancelAnimationFrame(videoRafRef.current);
      videoRafRef.current = null;
    }
  }, []);

  const stopVideoPlayback = useCallback(() => {
    loadTokenRef.current += 1;
    stopVideoLoop();
    const v = videoRef.current;
    if (v) {
      v.pause();
    }
  }, [stopVideoLoop]);

  const stopHoverStickers = useCallback(() => {
    if (typeof document !== "undefined") {
      document.body.classList.remove("meme-hype");
    }
    memeAudio.setHomeMusicHype(false);
    if (hoverIntervalRef.current) {
      clearInterval(hoverIntervalRef.current);
      hoverIntervalRef.current = null;
    }
  }, []);

  // Init effects canvas on mount
  useEffect(() => {
    if (effectsCanvasRef.current) {
      effectsRef.current = new MemeEffects(effectsCanvasRef.current);
    }
    return () => {
      clearPendingTimers();
      stopVideoPlayback();
      stopHoverStickers();
      memeAudio.stopHomeMusic();
      effectsRef.current?.destroy();
      effectsRef.current = null;
    };
  }, [clearPendingTimers, stopVideoPlayback, stopHoverStickers]);

  // Sync home music status from audio engine
  useEffect(() => {
    return memeAudio.subscribeHomeMusic(() => {
      setMusicStatus(memeAudio.getHomeMusicStatus());
      setMuted(memeAudio.muted);
      mutedRef.current = memeAudio.muted;
    });
  }, []);

  // Play funny meme music only on the Home screen + handle browser autoplay unlock & tab visibility
  useEffect(() => {
    if (currentScreen !== "home") {
      memeAudio.stopHomeMusic();
      memeAudio.setHomeMusicHype(false);
      return;
    }

    memeAudio.startHomeMusic(false);

    const handleFirstGesture = (e: Event) => {
      if (currentScreenRef.current !== "home") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("#btn-play, #home-music-bar")) return;
      const status = memeAudio.getHomeMusicStatus();
      if (status.enabled && !status.playing && !memeAudio.muted) {
        memeAudio.startHomeMusic(true);
      }
    };

    const handleVisibilityChange = () => {
      if (currentScreenRef.current !== "home") return;
      if (document.hidden) {
        memeAudio.stopHomeMusic();
      } else {
        const status = memeAudio.getHomeMusicStatus();
        if (status.enabled && !memeAudio.muted) {
          memeAudio.startHomeMusic(false);
        }
      }
    };

    window.addEventListener("pointerdown", handleFirstGesture, {
      passive: true,
    });
    window.addEventListener("keydown", handleFirstGesture, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("pointerdown", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [currentScreen]);

  const showScreen = useCallback(
    (name: ScreenName) => {
      setCurrentScreen(name);
      currentScreenRef.current = name;
      if (name !== "end") {
        effectsRef.current?.stopEndCelebration();
      }
      if (name !== "home") {
        stopHoverStickers();
      }
    },
    [stopHoverStickers]
  );

  const getSelectedPack = useCallback((overrideId?: string) => {
    const id = overrideId || selectedPackIdRef.current;
    return (
      MEMEDZ_DATA.packs.find((p) => p.id === id) || MEMEDZ_DATA.packs[0]
    );
  }, []);

  const saveGameToHistory = useCallback((entry: GameHistoryEntry) => {
    const list = [...loadHistoryFromStorage()];
    list.unshift(entry);
    const trimmed = list.slice(0, 30);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // ignore storage quota errors
    }
    notifyHistoryChange();
  }, []);

  /* =========================================================
     HOME SCREEN ANIMATIONS (EXACT ORIGINAL BEHAVIOR)
     ========================================================= */
  const spawnHoverMemeChip = useCallback(() => {
    const container = hoverOrbitRef.current;
    if (!container) return;

    const stickers = MEMEDZ_DATA.hoverStickers;
    const text = stickers[Math.floor(Math.random() * stickers.length)];
    const chip = document.createElement("span");
    chip.className = "orbit-chip";
    chip.textContent = text;

    const angle = Math.random() * Math.PI * 2;
    const dist = 125 + Math.random() * 85;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist * 0.72;
    const rot = (Math.random() - 0.5) * 34;

    const borders = ["#00F58C", "#FFD600", "#FF2E5B", "#00A8FF", "#B84DFF"];
    chip.style.borderColor =
      borders[Math.floor(Math.random() * borders.length)];
    chip.style.setProperty("--tx", `${Math.round(tx)}px`);
    chip.style.setProperty("--ty", `${Math.round(ty)}px`);
    chip.style.setProperty("--rot", `${Math.round(rot)}deg`);

    container.appendChild(chip);
    setTimeout(() => chip.remove(), 900);
  }, []);

  const startHoverStickers = useCallback(() => {
    document.body.classList.add("meme-hype");
    memeAudio.setHomeMusicHype(true);
    memeAudio.playHover();

    quoteIdxRef.current =
      (quoteIdxRef.current + 1) % MEMEDZ_DATA.hoverQuotes.length;
    setHoverQuote(MEMEDZ_DATA.hoverQuotes[quoteIdxRef.current]);

    for (let i = 0; i < 3; i++) {
      setTimeout(spawnHoverMemeChip, i * 80);
    }

    if (hoverIntervalRef.current) clearInterval(hoverIntervalRef.current);
    hoverIntervalRef.current = setInterval(spawnHoverMemeChip, 260);
  }, [spawnHoverMemeChip]);

  /* =========================================================
     CORE GAME FLOW (10 REAL VIDEOS / GAME)
     ========================================================= */
  const finishGame = useCallback(() => {
    clearPendingTimers();
    stopVideoPlayback();

    const finalScore = scoreRef.current;
    const total = videosRef.current.length;
    const pack = getSelectedPack();
    const tier =
      MEMEDZ_DATA.endTiers.find(
        (t) => finalScore >= t.min && finalScore <= t.max
      ) || MEMEDZ_DATA.endTiers[MEMEDZ_DATA.endTiers.length - 1];

    saveGameToHistory({
      id: Date.now(),
      date: new Date().toISOString(),
      packId: pack.id,
      packName: pack.name,
      score: finalScore,
      total,
      rank: tier.rank,
      emoji: tier.emoji,
    });

    setEndTier(tier);
    setDisplayedEndScore(0);
    showScreen("end");

    if (finalScore > 0) {
      let current = 0;
      const stepMs = Math.max(70, Math.floor(700 / finalScore));
      scoreCounterTimerRef.current = setInterval(() => {
        current += 1;
        setDisplayedEndScore(current);
        if (current >= finalScore && scoreCounterTimerRef.current) {
          clearInterval(scoreCounterTimerRef.current);
          scoreCounterTimerRef.current = null;
        }
      }, stepMs);
    }

    memeAudio.playEndFanfare(finalScore);
    effectsRef.current?.startEndCelebration(tier.animMode);
  }, [clearPendingTimers, getSelectedPack, saveGameToHistory, showScreen, stopVideoPlayback]);

  const prepareRound = useCallback(
    (index: number) => {
      clearPendingTimers();
      stopVideoPlayback();

      const meme = videosRef.current[index];
      if (!meme) return;

      const myToken = loadTokenRef.current;
      currentIndexRef.current = index;
      setCurrentIndex(index);
      setPhase("click_continue");
      phaseRef.current = "click_continue";
      answerLockedRef.current = false;
      setFeedback((prev) => ({ ...prev, visible: false }));

      const clipDuration = Math.max(0.5, meme.endTime - meme.startTime);
      const pauseRel = Math.max(0, meme.pauseAt - meme.startTime);
      const pausePct = Math.min(
        92,
        Math.max(8, (pauseRel / clipDuration) * 100)
      );

      setTimelinePct(0);
      setPauseDotPct(pausePct);
      setTimelineStatus("▶ PRÊT");
      setTimelineClock(`0.0s / ${clipDuration.toFixed(1)}s`);

      const v = videoRef.current;
      if (v) {
        v.pause();
        v.muted = mutedRef.current;
        const seekToPreview = () => {
          if (loadTokenRef.current !== myToken) return;
          try {
            v.currentTime = meme.previewTime;
          } catch {
            // ignore seek error before metadata ready
          }
        };

        v.onloadedmetadata = seekToPreview;
        v.onloadeddata = () => {
          if (loadTokenRef.current !== myToken) return;
          if (Math.abs(v.currentTime - meme.previewTime) > 0.25) {
            seekToPreview();
          }
        };

        const currentSrcPath = (() => {
          try {
            return new URL(v.currentSrc || v.src, window.location.origin)
              .pathname;
          } catch {
            return "";
          }
        })();

        if (currentSrcPath === meme.videoUrl && v.readyState >= 1) {
          seekToPreview();
        } else {
          v.src = meme.videoUrl;
          v.load();
        }
      }
    },
    [clearPendingTimers, stopVideoPlayback]
  );

  const handleVideoEnded = useCallback(() => {
    if (currentScreenRef.current !== "game") return;
    stopVideoLoop();
    const v = videoRef.current;
    if (v) v.pause();

    setTimelineStatus("✅ TERMINÉ");
    setTimelinePct(100);

    safeTimeout(() => {
      const nextIndex = currentIndexRef.current + 1;
      if (nextIndex < videosRef.current.length) {
        prepareRound(nextIndex);
      } else {
        finishGame();
      }
    }, 650);
  }, [finishGame, prepareRound, safeTimeout, stopVideoLoop]);

  const startVideoRafMonitor = useCallback(() => {
    stopVideoLoop();

    const tick = () => {
      const v = videoRef.current;
      const meme = videosRef.current[currentIndexRef.current];
      const curPhase = phaseRef.current;

      if (
        !v ||
        !meme ||
        (curPhase !== "playing_setup" && curPhase !== "playing_punchline")
      ) {
        videoRafRef.current = null;
        return;
      }

      const t = v.currentTime;
      const clipDuration = Math.max(0.5, meme.endTime - meme.startTime);
      const elapsed = Math.max(0, Math.min(clipDuration, t - meme.startTime));
      const pct = Math.min(100, (elapsed / clipDuration) * 100);

      setTimelinePct(pct);
      setTimelineClock(`${elapsed.toFixed(1)}s / ${clipDuration.toFixed(1)}s`);

      if (curPhase === "playing_setup" && t >= meme.pauseAt) {
        v.pause();
        try {
          v.currentTime = meme.pauseAt;
        } catch {
          // ignore
        }
        phaseRef.current = "quiz";
        setPhase("quiz");
        answerLockedRef.current = false;
        setTimelineStatus("⏸ PAUSE — À TOI !");
        memeAudio.playRecordScratch();
        videoRafRef.current = null;
        return;
      }

      if (
        curPhase === "playing_punchline" &&
        (t >= meme.endTime - 0.04 || v.ended)
      ) {
        v.pause();
        handleVideoEnded();
        return;
      }

      videoRafRef.current = requestAnimationFrame(tick);
    };

    videoRafRef.current = requestAnimationFrame(tick);
  }, [handleVideoEnded, stopVideoLoop]);

  const handleClickToContinue = useCallback(() => {
    if (
      currentScreenRef.current !== "game" ||
      phaseRef.current !== "click_continue"
    ) {
      return;
    }

    const meme = videosRef.current[currentIndexRef.current];
    const v = videoRef.current;
    if (!meme || !v) return;

    phaseRef.current = "playing_setup";
    setPhase("playing_setup");
    setTimelineStatus("▶ LECTURE");
    memeAudio.playVideoStart();

    v.muted = mutedRef.current;
    try {
      v.currentTime = meme.startTime;
    } catch {
      // ignore
    }

    v.play()
      .then(() => {
        startVideoRafMonitor();
      })
      .catch(() => {
        // Fallback if browser blocks unmuted autoplay: play muted
        v.muted = true;
        v.play()
          .then(() => startVideoRafMonitor())
          .catch(() => {});
      });
  }, [startVideoRafMonitor]);

  const handleAnswerChoice = useCallback(
    (choiceIndex: number) => {
      if (phaseRef.current !== "quiz" || answerLockedRef.current) return;
      answerLockedRef.current = true;
      phaseRef.current = "feedback";
      setPhase("feedback");

      const meme = videosRef.current[currentIndexRef.current];
      if (!meme) return;

      const isCorrect = choiceIndex === meme.correctIndex;
      if (isCorrect) {
        scoreRef.current += 1;
        setScore(scoreRef.current);
      }

      const nextResults = [
        ...roundResultsRef.current,
        { title: meme.title, correct: isCorrect },
      ];
      roundResultsRef.current = nextResults;
      setRoundResults(nextResults);

      if (isCorrect) {
        const msg =
          MEMEDZ_DATA.correctMessages[
            Math.floor(Math.random() * MEMEDZ_DATA.correctMessages.length)
          ];
        const emojis = ["🔥", "💯", "👑", "⚡", "🎉", "🇩🇿"];
        setFeedback({
          visible: true,
          isCorrect: true,
          emoji: emojis[Math.floor(Math.random() * emojis.length)],
          title: msg.title,
          sub: msg.sub,
          correctHint: "",
        });
        memeAudio.playCorrect();
        effectsRef.current?.triggerCorrect();
      } else {
        const msg =
          MEMEDZ_DATA.wrongMessages[
            Math.floor(Math.random() * MEMEDZ_DATA.wrongMessages.length)
          ];
        const emojis = ["💀", "🤡", "😂", "💥", "🚨"];
        setFeedback({
          visible: true,
          isCorrect: false,
          emoji: emojis[Math.floor(Math.random() * emojis.length)],
          title: msg.title,
          sub: msg.sub,
          correctHint: `Bonne réponse : « ${meme.choices[meme.correctIndex]} »`,
        });
        memeAudio.playWrong();
        effectsRef.current?.triggerWrong();
        setGameShaking(true);
        safeTimeout(() => setGameShaking(false), 460);
      }

      safeTimeout(() => {
        setFeedback((prev) => ({ ...prev, visible: false }));
        phaseRef.current = "playing_punchline";
        setPhase("playing_punchline");
        setTimelineStatus("🔥 PUNCHLINE !");

        const v = videoRef.current;
        if (v) {
          v.muted = mutedRef.current;
          v.play()
            .then(() => startVideoRafMonitor())
            .catch(() => {
              v.muted = true;
              v.play()
                .then(() => startVideoRafMonitor())
                .catch(() => handleVideoEnded());
            });
        }
      }, 1450);
    },
    [handleVideoEnded, safeTimeout, startVideoRafMonitor]
  );

  const startNewGame = useCallback(
    (packId?: string) => {
      clearPendingTimers();
      stopVideoPlayback();

      const targetPackId = packId || selectedPackIdRef.current;
      if (packId) {
        selectedPackIdRef.current = packId;
        setSelectedPackId(packId);
      }

      const pack = getSelectedPack(targetPackId);
      const packVideos = pack.videos.slice(0, 10);

      videosRef.current = packVideos;
      setVideos(packVideos);
      currentIndexRef.current = 0;
      setCurrentIndex(0);
      scoreRef.current = 0;
      setScore(0);
      roundResultsRef.current = [];
      setRoundResults([]);
      answerLockedRef.current = false;

      setHelpModalOpen(false);
      setGamesModalOpen(false);
      showScreen("game");

      // Prepare round on next animation frame so <video> is mounted & visible
      requestAnimationFrame(() => {
        prepareRound(0);
      });
    },
    [clearPendingTimers, getSelectedPack, prepareRound, showScreen, stopVideoPlayback]
  );

  const handlePlayButtonClick = useCallback(() => {
    if (currentScreenRef.current !== "home") return;
    stopHoverStickers();
    memeAudio.stopHomeMusic();
    setPlayClicking(true);

    if (playBtnRef.current) {
      const rect = playBtnRef.current.getBoundingClientRect();
      effectsRef.current?.burstHomeClick(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2
      );
    }
    memeAudio.playStartExplosion();
    setHomeShaking(true);
    setTimeout(() => setHomeShaking(false), 460);

    safeTimeout(() => {
      setPlayClicking(false);
      startNewGame();
    }, 420);
  }, [safeTimeout, startNewGame, stopHoverStickers]);

  const handleToggleHomeMusic = useCallback(() => {
    memeAudio.toggleHomeMusic();
    setMuted(memeAudio.muted);
    mutedRef.current = memeAudio.muted;
  }, []);

  const handleNextHomeMusicTrack = useCallback(() => {
    memeAudio.nextHomeMusicTrack();
    memeAudio.playClickPop();
    setMuted(memeAudio.muted);
    mutedRef.current = memeAudio.muted;
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = memeAudio.toggleMute();
    setMuted(nextMuted);
    mutedRef.current = nextMuted;
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  }, []);

  const handleBackHome = useCallback(() => {
    clearPendingTimers();
    stopVideoPlayback();
    setFeedback((prev) => ({ ...prev, visible: false }));
    showScreen("home");
  }, [clearPendingTimers, showScreen, stopVideoPlayback]);

  // Global keyboard shortcuts (exact original behavior)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHelpModalOpen(false);
        setGamesModalOpen(false);
        return;
      }

      if (helpModalOpen || gamesModalOpen) return;

      if (currentScreenRef.current === "game") {
        if (
          phaseRef.current === "click_continue" &&
          (e.key === " " || e.key === "Enter")
        ) {
          e.preventDefault();
          handleClickToContinue();
        } else if (
          phaseRef.current === "quiz" &&
          ["1", "2", "3", "4"].includes(e.key)
        ) {
          handleAnswerChoice(Number(e.key) - 1);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    gamesModalOpen,
    handleAnswerChoice,
    handleClickToContinue,
    helpModalOpen,
  ]);

  // Derived stats for history modal
  const currentMeme = videos[currentIndex] || null;
  const clipDuration = currentMeme
    ? Math.max(0.5, currentMeme.endTime - currentMeme.startTime)
    : 6.0;
  const totalGames = history.length;
  const bestScore = totalGames ? Math.max(...history.map((g) => g.score)) : 0;
  const avgScore = totalGames
    ? (history.reduce((acc, g) => acc + g.score, 0) / totalGames).toFixed(1)
    : "0.0";

  return (
    <>
      {/* Fullscreen Particles / Confetti / Meme Burst Canvas */}
      <canvas
        id="effects-canvas"
        ref={effectsCanvasRef}
        aria-hidden="true"
      />

      {/* Ambient Animated Meme Background */}
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-glow bg-glow-1" aria-hidden="true" />
      <div className="bg-glow bg-glow-2" aria-hidden="true" />
      <div
        id="ambient-stickers"
        className="ambient-stickers"
        aria-hidden="true"
      >
        {AMBIENT_STICKERS.map((s, idx) => (
          <span
            key={idx}
            className="ambient-sticker"
            style={
              {
                left: s.left,
                top: s.top,
                "--dur": s.dur,
                animationDelay: s.delay,
              } as React.CSSProperties
            }
          >
            {s.emoji}
          </span>
        ))}
      </div>

      {/* =========================================================
          SCREEN 1 : HOME (INCHANGÉ PAR RAPPORT À L'ANCIEN PROJET)
          ========================================================= */}
      <main
        id="screen-home"
        className={`screen ${currentScreen === "home" ? "screen-active" : "hidden"} ${homeShaking ? "screen-shake" : ""}`}
      >
        {/* Top-left corner: Funny Meme Music controller */}
        <div
          id="home-music-bar"
          className={`home-music-bar ${musicStatus.playing ? "is-playing" : ""} ${musicStatus.waitingForGesture && musicStatus.enabled && !muted ? "is-waiting" : ""}`}
          role="region"
          aria-label="Musique d'accueil"
        >
          <button
            id="btn-home-music"
            className="music-toggle-btn"
            type="button"
            title={
              musicStatus.playing
                ? "Mettre la musique en pause"
                : "Lancer la musique drôle"
            }
            aria-label={
              musicStatus.playing
                ? "Couper la musique d'accueil"
                : "Lancer la musique d'accueil"
            }
            aria-pressed={musicStatus.playing}
            onClick={handleToggleHomeMusic}
          >
            {musicStatus.playing ? (
              <span className="music-eq" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            ) : (
              <span className="music-icon-emoji" aria-hidden="true">
                {musicStatus.waitingForGesture && musicStatus.enabled && !muted
                  ? "🎵"
                  : "🔇"}
              </span>
            )}
            <span className="music-label">
              {musicStatus.playing
                ? `${musicStatus.track.emoji} ${musicStatus.track.name}`
                : musicStatus.waitingForGesture && musicStatus.enabled && !muted
                  ? "Musique 🎵"
                  : "Musique OFF"}
            </span>
          </button>

          <button
            id="btn-home-music-next"
            className="music-next-btn"
            type="button"
            title="Changer de musique meme"
            aria-label="Musique suivante"
            onClick={handleNextHomeMusicTrack}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="5 4 15 12 5 20 5 4" />
              <line x1="19" y1="5" x2="19" y2="19" />
            </svg>
          </button>
        </div>

        {/* Top-right corner: ONLY two small icons ('i' help + games/parties) */}
        <nav className="home-top-icons" aria-label="Menu rapide">
          <button
            id="btn-games"
            className="icon-btn"
            title="Voir les parties"
            aria-label="Voir les parties"
            type="button"
            onClick={() => {
              memeAudio.playClickPop();
              setGamesTab("tab-history");
              setGamesModalOpen(true);
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
            <span
              id="games-count-badge"
              className={`icon-badge ${totalGames > 0 ? "" : "hidden"}`}
            >
              {totalGames > 99 ? "99+" : String(totalGames)}
            </span>
          </button>

          <button
            id="btn-help"
            className="icon-btn icon-btn-info"
            title="Aide"
            aria-label="Aide et règles du jeu"
            type="button"
            onClick={() => {
              memeAudio.playClickPop();
              setHelpModalOpen(true);
            }}
          >
            <span className="info-letter">i</span>
          </button>
        </nav>

        {/* Center stage: Logo + ONE central button */}
        <div className="home-center">
          <div className="brand-lockup" aria-label="memeDZ">
            <span className="brand-meme">meme</span>
            <span className="brand-dz">DZ</span>
          </div>

          <div className="play-btn-zone" id="play-btn-zone">
            {/* Floating meme popups spawned dynamically on hover */}
            <div
              id="hover-meme-orbit"
              ref={hoverOrbitRef}
              className="hover-meme-orbit"
              aria-hidden="true"
            />

            <button
              id="btn-play"
              ref={playBtnRef}
              className={`play-btn ${playClicking ? "is-clicking" : ""}`}
              type="button"
              onMouseEnter={startHoverStickers}
              onMouseLeave={stopHoverStickers}
              onFocus={startHoverStickers}
              onBlur={stopHoverStickers}
              onClick={handlePlayButtonClick}
            >
              <span className="play-btn-shine" aria-hidden="true" />
              <span className="play-btn-icon" aria-hidden="true">
                ▶
              </span>
              <span className="play-btn-label">JOUER</span>
            </button>
          </div>

          <p id="hover-quote" className="hover-quote" aria-live="polite">
            {hoverQuote}
          </p>
        </div>
      </main>

      {/* =========================================================
          SCREEN 2 : GAME (CLICK TO CONTINUE + REAL VIDEO + 4 ZONES)
          ========================================================= */}
      <section
        id="screen-game"
        className={`screen ${currentScreen === "game" ? "screen-active" : "hidden"} ${gameShaking ? "screen-shake" : ""}`}
        aria-label="Zone de jeu"
      >
        {/* Top HUD */}
        <header className="game-hud">
          <button
            id="btn-back-home"
            className="hud-chip hud-btn"
            title="Retour à l'accueil"
            type="button"
            onClick={handleBackHome}
          >
            ← memeDZ
          </button>

          <div className="hud-center-pills">
            <div className="hud-chip hud-progress-pill">
              <span>VIDÉO</span>
              <strong id="hud-video-num">
                {currentIndex + 1} / {videos.length || 10}
              </strong>
            </div>
            <div className="hud-chip hud-score-pill">
              <span>SCORE</span>
              <strong id="hud-score">{score}</strong>
            </div>
          </div>

          <button
            id="btn-mute"
            className="hud-chip hud-btn"
            title="Activer / Couper le son"
            aria-label="Son"
            type="button"
            onClick={handleToggleMute}
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </header>

        {/* Main Video & Click-to-Continue Stage */}
        <div className="stage-container" id="stage-container">
          <div
            className={`video-frame ${phase === "quiz" ? "video-frame-fullscreen" : ""}`}
            id="video-frame"
          >
            {/* Real MP4 Video Element */}
            <video
              id="real-video"
              ref={videoRef}
              playsInline
              preload="auto"
              muted={muted}
              onEnded={() => {
                if (phaseRef.current === "playing_punchline") {
                  handleVideoEnded();
                }
              }}
            />

            {/* Timeline bar during video playback (hidden during 4-zone split) */}
            <div
              className={`video-timeline ${phase === "quiz" ? "hidden" : ""}`}
              id="video-timeline"
            >
              <div className="timeline-track">
                <div
                  className="timeline-fill"
                  id="timeline-fill"
                  style={{ width: `${timelinePct}%` }}
                />
                <div
                  className="timeline-pause-dot"
                  id="timeline-pause-dot"
                  title="Moment de pause"
                  style={{ left: `${pauseDotPct}%` }}
                />
              </div>
              <div className="timeline-meta">
                <span id="timeline-status">{timelineStatus}</span>
                <span id="timeline-clock">{timelineClock}</span>
              </div>
            </div>

            {/* "Click to continue" Layer over the real paused preview frame */}
            <div
              id="click-continue-layer"
              className={`click-continue-layer ${phase === "click_continue" ? "" : "hidden"}`}
              role="button"
              tabIndex={0}
              aria-label="Click to continue pour lancer la vidéo"
              onClick={handleClickToContinue}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleClickToContinue();
                }
              }}
            >
              <div className="preview-vignette" />

              <div className="preview-top-badge">
                <span id="preview-round-tag">
                  VIDÉO {currentIndex + 1} / {videos.length || 10} •{" "}
                  {clipDuration.toFixed(1)}s
                </span>
                <span id="preview-meme-title">
                  {currentMeme?.title || ""}
                </span>
              </div>

              <div className="click-continue-cta">
                <div className="cta-play-ring">▶</div>
                <div className="cta-text">Click to continue</div>
                <div className="cta-sub">
                  Clique n&apos;importe où pour lancer la vidéo
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 FULLSCREEN TRANSLUCENT ZONES DIVIDING THE SCREEN (LIKE THE PHOTO) */}
        <div
          id="quiz-zones-layer"
          className={`quiz-zones-layer ${phase === "quiz" ? "" : "hidden"}`}
          aria-label="Choisis la bonne proposition"
        >
          <div className="quiz-question-banner">
            <span className="pause-pill">⏸ PAUSE</span>
            <span className="question-prompt">
              QU&apos;EST-CE QU&apos;IL VA DIRE ?!
            </span>
          </div>

          <div className="zones-grid" id="zones-grid">
            {[0, 1, 2, 3].map((idx) => (
              <button
                key={`${currentMeme?.id || "q"}-${idx}`}
                className={QUADRANT_CLASSES[idx]}
                data-index={idx}
                type="button"
                onMouseEnter={() => memeAudio.playHover()}
                onClick={() => handleAnswerChoice(idx)}
              >
                <span className="zone-key-hint" aria-hidden="true">
                  {idx + 1}
                </span>
                <span className="zone-text">
                  {currentMeme?.choices[idx] || ""}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* COLORFUL FEEDBACK ANIMATION OVERLAY (both correct & wrong!) */}
        <div
          id="feedback-layer"
          className={`feedback-layer ${feedback.visible ? "" : "hidden"} ${feedback.isCorrect ? "is-correct" : "is-wrong"}`}
          aria-live="assertive"
        >
          <div className="feedback-burst-bg" id="feedback-burst-bg" />
          <div className="feedback-card" id="feedback-card">
            <div className="feedback-emoji" id="feedback-emoji">
              {feedback.emoji}
            </div>
            <h2 className="feedback-title" id="feedback-title">
              {feedback.title}
            </h2>
            <p className="feedback-sub" id="feedback-sub">
              {feedback.sub}
            </p>
            <div
              className={`feedback-correct-hint ${feedback.correctHint ? "" : "hidden"}`}
              id="feedback-correct-hint"
            >
              {feedback.correctHint}
            </div>
            <div className="feedback-resume-note">▶ La vidéo reprend...</div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SCREEN 3 : END SCREEN (Score + Anim drôle + Message)
          ========================================================= */}
      <section
        id="screen-end"
        className={`screen ${currentScreen === "end" ? "screen-active" : "hidden"}`}
        aria-label="Résultat de la partie"
      >
        <div className="end-card" id="end-card">
          <div className="end-mascot-wrap">
            <div
              className={`end-mascot anim-${endTier.animMode}`}
              id="end-mascot"
            >
              {endTier.emoji}
            </div>
          </div>

          <div className="end-rank-badge" id="end-rank">
            {endTier.rank}
          </div>

          <div className="end-score-display">
            <span id="end-score-num">{displayedEndScore}</span>
            <span className="end-score-total"> / {videos.length || 10}</span>
          </div>

          <h2 className="end-title" id="end-title">
            {endTier.title}
          </h2>
          <p className="end-message" id="end-message">
            {endTier.message}
          </p>

          <div
            className="end-rounds-strip"
            id="end-rounds-strip"
            aria-label="Détail des 10 vidéos"
          >
            {roundResults.map((res, idx) => (
              <div
                key={idx}
                className={`round-dot ${res.correct ? "ok" : "ko"}`}
                title={`${idx + 1}. ${res.title} — ${res.correct ? "Bonne réponse" : "Raté"}`}
              >
                {res.correct ? "✓" : "✕"}
              </div>
            ))}
          </div>

          <div className="end-actions">
            <button
              id="btn-replay"
              className="action-btn action-primary"
              type="button"
              onClick={() => {
                memeAudio.playStartExplosion();
                startNewGame();
              }}
            >
              🔁 Rejouer
            </button>
            <button
              id="btn-end-games"
              className="action-btn action-secondary"
              type="button"
              onClick={() => {
                memeAudio.playClickPop();
                setGamesTab("tab-history");
                setGamesModalOpen(true);
              }}
            >
              🏆 Voir les parties
            </button>
            <button
              id="btn-end-home"
              className="action-btn action-ghost"
              type="button"
              onClick={() => {
                memeAudio.playClickPop();
                showScreen("home");
              }}
            >
              🏠 Accueil
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================
          MODAL : HELP ('i' icon)
          ========================================================= */}
      <div
        id="modal-help"
        className={`modal ${helpModalOpen ? "" : "hidden"}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
      >
        <div
          className="modal-backdrop"
          onClick={() => setHelpModalOpen(false)}
        />
        <div className="modal-panel">
          <button
            className="modal-close"
            type="button"
            aria-label="Fermer"
            onClick={() => setHelpModalOpen(false)}
          >
            ✕
          </button>
          <div className="modal-header">
            <span className="modal-kicker">GUIDE RAPIDE</span>
            <h2 id="help-title">
              Comment jouer à <span className="text-accent">memeDZ</span> ?
            </h2>
          </div>

          <div className="help-steps">
            <div className="help-step">
              <div className="step-num">1</div>
              <div>
                <h3>Click to continue</h3>
                <p>
                  Avant chaque manche, découvre l&apos;image du meme et clique
                  dessus pour lancer la vidéo (3 à 10 secondes max).
                </p>
              </div>
            </div>

            <div className="help-step">
              <div className="step-num">2</div>
              <div>
                <h3>Pause &amp; 4 zones colorées</h3>
                <p>
                  La vidéo se fige juste avant la punchline ! L&apos;écran se
                  divise en 4 zones colorées : devine ce que la personne va dire
                  (ou utilise les touches <kbd>1</kbd> <kbd>2</kbd>{" "}
                  <kbd>3</kbd> <kbd>4</kbd>).
                </p>
              </div>
            </div>

            <div className="help-step">
              <div className="step-num">3</div>
              <div>
                <h3>Animation &amp; Suite</h3>
                <p>
                  Bonne ou mauvaise réponse, une animation colorée explose à
                  l&apos;écran puis la vidéo continue pour révéler la vraie
                  suite !
                </p>
              </div>
            </div>

            <div className="help-step">
              <div className="step-num">4</div>
              <div>
                <h3>10 Vidéos = 1 Partie</h3>
                <p>
                  Enchaîne les 10 vidéos pour décrocher ton rang humoristique DZ
                  et sauvegarder ton score dans tes parties !
                </p>
              </div>
            </div>
          </div>

          <div className="help-tip">
            <strong>💡 Astuce créateur :</strong> Tu veux ajouter tes propres
            clips MP4 ? Dépose-les dans le dossier <code>public/videos/</code>{" "}
            et ajoute-les dans <code>lib/data.ts</code> !
          </div>
        </div>
      </div>

      {/* =========================================================
          MODAL : PARTIES (History & Packs)
          ========================================================= */}
      <div
        id="modal-games"
        className={`modal ${gamesModalOpen ? "" : "hidden"}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="games-title"
      >
        <div
          className="modal-backdrop"
          onClick={() => setGamesModalOpen(false)}
        />
        <div className="modal-panel modal-panel-wide">
          <button
            className="modal-close"
            type="button"
            aria-label="Fermer"
            onClick={() => setGamesModalOpen(false)}
          >
            ✕
          </button>
          <div className="modal-header">
            <span className="modal-kicker">HISTORIQUE &amp; PACKS</span>
            <h2 id="games-title">
              Tes parties <span className="text-accent">memeDZ</span>
            </h2>
          </div>

          <div className="modal-tabs" role="tablist">
            <button
              className={`tab-btn ${gamesTab === "tab-history" ? "tab-active" : ""}`}
              type="button"
              role="tab"
              aria-selected={gamesTab === "tab-history"}
              onClick={() => {
                memeAudio.playClickPop();
                setGamesTab("tab-history");
              }}
            >
              🏆 Parties jouées
            </button>
            <button
              className={`tab-btn ${gamesTab === "tab-packs" ? "tab-active" : ""}`}
              type="button"
              role="tab"
              aria-selected={gamesTab === "tab-packs"}
              onClick={() => {
                memeAudio.playClickPop();
                setGamesTab("tab-packs");
              }}
            >
              🎬 Packs de vidéos (10/pack)
            </button>
          </div>

          <div
            id="tab-history"
            className={`tab-content ${gamesTab === "tab-history" ? "" : "hidden"}`}
          >
            <div id="history-stats" className="history-stats">
              <div className="stat-box">
                <strong>{totalGames}</strong>
                <span>Parties</span>
              </div>
              <div className="stat-box">
                <strong>{bestScore}/10</strong>
                <span>Record</span>
              </div>
              <div className="stat-box">
                <strong>{avgScore}</strong>
                <span>Moyenne</span>
              </div>
            </div>

            <div id="history-list" className="history-list">
              {totalGames === 0 ? (
                <div className="history-empty">
                  <div className="empty-emoji">🎮</div>
                  <p>
                    <strong>Aucune partie jouée pour l&apos;instant !</strong>
                  </p>
                  <p style={{ marginTop: "6px", fontSize: "0.86rem" }}>
                    Clique sur JOUER au milieu de l&apos;écran pour enregistrer
                    ton premier score DZ !
                  </p>
                </div>
              ) : (
                history.map((g) => {
                  const dt = new Date(g.date);
                  const dateStr = dt.toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  const isLow = g.score < 5;
                  return (
                    <div key={g.id} className="history-item">
                      <div className="history-left">
                        <div className="history-emoji">{g.emoji || "🎬"}</div>
                        <div>
                          <div className="history-rank">{g.rank}</div>
                          <div className="history-meta">
                            {g.packName} • {dateStr}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`history-score-pill ${isLow ? "low" : ""}`}
                      >
                        {g.score} / {g.total || 10}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="history-footer">
              <button
                id="btn-clear-history"
                className={`text-danger-btn ${totalGames > 0 ? "" : "hidden"}`}
                type="button"
                onClick={() => {
                  window.localStorage.removeItem(STORAGE_KEY);
                  notifyHistoryChange();
                }}
              >
                🗑 Effacer l&apos;historique
              </button>
            </div>
          </div>

          <div
            id="tab-packs"
            className={`tab-content ${gamesTab === "tab-packs" ? "" : "hidden"}`}
          >
            <div id="packs-list" className="packs-list">
              {MEMEDZ_DATA.packs.map((pack) => {
                const selected = pack.id === selectedPackId;
                return (
                  <div
                    key={pack.id}
                    className={`pack-card ${selected ? "is-selected" : ""}`}
                  >
                    <div>
                      <span className="pack-badge">
                        {pack.badge} • {pack.videos.length} VIDÉOS
                      </span>
                      <div className="pack-title">{pack.name}</div>
                      <div className="pack-desc">{pack.description}</div>
                    </div>
                    <button
                      className="pack-play-btn"
                      type="button"
                      onClick={() => {
                        memeAudio.playStartExplosion();
                        startNewGame(pack.id);
                      }}
                    >
                      {selected ? "▶ Jouer ce pack" : "▶ Choisir & Jouer"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
