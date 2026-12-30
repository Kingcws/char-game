const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const hero = new Image();
hero.onload = () => {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#a6ce8d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(hero, 272, 152, 96, 96);
    status.textContent = "Canvas 이미지 출력 성공";
};
hero.onerror = () => {
    status.textContent = "hero.png 경로를 확인하세요.";
};
hero.src = "../../assets/characters/hero.png";