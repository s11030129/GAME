(() => {
  const BOARD_ROWS = 4;
  const BOARD_COLS = 8;
  const MAX_DRAW_MOVES = 60;
  const MOBILE_BREAKPOINT_QUERY = '(max-width: 768px)';

  const initialPieces = [
    // 黑方（黑子）
    { type: '將', color: 'black', rank: 7 },
    { type: '士', color: 'black', rank: 6 }, { type: '士', color: 'black', rank: 6 },
    { type: '象', color: 'black', rank: 5 }, { type: '象', color: 'black', rank: 5 },
    { type: '車', color: 'black', rank: 4 }, { type: '車', color: 'black', rank: 4 },
    { type: '馬', color: 'black', rank: 3 }, { type: '馬', color: 'black', rank: 3 },
    { type: '包', color: 'black', rank: 2 }, { type: '包', color: 'black', rank: 2 },
    { type: '卒', color: 'black', rank: 1 }, { type: '卒', color: 'black', rank: 1 },
    { type: '卒', color: 'black', rank: 1 }, { type: '卒', color: 'black', rank: 1 },
    { type: '卒', color: 'black', rank: 1 },
    // 紅方（紅子）
    { type: '帥', color: 'red', rank: 7 },
    { type: '仕', color: 'red', rank: 6 }, { type: '仕', color: 'red', rank: 6 },
    { type: '相', color: 'red', rank: 5 }, { type: '相', color: 'red', rank: 5 },
    { type: '俥', color: 'red', rank: 4 }, { type: '俥', color: 'red', rank: 4 },
    { type: '傌', color: 'red', rank: 3 }, { type: '傌', color: 'red', rank: 3 },
    { type: '炮', color: 'red', rank: 2 }, { type: '炮', color: 'red', rank: 2 },
    { type: '兵', color: 'red', rank: 1 }, { type: '兵', color: 'red', rank: 1 },
    { type: '兵', color: 'red', rank: 1 }, { type: '兵', color: 'red', rank: 1 },
    { type: '兵', color: 'red', rank: 1 }
  ];

  function t(key, params = null) {
    if (window.AppI18n?.t) return window.AppI18n.t(key, params);
    return key;
  }

  let currentRules = {
    consecutive: false,
    darkCapture: false,
    showCaptured: true,
    showDrawCounter: true
  };
  let onGameEndCallback = null;

  let viewMode = localStorage.getItem('bq_view_mode') || 'auto';
  if (!['auto', 'mobile', 'desktop'].includes(viewMode)) {
    viewMode = 'auto';
  }

  let capturedByRed = [];
  let capturedByBlack = [];
  let boardState = [];
  let turn = null;
  let selectedCell = null;
  let gameOver = false;
  let endStateKind = null;
  let isConsecutiveCapturing = false;
  let flippingCell = null;
  let isResolvingDarkCapture = false;
  let drawMoveCount = 0;
  let lastClickTime = 0;

  let drawerRefs = null;
  let suppressNextDrawerClick = false;

  function hasAnyRevealedPiece() {
    if (turn !== null) return true;
    return boardState.some((piece) => piece !== null && piece.revealed);
  }

  function isNarrowViewport() {
    if (window.matchMedia && window.matchMedia(MOBILE_BREAKPOINT_QUERY).matches) return true;
    return (window.innerWidth || document.documentElement.clientWidth || 1024) <= 768;
  }

  function isMobileFocusActive() {
    if (viewMode === 'mobile') return true;
    if (viewMode === 'desktop') return false;
    return isNarrowViewport();
  }

  function updateViewModeButtonUI() {
    const btn = document.getElementById('bq-toggle-view-mode-btn');
    if (!btn) return;
    if (viewMode === 'mobile') {
      btn.textContent = t('modeMobile');
      btn.classList.add('is-active-mode');
    } else if (viewMode === 'desktop') {
      btn.textContent = t('modeDesktop');
      btn.classList.remove('is-active-mode');
    } else {
      btn.textContent = t('modeAuto');
      btn.classList.remove('is-active-mode');
    }
  }

  function syncCompactStageLayout() {
    const sectionEl = document.getElementById('banqi-view');
    const panelEl = document.querySelector('#banqi-view .bq-panel');
    const stageRowEl = document.getElementById('bq-stage-row');
    if (!sectionEl || !panelEl || !stageRowEl) return;

    const mobileActive = isMobileFocusActive();
    const showCaptured = Boolean(currentRules.showCaptured);

    if (mobileActive || !showCaptured) {
      sectionEl.dataset.bqCompactStage = 'false';
      panelEl.dataset.bqCompactStage = 'false';
      stageRowEl.style.removeProperty('--bq-stage-h');
      return;
    }

    const availableW = panelEl.clientWidth || window.innerWidth || 1024;
    const gap = 16;
    const blackW = document.getElementById('bq-black-captured')?.offsetWidth || 180;
    const redW = document.getElementById('bq-red-captured')?.offsetWidth || 180;
    const minBoardW = 520;
    const needsCompact = availableW < blackW + redW + gap * 2 + minBoardW;

    sectionEl.dataset.bqCompactStage = needsCompact ? 'true' : 'false';
    panelEl.dataset.bqCompactStage = needsCompact ? 'true' : 'false';

    if (needsCompact) {
      const maxBoardByW = Math.max(280, availableW - 8);
      const maxBoardByH = Math.max(240, (window.innerHeight || 800) * 0.52) * 2;
      const stageH = Math.min(560, Math.round(Math.min(maxBoardByW, maxBoardByH) / 2));
      stageRowEl.style.setProperty('--bq-stage-h', `${stageH}px`);
    } else {
      const maxByW = Math.max(280, (availableW - blackW - redW - gap * 2) / 2);
      const maxByH = Math.max(280, (window.innerHeight || 800) * 0.72);
      const stageH = Math.min(560, Math.round(Math.min(maxByW, maxByH)));
      stageRowEl.style.setProperty('--bq-stage-h', `${stageH}px`);
    }
  }

  function bindRedArrowSwipeScroll(drawer, panelEl) {
    const dirX = 0.88;
    const dirY = -0.47;
    const invLen = 1 / Math.hypot(dirX, dirY);
    const ux = dirX * invLen;
    const uy = dirY * invLen;

    let activePointerId = null, startX = 0, startY = 0, startScrollLeft = 0, startScrollTop = 0, isDragging = false;

    const onPointerDown = (e) => {
      if (!panelEl.classList.contains('is-drawer-open')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startScrollLeft = drawer.scrollLeft;
      startScrollTop = drawer.scrollTop;
      isDragging = false;
    };

    const onPointerMove = (e) => {
      if (activePointerId !== e.pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!isDragging && Math.hypot(dx, dy) > 8) {
        isDragging = true;
        suppressNextDrawerClick = true;
        try { drawer.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (!isDragging) return;
      const projected = dx * ux + dy * uy;
      if (drawer.scrollWidth > drawer.clientWidth) drawer.scrollLeft = startScrollLeft + projected;
      if (drawer.scrollHeight > drawer.clientHeight) drawer.scrollTop = startScrollTop + projected;
      e.preventDefault();
    };

    const finishDrag = (e) => {
      if (activePointerId !== e.pointerId) return;
      if (isDragging) {
        try { drawer.releasePointerCapture(e.pointerId); } catch (_) {}
        setTimeout(() => { suppressNextDrawerClick = false; }, 60);
      }
      activePointerId = null;
      isDragging = false;
    };

    drawer.addEventListener('pointerdown', onPointerDown, { passive: true });
    drawer.addEventListener('pointermove', onPointerMove, { passive: false });
    drawer.addEventListener('pointerup', finishDrag);
    drawer.addEventListener('pointercancel', finishDrag);
    drawer.addEventListener('click', (e) => {
      if (suppressNextDrawerClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressNextDrawerClick = false;
      }
    }, true);
  }

  function ensureMobileDrawer() {
    const panelEl = document.querySelector('#banqi-view .bq-panel');
    if (!panelEl) return null;

    if (!drawerRefs) {
      const headerEl = panelEl.querySelector('.bq-top-header');
      const stageRowEl = document.getElementById('bq-stage-row');
      const topActionsEl = panelEl.querySelector('.bq-top-actions');
      const bottomActionsEl = panelEl.querySelector('.bq-actions');
      const blackEl = document.getElementById('bq-black-captured');
      const redEl = document.getElementById('bq-red-captured');

      const rotator = document.createElement('div');
      rotator.className = 'bq-mobile-rotator';

      const backdrop = document.createElement('div');
      backdrop.className = 'bq-mobile-drawer-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'bq-mobile-drawer-toggle';
      toggleBtn.setAttribute('aria-label', t('bqDrawerAria'));
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.innerHTML = '<span></span><span></span><span></span>';

      const drawer = document.createElement('div');
      drawer.className = 'bq-mobile-drawer';

      const drawerActions = document.createElement('div');
      drawerActions.className = 'bq-mobile-drawer-actions';

      const drawerGraveyards = document.createElement('div');
      drawerGraveyards.className = 'bq-mobile-drawer-graveyards';

      drawer.appendChild(drawerActions);
      drawer.appendChild(drawerGraveyards);
      bindRedArrowSwipeScroll(drawer, panelEl);

      const closeDrawer = () => {
        panelEl.classList.remove('is-drawer-open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      };

      const interceptOutsideDrawer = (e) => {
        if (!panelEl.classList.contains('is-drawer-open')) return;
        const target = e.target instanceof Element ? e.target : null;
        if (!target || target.closest('.bq-mobile-drawer') || target.closest('.bq-mobile-drawer-toggle')) return;
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
        if (e.type === 'click') closeDrawer();
      };

      rotator.addEventListener('pointerdown', interceptOutsideDrawer, true);
      rotator.addEventListener('click', interceptOutsideDrawer, true);
      rotator.addEventListener('touchend', interceptOutsideDrawer, true);

      backdrop.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeDrawer();
      });

      toggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const willOpen = !panelEl.classList.contains('is-drawer-open');
        panelEl.classList.toggle('is-drawer-open', willOpen);
        toggleBtn.setAttribute('aria-expanded', String(willOpen));
      });

      rotator.appendChild(backdrop);
      rotator.appendChild(toggleBtn);
      rotator.appendChild(drawer);
      panelEl.appendChild(rotator);

      drawerRefs = {
        panelEl, rotator, backdrop, headerEl,
        headerParent: headerEl ? headerEl.parentElement : panelEl,
        headerNextSibling: headerEl ? headerEl.nextElementSibling : null,
        stageRowEl,
        stageParent: stageRowEl ? stageRowEl.parentElement : panelEl,
        stageNextSibling: stageRowEl ? stageRowEl.nextElementSibling : null,
        toggleBtn, drawer, drawerGraveyards, drawerActions, blackEl, redEl, topActionsEl, bottomActionsEl,
        backLobbyBtn: panelEl.querySelector('.bq-back-lobby-btn'),
        rulesBtn: panelEl.querySelector('.bq-reopen-setup-btn'),
        modeBtn: document.getElementById('bq-toggle-view-mode-btn'),
        rematchBtn: panelEl.querySelector('.bq-rematch-btn'),
        closeDrawer,
        isMountedToDrawer: false
      };
    }

    drawerRefs.toggleBtn.setAttribute('aria-label', t('bqDrawerAria'));
    return drawerRefs;
  }

  function syncMobileDrawerLayout() {
    const refs = ensureMobileDrawer();
    if (!refs) return;

    const mobileActive = isMobileFocusActive();
    if (mobileActive && !refs.isMountedToDrawer) {
      if (refs.stageRowEl) refs.rotator.insertBefore(refs.stageRowEl, refs.backdrop);
      if (refs.headerEl) refs.rotator.insertBefore(refs.headerEl, refs.backdrop);

      if (refs.backLobbyBtn) { refs.backLobbyBtn.dataset.drawerOrder = '1'; refs.drawerActions.appendChild(refs.backLobbyBtn); }
      if (refs.rulesBtn) { refs.rulesBtn.dataset.drawerOrder = '2'; refs.drawerActions.appendChild(refs.rulesBtn); }
      if (refs.modeBtn) { refs.modeBtn.dataset.drawerOrder = '3'; refs.drawerActions.appendChild(refs.modeBtn); }
      if (refs.rematchBtn) { refs.rematchBtn.dataset.drawerOrder = '4'; refs.drawerActions.appendChild(refs.rematchBtn); }

      if (refs.blackEl) refs.drawerGraveyards.appendChild(refs.blackEl);
      if (refs.redEl) refs.drawerGraveyards.appendChild(refs.redEl);
      refs.isMountedToDrawer = true;
    } else if (!mobileActive && refs.isMountedToDrawer) {
      refs.closeDrawer();
      [refs.backLobbyBtn, refs.rulesBtn, refs.modeBtn, refs.rematchBtn].forEach((btn) => {
        if (btn) delete btn.dataset.drawerOrder;
      });
      if (refs.headerEl && refs.headerParent) refs.headerParent.insertBefore(refs.headerEl, refs.headerNextSibling);
      if (refs.stageRowEl && refs.stageParent) refs.stageParent.insertBefore(refs.stageRowEl, refs.stageNextSibling);

      const boardEl = document.getElementById('bq-board');
      if (refs.stageRowEl && boardEl) {
        if (refs.blackEl) refs.stageRowEl.insertBefore(refs.blackEl, boardEl);
        if (refs.redEl) refs.stageRowEl.appendChild(refs.redEl);
      }
      if (refs.topActionsEl) {
        if (refs.backLobbyBtn) refs.topActionsEl.appendChild(refs.backLobbyBtn);
        if (refs.rulesBtn) refs.topActionsEl.appendChild(refs.rulesBtn);
      }
      if (refs.bottomActionsEl) {
        if (refs.modeBtn) refs.bottomActionsEl.appendChild(refs.modeBtn);
        if (refs.rematchBtn) refs.bottomActionsEl.appendChild(refs.rematchBtn);
      }
      refs.isMountedToDrawer = false;
    }
  }

  function syncViewMode() {
    const sectionEl = document.getElementById('banqi-view');
    const panelEl = document.querySelector('#banqi-view .bq-panel');
    const mobileActive = isMobileFocusActive();

    if (sectionEl) {
      sectionEl.setAttribute('data-bq-view-mode', viewMode);
      sectionEl.dataset.mobileFocus = mobileActive ? 'true' : 'false';
    }
    if (panelEl) {
      panelEl.setAttribute('data-bq-view-mode', viewMode);
      panelEl.dataset.mobileFocus = mobileActive ? 'true' : 'false';
    }
    updateViewModeButtonUI();
    syncMobileDrawerLayout();
    syncCompactStageLayout();
  }

  function cycleViewMode() {
    if (viewMode === 'auto') viewMode = 'mobile';
    else if (viewMode === 'mobile') viewMode = 'desktop';
    else viewMode = 'auto';

    localStorage.setItem('bq_view_mode', viewMode);
    syncViewMode();
    renderBoard();
  }

  function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.map((p) => ({ ...p, revealed: false }));
  }

  function renderActiveRulesBadge() {
    const badgeEl = document.getElementById('bq-active-rules');
    if (!badgeEl) return;
    badgeEl.textContent = '';
    badgeEl.classList.add('hidden');
  }

  function applyCapturedVisibility() {
    const hideCaptured = !currentRules.showCaptured;
    const rowEl = document.getElementById('bq-graveyard-row');
    const blackEl = document.getElementById('bq-black-captured');
    const redEl = document.getElementById('bq-red-captured');
    const stageRowEl = document.getElementById('bq-stage-row');

    if (rowEl) rowEl.classList.toggle('hidden', hideCaptured);
    if (blackEl) blackEl.classList.toggle('hidden', hideCaptured);
    if (redEl) redEl.classList.toggle('hidden', hideCaptured);
    if (stageRowEl) stageRowEl.classList.toggle('is-captured-hidden', hideCaptured);
  }

  function renderTurnBadge(mode, labelText) {
    const dotClass = mode === 'red' ? 'is-red' : mode === 'black' ? 'is-black' : 'is-none';
    const badgeClass = mode === 'red' ? 'is-red' : mode === 'black' ? 'is-black' : 'is-none';
    return `
      <span class="bq-turn-badge ${badgeClass}">
        <span class="bq-turn-dot ${dotClass}"></span>
        <span class="bq-turn-label">${labelText}</span>
      </span>
    `;
  }

  function renderDrawCounter() {
    if (!currentRules.showDrawCounter) return '';
    return `<span class="bq-draw-counter">${t('bqDrawCounter', { count: drawMoveCount, max: MAX_DRAW_MOVES })}</span>`;
  }

  function updateStatusUI() {
    const statusEl = document.getElementById('bq-status-bar');
    if (!statusEl) return;

    if (gameOver) {
      if (endStateKind === 'draw') {
        statusEl.innerHTML = `${renderTurnBadge('none', t('bqDrawBadge'))}${renderDrawCounter()}`;
      } else if (endStateKind === 'win_black') {
        statusEl.innerHTML = `${renderTurnBadge('black', t('bqBlackWinBadge'))}${renderDrawCounter()}`;
      } else if (endStateKind === 'win_red') {
        statusEl.innerHTML = `${renderTurnBadge('red', t('bqRedWinBadge'))}${renderDrawCounter()}`;
      }
      return;
    }

    if (isResolvingDarkCapture) {
      const base = turn === 'red' ? t('bqRedTurn') : turn === 'black' ? t('bqBlackTurn') : t('bqWaitReveal');
      statusEl.innerHTML = `${renderTurnBadge(turn || 'none', base)}${renderDrawCounter()}`;
      return;
    }

    if (turn === null) {
      statusEl.innerHTML = `${renderTurnBadge('none', t('bqWaitReveal'))}${renderDrawCounter()}`;
    } else if (turn === 'red') {
      const label = isConsecutiveCapturing ? `${t('bqRedTurn')}${t('bqChainSuffix')}` : t('bqRedTurn');
      statusEl.innerHTML = `${renderTurnBadge('red', label)}${renderDrawCounter()}`;
    } else {
      const label = isConsecutiveCapturing ? `${t('bqBlackTurn')}${t('bqChainSuffix')}` : t('bqBlackTurn');
      statusEl.innerHTML = `${renderTurnBadge('black', label)}${renderDrawCounter()}`;
    }
  }

  function renderCapturedPieces() {
    const redCapturedEl = document.querySelector('#bq-red-captured .bq-captured-pieces');
    const blackCapturedEl = document.querySelector('#bq-black-captured .bq-captured-pieces');
    if (!redCapturedEl || !blackCapturedEl) return;

    redCapturedEl.innerHTML = '';
    blackCapturedEl.innerHTML = '';
    if (!currentRules.showCaptured) return;

    capturedByRed.forEach((piece) => {
      const span = document.createElement('div');
      span.className = `bq-captured-piece ${piece.color}`;
      span.innerText = piece.type;
      redCapturedEl.appendChild(span);
    });

    capturedByBlack.forEach((piece) => {
      const span = document.createElement('div');
      span.className = `bq-captured-piece ${piece.color}`;
      span.innerText = piece.type;
      blackCapturedEl.appendChild(span);
    });
  }

  function renderBoard() {
    syncViewMode();
    applyCapturedVisibility();

    const boardEl = document.getElementById('bq-board');
    if (!boardEl) return;
    boardEl.innerHTML = '';

    boardState.forEach((piece, index) => {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'bq-cell';

      if (piece === null) {
        cell.classList.add('empty');
        cell.setAttribute('aria-label', t('bqEmptyCell'));
      } else if (!piece.revealed) {
        cell.classList.add('covered');
        cell.setAttribute('aria-label', t('bqCoveredPiece'));
      } else {
        cell.classList.add('revealed', piece.color);
        const label = document.createElement('span');
        label.className = 'bq-piece-text';
        label.textContent = piece.type;
        cell.appendChild(label);
        const sideLabel = piece.color === 'red' ? t('bqRedSide') : t('bqBlackSide');
        cell.setAttribute('aria-label', `${sideLabel}${piece.type}`);
      }

      if (selectedCell === index) cell.classList.add('selected');
      if (flippingCell === index) cell.classList.add('dark-flipping');
      if (gameOver) cell.disabled = true;

      cell.addEventListener('click', () => handleCellClick(index));
      boardEl.appendChild(cell);
    });

    renderCapturedPieces();
  }

  function countObstaclesBetween(fromIndex, toIndex) {
    const r1 = Math.floor(fromIndex / BOARD_COLS);
    const c1 = fromIndex % BOARD_COLS;
    const r2 = Math.floor(toIndex / BOARD_COLS);
    const c2 = toIndex % BOARD_COLS;
    if (r1 !== r2 && c1 !== c2) return -1;

    let count = 0;
    if (r1 === r2) {
      for (let c = Math.min(c1, c2) + 1; c < Math.max(c1, c2); c++) {
        if (boardState[r1 * BOARD_COLS + c] !== null) count++;
      }
    } else {
      for (let r = Math.min(r1, r2) + 1; r < Math.max(r1, r2); r++) {
        if (boardState[r * BOARD_COLS + c1] !== null) count++;
      }
    }
    return count;
  }

  function isCannonPiece(piece) {
    return piece && (piece.type === '炮' || piece.type === '包');
  }

  function canDarkCapture(fromIndex, toIndex) {
    const attacker = boardState[fromIndex];
    const defender = boardState[toIndex];
    if (!attacker || !defender || defender.revealed) return false;
    const dist = Math.abs(Math.floor(fromIndex / BOARD_COLS) - Math.floor(toIndex / BOARD_COLS))
      + Math.abs((fromIndex % BOARD_COLS) - (toIndex % BOARD_COLS));
    if (isCannonPiece(attacker)) return countObstaclesBetween(fromIndex, toIndex) === 1;
    return dist === 1;
  }

  function canAnyDarkCaptureFrom(index) {
    for (let i = 0; i < boardState.length; i++) {
      if (i !== index && canDarkCapture(index, i)) return true;
    }
    return false;
  }

  function canMoveOrCapture(fromIndex, toIndex) {
    const attacker = boardState[fromIndex];
    const defender = boardState[toIndex];
    if (!attacker) return false;
    const dist = Math.abs(Math.floor(fromIndex / BOARD_COLS) - Math.floor(toIndex / BOARD_COLS))
      + Math.abs((fromIndex % BOARD_COLS) - (toIndex % BOARD_COLS));

    if (defender === null) {
      if (isConsecutiveCapturing) return false;
      return dist === 1;
    }
    if (!defender.revealed || attacker.color === defender.color) return false;
    if (isCannonPiece(attacker)) return countObstaclesBetween(fromIndex, toIndex) === 1;
    if (dist !== 1) return false;
    if (attacker.rank === 1 && defender.rank === 7) return true;
    if (attacker.rank === 7 && defender.rank === 1) return false;
    return attacker.rank >= defender.rank;
  }

  function canAnyCaptureFrom(index) {
    for (let i = 0; i < boardState.length; i++) {
      if (i !== index && canMoveOrCapture(index, i)) {
        const defender = boardState[i];
        if (defender !== null && defender.revealed && defender.color !== boardState[index].color) return true;
      }
    }
    return false;
  }

  function switchTurn() {
    turn = turn === 'red' ? 'black' : 'red';
  }

  function checkDrawCondition() {
    if (drawMoveCount < MAX_DRAW_MOVES) return false;
    gameOver = true;
    endStateKind = 'draw';
    updateStatusUI();
    if (typeof onGameEndCallback === 'function') {
      onGameEndCallback({
        game: 'banqi',
        kind: 'draw',
        maxDrawMoves: MAX_DRAW_MOVES,
        title: t('bqDrawTitle'),
        summary: t('bqDrawSummary', { max: MAX_DRAW_MOVES })
      });
    }
    return true;
  }

  function checkWinCondition() {
    let redCount = 0, blackCount = 0;
    boardState.forEach((p) => {
      if (p !== null) {
        if (p.color === 'red') redCount++;
        if (p.color === 'black') blackCount++;
      }
    });

    if (redCount === 0) {
      gameOver = true;
      endStateKind = 'win_black';
      updateStatusUI();
      if (typeof onGameEndCallback === 'function') {
        onGameEndCallback({
          game: 'banqi',
          kind: 'win_black',
          title: t('bqBlackWinTitle'),
          summary: t('bqBlackWinSummary')
        });
      }
      return true;
    }
    if (blackCount === 0) {
      gameOver = true;
      endStateKind = 'win_red';
      updateStatusUI();
      if (typeof onGameEndCallback === 'function') {
        onGameEndCallback({
          game: 'banqi',
          kind: 'win_red',
          title: t('bqRedWinTitle'),
          summary: t('bqRedWinSummary')
        });
      }
      return true;
    }
    return false;
  }

  function executeDarkCapture(fromIndex, toIndex) {
    const attacker = boardState[fromIndex];
    const target = boardState[toIndex];
    if (!attacker || !target || target.revealed) return;
    if (isCannonPiece(attacker) && countObstaclesBetween(fromIndex, toIndex) !== 1) return;

    drawMoveCount = 0;
    isResolvingDarkCapture = true;
    flippingCell = toIndex;
    target.revealed = true;
    updateStatusUI();
    renderBoard();

    setTimeout(() => {
      flippingCell = null;

      if (target.color === attacker.color) {
        selectedCell = null;
        isConsecutiveCapturing = false;
        isResolvingDarkCapture = false;
        switchTurn();
        updateStatusUI();
        renderBoard();
        return;
      }

      let canBeat = false;
      if (attacker.rank === 1 && target.rank === 7) canBeat = true;
      else if (attacker.rank === 7 && target.rank === 1) canBeat = false;
      else if (isCannonPiece(attacker)) canBeat = countObstaclesBetween(fromIndex, toIndex) === 1;
      else canBeat = attacker.rank >= target.rank;

      if (canBeat) {
        if (attacker.color === 'red') capturedByRed.push(target);
        else capturedByBlack.push(target);

        boardState[toIndex] = attacker;
        boardState[fromIndex] = null;
        isResolvingDarkCapture = false;

        if (checkWinCondition()) {
          selectedCell = null;
          renderBoard();
          return;
        }

        if (currentRules.consecutive && (canAnyCaptureFrom(toIndex) || (currentRules.darkCapture && canAnyDarkCaptureFrom(toIndex)))) {
          isConsecutiveCapturing = true;
          selectedCell = toIndex;
          updateStatusUI();
          renderBoard();
          return;
        }

        isConsecutiveCapturing = false;
        selectedCell = null;
        switchTurn();
        updateStatusUI();
      } else {
        selectedCell = null;
        isConsecutiveCapturing = false;
        isResolvingDarkCapture = false;
        if (!checkWinCondition()) {
          switchTurn();
          updateStatusUI();
        }
      }
      renderBoard();
    }, 450);
  }

  function handleCellClick(index) {
    if (gameOver || isResolvingDarkCapture) return;
    if (drawerRefs?.panelEl?.classList.contains('is-drawer-open')) {
      drawerRefs.closeDrawer();
      return;
    }

    const now = Date.now();
    if (now - lastClickTime < 180) return;
    lastClickTime = now;

    const targetPiece = boardState[index];

    if (targetPiece !== null && !targetPiece.revealed) {
      if (currentRules.darkCapture && selectedCell !== null && canDarkCapture(selectedCell, index)) {
        executeDarkCapture(selectedCell, index);
        return;
      }
      if (isConsecutiveCapturing) return;

      drawMoveCount = 0;
      targetPiece.revealed = true;
      if (turn === null) turn = targetPiece.color === 'red' ? 'black' : 'red';
      else switchTurn();
      selectedCell = null;
      updateStatusUI();
      renderBoard();
      return;
    }

    if (targetPiece !== null && targetPiece.revealed && targetPiece.color === turn) {
      if (selectedCell === index) {
        if (isConsecutiveCapturing) {
          selectedCell = null;
          isConsecutiveCapturing = false;
          switchTurn();
        } else {
          selectedCell = null;
        }
      } else {
        if (isConsecutiveCapturing) return;
        selectedCell = index;
      }
      updateStatusUI();
      renderBoard();
      return;
    }

    if (selectedCell !== null && canMoveOrCapture(selectedCell, index)) {
      const attacker = boardState[selectedCell];
      const defender = boardState[index];
      const isCapture = defender !== null;

      if (isConsecutiveCapturing && !isCapture) return;

      if (isCapture) {
        drawMoveCount = 0;
        if (attacker.color === 'red') capturedByRed.push(defender);
        else capturedByBlack.push(defender);
      } else {
        drawMoveCount += 1;
      }

      boardState[index] = attacker;
      boardState[selectedCell] = null;

      if (checkWinCondition() || checkDrawCondition()) {
        selectedCell = null;
        renderBoard();
        return;
      }

      if (currentRules.consecutive && isCapture) {
        if (canAnyCaptureFrom(index) || (currentRules.darkCapture && canAnyDarkCaptureFrom(index))) {
          isConsecutiveCapturing = true;
          selectedCell = index;
          updateStatusUI();
          renderBoard();
          return;
        }
      }

      isConsecutiveCapturing = false;
      selectedCell = null;
      switchTurn();
      updateStatusUI();
      renderBoard();
    }
  }

  function updateDisplayRules(partial = {}) {
    if (typeof partial.showCaptured === 'boolean') currentRules.showCaptured = partial.showCaptured;
    if (typeof partial.showDrawCounter === 'boolean') currentRules.showDrawCounter = partial.showDrawCounter;
    if (!hasAnyRevealedPiece()) {
      if (typeof partial.consecutive === 'boolean') currentRules.consecutive = partial.consecutive;
      if (typeof partial.darkCapture === 'boolean') currentRules.darkCapture = partial.darkCapture;
    }
    applyCapturedVisibility();
    updateStatusUI();
    renderBoard();
  }

  function startNewGame(rules = {}) {
    currentRules = {
      consecutive: Boolean(rules.consecutive),
      darkCapture: Boolean(rules.darkCapture),
      showCaptured: rules.showCaptured !== false,
      showDrawCounter: rules.showDrawCounter !== false
    };

    boardState = shuffle(initialPieces);
    turn = null;
    selectedCell = null;
    gameOver = false;
    endStateKind = null;
    isConsecutiveCapturing = false;
    flippingCell = null;
    isResolvingDarkCapture = false;
    drawMoveCount = 0;
    capturedByRed = [];
    capturedByBlack = [];

    drawerRefs?.closeDrawer?.();
    syncViewMode();
    renderActiveRulesBadge();
    applyCapturedVisibility();
    updateStatusUI();
    renderBoard();
  }

  syncViewMode();
  applyCapturedVisibility();

  document.getElementById('bq-toggle-view-mode-btn')?.addEventListener('click', cycleViewMode);

  window.addEventListener('app:langchange', () => {
    updateStatusUI();
    renderBoard();
  });

  window.addEventListener('resize', () => {
    syncViewMode();
  });

  if (window.matchMedia) {
    const mq = window.matchMedia(MOBILE_BREAKPOINT_QUERY);
    const onMediaChange = () => {
      if (viewMode === 'auto') syncViewMode();
    };
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onMediaChange);
    else if (typeof mq.addListener === 'function') mq.addListener(onMediaChange);
  }

  window.BanqiGame = {
    startNewGame,
    start: startNewGame,
    restart: () => startNewGame(currentRules),
    updateDisplayRules,
    hasAnyRevealedPiece,
    setOnGameEnd(fn) {
      onGameEndCallback = fn;
    }
  };
})();
