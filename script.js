const statusEl = document.getElementById("status");
const defaultMessage = "실습 메뉴에서 원하는 예제를 선택하세요.";

if (statusEl) {
  statusEl.textContent = defaultMessage;

  document.querySelectorAll(".menu-btn").forEach((btn) => {
    const desc = btn.dataset.desc;
    if (!desc) return;

    btn.addEventListener("mouseenter", () => {
      statusEl.textContent = desc;
    });

    btn.addEventListener("focus", () => {
      statusEl.textContent = desc;
    });

    btn.addEventListener("mouseleave", () => {
      statusEl.textContent = defaultMessage;
    });

    btn.addEventListener("blur", () => {
      statusEl.textContent = defaultMessage;
    });
  });
}
