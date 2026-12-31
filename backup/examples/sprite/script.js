const canvas = document.getElementById('sprite-canvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('canvas-status');

const HERO_SRC = '../../assets/characters/hero.png';
const SCALE = 3;
const STEP = 10;

const heroImg = new Image();
let isLoaded = false;
let x = 0;
let y = 0;
let facing = 1; // 1: 오른쪽, -1: 왼쪽

function drawScene() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!isLoaded) return;

  const drawWidth = heroImg.naturalWidth * SCALE;
  const drawHeight = heroImg.naturalHeight * SCALE;
  const maxX = Math.max(0, canvas.width - drawWidth);
  const maxY = Math.max(0, canvas.height - drawHeight);

  x = Math.max(0, Math.min(maxX, x));
  y = Math.max(0, Math.min(maxY, y));

  ctx.save();
  // 픽셀 아트 확대 시 흐림(안티앨리어싱) 방지
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x + drawWidth / 2, y + drawHeight / 2);
  ctx.scale(facing, 1);
  ctx.drawImage(heroImg, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  ctx.restore();

  const dirLabel = facing === 1 ? '오른쪽' : '왼쪽';
  statusEl.textContent = `hero.png 로딩 완료 (${heroImg.naturalWidth}×${heroImg.naturalHeight}px → ${SCALE}배) | 좌표: x=${x}, y=${y} (${dirLabel}) | 방향키·WASD 이동`;
}

heroImg.addEventListener('load', () => {
  isLoaded = true;
  const drawWidth = heroImg.naturalWidth * SCALE;
  const drawHeight = heroImg.naturalHeight * SCALE;
  x = Math.floor((canvas.width - drawWidth) / 2);
  y = Math.floor((canvas.height - drawHeight) / 2);
  statusEl.classList.remove('is-error');
  statusEl.classList.add('is-success');
  drawScene();
});

heroImg.addEventListener('error', () => {
  isLoaded = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  statusEl.classList.remove('is-success');
  statusEl.classList.add('is-error');
  statusEl.textContent = `hero.png 로딩 실패: ${HERO_SRC} 파일을 확인하세요.`;
});

document.addEventListener('keydown', (event) => {
  if (!isLoaded) return;
  const key = event.key.toLowerCase();
  const code = event.code;

  if (key === 'arrowup' || key === 'w' || code === 'KeyW') {
    event.preventDefault();
    y -= STEP;
  } else if (key === 'arrowdown' || key === 's' || code === 'KeyS') {
    event.preventDefault();
    y += STEP;
  } else if (key === 'arrowleft' || key === 'a' || code === 'KeyA') {
    event.preventDefault();
    x -= STEP;
    facing = -1;
  } else if (key === 'arrowright' || key === 'd' || code === 'KeyD') {
    event.preventDefault();
    x += STEP;
    facing = 1;
  } else {
    return;
  }

  drawScene();
});

heroImg.src = HERO_SRC;
