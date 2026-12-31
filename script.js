const menuButtons = document.querySelectorAll('.menu-btn');
const statusText = document.getElementById('status-text');

menuButtons.forEach((btn) => {
  btn.addEventListener('mouseenter', () => {
    const title = btn.querySelector('.menu-title')?.textContent;
    const href = btn.getAttribute('href');
    if (statusText && title && href) {
      statusText.textContent = `${title} → ${href}`;
    }
  });

  btn.addEventListener('mouseleave', () => {
    if (statusText) {
      statusText.textContent = '원하는 메뉴를 클릭하거나 숫자 키(1~5)를 눌러 이동하세요.';
    }
  });
});

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const target = document.querySelector(`.menu-btn[data-key="${event.key}"]`);
  if (target) {
    window.location.href = target.getAttribute('href');
  }
});
