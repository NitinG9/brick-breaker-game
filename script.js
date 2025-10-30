const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let ballRadius = 8;
let x, y, dx, dy, paddleX, rightPressed, leftPressed;
let paddleHeight = 10, paddleWidth = 75;
let brickRowCount = 6, brickColumnCount = 8;
let brickWidth = 50, brickHeight = 15, brickPadding = 10;
let brickOffsetTop = 30, brickOffsetLeft = 25;
let score = 0, lives = 3, level = 1;
let gameRunning = false, gamePaused = false, difficulty = "normal";

const bgMusic = document.getElementById("bgMusic");
const hitSound = document.getElementById("hitSound");
const loseSound = document.getElementById("loseSound");

let bricks = [];
let colors = ["#f06", "#ff0", "#0f0", "#0ff", "#f0f"];

function startGame(mode) {
  difficulty = mode;
  document.getElementById("modeSelection").style.display = "none";
  document.getElementById("controls").style.display = "block";
  document.getElementById("gameCanvas").style.display = "block";
  bgMusic.play();
  initGame();
}

function initGame() {
  x = canvas.width / 2;
  y = canvas.height - 30;
  paddleX = (canvas.width - paddleWidth) / 2;
  rightPressed = false;
  leftPressed = false;
  score = 0;
  lives = 3;
  level = 1;

  switch (difficulty) {
    case "easy": dx = 2; dy = -2; break;
    case "normal": dx = 3; dy = -3; break;
    case "hard": dx = 4; dy = -4; break;
  }

  createBricks();
  draw();
}

function createBricks() {
  bricks = [];
  for (let c = 0; c < brickColumnCount; c++) {
    bricks[c] = [];
    for (let r = 0; r < brickRowCount; r++) {
      bricks[c][r] = { x: 0, y: 0, status: 1 };
    }
  }
}

document.getElementById("startBtn").onclick = () => {
  if (!gameRunning) {
    gameRunning = true;
    bgMusic.play();
    draw();
  }
};

document.getElementById("pauseBtn").onclick = () => {
  gamePaused = !gamePaused;
};

document.getElementById("restartBtn").onclick = () => {
  initGame();
  gameRunning = true;
};

document.getElementById("abortBtn").onclick = () => {
  bgMusic.pause();
  alert("Game Aborted");
  document.location.reload();
};

document.addEventListener("keydown", e => {
  if (e.key === "Right" || e.key === "ArrowRight") rightPressed = true;
  else if (e.key === "Left" || e.key === "ArrowLeft") leftPressed = true;
});

document.addEventListener("keyup", e => {
  if (e.key === "Right" || e.key === "ArrowRight") rightPressed = false;
  else if (e.key === "Left" || e.key === "ArrowLeft") leftPressed = false;
});

// ✅ Touch controls for mobile
canvas.addEventListener("touchmove", e => {
  const rect = canvas.getBoundingClientRect();
  const touchX = e.touches[0].clientX - rect.left;
  paddleX = touchX - paddleWidth / 2;
});

function collisionDetection() {
  for (let c = 0; c < brickColumnCount; c++) {
    for (let r = 0; r < brickRowCount; r++) {
      const b = bricks[c][r];
      if (b.status === 1) {
        if (x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight) {
          dy = -dy;
          b.status = 0;
          hitSound.play();
          score++;
          if (score === brickRowCount * brickColumnCount) nextLevel();
        }
      }
    }
  }
}

function nextLevel() {
  level++;
  dx *= 1.2;
  dy *= 1.2;
  brickRowCount = Math.min(8, brickRowCount + 1);
  brickColumnCount = Math.min(10, brickColumnCount + 1);
  createBricks();
}

function drawBricks() {
  const color = colors[(level - 1) % colors.length];
  for (let c = 0; c < brickColumnCount; c++) {
    for (let r = 0; r < brickRowCount; r++) {
      if (bricks[c][r].status === 1) {
        const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
        const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
        bricks[c][r].x = brickX;
        bricks[c][r].y = brickY;
        ctx.beginPath();
        ctx.rect(brickX, brickY, brickWidth, brickHeight);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.closePath();
      }
    }
  }
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
  ctx.fillStyle = "#0ff";
  ctx.fill();
  ctx.closePath();
}

function drawPaddle() {
  ctx.beginPath();
  ctx.rect(paddleX, canvas.height - paddleHeight - 5, paddleWidth, paddleHeight);
  ctx.fillStyle = "#09f";
  ctx.fill();
  ctx.closePath();
}

function draw() {
  if (!gameRunning || gamePaused) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBricks();
  drawBall();
  drawPaddle();
  collisionDetection();

  if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) dx = -dx;
  if (y + dy < ballRadius) dy = -dy;
  else if (y + dy > canvas.height - ballRadius - paddleHeight - 5) {
    if (x > paddleX && x < paddleX + paddleWidth) dy = -dy;
    else if (y + dy > canvas.height - ballRadius) loseLife();
  }

  if (rightPressed && paddleX < canvas.width - paddleWidth) paddleX += 5;
  else if (leftPressed && paddleX > 0) paddleX -= 5;

  x += dx;
  y += dy;

  document.getElementById("score").textContent =
    `Score: ${score} | Lives: ${lives} | Level: ${level}`;

  requestAnimationFrame(draw);
}

function loseLife() {
  if (lives <= 0) return; // ✅ Prevent negative lives
  lives--;
  loseSound.play();

  if (lives === 0) {
    gameRunning = false;
    bgMusic.pause();
    alert("💥 GAME OVER!");
    document.location.reload();
    return;
  }

  x = canvas.width / 2;
  y = canvas.height - 30;
  dx = -dx;
  dy = -dy;
}
