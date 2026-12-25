(() => {
  const CC_HALF_SIZE = 4;
  const CC_DIRECTIONS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, -1],
    [-1, 1],
  ];

  const PLAYER_NAMES = {
    1: '紅棋',
    2: '黃棋',
    3: '藍棋',
  };

  const TURN_COLOR_NAMES = {
    1: 'red',
    2: 'yellow',
    3: 'blue',
  };

  const PLAYER_GOAL_TOTAL = 15;
  const BASE_SPACING = 24;
  const BASE_HOLE_SIZE = 34;
  const BASE_PIECE_SIZE = 32;
  const BASE_DISC_SIZE = 680;

  // ========== 手機版菱形外框描邊設定（每條邊 2 個等長色段，順時針共 8 段） ==========
  const DIAMOND_STROKE_WIDTH = 5;
  const DIAMOND_STROKE_OPACITY = 0.96;

  // 可手動指定色碼；留 null 則自動抓對應起點／終點洞孔的實際棋盤背景色
  const DIAMOND_COLOR_OVERRIDES = {
    redStart: null,
    redGoal: null,
    yellowStart: null,
    yellowGoal: null,
    blueStart: null,
    blueGoal: null,
  };

  function isUprightTriangle(q, r) {
    const s = -q - r;
    return q <= CC_HALF_SIZE && r <= CC_HALF_SIZE && s <= CC_HALF_SIZE;
  }

  function isInvertedTriangle(q, r) {
    const s = -q - r;
    return q >= -CC_HALF_SIZE && r >= -CC_HALF_SIZE && s >= -CC_HALF_SIZE;
  }

  function isStarCell(q, r) {
    return isUprightTriangle(q, r) || isInvertedTriangle(q, r);
  }

  function isHexBoundary(q, r) {
    const s = -q - r;
    return Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) === CC_HALF_SIZE;
  }

  function buildCornerColors() {
    const map = {};

    for (let row = 0; row < 4; row++) {
      const r = -8 + row;
      for (let i = 0; i <= row; i++) {
        map[`${4 - i},${r}`] = 1;
      }
    }

    for (let col = 0; col < 4; col++) {
      const q = 8 - col;
      for (let i = 0; i <= col; i++) {
        map[`${q},${-4 + i}`] = 2;
      }
    }

    for (let row = 0; row < 4; row++) {
      const r = 4 - row;
      const count = 4 - row;
      for (let i = 0; i < count; i++) {
        map[`${4 - i},${r}`] = 3;
      }
    }

    for (let row = 0; row < 4; row++) {
      const r = 8 - row;
      for (let i = 0; i <= row; i++) {
        map[`${-4 + i},${r}`] = 1;
      }
    }

    for (let col = 0; col < 4; col++) {
      const q = -8 + col;
      for (let i = 0; i <= col; i++) {
        map[`${q},${4 - i}`] = 2;
      }
    }

    for (let row = 0; row < 4; row++) {
      const r = -4 + row;
      const count = 4 - row;
      for (let i = 0; i < count; i++) {
        map[`${-4 + i},${r}`] = 3;
      }
    }

    return map;
  }

  function buildRedPieces() {
    const pieces = {};
    for (let row = 0; row < 4; row++) {
      const r = -8 + row;
      for (let i = 0; i <= row; i++) {
        pieces[`${4 - i},${r}`] = 1;
      }
    }
    for (let q = 0; q <= 4; q++) {
      pieces[`${q},-4`] = 1;
    }
    return pieces;
  }

  function buildYellowPieces() {
    const pieces = {};
    for (let col = 0; col < 4; col++) {
      const q = -8 + col;
      for (let i = 0; i <= col; i++) {
        pieces[`${q},${4 - i}`] = 2;
      }
    }
    for (let r = 0; r <= 4; r++) {
      pieces[`-4,${r}`] = 2;
    }
    return pieces;
  }

  function buildBluePieces() {
    const pieces = {};
    for (let row = 0; row < 4; row++) {
      const r = 4 - row;
      const count = 4 - row;
      for (let i = 0; i < count; i++) {
        pieces[`${4 - i},${r}`] = 3;
      }
    }
    for (let q = 0; q <= 4; q++) {
      pieces[`${q},${4 - q}`] = 3;
    }
    return pieces;
  }

  function buildGoalZones() {
    const goals = { 1: {}, 2: {}, 3: {} };

    for (let row = 0; row < 4; row++) {
      const r = 8 - row;
      for (let i = 0; i <= row; i++) {
        goals[1][`${-4 + i},${r}`] = true;
      }
    }
    for (let q = -4; q <= 0; q++) {
      goals[1][`${q},4`] = true;
    }

    for (let col = 0; col < 4; col++) {
      const q = 8 - col;
      for (let i = 0; i <= col; i++) {
        goals[2][`${q},${-4 + i}`] = true;
      }
    }
    for (let r = -4; r <= 0; r++) {
      goals[2][`4,${r}`] = true;
    }

    for (let row = 0; row < 4; row++) {
      const r = -4 + row;
      const count = 4 - row;
      for (let i = 0; i < count; i++) {
        goals[3][`${-4 + i},${r}`] = true;
      }
    }
    for (let i = 0; i <= 4; i++) {
      goals[3][`${-4 + i},${-i}`] = true;
    }

    return goals;
  }

  const CORNER_COLORS = buildCornerColors();
  const RED_PIECES = buildRedPieces();
  const YELLOW_PIECES = buildYellowPieces();
  const BLUE_PIECES = buildBluePieces();
  const GOAL_ZONES = buildGoalZones();

  const CELLS = [];
  const CELL_META = {};
  const bound = CC_HALF_SIZE * 2;
  for (let r = -bound; r <= bound; r++) {
    for (let q = -bound; q <= bound; q++) {
      if (!isStarCell(q, r)) continue;
      const key = `${q},${r}`;
      CELLS.push([q, r]);
      const isWhite = isHexBoundary(q, r);
      const cType = CORNER_COLORS[key] || 0;
      CELL_META[key] = {
        q,
        r,
        white: isWhite ? 1 : 0,
        color: isWhite ? 0 : cType,
      };
    }
  }

  function toUprightPlayerAxial(q, r, player) {
    const s = -q - r;
    if (player === 2) {
      return { q: -s, r: -q, s: -r };
    }
    if (player === 3) {
      return { q: -r, r: -s, s: -q };
    }
    return { q: -q, r: -r, s: -s };
  }

  function isCellInDiamondCorridor(player, key) {
    if (!player || player <= 0) return true;
    const meta = CELL_META[key];
    if (!meta) return false;

    const { q, r } = toUprightPlayerAxial(meta.q, meta.r, player);
    const horiz = Math.abs(q + r / 2);
    const vert = Math.abs(r);
    return horiz + vert * 0.45 <= 4.35;
  }

  function getCellZoneName(key, q, r) {
    if (isHexBoundary(q, r)) return 'white';
    if (RED_PIECES[key]) return 'start-pink';
    if (YELLOW_PIECES[key]) return 'start-yellow';
    if (BLUE_PIECES[key]) return 'start-blue';

    if (GOAL_ZONES[1][key]) return 'goal-pink';
    if (GOAL_ZONES[2][key]) return 'goal-yellow';
    if (GOAL_ZONES[3][key]) return 'goal-blue';

    const cType = CORNER_COLORS[key] || 0;
    if (cType === 1) return 'start-pink';
    if (cType === 2) return 'start-yellow';
    if (cType === 3) return 'start-blue';

    return 'normal';
  }

  function createInitialBoard(playerCount) {
    const board = {};
    for (const [q, r] of CELLS) {
      const key = `${q},${r}`;
      if (RED_PIECES[key]) {
        board[key] = 1;
      } else if (YELLOW_PIECES[key]) {
        board[key] = 2;
      } else if (playerCount === 3 && BLUE_PIECES[key]) {
        board[key] = 3;
      } else {
        board[key] = 0;
      }
    }
    return board;
  }

  function syncDesktopDiscSize(modeActive, overviewActive = false) {
    const discEl = document.querySelector('#cc-boardWrapper .cc-board-disc');
    if (!discEl) return;

    if (modeActive || (isMobileFocusActive() && overviewActive)) {
      discEl.style.width = '';
      discEl.style.height = '';
      return;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;

    const sideMargin = vw >= 1024 ? 250 : 64;
    const topBottomMargin = 52;

    const availW = Math.max(240, vw - sideMargin);
    const availH = Math.max(240, vh - topBottomMargin);
    const size = Math.floor(Math.min(availW, availH, 920));

    discEl.style.width = `${size}px`;
    discEl.style.height = `${size}px`;
  }

  function getInnerBoardRect() {
    if (isMobileFocusActive() && overviewMapActive) {
      const wrapper = document.getElementById('cc-boardWrapper');
      const w = (wrapper && wrapper.clientWidth) || window.innerWidth || 360;
      const h = (wrapper && wrapper.clientHeight) || window.innerHeight || 640;
      return { width: w, height: h };
    }

    const innerEl = document.getElementById('cc-board-inner');
    const discEl = document.querySelector('#cc-boardWrapper .cc-board-disc');

    if (innerEl && innerEl.clientWidth > 0 && innerEl.clientHeight > 0) {
      return {
        width: innerEl.clientWidth,
        height: innerEl.clientHeight,
      };
    }

    const width = discEl && discEl.clientWidth > 0 ? discEl.clientWidth : BASE_DISC_SIZE;
    const height = discEl && discEl.clientHeight > 0 ? discEl.clientHeight : BASE_DISC_SIZE;
    return { width, height };
  }

  function getUniformScale(modeActive, overviewActive = false) {
    const { width, height } = getInnerBoardRect();
    const minSide = Math.min(width, height);

    if (overviewActive) {
      const topSafe = Math.max(175, height * 0.28);
      const bottomSafe = Math.max(125, height * 0.21);
      const sideSafe = 18;

      const availW = Math.max(120, width - sideSafe * 2);
      const availH = Math.max(140, height - topSafe - bottomSafe);

      const scaleByWidth = availW / (BASE_SPACING * 6 * Math.sqrt(3) * 2 + BASE_HOLE_SIZE);
      const scaleByHeight = availH / (BASE_SPACING * 8 * 1.5 * 2 + BASE_HOLE_SIZE);

      return Math.max(0.24, Math.min(scaleByWidth, scaleByHeight, minSide / BASE_DISC_SIZE));
    }

    if (!modeActive) {
      return minSide / BASE_DISC_SIZE;
    }

    const maxHorizHalfUnits = 4.35 * Math.sqrt(3);
    const maxVertHalfUnits = 8 * 1.5;

    const usableHalfW = Math.max(width / 2 - 20, 70);
    const usableHalfH = Math.max(height / 2 - 58, 90);

    const scaleByWidth = usableHalfW / (BASE_SPACING * maxHorizHalfUnits);
    const scaleByHeight = usableHalfH / (BASE_SPACING * maxVertHalfUnits);

    return Math.max(0.32, Math.min(scaleByWidth, scaleByHeight, 2.5));
  }

  function computeCellLayout(q, r, modeActive, turn, overviewActive = false) {
    const { width, height } = getInnerBoardRect();

    const centerX = width / 2;
    const centerY = height / 2;

    const scale = getUniformScale(modeActive, overviewActive);
    const spacing = BASE_SPACING * scale;

    const coord = modeActive && turn > 0 && !overviewActive ? toUprightPlayerAxial(q, r, turn) : { q, r };
    const xPx = centerX + spacing * Math.sqrt(3) * (coord.q + coord.r / 2);
    const yPx = centerY + spacing * 1.5 * coord.r;

    const maxPieceByAxis = Math.min(
      spacing * Math.sqrt(3) * 0.92,
      spacing * 1.5 * 0.92
    );

    return {
      x: (xPx / width) * 100,
      y: (yPx / height) * 100,
      xPx,
      yPx,
      spacing,
      holeSize: Math.max(11, Math.min(BASE_HOLE_SIZE * scale, maxPieceByAxis * 1.06)),
      pieceSize: Math.max(10, Math.min(BASE_PIECE_SIZE * scale, maxPieceByAxis)),
    };
  }

  function getZoneFillColor(zoneName, fallbackColor) {
    const sampleEl = document.querySelector(`#cc-board .cc-hole[data-zone="${zoneName}"]`);
    if (sampleEl) {
      const bg = window.getComputedStyle(sampleEl).backgroundColor;
      if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') {
        return bg;
      }
    }
    return fallbackColor;
  }

  function resolveRoleColors() {
    return {
      redStart: DIAMOND_COLOR_OVERRIDES.redStart || getZoneFillColor('start-pink', '#7B4F5E'),
      redGoal: DIAMOND_COLOR_OVERRIDES.redGoal || getZoneFillColor('goal-pink', '#B4788B'),
      yellowStart: DIAMOND_COLOR_OVERRIDES.yellowStart || getZoneFillColor('start-yellow', '#7A683B'),
      yellowGoal: DIAMOND_COLOR_OVERRIDES.yellowGoal || getZoneFillColor('goal-yellow', '#B59B5A'),
      blueStart: DIAMOND_COLOR_OVERRIDES.blueStart || getZoneFillColor('start-blue', '#466182'),
      blueGoal: DIAMOND_COLOR_OVERRIDES.blueGoal || getZoneFillColor('goal-blue', '#6D91B8'),
    };
  }

  function renderDiamondOutline(corridorActive, turn) {
    const svgEl = document.getElementById('cc-diamond-outline-svg');
    if (!svgEl) return;

    if (!corridorActive || !turn || turn <= 0) {
      svgEl.innerHTML = '';
      return;
    }

    const { width, height } = getInnerBoardRect();
    svgEl.setAttribute('viewBox', `0 0 ${width} ${height}`);

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let maxHole = 18;

    for (const [q, r] of CELLS) {
      const key = `${q},${r}`;
      if (!isCellInDiamondCorridor(turn, key)) continue;
      const layout = computeCellLayout(q, r, true, turn, false);
      if (layout.xPx < minX) minX = layout.xPx;
      if (layout.xPx > maxX) maxX = layout.xPx;
      if (layout.yPx < minY) minY = layout.yPx;
      if (layout.yPx > maxY) maxY = layout.yPx;
      if (layout.holeSize > maxHole) maxHole = layout.holeSize;
    }

    if (!Number.isFinite(minX)) {
      svgEl.innerHTML = '';
      return;
    }

    const pad = Math.max(12, maxHole * 0.78);
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    const topPt = { x: centerX, y: minY - pad };
    const rightPt = { x: maxX + pad, y: centerY };
    const bottomPt = { x: centerX, y: maxY + pad };
    const leftPt = { x: minX - pad, y: centerY };

    const midpoint = (a, b) => ({
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
    });

    const mTopRight = midpoint(topPt, rightPt);
    const mRightBottom = midpoint(rightPt, bottomPt);
    const mBottomLeft = midpoint(bottomPt, leftPt);
    const mLeftTop = midpoint(leftPt, topPt);

    const c = resolveRoleColors();

    const yellowViewClockwise = [
      c.yellowGoal,
      c.blueStart,
      c.redGoal,
      c.yellowStart,
      c.yellowStart,
      c.blueGoal,
      c.redStart,
      c.yellowGoal,
    ];

    const redViewClockwise = [
      c.redGoal,
      c.yellowStart,
      c.blueGoal,
      c.redStart,
      c.redStart,
      c.yellowGoal,
      c.blueStart,
      c.redGoal,
    ];

    const blueViewClockwise = [
      c.blueGoal,
      c.redStart,
      c.yellowGoal,
      c.blueStart,
      c.blueStart,
      c.redGoal,
      c.yellowStart,
      c.blueGoal,
    ];

    const clockwiseColors =
      turn === 2 ? yellowViewClockwise : turn === 3 ? blueViewClockwise : redViewClockwise;

    const segments = [
      { a: topPt, b: mTopRight, color: clockwiseColors[0] },
      { a: mTopRight, b: rightPt, color: clockwiseColors[1] },
      { a: rightPt, b: mRightBottom, color: clockwiseColors[2] },
      { a: mRightBottom, b: bottomPt, color: clockwiseColors[3] },
      { a: bottomPt, b: mBottomLeft, color: clockwiseColors[4] },
      { a: mBottomLeft, b: leftPt, color: clockwiseColors[5] },
      { a: leftPt, b: mLeftTop, color: clockwiseColors[6] },
      { a: mLeftTop, b: topPt, color: clockwiseColors[7] },
    ];

    const ns = 'http://www.w3.org/2000/svg';
    const frag = document.createDocumentFragment();

    for (const seg of segments) {
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', seg.a.x.toFixed(1));
      line.setAttribute('y1', seg.a.y.toFixed(1));
      line.setAttribute('x2', seg.b.x.toFixed(1));
      line.setAttribute('y2', seg.b.y.toFixed(1));
      line.setAttribute('stroke', seg.color);
      line.setAttribute('stroke-width', String(DIAMOND_STROKE_WIDTH));
      line.setAttribute('stroke-opacity', String(DIAMOND_STROKE_OPACITY));
      line.setAttribute('stroke-linecap', 'round');
      frag.appendChild(line);
    }

    svgEl.innerHTML = '';
    svgEl.appendChild(frag);
  }

  function renderBoardDOM() {
    const boardEl = document.getElementById('cc-board-inner') || document.getElementById('cc-board');
    if (!boardEl) return;

    const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgEl.id = 'cc-diamond-outline-svg';
    svgEl.setAttribute('class', 'cc-diamond-outline-svg');

    const holesFrag = document.createDocumentFragment();
    const piecesFrag = document.createDocumentFragment();

    for (const [q, r] of CELLS) {
      const { x, y, holeSize, pieceSize } = computeCellLayout(q, r, false, 0, false);
      const key = `${q},${r}`;
      const zone = getCellZoneName(key, q, r);

      const hole = document.createElement('button');
      hole.type = 'button';
      hole.className = 'cc-hole';
      hole.style.left = `${x.toFixed(2)}%`;
      hole.style.top = `${y.toFixed(2)}%`;
      hole.style.width = `${holeSize.toFixed(1)}px`;
      hole.style.height = `${holeSize.toFixed(1)}px`;
      hole.dataset.key = key;
      hole.dataset.zone = zone;
      hole.setAttribute('data-origin', 'false');
      hole.setAttribute('data-valid-move', 'false');
      hole.setAttribute('data-mobile-visible', 'true');
      hole.title = key;

      const label = document.createElement('span');
      label.className = 'cc-coord-label';
      label.textContent = key;
      hole.appendChild(label);
      hole.addEventListener('click', () => onCellInteract(key));
      holesFrag.appendChild(hole);

      const piece = document.createElement('button');
      piece.type = 'button';
      piece.className = 'cc-piece';
      piece.style.left = `${x.toFixed(2)}%`;
      piece.style.top = `${y.toFixed(2)}%`;
      piece.style.width = `${pieceSize.toFixed(1)}px`;
      piece.style.height = `${pieceSize.toFixed(1)}px`;
      piece.dataset.key = key;
      piece.setAttribute('data-piece', 'none');
      piece.setAttribute('data-selected', 'false');
      piece.setAttribute('data-mobile-visible', 'true');
      piece.title = key;
      piece.addEventListener('click', () => onCellInteract(key));
      piecesFrag.appendChild(piece);
    }

    boardEl.innerHTML = '';
    boardEl.appendChild(svgEl);
    boardEl.appendChild(holesFrag);
    boardEl.appendChild(piecesFrag);
  }

  let currentConfig = { playerCount: 2, continueForRanks: false };
  let onGameEndCallback = null;

  let viewMode = localStorage.getItem('cc_view_mode') || 'auto';
  if (!['auto', 'mobile', 'desktop'].includes(viewMode)) {
    viewMode = 'auto';
  }

  let overviewMapActive = false;

  let boardState = {};
  let activePlayers = [1, 2];
  let currentTurn = 1;
  let rankings = [];
  let continueForRanks = false;
  let gameEnded = false;
  let awaitingSecondRoundModal = false;
  let selectedKey = null;
  let originKey = null;
  let chainPos = null;
  let chainVisited = {};
  let hasMoved = false;

  function parseKey(key) {
    const [q, r] = key.split(',').map(Number);
    return { q, r };
  }

  function makeKey(q, r) {
    return `${q},${r}`;
  }

  function canEnterCell(player, key) {
    const meta = CELL_META[key];
    if (!meta) return false;
    if (meta.white === 1) return true;
    return meta.color === 0 || meta.color === player;
  }

  function getStepMoves(key, player) {
    if (boardState[key] !== player) return [];
    const { q, r } = parseKey(key);
    const moves = [];
    for (const [dq, dr] of CC_DIRECTIONS) {
      const nKey = makeKey(q + dq, r + dr);
      if (Object.prototype.hasOwnProperty.call(boardState, nKey) && boardState[nKey] === 0 && canEnterCell(player, nKey)) {
        moves.push(nKey);
      }
    }
    return moves;
  }

  function getJumpMoves(key, player, visited = {}) {
    if (boardState[key] !== player) return [];
    const { q, r } = parseKey(key);
    const jumps = [];
    for (const [dq, dr] of CC_DIRECTIONS) {
      const midKey = makeKey(q + dq, r + dr);
      const landKey = makeKey(q + dq * 2, r + dr * 2);
      if (
        Object.prototype.hasOwnProperty.call(boardState, midKey) &&
        boardState[midKey] > 0 &&
        Object.prototype.hasOwnProperty.call(boardState, landKey) &&
        boardState[landKey] === 0 &&
        !visited[landKey] &&
        canEnterCell(player, landKey)
      ) {
        jumps.push(landKey);
      }
    }
    return jumps;
  }

  function getInitialMoves(key, player) {
    const steps = getStepMoves(key, player);
    const jumps = getJumpMoves(key, player, { [key]: true });
    return Array.from(new Set([...steps, ...jumps]));
  }

  function getPlayerAllMoves(player) {
    const map = {};
    for (const key of Object.keys(boardState)) {
      if (boardState[key] === player) {
        const moves = getInitialMoves(key, player);
        if (moves.length > 0) {
          map[key] = moves;
        }
      }
    }
    return map;
  }

  function isMobileFocusActive() {
    if (viewMode === 'mobile') return true;
    if (viewMode === 'desktop') return false;
    return window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
  }

  function isOverviewMapMode() {
    return isMobileFocusActive() && overviewMapActive;
  }

  function updateOverviewButtonUI() {
    const btn = document.getElementById('cc-toggle-overview-btn');
    if (!btn) return;
    if (gameEnded) {
      btn.style.display = 'none';
      btn.classList.remove('is-active-mode');
      return;
    }
    btn.style.display = '';
    if (overviewMapActive) {
      btn.textContent = '返回棋盤';
      btn.classList.add('is-active-mode');
    } else {
      btn.textContent = '觀看全局';
      btn.classList.remove('is-active-mode');
    }
  }

  function toggleOverviewMap() {
    if (gameEnded) return;
    overviewMapActive = !overviewMapActive;
    updateOverviewButtonUI();
    renderBoard();
  }

  function updateViewModeButtonUI() {
    const btn = document.getElementById('cc-toggle-view-mode-btn');
    if (!btn) return;
    if (viewMode === 'mobile') {
      btn.textContent = '模式：手機版';
      btn.classList.add('is-active-mode');
    } else if (viewMode === 'desktop') {
      btn.textContent = '模式：電腦版';
      btn.classList.remove('is-active-mode');
    } else {
      btn.textContent = '模式：自動';
      btn.classList.remove('is-active-mode');
    }
  }

  function cycleViewMode() {
    if (viewMode === 'auto') viewMode = 'mobile';
    else if (viewMode === 'mobile') viewMode = 'desktop';
    else viewMode = 'auto';

    if (!isMobileFocusActive()) {
      overviewMapActive = false;
      updateOverviewButtonUI();
    }

    localStorage.setItem('cc_view_mode', viewMode);
    updateViewModeButtonUI();
    renderBoard();
  }

  function checkWinner(player) {
    const goalMap = GOAL_ZONES[player] || {};
    let total = 0;
    let reached = 0;
    for (const [key, owner] of Object.entries(boardState)) {
      if (owner === player) {
        total++;
        if (goalMap[key]) reached++;
      }
    }
    return total > 0 && reached === total;
  }

  function countReached(player) {
    const goalMap = GOAL_ZONES[player] || {};
    let reached = 0;
    for (const [key, owner] of Object.entries(boardState)) {
      if (owner === player && goalMap[key]) reached++;
    }
    return reached;
  }

  function renderTurnAndGoalHUD() {
    const badgeEl = document.getElementById('cc-turn-badge');
    const dotEl = document.getElementById('cc-turn-dot');
    const labelEl = document.getElementById('cc-turn-label');

    const colorName = TURN_COLOR_NAMES[currentTurn] || 'none';
    const playerText = PLAYER_NAMES[currentTurn] ? `${PLAYER_NAMES[currentTurn]}行動` : '對局結束';

    if (badgeEl) {
      badgeEl.className = `cc-turn-badge is-${colorName}`;
    }
    if (dotEl) {
      dotEl.className = `cc-goal-dot is-${colorName}`;
    }
    if (labelEl) {
      labelEl.textContent = playerText;
    }

    const trackerEl = document.getElementById('cc-goal-tracker');
    if (!trackerEl) return;

    trackerEl.innerHTML = '';
    for (const player of activePlayers) {
      const pColor = TURN_COLOR_NAMES[player];
      const reached = countReached(player);

      const chip = document.createElement('div');
      chip.className = `cc-goal-chip is-${pColor}${currentTurn === player ? ' is-current-turn' : ''}`;

      const dot = document.createElement('span');
      dot.className = `cc-goal-dot is-${pColor}`;

      const text = document.createElement('span');
      text.className = 'cc-goal-count';
      text.textContent = `${reached}/${PLAYER_GOAL_TOTAL}`;

      chip.appendChild(dot);
      chip.appendChild(text);
      trackerEl.appendChild(chip);
    }
  }

  function getNextActivePlayer(fromTurn) {
    const idx = activePlayers.indexOf(fromTurn);
    for (let offset = 1; offset <= activePlayers.length; offset++) {
      const candidate = activePlayers[(idx + offset) % activePlayers.length];
      if (!rankings.includes(candidate) && Object.keys(getPlayerAllMoves(candidate)).length > 0) {
        return candidate;
      }
    }
    return 0;
  }

  function formatRankingsText() {
    const labels = ['第 1 名', '第 2 名', '第 3 名'];
    return rankings
      .map((p, idx) => `${labels[idx] || `第 ${idx + 1} 名`}：${PLAYER_NAMES[p]}`)
      .join('｜');
  }

  function finalizeGame(winnerList) {
    gameEnded = true;
    awaitingSecondRoundModal = false;
    currentTurn = 0;
    selectedKey = null;
    originKey = null;
    chainPos = null;
    chainVisited = {};

    if (isMobileFocusActive()) {
      overviewMapActive = true;
    }
    updateOverviewButtonUI();

    renderBoard();

    const ordered = [...winnerList];
    for (const p of activePlayers) {
      if (!ordered.includes(p)) ordered.push(p);
    }

    const isRankingMode = activePlayers.length === 3 && currentConfig.continueForRanks;
    const title = isRankingMode
      ? '跳棋 — 名次結算'
      : `${PLAYER_NAMES[ordered[0]]} 獲勝！`;

    const summary = isRankingMode
      ? ordered.map((p, i) => `第 ${i + 1} 名：${PLAYER_NAMES[p]}`).join('、')
      : `${PLAYER_NAMES[ordered[0]]}率先將所有棋子送達目標區！`;

    if (typeof onGameEndCallback === 'function') {
      onGameEndCallback({ game: 'checkers', title, summary });
    }
  }

  function handlePlayerGoalReached(player) {
    if (!rankings.includes(player)) {
      rankings.push(player);
    }

    if (activePlayers.length === 2 || !currentConfig.continueForRanks) {
      finalizeGame(rankings);
      return;
    }

    const remaining = activePlayers.filter(p => !rankings.includes(p));
    if (remaining.length <= 1) {
      if (remaining.length === 1) rankings.push(remaining[0]);
      finalizeGame(rankings);
      return;
    }

    const nextPlayer = getNextActivePlayer(player);
    if (nextPlayer === 0) {
      remaining.sort((a, b) => countReached(b) - countReached(a));
      rankings.push(...remaining);
      finalizeGame(rankings);
      return;
    }

    selectedKey = null;
    originKey = null;
    chainPos = null;
    chainVisited = {};
    currentTurn = nextPlayer;
    renderBoard();
  }

  function renderBoard() {
    const overviewActive = isOverviewMapMode();
    const wrapper = document.getElementById('cc-boardWrapper');
    if (wrapper) {
      wrapper.setAttribute('data-turn', TURN_COLOR_NAMES[currentTurn] || 'none');
      wrapper.setAttribute('data-view-mode', viewMode);
      wrapper.classList.toggle('is-overview-map', overviewActive);
    }

    renderTurnAndGoalHUD();
    updateOverviewButtonUI();

    const statusBar = document.getElementById('cc-statusBar');
    if (statusBar) {
      statusBar.classList.remove('winner');
      if (gameEnded) {
        statusBar.classList.add('winner');
        const prefix = rankings.length > 0 ? `［${formatRankingsText()}］ ` : '';
        statusBar.textContent = `${prefix}對局結束`;
      } else if (currentTurn === 0) {
        statusBar.textContent = '目前無玩家有合法步數可走';
      } else if (chainPos) {
        const prefix = rankings.length > 0 ? `［${formatRankingsText()}］ ` : '';
        statusBar.textContent = `${prefix}目前回合：${PLAYER_NAMES[currentTurn]}（連跳中：點綠點續跳，或再點一次該棋子結束回合）`;
      } else {
        const prefix = rankings.length > 0 ? `［${formatRankingsText()}］ ` : '';
        statusBar.textContent = `${prefix}目前回合：${PLAYER_NAMES[currentTurn]}`;
      }
    }

    const canOperate = !gameEnded && !awaitingSecondRoundModal && currentTurn > 0 && !overviewActive;
    let targets = [];
    if (canOperate) {
      if (chainPos) {
        targets = getJumpMoves(chainPos, currentTurn, chainVisited);
      } else if (selectedKey) {
        targets = getInitialMoves(selectedKey, currentTurn);
      }
    }
    const targetSet = new Set(targets);

    const corridorActive = isMobileFocusActive() && !overviewActive && !gameEnded && !awaitingSecondRoundModal && currentTurn > 0;
    syncDesktopDiscSize(corridorActive, overviewActive);
    renderDiamondOutline(corridorActive, currentTurn);

    document.querySelectorAll('#cc-board .cc-hole').forEach(el => {
      const key = el.dataset.key;
      const meta = CELL_META[key];
      const owner = boardState[key] || 0;

      if (meta) {
        const { x, y, holeSize } = computeCellLayout(meta.q, meta.r, corridorActive, currentTurn, overviewActive);
        el.style.left = `${x.toFixed(2)}%`;
        el.style.top = `${y.toFixed(2)}%`;
        el.style.width = `${holeSize.toFixed(1)}px`;
        el.style.height = `${holeSize.toFixed(1)}px`;
      }

      el.setAttribute('data-origin', !overviewActive && originKey === key && owner === 0 ? 'true' : 'false');
      el.setAttribute('data-valid-move', !overviewActive && owner === 0 && targetSet.has(key) ? 'true' : 'false');

      const visible = !corridorActive || isCellInDiamondCorridor(currentTurn, key);
      el.setAttribute('data-mobile-visible', visible ? 'true' : 'false');
    });

    document.querySelectorAll('#cc-board .cc-piece').forEach(el => {
      const key = el.dataset.key;
      const meta = CELL_META[key];
      const owner = boardState[key] || 0;
      const pieceName = owner === 1 ? 'red' : owner === 2 ? 'yellow' : owner === 3 ? 'blue' : 'none';

      if (meta) {
        const { x, y, pieceSize } = computeCellLayout(meta.q, meta.r, corridorActive, currentTurn, overviewActive);
        el.style.left = `${x.toFixed(2)}%`;
        el.style.top = `${y.toFixed(2)}%`;
        el.style.width = `${pieceSize.toFixed(1)}px`;
        el.style.height = `${pieceSize.toFixed(1)}px`;
      }

      el.setAttribute('data-piece', pieceName);
      el.setAttribute('data-selected', !overviewActive && selectedKey === key && owner > 0 ? 'true' : 'false');

      const visible = !corridorActive || isCellInDiamondCorridor(currentTurn, key);
      el.setAttribute('data-mobile-visible', visible ? 'true' : 'false');
    });
  }

  function finishTurn() {
    if (currentTurn > 0 && checkWinner(currentTurn)) {
      handlePlayerGoalReached(currentTurn);
      return;
    }
    chainPos = null;
    chainVisited = {};
    selectedKey = null;
    originKey = null;
    currentTurn = getNextActivePlayer(currentTurn);

    if (currentTurn === 0) {
      const remaining = activePlayers.filter(p => !rankings.includes(p));
      remaining.sort((a, b) => countReached(b) - countReached(a));
      rankings.push(...remaining);
      finalizeGame(rankings);
      return;
    }
    renderBoard();
  }

  function onCellInteract(key) {
    if (isOverviewMapMode()) return;
    if (gameEnded || awaitingSecondRoundModal || currentTurn === 0) return;

    const owner = boardState[key] || 0;
    const holeEl = document.querySelector(`#cc-board .cc-hole[data-key="${key}"]`);
    const isValidTarget = holeEl && holeEl.getAttribute('data-valid-move') === 'true';

    if (chainPos) {
      if (key === chainPos) {
        finishTurn();
        return;
      }
      if (isValidTarget) {
        const from = chainPos;
        boardState[key] = currentTurn;
        boardState[from] = 0;
        hasMoved = true;

        if (checkWinner(currentTurn)) {
          handlePlayerGoalReached(currentTurn);
          return;
        }

        chainPos = key;
        chainVisited[key] = true;

        const moreJumps = getJumpMoves(key, currentTurn, chainVisited);
        if (moreJumps.length === 0) {
          finishTurn();
        } else {
          selectedKey = key;
          renderBoard();
        }
      }
      return;
    }

    if (owner === currentTurn) {
      if (selectedKey === key) {
        selectedKey = null;
        originKey = null;
      } else {
        selectedKey = key;
        originKey = key;
      }
      renderBoard();
      return;
    }

    if (selectedKey && isValidTarget) {
      const from = selectedKey;
      const { q: fq, r: fr } = parseKey(from);
      const { q: tq, r: tr } = parseKey(key);
      const dist = Math.max(
        Math.abs(fq - tq),
        Math.abs(fr - tr),
        Math.abs(-fq - fr - (-tq - tr))
      );

      boardState[key] = currentTurn;
      boardState[from] = 0;
      hasMoved = true;

      if (checkWinner(currentTurn)) {
        handlePlayerGoalReached(currentTurn);
        return;
      }

      if (dist === 1) {
        finishTurn();
      } else {
        chainPos = key;
        chainVisited = { [from]: true, [key]: true };
        const moreJumps = getJumpMoves(key, currentTurn, chainVisited);
        if (moreJumps.length === 0) {
          finishTurn();
        } else {
          selectedKey = key;
          renderBoard();
        }
      }
    }
  }

  function startNewGame(config) {
    currentConfig = {
      playerCount: config.playerCount === 3 ? 3 : 2,
      continueForRanks: Boolean(config.continueForRanks),
    };
    activePlayers = currentConfig.playerCount === 3 ? [1, 2, 3] : [1, 2];
    boardState = createInitialBoard(currentConfig.playerCount);
    currentTurn = 1;
    rankings = [];
    continueForRanks = currentConfig.continueForRanks;
    gameEnded = false;
    awaitingSecondRoundModal = false;
    overviewMapActive = false;
    selectedKey = null;
    originKey = null;
    chainPos = null;
    chainVisited = {};
    hasMoved = false;

    if (Object.keys(getPlayerAllMoves(currentTurn)).length === 0) {
      currentTurn = getNextActivePlayer(currentTurn);
    }
    updateOverviewButtonUI();
    updateViewModeButtonUI();
    renderBoard();
  }

  renderBoardDOM();
  updateOverviewButtonUI();
  updateViewModeButtonUI();
  renderTurnAndGoalHUD();
  renderBoard();

  const overviewBtn = document.getElementById('cc-toggle-overview-btn');
  if (overviewBtn) {
    overviewBtn.addEventListener('click', toggleOverviewMap);
  }

  const viewModeBtn = document.getElementById('cc-toggle-view-mode-btn');
  if (viewModeBtn) {
    viewModeBtn.addEventListener('click', cycleViewMode);
  }

  window.addEventListener('resize', () => {
    renderBoard();
  });

  if (window.matchMedia) {
    const mq = window.matchMedia('(max-width: 640px)');
    mq.addEventListener('change', () => {
      if (viewMode === 'auto') {
        if (!isMobileFocusActive()) {
          overviewMapActive = false;
          updateOverviewButtonUI();
        }
        renderBoard();
      }
    });
  }

  const toggleBtn = document.getElementById('cc-toggle-coords-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const wrapper = document.getElementById('cc-boardWrapper');
      if (!wrapper) return;
      wrapper.classList.toggle('show-coords');
      localStorage.setItem('cc_show_coords', wrapper.classList.contains('show-coords') ? '1' : '0');
    });
  }

  if (localStorage.getItem('cc_show_coords') === '1') {
    const wrapper = document.getElementById('cc-boardWrapper');
    if (wrapper) wrapper.classList.add('show-coords');
  }

  function getConfig() {
    return {
      playerCount: currentConfig.playerCount === 3 ? 3 : 2,
      continueForRanks: Boolean(currentConfig.continueForRanks),
    };
  }

  function updateInGameRules(partial = {}) {
    if (currentConfig.playerCount !== 3) {
      renderBoard();
      return;
    }

    const nextContinueForRanks = Boolean(partial.continueForRanks);
    currentConfig.continueForRanks = nextContinueForRanks;
    continueForRanks = nextContinueForRanks;

    if (!gameEnded && rankings.length > 0) {
      if (!nextContinueForRanks) {
        finalizeGame(rankings);
        return;
      }

      const remaining = activePlayers.filter((p) => !rankings.includes(p));
      if (remaining.length <= 1) {
        if (remaining.length === 1) rankings.push(remaining[0]);
        finalizeGame(rankings);
        return;
      }
    }

    renderBoard();
  }

  function hasAnyMove() {
    return hasMoved;
  }

  window.CheckersGame = {
    startNewGame,
    getConfig,
    hasAnyMove,
    updateInGameRules,
    setOnGameEnd(fn) {
      onGameEndCallback = fn;
    },
    setAwaitingModal(flag) {
      awaitingSecondRoundModal = Boolean(flag);
    },
  };
})();
