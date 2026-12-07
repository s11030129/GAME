(() => {
  const state = {
    activeGame: null,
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
      },
    },
  };

  function showModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.classList.add('show');
      el.setAttribute('aria-hidden', 'false');
    }
  }

  function hideModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('show');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  function showView(viewId) {
    document.getElementById('lobby-view')?.classList.toggle('active', viewId === 'lobby-view');
    document.getElementById('checkers-view')?.classList.toggle('active', viewId === 'checkers-view');
    document.getElementById('banqi-view')?.classList.toggle('active', viewId === 'banqi-view');
  }

  function goToLobby() {
    state.activeGame = null;
    hideModal('game-over-modal');
    hideModal('rematch-rule-modal');
    hideModal('cc-setup-modal');
    hideModal('bq-setup-modal');
    showView('lobby-view');
  }

  function openCheckersSetup() {
    const count = state.rules.checkers.playerCount;
    document.querySelectorAll('input[name="cc-player-count"]').forEach(radio => {
      radio.checked = Number(radio.value) === count;
    });
    const rankCheckbox = document.getElementById('cc-continue-ranks-input');
    if (rankCheckbox) {
      rankCheckbox.checked = state.rules.checkers.continueForRanks;
    }
    syncCheckersRankVisibility();
    showModal('cc-setup-modal');
  }

  function syncCheckersRankVisibility() {
    const selected = document.querySelector('input[name="cc-player-count"]:checked');
    const isThree = selected && Number(selected.value) === 3;
    const wrap = document.getElementById('cc-rank-option-wrap');
    if (wrap) {
      wrap.classList.toggle('hidden', !isThree);
    }
  }

  function openBanqiSetup() {
    const cEl = document.getElementById('bq-rule-consecutive-input');
    const dEl = document.getElementById('bq-rule-dark-capture-input');
    const sEl = document.getElementById('bq-rule-show-captured-input');
    if (cEl) cEl.checked = state.rules.banqi.consecutive;
    if (dEl) dEl.checked = state.rules.banqi.darkCapture;
    if (sEl) sEl.checked = state.rules.banqi.showCaptured;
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
      showView('checkers-view');
      window.CheckersGame?.startNewGame(state.rules.checkers);
    } else if (gameKey === 'banqi') {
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
  document.querySelectorAll('.game-entry-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const game = btn.dataset.game;
      state.activeGame = game;
      if (game === 'checkers') openCheckersSetup();
      if (game === 'banqi') openBanqiSetup();
    });
  });

  // 回主畫面按鈕
  document.querySelectorAll('.cc-back-lobby-btn, .bq-back-lobby-btn').forEach(btn => {
    btn.addEventListener('click', goToLobby);
  });

  // 遊戲內重新開局設定鈕
  document.querySelector('.cc-reopen-setup-btn')?.addEventListener('click', openCheckersSetup);
  document.querySelector('.bq-reopen-setup-btn')?.addEventListener('click', openBanqiSetup);

  // 跳棋設定視窗事件
  document.querySelectorAll('input[name="cc-player-count"]').forEach(radio => {
    radio.addEventListener('change', syncCheckersRankVisibility);
  });

  document.getElementById('cc-setup-cancel')?.addEventListener('click', () => {
    hideModal('cc-setup-modal');
    if (!state.activeGame) goToLobby();
  });

  document.getElementById('cc-setup-confirm')?.addEventListener('click', () => {
    const selected = document.querySelector('input[name="cc-player-count"]:checked');
    const playerCount = selected ? Number(selected.value) : 2;
    const rankCheckbox = document.getElementById('cc-continue-ranks-input');
    const continueForRanks = playerCount === 3 && rankCheckbox ? rankCheckbox.checked : false;

    state.rules.checkers = { playerCount, continueForRanks };
    hideModal('cc-setup-modal');
    launchGameWithCurrentRules('checkers');
  });

  // 暗棋設定視窗事件
  document.getElementById('bq-setup-cancel')?.addEventListener('click', () => {
    hideModal('bq-setup-modal');
    if (!state.activeGame) goToLobby();
  });

  document.getElementById('bq-setup-confirm')?.addEventListener('click', () => {
    const consecutive = Boolean(document.getElementById('bq-rule-consecutive-input')?.checked);
    const darkCapture = Boolean(document.getElementById('bq-rule-dark-capture-input')?.checked);
    const showCaptured = Boolean(document.getElementById('bq-rule-show-captured-input')?.checked);

    state.rules.banqi = { consecutive, darkCapture, showCaptured };
    hideModal('bq-setup-modal');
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
    if (gameKey === 'checkers') openCheckersSetup();
    if (gameKey === 'banqi') openBanqiSetup();
  });

  // 註冊結束回呼
  window.CheckersGame?.setOnGameEnd(handleGameEnd);
  window.BanqiGame?.setOnGameEnd(handleGameEnd);
})();