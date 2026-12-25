(() => {
  const LANG_STORAGE_KEY = 'app_lang';

  const TRANSLATIONS = {
    zh: {
      docTitle: '單機棋類對戰 — 跳棋 & 暗棋',
      langBtn: 'EN',
      lobbyTitle: '棋類對戰大廳',
      lobbySubtitle: '選擇想遊玩的棋類，設定規則後即可開始對局',
      checkersName: '跳棋',
      checkersDesc: '支援 2 人、3 人對戰',
      banqiName: '中國象棋暗棋',
      banqiDesc: '支援特殊規則:連吃、暗吃',
      rulesBtn: '規則設定',
      backLobbyBtn: '回主畫面',
      overviewBtn: '觀看全局',
      returnBoardBtn: '返回棋盤',
      rematchBtn: '再來一局',
      modeAuto: '模式：自動',
      modeMobile: '模式：手機版',
      modeDesktop: '模式：電腦版',
      cancelBtn: '取消',
      startGameBtn: '開始對局',
      confirmBtn: '確認',
      confirmRestartBtn: '確定並重開',
      gameOverTitle: '對局結束',
      watchEndgameBtn: '繼續觀看殘局',
      rematchAskTitle: '是否更改規則？',
      rematchAskDesc: '要沿用目前的規則再來一局，還是重新設定規則？',
      rematchSkipAsk: '之後不再詢問，直接以目前規則再來一局',
      changeRuleBtn: '更改規則',
      startDirectlyBtn: '直接開局',
      ccSetupTitle: '跳棋 — 開局設定',
      ccSetupInGameTitle: '跳棋 — 規則設定',
      ccSetupRematchTitle: '跳棋 — 更改規則並重開',
      ccPlayerCountLabel: '遊玩人數',
      cc2Players: '兩人遊玩（紅棋、黃棋）',
      cc3Players: '三人遊玩（紅棋、黃棋、藍棋）',
      ccContinueRanks: '玩到分出所有人名次',
      ccHelpTitle: '跳棋規則',
      ccWinCondLabel: '獲勝條件：',
      ccWinCondBefore: '最先將所有己方',
      ccWinCondMid: '顆棋子',
      ccWinCondAfter: '抵達對面同色陣地者獲勝',
      ccAreaLabel: '可通行範圍：',
      ccAreaBefore: '棋子',
      ccAreaMid1: '只能在己方顏色區域與中央白',
      ccAreaMid2: '、黑（深色）',
      ccAreaAfter: '區域移動',
      ccMoveRuleLabel: '移動規則：',
      ccMoveIntroBefore: '每回合移動一顆己方棋子',
      ccMoveIntroAfter: '，二選一：',
      ccStep1: '移至相鄰空格',
      ccStep2Before: '在同一直線上跳過任一相鄰棋子',
      ccStep2Mid: '並落在後方空格',
      ccStep2After: '；可連續跳躍至不想跳(再點一次該棋子)或無法跳為止，但不得跳回本回合起點。',
      ccPlayer1: '紅棋',
      ccPlayer2: '黃棋',
      ccPlayer3: '藍棋',
      ccActionSuffix: '行動',
      ccGameEnded: '對局結束',
      ccNoLegalMoves: '目前無玩家有合法步數可走',
      ccCurrentTurn: '目前回合：',
      ccChainHint: '（連跳中：點綠點續跳，或再點一次該棋子結束回合）',
      ccRankSeparator: '｜',
      ccRankLabels: ['第 1 名', '第 2 名', '第 3 名'],
      ccRankSummarySep: '、',
      ccRankTitle: 'Chinese checkers — 名次結算',
      ccWinTitle: '{player} 獲勝！',
      ccWinSummary: '{player}率先將所有棋子送達目標區！',
      bqSetupTitle: '中國象棋暗棋 — 開局設定',
      bqSetupInGameTitle: '中國象棋暗棋 — 規則設定',
      bqSetupRematchTitle: '中國象棋暗棋 — 更改規則並重開',
      bqRuleConsecutive: '開啟連吃',
      bqRuleDarkCapture: '開啟暗吃',
      bqRuleShowCaptured: '顯示雙方吃子',
      bqRuleShowDraw: '顯示和局計數器',
      bqHelpTitle: '暗棋規則',
      bqWinCond: '先將對方所有棋子吃光者獲勝',
      bqDrawLabel: '和局：',
      bqDrawDesc: '連續只有平移 60 步（期間未翻棋、未吃子）即判定為和局',
      bqCaptureRuleLabel: '吃子規則：',
      bqRankOrder: '大小順序：',
      bqExceptions: '特例：',
      bqExSoldier1: '只可吃',
      bqExSoldier2: '不可吃',
      bqExCannon: '包／炮：在同一直線上隔一顆棋子即可不依照大小順序吃掉任意棋子，但無法吃相鄰的棋子',
      bqMoveIntro: '每回合選擇一顆己方棋子，進行以下一種操作：',
      bqSlideLabel: '平移：',
      bqSlideDesc: '往相鄰的四格空格移動',
      bqCaptureLabel: '吃子：',
      bqCaptureDesc: '依吃子規則吃掉一顆已翻開對方棋子',
      bqSpecialRulesLabel: '特殊規則：',
      bqConsecLabel: '連吃：',
      bqConsecDesc: '依吃子規則成功吃掉對方棋子後，該棋子本回合可繼續吃子，直到不想吃(再點一次該棋子)或無法再吃為止',
      bqDarkLabel: '暗吃：',
      bqDarkDesc: '可直接對未翻開的棋子發動吃子，若為對方棋子且符合吃子規則，視為成功吃掉；若為己方棋子，或為不符合吃子規則的對方棋子，則將該棋子翻開、攻擊方退回原位，並結束本回合',
      bqComboLabel: '連吃＆暗吃：',
      bqComboDesc: '可依吃子規則對已翻開或未翻開的棋子進行吃子，判定方式同「暗吃」；若吃子成功，可依「連吃」規則繼續行動',
      bqWaitReveal: '待翻開決定陣營',
      bqCapturedByBlack: '黑方吃掉',
      bqCapturedByRed: '紅方吃掉',
      bqDrawerAria: '開啟選單與吃子區',
      bqEmptyCell: '空格',
      bqCoveredPiece: '未翻開的棋子',
      bqRedSide: '紅方',
      bqBlackSide: '黑方',
      bqRedTurn: '紅色行動',
      bqBlackTurn: '黑色行動',
      bqChainSuffix: ':連吃中',
      bqDrawCounter: '和局計數：{count} / {max}',
      bqDrawBadge: '雙方和局',
      bqDrawTitle: '雙方和局！',
      bqDrawSummary: '連續只有平移 {max} 步（未翻棋、未吃子），判定為和局。',
      bqBlackWinBadge: '黑色獲勝',
      bqRedWinBadge: '紅色獲勝',
      bqBlackWinTitle: '黑方獲勝！',
      bqBlackWinSummary: '紅方棋子已全數被吃光，黑方取得勝利。',
      bqRedWinTitle: '紅方獲勝！',
      bqRedWinSummary: '黑方棋子已全數被吃光，紅方取得勝利。',
    },
    en: {
      docTitle: 'Solo Board Games — Chinese checkers & banqi',
      langBtn: '中文',
      lobbyTitle: 'Board Game Lobby',
      lobbySubtitle: 'Choose a game and configure the rules to start',
      checkersName: 'Chinese checkers',
      checkersDesc: 'Supports 2-player and 3-player matches',
      banqiName: 'banqi',
      banqiDesc: 'Supports special rules: chain capture & dark capture',
      rulesBtn: 'Rules',
      backLobbyBtn: 'Lobby',
      overviewBtn: 'Overview',
      returnBoardBtn: 'Back to Board',
      rematchBtn: 'Rematch',
      modeAuto: 'Mode: Auto',
      modeMobile: 'Mode: Mobile',
      modeDesktop: 'Mode: Desktop',
      cancelBtn: 'Cancel',
      startGameBtn: 'Start Game',
      confirmBtn: 'Confirm',
      confirmRestartBtn: 'Confirm & Restart',
      gameOverTitle: 'Game Over',
      watchEndgameBtn: 'View Endgame',
      rematchAskTitle: 'Change rules?',
      rematchAskDesc: 'Play again with the current rules, or reconfigure them first?',
      rematchSkipAsk: 'Do not ask again; rematch with current rules',
      changeRuleBtn: 'Change Rules',
      startDirectlyBtn: 'Start Now',
      ccSetupTitle: 'Chinese checkers — Game Setup',
      ccSetupInGameTitle: 'Chinese checkers — Rule Settings',
      ccSetupRematchTitle: 'Chinese checkers — Change Rules & Restart',
      ccPlayerCountLabel: 'Players',
      cc2Players: '2 Players (Red, Yellow)',
      cc3Players: '3 Players (Red, Yellow, Blue)',
      ccContinueRanks: 'Play until all placements are decided',
      ccHelpTitle: 'Chinese checkers Rules',
      ccWinCondLabel: 'Victory Condition:',
      ccWinCondBefore: 'First to move all',
      ccWinCondMid: 'pieces',
      ccWinCondAfter: 'into the opposite matching-color triangle wins',
      ccAreaLabel: 'Allowed Area:',
      ccAreaBefore: 'Pieces',
      ccAreaMid1: 'may only move within their own color zone, central white',
      ccAreaMid2: ', and dark',
      ccAreaAfter: 'spaces',
      ccMoveRuleLabel: 'Movement Rules:',
      ccMoveIntroBefore: 'Each turn, move one of your pieces',
      ccMoveIntroAfter: ' in one of two ways:',
      ccStep1: 'Step to an adjacent empty hole',
      ccStep2Before: 'Jump over any adjacent piece',
      ccStep2Mid: 'in a straight line to an empty hole beyond',
      ccStep2After: '; chain jumps continue until you stop (click the piece again) or no jumps remain, without returning to the starting hole.',
      ccPlayer1: 'Red',
      ccPlayer2: 'Yellow',
      ccPlayer3: 'Blue',
      ccActionSuffix: ' Turn',
      ccGameEnded: 'Game Over',
      ccNoLegalMoves: 'No legal moves available for any player',
      ccCurrentTurn: 'Current Turn: ',
      ccChainHint: ' (Chain jump: click a green dot to continue, or click the piece again to end turn)',
      ccRankSeparator: ' | ',
      ccRankLabels: ['1st', '2nd', '3rd'],
      ccRankSummarySep: ', ',
      ccRankTitle: 'Chinese checkers — Final Standings',
      ccWinTitle: '{player} Wins!',
      ccWinSummary: '{player} moved all pieces into the goal zone first!',
      bqSetupTitle: 'banqi — Game Setup',
      bqSetupInGameTitle: 'banqi — Rule Settings',
      bqSetupRematchTitle: 'banqi — Change Rules & Restart',
      bqRuleConsecutive: 'Chain Capture',
      bqRuleDarkCapture: 'Dark Capture',
      bqRuleShowCaptured: 'Show Captured Pieces',
      bqRuleShowDraw: 'Show Draw Counter',
      bqHelpTitle: 'banqi Rules',
      bqWinCond: 'Capture all of your opponent’s pieces to win',
      bqDrawLabel: 'Draw:',
      bqDrawDesc: '60 consecutive non-capturing, non-flipping step moves result in a draw',
      bqCaptureRuleLabel: 'Capture Rules:',
      bqRankOrder: 'Rank order:',
      bqExceptions: 'Exceptions:',
      bqExSoldier1: 'can only capture',
      bqExSoldier2: 'cannot capture',
      bqExCannon: 'Cannon (包／炮): jumps over exactly one piece in a straight line to capture any piece regardless of rank, but cannot capture adjacent pieces',
      bqMoveIntro: 'On your turn, choose one of your pieces for one of these actions:',
      bqSlideLabel: 'Step:',
      bqSlideDesc: 'Move to an adjacent empty square',
      bqCaptureLabel: 'Capture:',
      bqCaptureDesc: 'Capture an opponent’s revealed piece according to capture rules',
      bqSpecialRulesLabel: 'Special Rules:',
      bqConsecLabel: 'Chain Capture:',
      bqConsecDesc: 'After a valid capture, the same piece may keep capturing on this turn until you stop (click it again) or no captures remain',
      bqDarkLabel: 'Dark Capture:',
      bqDarkDesc: 'You may attack face-down pieces directly. If valid against an opponent piece, it is captured; if it is friendly or invalid, it flips face-up, the attacker returns, and the turn ends',
      bqComboLabel: 'Chain & Dark Capture:',
      bqComboDesc: 'Attack revealed or face-down pieces using the same Dark Capture resolution, and continue with Chain Capture on success',
      bqWaitReveal: 'Flip to Determine Side',
      bqCapturedByBlack: 'Captured by Black',
      bqCapturedByRed: 'Captured by Red',
      bqDrawerAria: 'Open menu and captured pieces',
      bqEmptyCell: 'Empty square',
      bqCoveredPiece: 'Face-down piece',
      bqRedSide: 'Red',
      bqBlackSide: 'Black',
      bqRedTurn: 'Red Turn',
      bqBlackTurn: 'Black Turn',
      bqChainSuffix: ': Chain',
      bqDrawCounter: 'Draw: {count} / {max}',
      bqDrawBadge: 'Draw',
      bqDrawTitle: 'Draw Game!',
      bqDrawSummary: '{max} consecutive step moves without flipping or capturing ended in a draw.',
      bqBlackWinBadge: 'Black Wins',
      bqRedWinBadge: 'Red Wins',
      bqBlackWinTitle: 'Black Wins!',
      bqBlackWinSummary: 'All Red pieces were captured; Black wins.',
      bqRedWinTitle: 'Red Wins!',
      bqRedWinSummary: 'All Black pieces were captured; Red wins.',
    },
  };

  let currentLang = localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'zh';
  const langListeners = new Set();

  function t(key, params = null) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.zh;
    let value = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : TRANSLATIONS.zh[key];
    if (typeof value === 'string' && params) {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replaceAll(`{${k}}`, String(v));
      });
    }
    return value;
  }

  function applyDomTranslations() {
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-Hant';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') {
        el.textContent = val;
      }
    });

    const langBtn = document.getElementById('lobby-lang-btn');
    if (langBtn) {
      langBtn.textContent = t('langBtn');
    }
  }

  function setLang(nextLang) {
    currentLang = nextLang === 'en' ? 'en' : 'zh';
    localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    applyDomTranslations();
    window.dispatchEvent(new CustomEvent('app:langchange', { detail: { lang: currentLang } }));
    langListeners.forEach((fn) => fn(currentLang));
  }

  window.AppI18n = {
    getLang: () => currentLang,
    setLang,
    t,
    applyDomTranslations,
    onChange(fn) {
      langListeners.add(fn);
    },
  };

  const state = {
    activeGame: null,
    banqiInGame: false,
    banqiRematchSetup: false,
    checkersInGame: false,
    checkersRematchSetup: false,
    lastGameEnd: null,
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

  function refreshCheckersSetupTexts() {
    const modal = document.getElementById('cc-setup-modal');
    if (!modal || !modal.classList.contains('show')) return;
    const inGame = state.checkersInGame;
    const isRematch = state.checkersRematchSetup;
    const titleEl = modal.querySelector('h3');
    const confirmBtn = document.getElementById('cc-setup-confirm');

    if (titleEl) {
      if (inGame && !isRematch) titleEl.textContent = t('ccSetupInGameTitle');
      else if (isRematch) titleEl.textContent = t('ccSetupRematchTitle');
      else titleEl.textContent = t('ccSetupTitle');
    }
    if (confirmBtn) {
      if (inGame && !isRematch) confirmBtn.textContent = t('confirmBtn');
      else if (isRematch) confirmBtn.textContent = t('confirmRestartBtn');
      else confirmBtn.textContent = t('startGameBtn');
    }
  }

  function openCheckersSetup(isInGame = false, isRematch = false) {
    const inGame = Boolean(isInGame);
    state.checkersInGame = inGame;
    state.checkersRematchSetup = Boolean(isRematch);

    const activeConfig = inGame && window.CheckersGame?.getConfig
      ? window.CheckersGame.getConfig()
      : state.rules.checkers;

    const count = activeConfig.playerCount === 3 ? 3 : 2;
    const hasMoved = inGame ? Boolean(window.CheckersGame?.hasAnyMove?.()) : false;
    const lockPlayerCount = inGame && !state.checkersRematchSetup && hasMoved;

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
    showModal('cc-setup-modal');
    refreshCheckersSetupTexts();
  }

  function refreshBanqiSetupTexts() {
    const modal = document.getElementById('bq-setup-modal');
    if (!modal || !modal.classList.contains('show')) return;
    const inGame = state.banqiInGame;
    const isRematch = state.banqiRematchSetup;
    const titleEl = document.getElementById('bq-setup-title');
    const confirmBtn = document.getElementById('bq-setup-confirm');

    if (titleEl) {
      if (inGame) titleEl.textContent = t('bqSetupInGameTitle');
      else if (isRematch) titleEl.textContent = t('bqSetupRematchTitle');
      else titleEl.textContent = t('bqSetupTitle');
    }
    if (confirmBtn) {
      if (inGame) confirmBtn.textContent = t('confirmBtn');
      else if (isRematch) confirmBtn.textContent = t('confirmRestartBtn');
      else confirmBtn.textContent = t('startGameBtn');
    }
  }

  function openBanqiSetup(isInGame = false, isRematch = false) {
    const inGame = Boolean(isInGame);
    state.banqiInGame = inGame;
    state.banqiRematchSetup = Boolean(isRematch);

    const hasRevealed = inGame ? Boolean(window.BanqiGame?.hasAnyRevealedPiece?.()) : false;
    const lockSpecialRules = inGame && hasRevealed;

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

    showModal('bq-setup-modal');
    refreshBanqiSetupTexts();
  }

  function launchGameWithCurrentRules(gameKey) {
    state.activeGame = gameKey;
    state.lastGameEnd = null;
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

  function renderGameOverModal(payload) {
    const titleEl = document.getElementById('game-over-title');
    const summaryEl = document.getElementById('game-over-summary');
    if (!payload) return;

    let title = payload.title || t('gameOverTitle');
    let summary = payload.summary || '';

    if (payload.game === 'checkers') {
      const names = {
        1: t('ccPlayer1'),
        2: t('ccPlayer2'),
        3: t('ccPlayer3'),
      };
      if (payload.kind === 'ranking' && Array.isArray(payload.ordered)) {
        const labels = t('ccRankLabels');
        title = t('ccRankTitle');
        summary = payload.ordered
          .map((p, i) => `${labels[i] || `#${i + 1}`}: ${names[p]}`)
          .join(t('ccRankSummarySep'));
      } else if (payload.kind === 'win' && payload.winner) {
        const pName = names[payload.winner];
        title = t('ccWinTitle', { player: pName });
        summary = t('ccWinSummary', { player: pName });
      }
    } else if (payload.game === 'banqi') {
      if (payload.kind === 'draw') {
        title = t('bqDrawTitle');
        summary = t('bqDrawSummary', { max: payload.maxDrawMoves || 60 });
      } else if (payload.kind === 'win_black') {
        title = t('bqBlackWinTitle');
        summary = t('bqBlackWinSummary');
      } else if (payload.kind === 'win_red') {
        title = t('bqRedWinTitle');
        summary = t('bqRedWinSummary');
      }
    }

    if (titleEl) titleEl.textContent = title;
    if (summaryEl) summaryEl.textContent = summary;
  }

  function handleGameEnd(payload) {
    state.activeGame = payload.game;
    state.lastGameEnd = payload;
    if (payload.game === 'checkers' && window.CheckersGame) {
      window.CheckersGame.setAwaitingModal(true);
    }
    renderGameOverModal(payload);
    showModal('game-over-modal');
  }

  // 語言切換按鈕
  document.getElementById('lobby-lang-btn')?.addEventListener('click', () => {
    setLang(currentLang === 'zh' ? 'en' : 'zh');
  });

  window.AppI18n.onChange(() => {
    refreshCheckersSetupTexts();
    refreshBanqiSetupTexts();
    if (state.lastGameEnd) {
      renderGameOverModal(state.lastGameEnd);
    }
  });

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

  document.getElementById('bq-open-help-btn')?.addEventListener('click', () => {
    setTimeout(syncBanqiModalRotation, 0);
  });
  document.getElementById('bq-close-help-btn')?.addEventListener('click', () => {
    setTimeout(syncBanqiModalRotation, 0);
  });
  window.addEventListener('resize', syncBanqiModalRotation);

  window.CheckersGame?.setOnGameEnd(handleGameEnd);
  window.BanqiGame?.setOnGameEnd(handleGameEnd);

  applyDomTranslations();
  window.dispatchEvent(new CustomEvent('app:langchange', { detail: { lang: currentLang } }));
})();
