const heroImg = document.getElementById('hero-img');
const statusEl = document.getElementById('load-status');
const stageEl = document.querySelector('.preview-stage');
const panelEl = document.querySelector('.panel');

const STEP = 10;
const SPRITE_SIZE = 96;

let x = 0;
let y = 0;
let facing = 1; // 1: 오른쪽, -1: 왼쪽

// 스테이지 기준 좌상단(0, 0) 배치 준비
if (stageEl) {
  stageEl.style.position = 'relative';
  stageEl.style.overflow = 'hidden';
}

heroImg.style.position = 'absolute';
heroImg.style.left = '0px';
heroImg.style.top = '0px';
heroImg.style.transformOrigin = 'center center';

// 좌표 표시 요소 생성
const coordEl = document.createElement('p');
coordEl.id = 'coord-status';
coordEl.className = 'status';
coordEl.setAttribute('aria-live', 'polite');
if (panelEl) {
  panelEl.insertBefore(coordEl, statusEl);
}

function getBounds() {
  const stageWidth = stageEl ? stageEl.clientWidth : SPRITE_SIZE;
  const stageHeight = stageEl ? stageEl.clientHeight : SPRITE_SIZE;
  const spriteWidth = heroImg.offsetWidth || SPRITE_SIZE;
  const spriteHeight = heroImg.offsetHeight || SPRITE_SIZE;

  return {
    maxX: Math.max(0, stageWidth - spriteWidth),
    maxY: Math.max(0, stageHeight - spriteHeight),
  };
}

function render() {
  heroImg.style.transform = `translate(${x}px, ${y}px) scaleX(${facing})`;
  const dirLabel = facing === 1 ? '오른쪽' : '왼쪽';
  coordEl.textContent = `좌표: x=${x}, y=${y} | 방향: ${dirLabel}`;
}

function moveBy(dx, dy) {
  const { maxX, maxY } = getBounds();
  x = Math.max(0, Math.min(maxX, x + dx));
  y = Math.max(0, Math.min(maxY, y + dy));

  if (dx < 0) facing = -1;
  if (dx > 0) facing = 1;

  render();
}

function showSuccess() {
  heroImg.classList.remove('is-error');
  statusEl.classList.remove('is-error');
  statusEl.classList.add('is-success');
  statusEl.textContent = `hero.png 로딩 성공 (원본 ${heroImg.naturalWidth}×${heroImg.naturalHeight}px → 표시 96×96px)`;
  render();
}

function showError() {
  heroImg.classList.add('is-error');
  statusEl.classList.remove('is-success');
  statusEl.classList.add('is-error');
  statusEl.textContent = 'hero.png 로딩 실패: ../../assets/characters/hero.png 파일을 확인하세요.';
}

heroImg.addEventListener('load', showSuccess);
heroImg.addEventListener('error', showError);

if (heroImg.complete) {
  if (heroImg.naturalWidth > 0) {
    showSuccess();
  } else {
    showError();
  }
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const code = event.code;

  if (key === 'arrowup' || key === 'w' || code === 'KeyW') {
    event.preventDefault();
    moveBy(0, -STEP);
  } else if (key === 'arrowdown' || key === 's' || code === 'KeyS') {
    event.preventDefault();
    moveBy(0, STEP);
  } else if (key === 'arrowleft' || key === 'a' || code === 'KeyA') {
    event.preventDefault();
    moveBy(-STEP, 0);
  } else if (key === 'arrowright' || key === 'd' || code === 'KeyD') {
    event.preventDefault();
    moveBy(STEP, 0);
  }
});

render();
