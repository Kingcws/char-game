const canvas = document.getElementById('skeletal-canvas');
const ctx = canvas.getContext('2d');
const walkBtn = document.getElementById('walk-btn');
const stopBtn = document.getElementById('stop-btn');
const resetBtn = document.getElementById('reset-btn');
const speedRange = document.getElementById('speed-range');
const speedValue = document.getElementById('speed-value');
const statusEl = document.getElementById('skeletal-status');

const HERO_SRC = '../../assets/characters/hero.png';
const BG_SRC = '../../assets/backgrounds/field.png';
const EXPECTED_SIZE = 48;
const SCALE = 3;
const BASE_RAD_PER_SEC = 6.0;
const BASE_MOVE_SPEED = 160; // px/sec
const MAX_SWING_RAD = 0.55;

// 48x48 hero.png 부위별 원본 영역(sx, sy, sw, sh) 및 회전축(px, py)
const PARTS = {
  head:          { sx: 12, sy: 5,  sw: 24, sh: 18, px: 12, py: 18 },
  faceFeatures:  { sx: 16, sy: 12, sw: 16, sh: 7 },
  torso:         { sx: 15, sy: 23, sw: 18, sh: 13, px: 9,  py: 6.5 },
  leftArmUpper:  { sx: 10, sy: 24, sw: 5,  sh: 6,  px: 3,  py: 2 },
  leftArmLower:  { sx: 10, sy: 30, sw: 5,  sh: 5,  px: 3,  py: 0 },
  rightArmUpper: { sx: 33, sy: 24, sw: 5,  sh: 6,  px: 2,  py: 2 },
  rightArmLower: { sx: 33, sy: 30, sw: 5,  sh: 5,  px: 2,  py: 0 },
  leftLeg:       { sx: 15, sy: 36, sw: 9,  sh: 9,  px: 5,  py: 0 },
  rightLeg:      { sx: 24, sy: 36, sw: 9,  sh: 9,  px: 4,  py: 0 },
};

const heroImg = new Image();
const bgImg = new Image();

let isHeroReady = false;
let isBgReady = false;
let isAutoWalking = false;
let phase = 0;
let speed = Number(speedRange.value);
let lastTime = 0;

let posX = canvas.width / 2;
let posY = 230;
let facing = 1; // 1: 오른쪽, -1: 왼쪽
let isSideLooking = false;

const keys = new Set();

function mapKeyToDir(event) {
  const k = event.key.toLowerCase();
  const c = event.code;
  if (k === 'arrowup' || k === 'w' || c === 'KeyW') return 'up';
  if (k === 'arrowdown' || k === 's' || c === 'KeyS') return 'down';
  if (k === 'arrowleft' || k === 'a' || c === 'KeyA') return 'left';
  if (k === 'arrowright' || k === 'd' || c === 'KeyD') return 'right';
  return null;
}

function drawPart(part, pivotX, pivotY, angleRad) {
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angleRad);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    heroImg,
    part.sx,
    part.sy,
    part.sw,
    part.sh,
    -part.px * SCALE,
    -part.py * SCALE,
    part.sw * SCALE,
    part.sh * SCALE
  );
  ctx.restore();
}

function drawBentArm(upper, lower, shoulderX, shoulderY, shoulderAngle, elbowAngle) {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(shoulderAngle);
  ctx.imageSmoothingEnabled = false;

  // 상박 그리기
  ctx.drawImage(
    heroImg,
    upper.sx,
    upper.sy,
    upper.sw,
    upper.sh,
    -upper.px * SCALE,
    -upper.py * SCALE,
    upper.sw * SCALE,
    upper.sh * SCALE
  );

  // 팔꿈치 관절로 이동 후 하박을 앞쪽으로 구부려 그리기
  ctx.translate(0, (upper.sh - upper.py) * SCALE);
  ctx.rotate(elbowAngle);
  ctx.drawImage(
    heroImg,
    lower.sx,
    lower.sy,
    lower.sw,
    lower.sh,
    -lower.px * SCALE,
    -lower.py * SCALE,
    lower.sw * SCALE,
    lower.sh * SCALE
  );

  ctx.restore();
}

