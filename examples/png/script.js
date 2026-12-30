const stage = document.getElementById("stage");
const hero = document.getElementById("hero");
const status = document.getElementById("status");
let x = 0, y = 0, facing = 1;
const steps = {
    arrowleft: [-10, 0], a: [-10, 0],
    arrowright: [10, 0], d: [10, 0],
    arrowup: [0, -10], w: [0, -10],
    arrowdown: [0, 10], s: [0, 10]
};
function draw() {
    x = Math.max(0, Math.min(x, stage.clientWidth - hero.offsetWidth));
    y = Math.max(0, Math.min(y, stage.clientHeight - hero.offsetHeight));
    hero.style.left = x + "px";
    hero.style.top = y + "px";
    hero.style.transform = "scaleX(" + facing + ")";
    status.textContent = "x: " + x + " · y: " + y;
}
stage.addEventListener("keydown", e => {
    const move = steps[e.key.toLowerCase()];
    if (!move) return;
    e.preventDefault();
    x += move[0]; y += move[1];
    if (move[0]) facing = Math.sign(move[0]);
    draw();
});
window.addEventListener("resize", draw);
hero.addEventListener("error", () => {
    status.textContent = "hero.png 경로를 확인하세요.";
});
draw();