(() => {
  const STORAGE_KEY = 'memedz_games_history_v1';
  const DATA = window.MEMEDZ_DATA;

  // DOM References
  const screens = {
    home: document.getElementById('screen-home'),
    game: document.getElementById('screen-game'),
    end: document.getElementById('screen-end')
  };

  const els = {
    effectsCanvas: document.getElementById('effects-canvas'),
    ambientStickers: document.getElementById('ambient-stickers'),
    btnPlay: document.getElementById('btn-play'),
    hoverMemeOrbit: document.getElementById('hover-meme-orbit'),
    hoverQuote: document.getElementById('hover-quote'),
    btnHelp: document.getElementById('btn-help'),
    btnGames: document.getElementById('btn-games'),
    gamesCountBadge: document.getElementById('games-count-badge'),

    // Game HUD & Stage
    btnBackHome: document.getElementById('btn-back-home'),
    btnMute: document.getElementById('btn-mute'),
    hudVideoNum: document.getElementById('hud-video-num'),
    hudScore: document.getElementById('hud-score'),
    videoCanvas: document.getElementById('video-canvas'),
    realVideo: document.getElementById('real-video'),
    timelineFill: document.getElementById('timeline-fill'),
    timelinePauseDot: document.getElementById('timeline-pause-dot'),
    timelineStatus: document.getElementById('timeline-status'),
    timelineClock: document.getElementById('timeline-clock'),

    // Click to continue
    clickContinueLayer: document.getElementById('click-continue-layer'),
    previewImage: document.getElementById('preview-image'),
    previewRoundTag: document.getElementById('preview-round-tag'),
    previewMemeTitle: document.getElementById('preview-meme-title'),

    // 4 Colored Zones
    quizZonesLayer: document.getElementById('quiz-zones-layer'),
    zoneCards: Array.from(document.querySelectorAll('#zones-grid .zone-card')),

    // Feedback Overlay
    feedbackLayer: document.getElementById('feedback-layer'),
    feedbackEmoji: document.getElementById('feedback-emoji'),
    feedbackTitle: document.getElementById('feedback-title'),
    feedbackSub: document.getElementById('feedback-sub'),
    feedbackCorrectHint: document.getElementById('feedback-correct-hint'),

    // End Screen
    endMascot: document.getElementById('end-mascot'),
    endRank: document.getElementById('end-rank'),
    endScoreNum: document.getElementById('end-score-num'),
    endTitle: document.getElementById('end-title'),
    endMessage: document.getElementById('end-message'),
    endRoundsStrip: document.getElementById('end-rounds-strip'),
    btnReplay: document.getElementById('btn-replay'),
    btnEndGames: document.getElementById('btn-end-games'),
    btnEndHome: document.getElementById('btn-end-home'),

    // Modals
    modalHelp: document.getElementById('modal-help'),
    modalGames: document.getElementById('modal-games'),
    historyStats: document.getElementById('history-stats'),
    historyList: document.getElementById('history-list'),
    btnClearHistory: document.getElementById('btn-clear-history'),
    packsList: document.getElementById('packs-list'),
    tabBtns: Array.from(document.querySelectorAll('.tab-btn'))
  };

  // Engines
  const effects = new window.MemeEffects(els.effectsCanvas);
  const videoEngine = new window.MemeVideoEngine(els.videoCanvas, els.realVideo, {
    onProgress: handleVideoProgress,
    onPause: handleVideoPausedForQuiz,
    onEnded: handleVideoEnded
  });

  // App State
  const state = {
    currentScreen: 'home',
    selectedPackId: DATA.packs[0].id,
    videos: [],
    currentIndex: 0,
    score: 0,
    roundResults: [],
    phase: 'idle', // 'idle' | 'click_continue' | 'playing_setup' | 'quiz' | 'feedback' | 'playing_punchline'
    answerLocked: false,
    hoverInterval: null,
    quoteIdx: 0,
    pendingTimers: []
  };

  /* =========================================================
     HELPERS & TIMERS
     ========================================================= */
  function safeTimeout(fn, ms) {
    const id = setTimeout(() => {
      state.pendingTimers = state.pendingTimers.filter((t) => t !== id);
      fn();
    }, ms);
    state.pendingTimers.push(id);
    return id;
  }

  function clearPendingTimers() {
    state.pendingTimers.forEach((id) => clearTimeout(id));
    state.pendingTimers = [];
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      if (key === name) {
        el.classList.remove('hidden');
        el.classList.add('screen-active');
      } else {
        el.classList.add('hidden');
        el.classList.remove('screen-active');
      }
    });
    state.currentScreen = name;
    if (name !== 'end') {
      effects.stopEndCelebration();
    }
    if (name !== 'home') {
      document.body.classList.remove('meme-hype');
      stopHoverStickers();
    }
  }

  function shakeScreen(el) {
    el.classList.remove('screen-shake');
    void el.offsetWidth;
    el.classList.add('screen-shake');
    setTimeout(() => el.classList.remove('screen-shake'), 460);
  }

  function getSelectedPack() {
    return DATA.packs.find((p) => p.id === state.selectedPackId) || DATA.packs[0];
  }

  /* =========================================================
     HISTORY STORAGE (VOIR LES PARTIES)
     ========================================================= */
  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveGameToHistory(entry) {
    const list = loadHistory();
    list.unshift(entry);
    const trimmed = list.slice(0, 30);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch (_) {}
    updateGamesBadge();
  }

  function updateGamesBadge() {
    const count = loadHistory().length;
    if (count > 0) {
      els.gamesCountBadge.textContent = count > 99 ? '99+' : String(count);
      els.gamesCountBadge.classList.remove('hidden');
    } else {
      els.gamesCountBadge.classList.add('hidden');
    }
  }

  /* =========================================================
     HOME SCREEN ANIMATIONS (HOVER & CLICK MEME UNIVERSE)
     ========================================================= */
  function initAmbientStickers() {
    const pool = ['😂', '💀', '🔥', '🇩🇿', '⚡', '👑', '🤡', '💥', '🎬', '🎮'];
    const positions = [
      { left: '8%', top: '16%' },
      { left: '84%', top: '24%' },
      { left: '14%', top: '76%' },
      { left: '82%', top: '74%' },
      { left: '26%', top: '30%' },
      { left: '72%', top: '52%' },
      { left: '48%', top: '12%' },
      { left: '54%', top: '85%' }
    ];
    positions.forEach((pos, idx) => {
      const el = document.createElement('span');
      el.className = 'ambient-sticker';
      el.textContent = pool[idx % pool.length];
      el.style.left = pos.left;
      el.style.top = pos.top;
      el.style.setProperty('--dur', `${8 + (idx % 5) * 2.2}s`);
      el.style.animationDelay = `${-idx * 1.4}s`;
      els.ambientStickers.appendChild(el);
    });
  }

  function spawnHoverMemeChip() {
    const stickers = DATA.hoverStickers;
    const text = stickers[Math.floor(Math.random() * stickers.length)];
    const chip = document.createElement('span');
    chip.className = 'orbit-chip';
    chip.textContent = text;

    const angle = Math.random() * Math.PI * 2;
    const dist = 125 + Math.random() * 85;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist * 0.72;
    const rot = (Math.random() - 0.5) * 34;

    const borders = ['#00F58C', '#FFD600', '#FF2E5B', '#00A8FF', '#B84DFF'];
    chip.style.borderColor = borders[Math.floor(Math.random() * borders.length)];
    chip.style.setProperty('--tx', `${Math.round(tx)}px`);
    chip.style.setProperty('--ty', `${Math.round(ty)}px`);
    chip.style.setProperty('--rot', `${Math.round(rot)}deg`);

    els.hoverMemeOrbit.appendChild(chip);
    setTimeout(() => chip.remove(), 900);
  }

  function startHoverStickers() {
    document.body.classList.add('meme-hype');
    window.memeAudio.playHover();

    // Rotate witty quote
    state.quoteIdx = (state.quoteIdx + 1) % DATA.hoverQuotes.length;
    els.hoverQuote.textContent = DATA.hoverQuotes[state.quoteIdx];

    // Burst initial 3 meme chips around the button
    for (let i = 0; i < 3; i++) {
      setTimeout(spawnHoverMemeChip, i * 80);
    }

    if (state.hoverInterval) clearInterval(state.hoverInterval);
    state.hoverInterval = setInterval(spawnHoverMemeChip, 260);
  }

  function stopHoverStickers() {
    document.body.classList.remove('meme-hype');
    if (state.hoverInterval) {
      clearInterval(state.hoverInterval);
      state.hoverInterval = null;
    }
  }

  function handlePlayButtonClick() {
    if (state.currentScreen !== 'home') return;
    stopHoverStickers();
    els.btnPlay.classList.add('is-clicking');

    const rect = els.btnPlay.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    effects.burstHomeClick(cx, cy);
    window.memeAudio.playStartExplosion();
    shakeScreen(screens.home);

    safeTimeout(() => {
      els.btnPlay.classList.remove('is-clicking');
      startNewGame();
    }, 420);
  }

  /* =========================================================
     CORE GAME FLOW (10 VIDEOS / GAME)
     ========================================================= */
  function startNewGame(packId) {
    clearPendingTimers();
    videoEngine.stop();
    if (packId) state.selectedPackId = packId;

    const pack = getSelectedPack();
    // Always 10 videos per game
    state.videos = pack.videos.slice(0, 10);
    state.currentIndex = 0;
    state.score = 0;
    state.roundResults = [];
    state.answerLocked = false;

    closeAllModals();
    showScreen('game');
    prepareRound(0);
  }

  async function prepareRound(index) {
    clearPendingTimers();
    state.currentIndex = index;
    state.phase = 'click_continue';
    state.answerLocked = false;

    const meme = state.videos[index];
    const total = state.videos.length;

    // Update HUD
    els.hudVideoNum.textContent = `${index + 1} / ${total}`;
    els.hudScore.textContent = String(state.score);

    // Hide quiz & feedback overlays
    els.quizZonesLayer.classList.add('hidden');
    els.feedbackLayer.classList.add('hidden');

    // Load video into engine and generate preview image for "Click to continue"
    await videoEngine.load(meme);
    const previewUrl = videoEngine.generatePreviewDataUrl(meme);

    els.previewImage.src = previewUrl;
    els.previewRoundTag.textContent = `VIDÉO ${index + 1} / ${total} • ${meme.duration.toFixed(1)}s`;
    els.previewMemeTitle.textContent = meme.title;

    // Reset timeline
    els.timelineFill.style.width = '0%';
    const pausePct = Math.min(92, Math.max(8, (meme.pauseAt / meme.duration) * 100));
    els.timelinePauseDot.style.left = `${pausePct}%`;
    els.timelineStatus.textContent = '▶ PRÊT';
    els.timelineClock.textContent = `0.0s / ${meme.duration.toFixed(1)}s`;

    // Show "Click to continue" page with image
    els.clickContinueLayer.classList.remove('hidden');
  }

  function handleClickToContinue() {
    if (state.currentScreen !== 'game' || state.phase !== 'click_continue') return;
    state.phase = 'playing_setup';
    els.clickContinueLayer.classList.add('hidden');
    els.timelineStatus.textContent = '▶ LECTURE';
    videoEngine.playSetup();
  }

  function handleVideoProgress(currentTime, duration) {
    const pct = Math.min(100, (currentTime / duration) * 100);
    els.timelineFill.style.width = `${pct}%`;
    els.timelineClock.textContent = `${currentTime.toFixed(1)}s / ${duration.toFixed(1)}s`;
  }

  function handleVideoPausedForQuiz() {
    if (state.currentScreen !== 'game' || state.phase !== 'playing_setup') return;
    state.phase = 'quiz';
    state.answerLocked = false;
    els.timelineStatus.textContent = '⏸ PAUSE — À TOI !';

    const meme = state.videos[state.currentIndex];
    els.zoneCards.forEach((btn, idx) => {
      const textSpan = btn.querySelector('.zone-text');
      textSpan.textContent = meme.choices[idx] || '';
      // Re-trigger staggered pop animation
      btn.style.animation = 'none';
      void btn.offsetWidth;
      btn.style.animation = '';
    });

    els.quizZonesLayer.classList.remove('hidden');
  }

  function handleAnswerChoice(choiceIndex) {
    if (state.phase !== 'quiz' || state.answerLocked) return;
    state.answerLocked = true;
    state.phase = 'feedback';

    const meme = state.videos[state.currentIndex];
    const isCorrect = choiceIndex === meme.correctIndex;

    if (isCorrect) {
      state.score += 1;
      els.hudScore.textContent = String(state.score);
    }
    state.roundResults.push({
      title: meme.title,
      correct: isCorrect
    });

    // Hide the 4 zones and show colorful animated feedback!
    els.quizZonesLayer.classList.add('hidden');
    showColorfulFeedback(isCorrect, meme);

    // Resume the video after the colorful feedback animation
    safeTimeout(() => {
      els.feedbackLayer.classList.add('hidden');
      state.phase = 'playing_punchline';
      els.timelineStatus.textContent = '🔥 PUNCHLINE !';
      videoEngine.resumePunchline();
    }, 1450);
  }

  function showColorfulFeedback(isCorrect, meme) {
    els.feedbackLayer.classList.remove('hidden', 'is-correct', 'is-wrong');
    els.feedbackLayer.classList.add(isCorrect ? 'is-correct' : 'is-wrong');

    if (isCorrect) {
      const msg = DATA.correctMessages[Math.floor(Math.random() * DATA.correctMessages.length)];
      const emojis = ['🔥', '💯', '👑', '⚡', '🎉', '🇩🇿'];
      els.feedbackEmoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      els.feedbackTitle.textContent = msg.title;
      els.feedbackSub.textContent = msg.sub;
      els.feedbackCorrectHint.classList.add('hidden');

      window.memeAudio.playCorrect();
      effects.triggerCorrect();
    } else {
      const msg = DATA.wrongMessages[Math.floor(Math.random() * DATA.wrongMessages.length)];
      const emojis = ['💀', '🤡', '😂', '💥', '🚨'];
      els.feedbackEmoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      els.feedbackTitle.textContent = msg.title;
      els.feedbackSub.textContent = msg.sub;
      els.feedbackCorrectHint.textContent = `Bonne réponse : « ${meme.choices[meme.correctIndex]} »`;
      els.feedbackCorrectHint.classList.remove('hidden');

      window.memeAudio.playWrong();
      effects.triggerWrong();
      shakeScreen(screens.game);
    }
  }

  function handleVideoEnded() {
    if (state.currentScreen !== 'game') return;
    els.timelineStatus.textContent = '✅ TERMINÉ';

    safeTimeout(() => {
      const nextIndex = state.currentIndex + 1;
      if (nextIndex < state.videos.length) {
        prepareRound(nextIndex);
      } else {
        finishGame();
      }
    }, 650);
  }

  /* =========================================================
     END SCREEN (SCORE + FUNNY ANIMATION + HUMOROUS MESSAGE)
     ========================================================= */
  function finishGame() {
    clearPendingTimers();
    videoEngine.stop();

    const finalScore = state.score;
    const total = state.videos.length;
    const pack = getSelectedPack();
    const tier =
      DATA.endTiers.find((t) => finalScore >= t.min && finalScore <= t.max) ||
      DATA.endTiers[DATA.endTiers.length - 1];

    // Save to history
    saveGameToHistory({
      id: Date.now(),
      date: new Date().toISOString(),
      packId: pack.id,
      packName: pack.name,
      score: finalScore,
      total,
      rank: tier.rank,
      emoji: tier.emoji
    });

    // Populate End Screen
    els.endMascot.textContent = tier.emoji;
    els.endMascot.className = `end-mascot anim-${tier.animMode}`;
    els.endRank.textContent = tier.rank;
    els.endTitle.textContent = tier.title;
    els.endMessage.textContent = tier.message;

    // 10-round summary dots
    els.endRoundsStrip.innerHTML = '';
    state.roundResults.forEach((res, idx) => {
      const dot = document.createElement('div');
      dot.className = `round-dot ${res.correct ? 'ok' : 'ko'}`;
      dot.title = `${idx + 1}. ${res.title} — ${res.correct ? 'Bonne réponse' : 'Raté'}`;
      dot.textContent = res.correct ? '✓' : '✕';
      els.endRoundsStrip.appendChild(dot);
    });

    showScreen('end');
    animateScoreCounter(finalScore);
    window.memeAudio.playEndFanfare(finalScore);
    effects.startEndCelebration(tier.animMode);
  }

  function animateScoreCounter(targetScore) {
    let current = 0;
    els.endScoreNum.textContent = '0';
    if (targetScore === 0) return;

    const stepMs = Math.max(70, Math.floor(700 / targetScore));
    const timer = setInterval(() => {
      current += 1;
      els.endScoreNum.textContent = String(current);
      if (current >= targetScore) {
        clearInterval(timer);
      }
    }, stepMs);
  }

  /* =========================================================
     MODALS : HELP ('i') & PARTIES (HISTORY + PACKS)
     ========================================================= */
  function openModal(modalEl) {
    window.memeAudio.playClickPop();
    modalEl.classList.remove('hidden');
  }

  function closeAllModals() {
    els.modalHelp.classList.add('hidden');
    els.modalGames.classList.add('hidden');
  }

  function openGamesModal(defaultTab = 'tab-history') {
    renderHistoryTab();
    renderPacksTab();
    switchGamesTab(defaultTab);
    openModal(els.modalGames);
  }

  function switchGamesTab(tabId) {
    els.tabBtns.forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.classList.toggle('tab-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.getElementById('tab-history').classList.toggle('hidden', tabId !== 'tab-history');
    document.getElementById('tab-packs').classList.toggle('hidden', tabId !== 'tab-packs');
  }

  function renderHistoryTab() {
    const history = loadHistory();
    const totalGames = history.length;
    const bestScore = totalGames ? Math.max(...history.map((g) => g.score)) : 0;
    const avgScore = totalGames
      ? (history.reduce((acc, g) => acc + g.score, 0) / totalGames).toFixed(1)
      : '0.0';

    els.historyStats.innerHTML = `
      <div class="stat-box"><strong>${totalGames}</strong><span>Parties</span></div>
      <div class="stat-box"><strong>${bestScore}/10</strong><span>Record</span></div>
      <div class="stat-box"><strong>${avgScore}</strong><span>Moyenne</span></div>
    `;

    if (totalGames === 0) {
      els.historyList.innerHTML = `
        <div class="history-empty">
          <div class="empty-emoji">🎮</div>
          <p><strong>Aucune partie jouée pour l'instant !</strong></p>
          <p style="margin-top:6px;font-size:0.86rem;">Clique sur JOUER au milieu de l'écran pour enregistrer ton premier score DZ !</p>
        </div>
      `;
      els.btnClearHistory.classList.add('hidden');
      return;
    }

    els.btnClearHistory.classList.remove('hidden');
    els.historyList.innerHTML = history
      .map((g) => {
        const dt = new Date(g.date);
        const dateStr = dt.toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        });
        const isLow = g.score < 5;
        return `
          <div class="history-item">
            <div class="history-left">
              <div class="history-emoji">${g.emoji || '🎬'}</div>
              <div>
                <div class="history-rank">${g.rank}</div>
                <div class="history-meta">${g.packName} • ${dateStr}</div>
              </div>
            </div>
            <div class="history-score-pill ${isLow ? 'low' : ''}">${g.score} / ${g.total || 10}</div>
          </div>
        `;
      })
      .join('');
  }

  function renderPacksTab() {
    els.packsList.innerHTML = DATA.packs
      .map((pack) => {
        const selected = pack.id === state.selectedPackId;
        return `
          <div class="pack-card ${selected ? 'is-selected' : ''}">
            <div>
              <span class="pack-badge">${pack.badge} • ${pack.videos.length} VIDÉOS</span>
              <div class="pack-title">${pack.name}</div>
              <div class="pack-desc">${pack.description}</div>
            </div>
            <button class="pack-play-btn" data-pack-id="${pack.id}" type="button">
              ${selected ? '▶ Jouer ce pack' : '▶ Choisir & Jouer'}
            </button>
          </div>
        `;
      })
      .join('');

    els.packsList.querySelectorAll('.pack-play-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.packId;
        window.memeAudio.playStartExplosion();
        startNewGame(pid);
      });
    });
  }

  /* =========================================================
     EVENT LISTENERS
     ========================================================= */
  function bindEvents() {
    // Home central button hover & click animations
    els.btnPlay.addEventListener('mouseenter', startHoverStickers);
    els.btnPlay.addEventListener('mouseleave', stopHoverStickers);
    els.btnPlay.addEventListener('focus', startHoverStickers);
    els.btnPlay.addEventListener('blur', stopHoverStickers);
    els.btnPlay.addEventListener('click', handlePlayButtonClick);

    // Top-right two icons
    els.btnHelp.addEventListener('click', () => openModal(els.modalHelp));
    els.btnGames.addEventListener('click', () => openGamesModal('tab-history'));

    // Click to continue page
    els.clickContinueLayer.addEventListener('click', handleClickToContinue);
    els.clickContinueLayer.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleClickToContinue();
      }
    });

    // 4 Colored Zones
    els.zoneCards.forEach((card) => {
      card.addEventListener('mouseenter', () => window.memeAudio.playHover());
      card.addEventListener('click', () => {
        const idx = Number(card.dataset.index);
        handleAnswerChoice(idx);
      });
    });

    // Game HUD controls
    els.btnBackHome.addEventListener('click', () => {
      clearPendingTimers();
      videoEngine.stop();
      showScreen('home');
    });

    els.btnMute.addEventListener('click', () => {
      const muted = window.memeAudio.toggleMute();
      els.btnMute.textContent = muted ? '🔇' : '🔊';
      if (els.realVideo) els.realVideo.muted = muted;
    });

    // End Screen buttons
    els.btnReplay.addEventListener('click', () => {
      window.memeAudio.playStartExplosion();
      startNewGame();
    });
    els.btnEndGames.addEventListener('click', () => openGamesModal('tab-history'));
    els.btnEndHome.addEventListener('click', () => {
      window.memeAudio.playClickPop();
      showScreen('home');
    });

    // Modals close & tabs
    document.querySelectorAll('[data-close]').forEach((el) => {
      el.addEventListener('click', closeAllModals);
    });
    els.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        window.memeAudio.playClickPop();
        switchGamesTab(btn.dataset.tab);
      });
    });
    els.btnClearHistory.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      updateGamesBadge();
      renderHistoryTab();
    });

    // Global keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllModals();
        return;
      }

      const modalOpen =
        !els.modalHelp.classList.contains('hidden') ||
        !els.modalGames.classList.contains('hidden');
      if (modalOpen) return;

      if (state.currentScreen === 'game') {
        if (state.phase === 'click_continue' && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault();
          handleClickToContinue();
        } else if (state.phase === 'quiz' && ['1', '2', '3', '4'].includes(e.key)) {
          handleAnswerChoice(Number(e.key) - 1);
        }
      }
    });
  }

  // Bootstrap
  initAmbientStickers();
  updateGamesBadge();
  bindEvents();
})();