function drawHead(pivotX, pivotY, angleRad, lookForward) {
  const head = PARTS.head;
  const face = PARTS.faceFeatures;

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angleRad);
  ctx.imageSmoothingEnabled = false;

  ctx.drawImage(
    heroImg,
    head.sx,
    head.sy,
    head.sw,
    head.sh,
    -head.px * SCALE,
    -head.py * SCALE,
    head.sw * SCALE,
    head.sh * SCALE
  );

  // 좌우 이동 시 눈·입을 진행 방향(+x)으로 이동시켜 좌/우를 직접 보도록 표현
  if (lookForward) {
    const faceOffsetX = (face.sx - head.sx - head.px) * SCALE;
    const faceOffsetY = (face.sy - head.sy - head.py) * SCALE;

    // 기존 눈·입 영역을 피부색으로 덮은 뒤 앞쪽으로 2.5px 이동해 다시 그림
    ctx.fillStyle = '#ecc09a';
    ctx.fillRect(faceOffsetX, faceOffsetY, face.sw * SCALE, face.sh * SCALE);
    ctx.drawImage(
      heroImg,
      face.sx,
      face.sy,
      face.sw,
      face.sh,
      faceOffsetX + 2.5 * SCALE,
      faceOffsetY,
      face.sw * SCALE,
      face.sh * SCALE
    );
  }

  ctx.restore();
}

function drawBackground() {
  if (isBgReady) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    return;
  }

  ctx.fillStyle = '#1b4332';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function render() {
  drawBackground();
  if (!isHeroReady) return;

  const isKeyMoving = keys.size > 0;
  const activeWalk = isKeyMoving || isAutoWalking;
  const swing = activeWalk || phase !== 0 ? Math.sin(phase) * MAX_SWING_RAD : 0;
  const bobY = activeWalk ? Math.abs(Math.sin(phase)) * -5 : 0;

  // 팔과 다리가 서로 반대 방향으로 회전, 달릴 때 팔꿈치를 앞쪽(-0.95 rad)으로 구부림
  const leftArmAngle = swing;
  const rightArmAngle = -swing;
  const leftLegAngle = -swing;
  const rightLegAngle = swing;
  const elbowBend = activeWalk ? -0.95 : 0;
  const headAngle = activeWalk ? 0.06 + swing * 0.08 : 0;

  ctx.save();
  ctx.translate(Math.round(posX), Math.round(posY + bobY));
  ctx.scale(facing, 1);

  // 로컬 중심(0, 0) 기준으로 다리 -> 몸통 -> 구부린 팔 -> 머리 순으로 그리기
  drawPart(PARTS.leftLeg, -4 * SCALE, 6.5 * SCALE, leftLegAngle);
  drawPart(PARTS.rightLeg, 4 * SCALE, 6.5 * SCALE, rightLegAngle);
  drawPart(PARTS.torso, 0, 0, 0);
  drawBentArm(PARTS.leftArmUpper, PARTS.leftArmLower, -10 * SCALE, -3.5 * SCALE, leftArmAngle, elbowBend);
  drawBentArm(PARTS.rightArmUpper, PARTS.rightArmLower, 10 * SCALE, -3.5 * SCALE, rightArmAngle, elbowBend);
  drawHead(0, -6.5 * SCALE, headAngle, isSideLooking);

  ctx.restore();
}

function updateControls() {
  walkBtn.disabled = !isHeroReady || isAutoWalking;
  stopBtn.disabled = !isHeroReady || !isAutoWalking;
  resetBtn.disabled = !isHeroReady;
  speedValue.textContent = `${speed.toFixed(1)}x`;
}

function updateStatus() {
  if (!isHeroReady) return;
  const dirText = isSideLooking ? (facing === 1 ? '오른쪽 보기' : '왼쪽 보기') : '정면';
  const modeText = keys.size > 0 ? '키보드 이동' : isAutoWalking ? '자동 걷기' : '대기';
  statusEl.textContent = `${modeText} (${dirText}) | 좌표 (${Math.round(posX)}, ${Math.round(posY)}) | 속도 ${speed.toFixed(1)}x | 방향키·WASD 이동`;
}

