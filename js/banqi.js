(() => {
  const BOARD_ROWS = 4;
  const BOARD_COLS = 8;

  const initialPieces = [
    { type: '帥', color: 'red', rank: 7 },
    { type: '仕', color: 'red', rank: 6 }, { type: '仕', color: 'red', rank: 6 },
    { type: '相', color: 'red', rank: 5 }, { type: '相', color: 'red', rank: 5 },
    { type: '車', color: 'red', rank: 4 }, { type: '車', color: 'red', rank: 4 },
    { type: '馬', color: 'red', rank: 3 }, { type: '馬', color: 'red', rank: 3 },
    { type: '炮', color: 'red', rank: 2 }, { type: '炮', color: 'red', rank: 2 },
    { type: '兵', color: 'red', rank: 1 }, { type: '兵', color: 'red', rank: 1 }, { type: '兵', color: 'red', rank: 1 }, { type: '兵', color: 'red', rank: 1 }, { type: '兵', color: 'red', rank: 1 },
    { type: '將', color: 'black', rank: 7 },
    { type: '士', color: 'black', rank: 6 }, { type: '士', color: 'black', rank: 6 },
    { type: '象', color: 'black', rank: 5 }, { type: '象', color: 'black', rank: 5 },
    { type: '車', color: 'black', rank: 4 }, { type: '車', color: 'black', rank: 4 },
    { type: '馬', color: 'black', rank: 3 }, { type: '馬', color: 'black', rank: 3 },
    { type: '包', color: 'black', rank: 2 }, { type: '包', color: 'black', rank: 2 },
    { type: '卒', color: 'black', rank: 1 }, { type: '卒', color: 'black', rank: 1 }, { type: '卒', color: 'black', rank: 1 }, { type: '卒', color: 'black', rank: 1 }, { type: '卒', color: 'black', rank: 1 },
  ];

  let currentRules = {
    consecutive: false,
    darkCapture: false,
    showCaptured: true,
  };
  let onGameEndCallback = null;

  let capturedByRed = [];
  let capturedByBlack = [];
  let boardState = [];
  let turn = null;
  let selectedCell = null;
  let gameOver = false;
  let isConsecutiveCapturing = false;
  let flippingCell = null;
  let isResolvingDarkCapture = false;
  let noticeMessage = '';
  let lastClickTime = 0;

  function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.map(p => ({ ...p, revealed: false }));
  }

  function renderActiveRulesBadge() {
    const badgeEl = document.getElementById('bq-active-rules');
    if (!badgeEl) return;
    const tags = [];
    tags.push(`連吃：${currentRules.consecutive ? '開' : '關'}`);
    tags.push(`暗吃：${currentRules.darkCapture ? '開' : '關'}`);
    tags.push(`顯示吃子：${currentRules.showCaptured ? '開' : '關'}`);
    badgeEl.textContent = `目前規則｜${tags.join(' ／ ')}`;
  }

  function applyCapturedVisibility() {
    const rowEl = document.getElementById('bq-graveyard-row');
    if (!rowEl) return;
    rowEl.classList.toggle('hidden', !currentRules.showCaptured);
  }

  function updateBoardTurnBorder() {
    const boardEl = document.getElementById('bq-board');
    if (!boardEl) return;
    boardEl.classList.remove('turn-red', 'turn-black');
    if (gameOver || !turn) return;
    boardEl.classList.add(turn === 'red' ? 'turn-red' : 'turn-black');
  }

  function updateStatusUI() {
    const statusEl = document.getElementById('bq-status-bar');
    updateBoardTurnBorder();
    if (!statusEl || gameOver) return;

    if (isResolvingDarkCapture) {
      statusEl.innerHTML = '暗吃翻開中，判定勝負...';
      statusEl.style.color = '#8c5a32';
      return;
    }

    const prefix = noticeMessage
      ? `<span class="bq-notice-tag">${noticeMessage}</span> `
      : '';

    if (turn === null) {
      statusEl.innerHTML = `${prefix}請翻開第一顆棋子決定陣營`;
      statusEl.style.color = '#2c241b';
    } else if (turn === 'red') {
      statusEl.innerHTML = isConsecutiveCapturing
        ? `${prefix}輪到玩家：<span style="color: #c91f16;">紅方（連吃中！點亮框目標繼續吃，或點自己結束回合）</span>`
        : `${prefix}輪到玩家：<span style="color: #c91f16;">紅方</span>`;
    } else {
      statusEl.innerHTML = isConsecutiveCapturing
        ? `${prefix}輪到玩家：<span style="color: #1c1c1c;">黑方（連吃中！點亮框目標繼續吃，或點自己結束回合）</span>`
        : `${prefix}輪到玩家：<span style="color: #1c1c1c;">黑方</span>`;
    }
  }

  function renderCapturedPieces() {
    if (!currentRules.showCaptured) return;
    const redCapturedEl = document.querySelector('#bq-red-captured .bq-captured-pieces');
    const blackCapturedEl = document.querySelector('#bq-black-captured .bq-captured-pieces');
    if (!redCapturedEl || !blackCapturedEl) return;

    redCapturedEl.innerHTML = '';
    blackCapturedEl.innerHTML = '';

    capturedByRed.forEach(piece => {
      const span = document.createElement('div');
      span.className = `bq-captured-piece ${piece.color}`;
      span.innerText = piece.type;
      redCapturedEl.appendChild(span);
    });

    capturedByBlack.forEach(piece => {
      const span = document.createElement('div');
      span.className = `bq-captured-piece ${piece.color}`;
      span.innerText = piece.type;
      blackCapturedEl.appendChild(span);
    });
  }

  function renderBoard() {
    const boardEl = document.getElementById('bq-board');
    if (!boardEl) return;
    boardEl.innerHTML = '';
    updateBoardTurnBorder();

    const canHighlight = !gameOver && !isResolvingDarkCapture && selectedCell !== null;

    boardState.forEach((piece, index) => {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'bq-cell';

      if (piece === null) {
        cell.classList.add('empty');
        cell.innerText = '';
        cell.setAttribute('aria-label', '空格');
      } else if (!piece.revealed) {
        cell.classList.add('covered');
        cell.innerText = '';
        cell.setAttribute('aria-label', '未翻開的棋子');
      } else {
        cell.classList.add('revealed', piece.color);
        cell.innerText = piece.type;
        cell.setAttribute('aria-label', `${piece.color === 'red' ? '紅方' : '黑方'}${piece.type}`);
      }

      if (selectedCell === index) {
        cell.classList.add('selected');
      } else if (canHighlight) {
        if (piece === null && !isConsecutiveCapturing && canMoveOrCapture(selectedCell, index)) {
          cell.classList.add('target-move');
        } else if (
          piece !== null &&
          piece.revealed &&
          canMoveOrCapture(selectedCell, index)
        ) {
          cell.classList.add('target-capture');
        } else if (
          currentRules.darkCapture &&
          piece !== null &&
          !piece.revealed &&
          canDarkCapture(selectedCell, index)
        ) {
          cell.classList.add('target-dark-capture');
        }
      }

      if (flippingCell === index) {
        cell.classList.add('dark-flipping');
      }

      if (gameOver) {
        cell.disabled = true;
      }

      cell.addEventListener('click', () => handleCellClick(index));
      boardEl.appendChild(cell);
    });

    renderCapturedPieces();
  }

  function countObstaclesBetween(fromIndex, toIndex) {
    const r1 = Math.floor(fromIndex / BOARD_COLS), c1 = fromIndex % BOARD_COLS;
    const r2 = Math.floor(toIndex / BOARD_COLS), c2 = toIndex % BOARD_COLS;
    if (r1 !== r2 && c1 !== c2) return -1;

    let count = 0;
    if (r1 === r2) {
      const minC = Math.min(c1, c2);
      const maxC = Math.max(c1, c2);
      for (let c = minC + 1; c < maxC; c++) {
        if (boardState[r1 * BOARD_COLS + c] !== null) count++;
      }
    } else {
      const minR = Math.min(r1, r2);
      const maxR = Math.max(r1, r2);
      for (let r = minR + 1; r < maxR; r++) {
        if (boardState[r * BOARD_COLS + c1] !== null) count++;
      }
    }
    return count;
  }

  function canDarkCapture(fromIndex, toIndex) {
    const attacker = boardState[fromIndex];
    const defender = boardState[toIndex];
    if (!attacker || !defender || defender.revealed) return false;

    const r1 = Math.floor(fromIndex / BOARD_COLS), c1 = fromIndex % BOARD_COLS;
    const r2 = Math.floor(toIndex / BOARD_COLS), c2 = toIndex % BOARD_COLS;
    const dist = Math.abs(r1 - r2) + Math.abs(c1 - c2);

    if (attacker.type === '炮' || attacker.type === '包') {
      return countObstaclesBetween(fromIndex, toIndex) === 1;
    }
    return dist === 1;
  }

  function canAnyDarkCaptureFrom(index) {
    for (let i = 0; i < boardState.length; i++) {
      if (i !== index && canDarkCapture(index, i)) {
        return true;
      }
    }
    return false;
  }

  function canMoveOrCapture(fromIndex, toIndex) {
    const attacker = boardState[fromIndex];
    const defender = boardState[toIndex];
    if (!attacker) return false;

    const r1 = Math.floor(fromIndex / BOARD_COLS), c1 = fromIndex % BOARD_COLS;
    const r2 = Math.floor(toIndex / BOARD_COLS), c2 = toIndex % BOARD_COLS;
    const dist = Math.abs(r1 - r2) + Math.abs(c1 - c2);

    if (defender === null) {
      if (isConsecutiveCapturing) return false;
      return dist === 1;
    }

    if (!defender.revealed || attacker.color === defender.color) {
      return false;
    }

    if (attacker.type === '炮' || attacker.type === '包') {
      return countObstaclesBetween(fromIndex, toIndex) === 1;
    }

    if (dist !== 1) return false;
    if (attacker.rank === 1 && defender.rank === 7) return true;
    if (attacker.rank === 7 && defender.rank === 1) return false;

    return attacker.rank >= defender.rank;
  }

  function canAnyCaptureFrom(index) {
    for (let i = 0; i < boardState.length; i++) {
      if (i !== index && canMoveOrCapture(index, i)) {
        const defender = boardState[i];
        if (defender !== null && defender.revealed && defender.color !== boardState[index].color) {
          return true;
        }
      }
    }
    return false;
  }

  function switchTurn() {
    turn = turn === 'red' ? 'black' : 'red';
  }

  function checkWinCondition() {
    let redCount = 0;
    let blackCount = 0;

    boardState.forEach(p => {
      if (p !== null) {
        if (p.color === 'red') redCount++;
        if (p.color === 'black') blackCount++;
      }
    });

    const statusEl = document.getElementById('bq-status-bar');
    if (redCount === 0) {
      gameOver = true;
      if (statusEl) statusEl.innerHTML = '遊戲結束：<span style="color: #1c1c1c;">黑方獲勝！</span>';
      if (typeof onGameEndCallback === 'function') {
        onGameEndCallback({
          game: 'banqi',
          title: '黑方獲勝！',
          summary: '紅方棋子已全數被吃光，黑方取得勝利。',
        });
      }
      return true;
    }
    if (blackCount === 0) {
      gameOver = true;
      if (statusEl) statusEl.innerHTML = '遊戲結束：<span style="color: #c91f16;">紅方獲勝！</span>';
      if (typeof onGameEndCallback === 'function') {
        onGameEndCallback({
          game: 'banqi',
          title: '紅方獲勝！',
          summary: '黑方棋子已全數被吃光，紅方取得勝利。',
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

    // 二次驗證：砲／包必須剛好隔 1 顆棋子
    if ((attacker.type === '炮' || attacker.type === '包') && countObstaclesBetween(fromIndex, toIndex) !== 1) {
      return;
    }

    noticeMessage = '';
    isResolvingDarkCapture = true;
    flippingCell = toIndex;
    target.revealed = true;
    updateStatusUI();
    renderBoard();

    setTimeout(() => {
      flippingCell = null;

      if (target.color === attacker.color) {
        noticeMessage = `暗吃失誤！翻到己方「${target.type}」，暴露位置並換手。`;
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
      else if (attacker.type === '炮' || attacker.type === '包') {
        canBeat = countObstaclesBetween(fromIndex, toIndex) === 1;
      } else {
        canBeat = attacker.rank >= target.rank;
      }

      if (canBeat) {
        noticeMessage = `暗吃成功！「${attacker.type}」吃掉「${target.type}」。`;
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

        if (
          currentRules.consecutive &&
          (canAnyCaptureFrom(toIndex) || (currentRules.darkCapture && canAnyDarkCaptureFrom(toIndex)))
        ) {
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
        noticeMessage = `暗吃失敗！「${attacker.type}」吃不動「${target.type}」，換手。`;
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

      noticeMessage = '';
      targetPiece.revealed = true;
      if (turn === null) {
        turn = targetPiece.color === 'red' ? 'black' : 'red';
      } else {
        switchTurn();
      }
      selectedCell = null;
      updateStatusUI();
      renderBoard();
      return;
    }

    if (targetPiece !== null && targetPiece.revealed && targetPiece.color === turn) {
      noticeMessage = '';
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

      noticeMessage = '';
      if (isCapture) {
        if (attacker.color === 'red') capturedByRed.push(defender);
        else capturedByBlack.push(defender);
      }

      boardState[index] = attacker;
      boardState[selectedCell] = null;

      if (checkWinCondition()) {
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

  function startNewGame(rules) {
    currentRules = {
      consecutive: Boolean(rules.consecutive),
      darkCapture: Boolean(rules.darkCapture),
      showCaptured: rules.showCaptured !== false,
    };

    boardState = shuffle(initialPieces);
    turn = null;
    selectedCell = null;
    gameOver = false;
    isConsecutiveCapturing = false;
    flippingCell = null;
    isResolvingDarkCapture = false;
    noticeMessage = '';
    capturedByRed = [];
    capturedByBlack = [];

    renderActiveRulesBadge();
    applyCapturedVisibility();
    updateStatusUI();
    renderBoard();
  }

  window.BanqiGame = {
    startNewGame,
    setOnGameEnd(fn) {
      onGameEndCallback = fn;
    },
  };
})();
