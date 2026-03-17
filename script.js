const gridSize = 20;
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreNode = document.getElementById("score");
const statusNode = document.getElementById("status");
const restartBtn = document.getElementById("restart");

const tile = canvas.width / gridSize;

const opposite = {
  ArrowUp: "ArrowDown",
  ArrowDown: "ArrowUp",
  ArrowLeft: "ArrowRight",
  ArrowRight: "ArrowLeft"
};

const directions = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }
};

const alias = {
  w: "ArrowUp",
  W: "ArrowUp",
  s: "ArrowDown",
  S: "ArrowDown",
  a: "ArrowLeft",
  A: "ArrowLeft",
  d: "ArrowRight",
  D: "ArrowRight"
};

let snake;
let food;
let currentDirection;
let pendingDirection;
let score;
let started;
let isPaused;
let gameOver;

function randomFood() {
  while (true) {
    const next = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize)
    };

    if (!snake.some((part) => part.x === next.x && part.y === next.y)) {
      return next;
    }
  }
}

function resetGame() {
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 }
  ];
  currentDirection = "ArrowRight";
  pendingDirection = currentDirection;
  score = 0;
  started = false;
  isPaused = false;
  gameOver = false;
  food = randomFood();
  scoreNode.textContent = String(score);
  statusNode.textContent = "Нажми любую стрелку, чтобы начать.";
  draw();
}

function handleInput(rawKey) {
  if (gameOver) {
    return;
  }

  const key = alias[rawKey] || rawKey;

  if (key === " ") {
    if (!started) {
      return;
    }

    isPaused = !isPaused;
    statusNode.textContent = isPaused ? "Пауза" : "Продолжаем";
    return;
  }

  if (!directions[key]) {
    return;
  }

  if (opposite[currentDirection] === key && started) {
    return;
  }

  pendingDirection = key;

  if (!started) {
    started = true;
    statusNode.textContent = "";
  }
}

function step() {
  if (!started || isPaused || gameOver) {
    draw();
    return;
  }

  currentDirection = pendingDirection;

  const head = snake[0];
  const delta = directions[currentDirection];
  const next = {
    x: (head.x + delta.x + gridSize) % gridSize,
    y: (head.y + delta.y + gridSize) % gridSize
  };

  if (snake.some((part) => part.x === next.x && part.y === next.y)) {
    gameOver = true;
    statusNode.textContent = "Игра окончена. Нажми «Рестарт».";
    draw();
    return;
  }

  snake.unshift(next);

  if (next.x === food.x && next.y === food.y) {
    score += 1;
    scoreNode.textContent = String(score);
    food = randomFood();
  } else {
    snake.pop();
  }

  draw();
}

function drawGrid() {
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;

  for (let i = 0; i <= gridSize; i += 1) {
    const p = i * tile;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(canvas.width, p);
    ctx.stroke();
  }
}

function drawCell(point, color) {
  const margin = 1.5;
  ctx.fillStyle = color;
  ctx.fillRect(point.x * tile + margin, point.y * tile + margin, tile - margin * 2, tile - margin * 2);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  drawCell(food, "#ff566f");

  snake.forEach((segment, index) => {
    drawCell(segment, index === 0 ? "#9df5aa" : "#67df7b");
  });
}

window.addEventListener("keydown", (event) => {
  handleInput(event.key);
});

restartBtn.addEventListener("click", resetGame);

resetGame();
setInterval(step, 120);