function update(dt) {
  if (!isHeroReady) return;

  let dx = 0;
  let dy = 0;
  if (keys.has('up')) dy -= 1;
  if (keys.has('down')) dy += 1;
  if (keys.has('left')) {
    dx -= 1;
    facing = -1;
    isSideLooking = true;
  }
  if (keys.has('right')) {
    dx += 1;
    facing = 1;
    isSideLooking = true;
  }

  if ((keys.has('up') || keys.has('down')) && dx === 0) {
    isSideLooking = false;
  }

  const isKeyMoving = dx !== 0 || dy !== 0;

  if (isKeyMoving) {
    const len = Math.hypot(dx, dy);
    const moveDist = BASE_MOVE_SPEED * speed * dt;
    posX += (dx / len) * moveDist;
    posY += (dy / len) * moveDist;

    const minX = 16 * SCALE;
    const maxX = canvas.width - 16 * SCALE;
    const minY = 26 * SCALE;
    const maxY = canvas.height - 18 * SCALE;
    posX = Math.max(minX, Math.min(maxX, posX));
    posY = Math.max(minY, Math.min(maxY, posY));
  }

  if (isKeyMoving || isAutoWalking) {
    phase += dt * BASE_RAD_PER_SEC * speed;
  } else {
    phase = 0;
  }

  if (isKeyMoving) {
    updateStatus();
  }
}

function loop(timestamp) {
  const dt = lastTime ? Math.min(0.05, (timestamp - lastTime) / 1000) : 0;
  lastTime = timestamp;

  update(dt);
  render();
  requestAnimationFrame(loop);
}

walkBtn.addEventListener('click', () => {
  if (!isHeroReady) return;
  isAutoWalking = true;
  updateControls();
  updateStatus();
});

stopBtn.addEventListener('click', () => {
  if (!isHeroReady) return;
  isAutoWalking = false;
  updateControls();
  updateStatus();
});

resetBtn.addEventListener('click', () => {
  if (!isHeroReady) return;
  isAutoWalking = false;
  keys.clear();
  phase = 0;
  posX = canvas.width / 2;
  posY = 230;
  facing = 1;
  isSideLooking = false;
  speed = 1.0;
  speedRange.value = '1.0';
  updateControls();
  updateStatus();
  render();
});

speedRange.addEventListener('input', () => {
  speed = Number(speedRange.value);
  updateControls();
  updateStatus();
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
  if (keys.size === 0) {
    updateStatus();
  }
});

window.addEventListener('blur', () => {
  keys.clear();
  updateStatus();
});

bgImg.addEventListener('load', () => {
  isBgReady = true;
  render();
});

bgImg.addEventListener('error', () => {
  isBgReady = false;
  statusEl.classList.remove('is-success');
  statusEl.classList.add('is-error');
  statusEl.textContent = `배경 이미지 로딩 실패: ${BG_SRC} (기본 배경으로 표시)`;
  render();
});

heroImg.addEventListener('load', () => {
  if (heroImg.naturalWidth < EXPECTED_SIZE || heroImg.naturalHeight < EXPECTED_SIZE) {
    isHeroReady = false;
    updateControls();
    statusEl.classList.remove('is-success');
    statusEl.classList.add('is-error');
    statusEl.textContent = `이미지 크기 오류: 최소 ${EXPECTED_SIZE}×${EXPECTED_SIZE}px 필요 (실제 ${heroImg.naturalWidth}×${heroImg.naturalHeight}px)`;
    return;
  }

  isHeroReady = true;
  statusEl.classList.remove('is-error');
  statusEl.classList.add('is-success');
  updateControls();
  updateStatus();
  render();
});

heroImg.addEventListener('error', () => {
  isHeroReady = false;
  updateControls();
  statusEl.classList.remove('is-success');
  statusEl.classList.add('is-error');
  statusEl.textContent = `캐릭터 이미지 로딩 실패: ${HERO_SRC} 파일을 확인하세요.`;
  render();
});

updateControls();
bgImg.src = BG_SRC;
heroImg.src = HERO_SRC;
requestAnimationFrame(loop);
