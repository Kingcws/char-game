const canvas = document.getElementById('rpg-canvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('rpg-status');

const SHEET_SRC = '../../assets/sprites/hero-walk-custom.png';
const EXPECTED_WIDTH = 192;
const EXPECTED_HEIGHT = 128;

// 원본 자르기 크기와 화면 출력 크기 분리
const FRAME_WIDTH = 32;
const FRAME_HEIGHT = 32;
const DRAW_WIDTH = 96;
const DRAW_HEIGHT = 96;

// 행 순서: 아래(0), 왼쪽(1), 오른쪽(2), 위(3)
const DIR_ROW = {
  down: 0,
  left: 1,
  right: 2,
  up: 3,
};

// 0~1: 대기(멈추면 0번), 2~5: 걷기 반복
const IDLE_COL = 0;
const WALK_COLS = [2, 3, 4, 5];
const WALK_INTERVAL_MS = 130;
const MOVE_SPEED = 180; // px/sec

const sheetImg = new Image();
let isReady = false;
let x = Math.floor((canvas.width - DRAW_WIDTH) / 2);
let y = Math.floor((canvas.height - DRAW_HEIGHT) / 2);
let direction = 'down';
let walkIndex = 0;
let walkTimer = 0;
let lastTime = 0;

const keys = new Set();

function mapKeyToDir(event) {
  const key = event.key.toLowerCase();
  const code = event.code;
  if (key === 'arrowup' || key === 'w' || code === 'KeyW') return 'up';
  if (key === 'arrowdown' || key === 's' || code === 'KeyS') return 'down';
  if (key === 'arrowleft' || key === 'a' || code === 'KeyA') return 'left';
  if (key === 'arrowright' || key === 'd' || code === 'KeyD') return 'right';
  return null;
}

function getActiveDirection() {
  if (keys.has('up')) return 'up';
  if (keys.has('down')) return 'down';
  if (keys.has('left')) return 'left';
  if (keys.has('right')) return 'right';
  return null;
}

function drawGrid() {
  ctx.fillStyle = '#1b4332';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < canvas.width; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, canvas.height);
    ctx.stroke();
  }
  for (let gy = 0; gy < canvas.height; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(canvas.width, gy);
    ctx.stroke();
  }
}

function update(dt) {
  if (!isReady) return;

  const activeDir = getActiveDirection();
  const isMoving = activeDir !== null;

  if (isMoving) {
    direction = activeDir;
    const dist = MOVE_SPEED * dt;
    if (activeDir === 'up') y -= dist;
    if (activeDir === 'down') y += dist;
    if (activeDir === 'left') x -= dist;
    if (activeDir === 'right') x += dist;

    const maxX = Math.max(0, canvas.width - DRAW_WIDTH);
    const maxY = Math.max(0, canvas.height - DRAW_HEIGHT);
    x = Math.max(0, Math.min(maxX, x));
    y = Math.max(0, Math.min(maxY, y));

    walkTimer += dt * 1000;
    if (walkTimer >= WALK_INTERVAL_MS) {
      walkTimer %= WALK_INTERVAL_MS;
      walkIndex = (walkIndex + 1) % WALK_COLS.length;
    }
  } else {
    walkIndex = 0;
    walkTimer = 0;
  }
}

function drawScene() {
  drawGrid();
  if (!isReady) return;

  const isMoving = getActiveDirection() !== null;
  const col = isMoving ? WALK_COLS[walkIndex] : IDLE_COL;
  const row = DIR_ROW[direction];

  const sx = col * FRAME_WIDTH;
  const sy = row * FRAME_HEIGHT;
  const dx = Math.round(x);
  const dy = Math.round(y);

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sheetImg,
    sx,
    sy,
    FRAME_WIDTH,
    FRAME_HEIGHT,
    dx,
    dy,
    DRAW_WIDTH,
    DRAW_HEIGHT
  );

  const stateText = isMoving ? `걷기(${col}열)` : `대기(${col}열)`;
  statusEl.textContent = `규격 ${EXPECTED_WIDTH}×${EXPECTED_HEIGHT} 확인 | ${direction}(${row}행) ${stateText} | 좌표 (${dx}, ${dy})`;
}

function loop(timestamp) {
  const dt = lastTime ? Math.min(0.05, (timestamp - lastTime) / 1000) : 0;
  lastTime = timestamp;

  update(dt);
  drawScene();
  requestAnimationFrame(loop);
}

sheetImg.addEventListener('load', () => {
  if (sheetImg.naturalWidth !== EXPECTED_WIDTH || sheetImg.naturalHeight !== EXPECTED_HEIGHT) {
    isReady = false;
    drawGrid();
    statusEl.classList.remove('is-success');
    statusEl.classList.add('is-error');
    statusEl.textContent = `시트 크기 오류: 예상 ${EXPECTED_WIDTH}×${EXPECTED_HEIGHT}px, 실제 ${sheetImg.naturalWidth}×${sheetImg.naturalHeight}px`;
    return;
  }

  isReady = true;
  statusEl.classList.remove('is-error');
  statusEl.classList.add('is-success');
  drawScene();
});

sheetImg.addEventListener('error', () => {
  isReady = false;
  drawGrid();
  statusEl.classList.remove('is-success');
  statusEl.classList.add('is-error');
  statusEl.textContent = `시트 로딩 실패: ${SHEET_SRC} 파일을 확인하세요.`;
});

document.addEventListener('keydown', (event) => {
  const dir = mapKeyToDir(event);
  if (!dir) return;
  event.preventDefault();
  keys.add(dir);
});

document.addEventListener('keyup', (event) => {
  const dir = mapKeyToDir(event);
  if (!dir) return;
  keys.delete(dir);
});

window.addEventListener('blur', () => {
  keys.clear();
});

sheetImg.src = SHEET_SRC;
requestAnimationFrame(loop);
