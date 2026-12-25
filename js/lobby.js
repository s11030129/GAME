(() => {
  const state = {
    activeGame: null,
    banqiInGame: false,
    banqiRematchSetup: false,
    checkersInGame: false,
    checkersRematchSetup: false,
    skipRematchPrompt: {
      checkers: false,
      banqi: false,
    },
    rules: {
      checkers: {
        playerCount: 2,
        continueForRanks: false,
      },
      banqi: {
        consecutive: false,
        darkCapture: false,
        showCaptured: true,
        showDrawCounter: true,
      },
    },
  };

  const BQ_MODAL_IDS = [
    'game-over-modal',
    'rematch-rule-modal',
    'bq-setup-modal',
    'bq-help-modal',
  ];

  function isBanqiMobileRotated() {
    const banqiView = document.getElementById('banqi-view');
    const panel = document.querySelector('#banqi-view .bq-panel');
    if (!banqiView || !banqiView.classList.contains('active') || !panel) return false;
    return panel.dataset.mobileFocus === 'true';
  }

  function syncBanqiModalRotation() {
    const rotate = isBanqiMobileRotated();
    BQ_MODAL_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle('is-bq-mobile-rotated', rotate && el.classList.contains('show'));
    });
  }

  function showModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.classList.add('show');
      el.setAttribute('aria-hidden', 'false');
    }
    syncBanqiModalRotation();
  }

  function hideModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('show');
      el.classList.remove('is-bq-mobile-rotated');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  function showView(viewId) {
    document.getElementById('lobby-view')?.classList.toggle('active', viewId === 'lobby-view');
    document.getElementById('checkers-view')?.classList.toggle('active', viewId === 'checkers-view');
    document.getElementById('banqi-view')?.classList.toggle('active', viewId === 'banqi-view');
    syncBanqiModalRotation();
  }

  function goToLobby() {
    state.activeGame = null;
    state.banqiInGame = false;
    state.banqiRematchSetup = false;
    state.checkersInGame = false;
    state.checkersRematchSetup = false;
    hideModal('game-over-modal');
    hideModal('rematch-rule-modal');
    hideModal('cc-setup-modal');
    hideModal('bq-setup-modal');
    hideModal('bq-help-modal');
    showView('lobby-view');
  }

  function syncCheckersRankVisibility(forcePlayerCount = null) {
    const selected = document.querySelector('input[name="cc-player-count"]:checked');
    const count = forcePlayerCount !== null
      ? Number(forcePlayerCount)
      : (selected ? Number(selected.value) : state.rules.checkers.playerCount);
    const isThree = count === 3;
    const wrap = document.getElementById('cc-rank-option-wrap');
    if (wrap) {
      wrap.classList.toggle('hidden', !isThree);
    }
  }

  function openCheckersSetup(isInGame = false, isRematch = false) {
    const inGame = Boolean(isInGame);
    state.checkersRematchSetup = Boolean(isRematch);

    const activeConfig = inGame && window.CheckersGame?.getConfig
      ? window.CheckersGame.getConfig()
      : state.rules.checkers;

    const count = activeConfig.playerCount === 3 ? 3 : 2;
    const hasMoved = inGame ? Boolean(window.CheckersGame?.hasAnyMove?.()) : false;
    const lockPlayerCount = inGame && !state.checkersRematchSetup && hasMoved;

    const titleEl = document.querySelector('#cc-setup-modal h3');
    const confirmBtn = document.getElementById('cc-setup-confirm');
    const groupEl = document.querySelector('#cc-setup-modal .modal-form-group');

    document.querySelectorAll('input[name="cc-player-count"]').forEach((radio) => {
      const val = Number(radio.value);
      radio.checked = val === count;
      radio.disabled = lockPlayerCount;
      radio.setAttribute('aria-disabled', String(lockPlayerCount));
      radio.closest('.radio-row')?.classList.toggle('is-locked', lockPlayerCount);
    });

    if (groupEl) {
      groupEl.classList.toggle('is-locked-group', lockPlayerCount);
    }

    const rankCheckbox = document.getElementById('cc-continue-ranks-input');
    if (rankCheckbox) {
      rankCheckbox.checked = count === 3 ? Boolean(activeConfig.continueForRanks) : false;
      rankCheckbox.disabled = false;
      rankCheckbox.setAttribute('aria-disabled', 'false');
      rankCheckbox.closest('.check-row')?.classList.remove('is-locked');
    }

    syncCheckersRankVisibility(count);

    if (titleEl) {
      if (inGame && !isRematch) titleEl.textContent = '跳棋 — 規則設定';
      else if (isRematch) titleEl.textContent = '跳棋 — 更改規則並重開';
      else titleEl.textContent = '跳棋 — 開局設定';
    }
    if (confirmBtn) {
      if (inGame && !isRematch) confirmBtn.textContent = '確認';
      else if (isRematch) confirmBtn.textContent = '確定並重開';
      else confirmBtn.textContent = '開始對局';
    }

    showModal('cc-setup-modal');
  }

  function openBanqiSetup(isInGame = false, isRematch = false) {
    const inGame = Boolean(isInGame);
    state.banqiRematchSetup = Boolean(isRematch);

    const hasRevealed = inGame ? Boolean(window.BanqiGame?.hasAnyRevealedPiece?.()) : false;
    const lockSpecialRules = inGame && hasRevealed;

    const titleEl = document.getElementById('bq-setup-title');
    const confirmBtn = document.getElementById('bq-setup-confirm');

    const cEl = document.getElementById('bq-rule-consecutive-input');
    const dEl = document.getElementById('bq-rule-dark-capture-input');
    const sEl = document.getElementById('bq-rule-show-captured-input');
    const drawEl = document.getElementById('bq-rule-show-draw-counter-input');

    const cRow = document.getElementById('bq-rule-consecutive-row');
    const dRow = document.getElementById('bq-rule-dark-capture-row');
    const sRow = document.getElementById('bq-rule-show-captured-row');
    const drawRow = document.getElementById('bq-rule-show-draw-counter-row');

    if (cEl) {
      cEl.checked = state.rules.banqi.consecutive;
      cEl.disabled = lockSpecialRules;
      cEl.setAttribute('aria-disabled', String(lockSpecialRules));
    }
    if (dEl) {
      dEl.checked = state.rules.banqi.darkCapture;
      dEl.disabled = lockSpecialRules;
      dEl.setAttribute('aria-disabled', String(lockSpecialRules));
    }
    if (sEl) {
      sEl.checked = inGame ? state.rules.banqi.showCaptured : true;
      sEl.disabled = false;
    }
    if (drawEl) {
      drawEl.checked = inGame ? state.rules.banqi.showDrawCounter : true;
      drawEl.disabled = false;
    }

    cRow?.classList.toggle('is-locked', lockSpecialRules);
    dRow?.classList.toggle('is-locked', lockSpecialRules);
    sRow?.classList.toggle('hidden', !inGame);
    drawRow?.classList.toggle('hidden', !inGame);

    if (titleEl) {
      if (inGame) titleEl.textContent = '中國象棋暗棋 — 規則設定';
      else if (isRematch) titleEl.textContent = '中國象棋暗棋 — 更改規則並重開';
      else titleEl.textContent = '中國象棋暗棋 — 開局設定';
    }
    if (confirmBtn) {
      if (inGame) confirmBtn.textContent = '確認';
      else if (isRematch) confirmBtn.textContent = '確定並重開';
      else confirmBtn.textContent = '開始對局';
    }

    showModal('bq-setup-modal');
  }

  function launchGameWithCurrentRules(gameKey) {
    state.activeGame = gameKey;
    hideModal('game-over-modal');
    hideModal('rematch-rule-modal');
    if (window.CheckersGame) {
      window.CheckersGame.setAwaitingModal(false);
    }

    if (gameKey === 'checkers') {
      state.checkersInGame = true;
      state.checkersRematchSetup = false;
      state.banqiInGame = false;
      state.banqiRematchSetup = false;
      showView('checkers-view');
      window.CheckersGame?.startNewGame(state.rules.checkers);
    } else if (gameKey === 'banqi') {
      state.banqiInGame = true;
      state.banqiRematchSetup = false;
      state.checkersInGame = false;
      state.checkersRematchSetup = false;
      showView('banqi-view');
      window.BanqiGame?.startNewGame(state.rules.banqi);
    }
  }

  function handleRematchClick(gameKey) {
    if (!gameKey) return;
    hideModal('game-over-modal');

    if (state.skipRematchPrompt[gameKey]) {
      launchGameWithCurrentRules(gameKey);
      return;
    }

    const skipCheckbox = document.getElementById('rematch-skip-ask-input');
    if (skipCheckbox) skipCheckbox.checked = false;
    showModal('rematch-rule-modal');
  }

  function handleGameEnd({ game, title, summary }) {
    state.activeGame = game;
    if (game === 'checkers' && window.CheckersGame) {
      window.CheckersGame.setAwaitingModal(true);
    }
    const titleEl = document.getElementById('game-over-title');
    const summaryEl = document.getElementById('game-over-summary');
    if (titleEl) titleEl.textContent = title || '對局結束';
    if (summaryEl) summaryEl.textContent = summary || '';
    showModal('game-over-modal');
  }

  // 大廳入口
  document.querySelectorAll('.game-entry-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const game = btn.dataset.game;
      state.activeGame = game;
      if (game === 'checkers') {
        state.checkersInGame = false;
        state.checkersRematchSetup = false;
        state.banqiInGame = false;
        state.banqiRematchSetup = false;
        openCheckersSetup(false, false);
      }
      if (game === 'banqi') {
        state.banqiInGame = false;
        state.banqiRematchSetup = false;
        state.checkersInGame = false;
        state.checkersRematchSetup = false;
        openBanqiSetup(false, false);
      }
    });
  });

  // 回主畫面按鈕
  document.querySelectorAll('.cc-back-lobby-btn, .bq-back-lobby-btn').forEach((btn) => {
    btn.addEventListener('click', goToLobby);
  });

  // 遊戲內規則設定鈕
  document.querySelector('.cc-reopen-setup-btn')?.addEventListener('click', () => openCheckersSetup(true, false));
  document.querySelector('.bq-reopen-setup-btn')?.addEventListener('click', () => openBanqiSetup(true, false));

  // 跳棋設定視窗事件
  document.querySelectorAll('input[name="cc-player-count"]').forEach((radio) => {
    radio.addEventListener('change', () => syncCheckersRankVisibility());
  });

  document.getElementById('cc-setup-cancel')?.addEventListener('click', () => {
    const wasRematch = state.checkersRematchSetup;
    state.checkersRematchSetup = false;
    hideModal('cc-setup-modal');
    if (wasRematch && state.activeGame === 'checkers') {
      showModal('rematch-rule-modal');
      return;
    }
    if (!state.activeGame) goToLobby();
  });

  document.getElementById('cc-setup-confirm')?.addEventListener('click', () => {
    const isInGameUpdate = state.checkersInGame && !state.checkersRematchSetup;
    const activeConfig = isInGameUpdate && window.CheckersGame?.getConfig
      ? window.CheckersGame.getConfig()
      : null;
    const hasMoved = isInGameUpdate ? Boolean(window.CheckersGame?.hasAnyMove?.()) : false;

    const selected = document.querySelector('input[name="cc-player-count"]:checked');
    const chosenCount = selected && Number(selected.value) === 3 ? 3 : 2;
    const playerCount = (isInGameUpdate && hasMoved)
      ? (activeConfig?.playerCount === 3 ? 3 : 2)
      : chosenCount;

    const rankCheckbox = document.getElementById('cc-continue-ranks-input');
    const continueForRanks = playerCount === 3 && rankCheckbox ? rankCheckbox.checked : false;

    state.rules.checkers = { playerCount, continueForRanks };
    hideModal('cc-setup-modal');

    if (isInGameUpdate) {
      if (!hasMoved && activeConfig && activeConfig.playerCount !== playerCount) {
        launchGameWithCurrentRules('checkers');
        return;
      }
      window.CheckersGame?.updateInGameRules?.({ continueForRanks });
      return;
    }

    launchGameWithCurrentRules('checkers');
  });

  // 暗棋設定視窗事件
  document.getElementById('bq-setup-cancel')?.addEventListener('click', () => {
    const wasRematch = state.banqiRematchSetup;
    state.banqiRematchSetup = false;
    hideModal('bq-setup-modal');
    if (wasRematch && state.activeGame === 'banqi') {
      showModal('rematch-rule-modal');
      return;
    }
    if (!state.activeGame) goToLobby();
  });

  document.getElementById('bq-setup-confirm')?.addEventListener('click', () => {
    const consecutive = Boolean(document.getElementById('bq-rule-consecutive-input')?.checked);
    const darkCapture = Boolean(document.getElementById('bq-rule-dark-capture-input')?.checked);
    const showCaptured = Boolean(document.getElementById('bq-rule-show-captured-input')?.checked);
    const showDrawCounter = Boolean(document.getElementById('bq-rule-show-draw-counter-input')?.checked);

    hideModal('bq-setup-modal');

    if (state.banqiInGame && !state.banqiRematchSetup) {
      const hasRevealed = Boolean(window.BanqiGame?.hasAnyRevealedPiece?.());
      state.rules.banqi = {
        ...state.rules.banqi,
        consecutive: hasRevealed ? state.rules.banqi.consecutive : consecutive,
        darkCapture: hasRevealed ? state.rules.banqi.darkCapture : darkCapture,
        showCaptured,
        showDrawCounter,
      };
      window.BanqiGame?.updateDisplayRules?.({
        consecutive: state.rules.banqi.consecutive,
        darkCapture: state.rules.banqi.darkCapture,
        showCaptured,
        showDrawCounter,
      });
      return;
    }

    state.rules.banqi = {
      consecutive,
      darkCapture,
      showCaptured: true,
      showDrawCounter: true,
    };
    launchGameWithCurrentRules('banqi');
  });

  // 對局中與結算視窗的「再來一局」
  document.querySelector('.cc-rematch-btn')?.addEventListener('click', () => handleRematchClick('checkers'));
  document.querySelector('.bq-rematch-btn')?.addEventListener('click', () => handleRematchClick('banqi'));
  document.getElementById('gameover-rematch-btn')?.addEventListener('click', () => {
    handleRematchClick(state.activeGame);
  });

  // 結算視窗：繼續觀看殘局 / 回主畫面
  document.getElementById('gameover-watch-btn')?.addEventListener('click', () => {
    hideModal('game-over-modal');
    if (state.activeGame === 'checkers' && window.CheckersGame) {
      window.CheckersGame.setAwaitingModal(false);
    }
  });

  document.getElementById('gameover-lobby-btn')?.addEventListener('click', goToLobby);

  // 「是否更改規則」視窗
  document.getElementById('rematch-close-btn')?.addEventListener('click', () => {
    hideModal('rematch-rule-modal');
    if (state.activeGame === 'checkers' && window.CheckersGame) {
      window.CheckersGame.setAwaitingModal(false);
    }
  });

  document.getElementById('rematch-keep-rule-btn')?.addEventListener('click', () => {
    const gameKey = state.activeGame;
    if (!gameKey) return;
    const skipChecked = Boolean(document.getElementById('rematch-skip-ask-input')?.checked);
    if (skipChecked) {
      state.skipRematchPrompt[gameKey] = true;
    }
    launchGameWithCurrentRules(gameKey);
  });

  document.getElementById('rematch-change-rule-btn')?.addEventListener('click', () => {
    const gameKey = state.activeGame;
    hideModal('rematch-rule-modal');
    if (gameKey === 'checkers') openCheckersSetup(false, true);
    if (gameKey === 'banqi') openBanqiSetup(false, true);
  });

  // 同步暗棋規則說明彈窗（由 index.html 內嵌腳本開啟/關閉）與視窗縮放
  document.getElementById('bq-open-help-btn')?.addEventListener('click', () => {
    setTimeout(syncBanqiModalRotation, 0);
  });
  document.getElementById('bq-close-help-btn')?.addEventListener('click', () => {
    setTimeout(syncBanqiModalRotation, 0);
  });
  window.addEventListener('resize', syncBanqiModalRotation);

  // 註冊結束回呼
  window.CheckersGame?.setOnGameEnd(handleGameEnd);
  window.BanqiGame?.setOnGameEnd(handleGameEnd);
})();
