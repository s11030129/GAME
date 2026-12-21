(() => {
  const ROWS = 4;
  const COLS = 8;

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
    // 紅方（紅子）— 同步規則文字為「俥／傌」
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

  let rules = {
    consecutive: false,
    darkCapture: false,
    showCaptured: true
  };

  let board = [];
  let currentTurn = null; // null | 'red' | 'black'
  let selected = null;    // { r, c } | null
  let isConsecutiveLock = false;
  let capturedByRed = [];
  let capturedByBlack = [];
  let gameOver = false;
  let noticeText = '';
  let isAnimating = false;

  const boardEl = document.getElementById('bq-board');
  const statusBarEl = document.getElementById('bq-status-bar');
  const activeRulesEl = document.getElementById('bq-active-rules');
  const graveyardRowEl = document.getElementById('bq-graveyard-row');
  const redCapturedEl = document.querySelector('#bq-red-captured .bq-captured-pieces');
  const blackCapturedEl = document.querySelector('#bq-black-captured .bq-captured-pieces');

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function inBounds(r, c) {
    return r >= 0 && r < ROWS && c >= 0 && c < COLS;
  }

  function isCannon(piece) {
    return piece && piece.rank === 2;
  }

  function canCapture(attacker, target) {
    if (!attacker || !target || attacker.color === target.color) return false;
    // 包／炮在隔子條件成立時不受大小限制
    if (isCannon(attacker)) return true;
    // 卒／兵只可吃將／帥；將／帥不可吃卒／兵
    if (attacker.rank === 1) return target.rank === 7;
    if (attacker.rank === 7 && target.rank === 1) return false;
    return attacker.rank >= target.rank;
  }

  function countPiecesBetween(r1, c1, r2, c2) {
    if (r1 !== r2 && c1 !== c2) return -1;
    let count = 0;
    if (r1 === r2) {
      const step = c2 > c1 ? 1 : -1;
      for (let c = c1 + step; c !== c2; c += step) {
        if (board[r1][c]) count++;
      }
    } else {
      const step = r2 > r1 ? 1 : -1;
      for (let r = r1 + step; r !== r2; r += step) {
        if (board[r][c1]) count++;
      }
    }
    return count;
  }

  function isLegalMove(r1, c1, r2, c2) {
    if (!inBounds(r1, c1) || !inBounds(r2, c2)) return false;
    if (r1 === r2 && c1 === c2) return false;

    const attacker = board[r1][c1];
    if (!attacker || !attacker.revealed) return false;

    const target = board[r2][c2];
    const dist = Math.abs(r1 - r2) + Math.abs(c1 - c2);

    // 連吃鎖定中：不能平移，只能吃子
    if (!target) {
      return !isConsecutiveLock && dist === 1;
    }

    // 目標未翻開時，只有開啟暗吃才能攻擊
    if (!target.revealed && !rules.darkCapture) return false;

    // 目標已翻開時，不能攻擊己方棋子
    if (target.revealed && target.color === attacker.color) return false;

    if (isCannon(attacker)) {
      if (countPiecesBetween(r1, c1, r2, c2) !== 1) return false;
      return true;
    }

    if (dist !== 1) return false;
    if (target.revealed) {
      return canCapture(attacker, target);
    }
    // 暗吃未翻開棋子時，先允許發動攻擊，再於執行階段判定結果
    return true;
  }

  function getCapturableTargets(r, c) {
    const targets = [];
    const piece = board[r][c];
    if (!piece || !piece.revealed) return targets;

    for (let tr = 0; tr < ROWS; tr++) {
      for (let tc = 0; tc < COLS; tc++) {
        if (!board[tr][tc]) continue;
        if (isLegalMove(r, c, tr, tc)) {
          targets.push({ r: tr, c: tc });
        }
      }
    }
    return targets;
  }

  function recordCapture(attackerColor, capturedPiece) {
    if (attackerColor === 'red') {
      capturedByRed.push(capturedPiece);
    } else {
      capturedByBlack.push(capturedPiece);
    }
  }

  function checkGameOver() {
    let redCount = 0;
    let blackCount = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = board[r][c];
        if (!p) continue;
        if (p.color === 'red') redCount++;
        else blackCount++;
      }
    }

    if (redCount === 0 || blackCount === 0) {
      gameOver = true;
      selected = null;
      isConsecutiveLock = false;
      const winner = redCount === 0 ? '黑方' : '紅方';
      noticeText = `${winner}獲勝！`;
      render();
      if (typeof window.showGameOverModal === 'function') {
        window.showGameOverModal('對局結束', `${winner}已吃光對方所有棋子，獲得勝利！`);
      }
      return true;
    }
    return false;
  }

  function endTurn() {
    selected = null;
    isConsecutiveLock = false;
    currentTurn = currentTurn === 'red' ? 'black' : 'red';
  }

  function handleCellClick(r, c) {
    if (gameOver || isAnimating) return;

    const clicked = board[r][c];
    noticeText = '';

    // 連吃鎖定中：點同一顆可放棄連吃結束回合，或攻擊其他可吃目標
    if (isConsecutiveLock && selected) {
      if (selected.r === r && selected.c === c) {
        endTurn();
        render();
        return;
      }
      if (clicked && isLegalMove(selected.r, selected.c, r, c)) {
        executeAttack(selected.r, selected.c, r, c);
      } else {
        noticeText = '連吃中：請選擇可吃的目標，或再點一次該棋子結束回合';
        render();
      }
      return;
    }

    // 點擊未翻開的棋子
    if (clicked && !clicked.revealed) {
      // 若已選取己方棋子且開啟暗吃，可發動暗吃
      if (selected && rules.darkCapture && isLegalMove(selected.r, selected.c, r, c)) {
        executeAttack(selected.r, selected.c, r, c);
        return;
      }
      // 否則為翻棋
      clicked.revealed = true;
      if (currentTurn === null) {
        currentTurn = clicked.color === 'red' ? 'black' : 'red';
        noticeText = `首翻為${clicked.color === 'red' ? '紅方' : '黑方'}，由${currentTurn === 'red' ? '紅方' : '黑方'}先攻`;
      } else {
        endTurn();
      }
      render();
      return;
    }

    // 尚未決定陣營前不能移動或吃子
    if (currentTurn === null) {
      noticeText = '請先翻開一顆暗棋以決定陣營';
      render();
      return;
    }

    // 點擊己方已翻開棋子：選取或取消選取
    if (clicked && clicked.revealed && clicked.color === currentTurn) {
      if (selected && selected.r === r && selected.c === c) {
        selected = null;
      } else {
        selected = { r, c };
      }
      render();
      return;
    }

    // 已選取棋子，點擊空格（平移）或敵方已翻開棋子（吃子）
    if (selected) {
      if (!clicked && isLegalMove(selected.r, selected.c, r, c)) {
        board[r][c] = board[selected.r][selected.c];
        board[selected.r][selected.c] = null;
        endTurn();
        render();
        return;
      }
      if (clicked && clicked.revealed && isLegalMove(selected.r, selected.c, r, c)) {
        executeAttack(selected.r, selected.c, r, c);
        return;
      }
    }
  }

  function executeAttack(r1, c1, r2, c2) {
    const attacker = board[r1][c1];
    const target = board[r2][c2];
    if (!attacker || !target) return;

    // 暗吃未翻開棋子
    if (!target.revealed) {
      target.revealed = true;
      const isSuccess = target.color !== attacker.color && canCapture(attacker, target);
      if (isSuccess) {
        board[r2][c2] = attacker;
        board[r1][c1] = null;
        recordCapture(attacker.color, target);
        noticeText = `暗吃成功！吃掉「${target.type}」`;
        if (checkGameOver()) return;

        if (rules.consecutive) {
          const nextTargets = getCapturableTargets(r2, c2);
          if (nextTargets.length > 0) {
            selected = { r: r2, c: c2 };
            isConsecutiveLock = true;
            render();
            return;
          }
        }
        endTurn();
        render();
      } else {
        // 暗吃失敗：翻開目標，攻擊方退回原位，結束本回合
        isAnimating = true;
        noticeText =
          target.color === attacker.color
            ? `誤攻己方「${target.type}」，退回原位並換手`
            : `暗吃失敗！「${attacker.type}」吃不動「${target.type}」，退回原位並換手`;
        render();
        const cellBtn = boardEl.querySelector(`[data-r="${r2}"][data-c="${c2}"]`);
        if (cellBtn) {
          cellBtn.classList.add('dark-flipping');
        }
        setTimeout(() => {
          isAnimating = false;
          endTurn();
          render();
        }, 440);
      }
      return;
    }

    // 一般明吃
    board[r2][c2] = attacker;
    board[r1][c1] = null;
    recordCapture(attacker.color, target);
    noticeText = `吃掉「${target.type}」`;
    if (checkGameOver()) return;

    if (rules.consecutive) {
      const nextTargets = getCapturableTargets(r2, c2);
      if (nextTargets.length > 0) {
        selected = { r: r2, c: c2 };
        isConsecutiveLock = true;
        render();
        return;
      }
    }
    endTurn();
    render();
  }

  function renderActiveRules() {
    if (!activeRulesEl) return;
    const labels = [];
    if (rules.consecutive) labels.push('連吃');
    if (rules.darkCapture) labels.push('暗吃');
    if (rules.showCaptured) labels.push('顯示吃子');
    activeRulesEl.textContent = labels.length > 0 ? `目前規則：${labels.join('、')}` : '目前規則：標準暗棋';
  }

  function renderStatus() {
    if (!statusBarEl) return;
    let badgeClass = 'is-none';
    let dotClass = 'is-none';
    let label = '待翻開決定陣營';

    if (gameOver) {
      badgeClass = 'is-none';
      dotClass = 'is-none';
      label = '對局結束';
    } else if (currentTurn === 'red') {
      badgeClass = 'is-red';
      dotClass = 'is-red';
      label = isConsecutiveLock ? '紅方連吃中' : '紅方行動';
    } else if (currentTurn === 'black') {
      badgeClass = 'is-black';
      dotClass = 'is-black';
      label = isConsecutiveLock ? '黑方連吃中' : '黑方行動';
    }

    const noticeHtml = noticeText ? `<span class="bq-notice-tag">${noticeText}</span>` : '';
    statusBarEl.innerHTML = `
      <span class="bq-turn-badge ${badgeClass}">
        <span class="bq-turn-dot ${dotClass}"></span>
        <span class="bq-turn-label">${label}</span>
      </span>
      ${noticeHtml}
    `;
  }

  function renderGraveyard() {
    if (graveyardRowEl) {
      graveyardRowEl.classList.toggle('hidden', !rules.showCaptured);
    }
    if (!rules.showCaptured) return;

    if (redCapturedEl) {
      redCapturedEl.innerHTML = capturedByRed
        .map((p) => `<span class="bq-captured-piece ${p.color}">${p.type}</span>`)
        .join('');
    }
    if (blackCapturedEl) {
      blackCapturedEl.innerHTML = capturedByBlack
        .map((p) => `<span class="bq-captured-piece ${p.color}">${p.type}</span>`)
        .join('');
    }
  }

  function renderBoard() {
    if (!boardEl) return;
    boardEl.innerHTML = '';

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const piece = board[r][c];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bq-cell';
        btn.dataset.r = String(r);
        btn.dataset.c = String(c);

        if (!piece) {
          btn.classList.add('empty');
          btn.disabled = !selected || isConsecutiveLock || gameOver;
        } else if (!piece.revealed) {
          btn.classList.add('covered');
          btn.disabled = gameOver;
          btn.setAttribute('aria-label', '未翻開棋子');
        } else {
          btn.classList.add('revealed', piece.color);
          const span = document.createElement('span');
          span.className = 'bq-piece-text';
          span.textContent = piece.type;
          btn.appendChild(span);
          btn.disabled = gameOver;
          btn.setAttribute('aria-label', `${piece.color === 'red' ? '紅方' : '黑方'}${piece.type}`);
        }

        if (selected && selected.r === r && selected.c === c) {
          btn.classList.add('selected');
        }

        btn.addEventListener('click', () => handleCellClick(r, c));
        boardEl.appendChild(btn);
      }
    }
  }

  function render() {
    renderActiveRules();
    renderStatus();
    renderGraveyard();
    renderBoard();
  }

  function startGame(newRules) {
    if (newRules && typeof newRules === 'object') {
      rules = {
        consecutive: Boolean(newRules.consecutive),
        darkCapture: Boolean(newRules.darkCapture),
        showCaptured: Boolean(newRules.showCaptured)
      };
    }

    const deck = shuffle(initialPieces).map((p) => ({
      ...p,
      revealed: false
    }));

    board = [];
    for (let r = 0; r < ROWS; r++) {
      board.push(deck.slice(r * COLS, (r + 1) * COLS));
    }

    currentTurn = null;
    selected = null;
    isConsecutiveLock = false;
    capturedByRed = [];
    capturedByBlack = [];
    gameOver = false;
    noticeText = '';
    isAnimating = false;

    render();
  }

  window.BanqiGame = {
    start: startGame,
    restart: () => startGame(rules),
    getRules: () => ({ ...rules })
  };
})();
