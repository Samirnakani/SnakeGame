// AUDIO FILES
const bgMusic = new Audio("sounds/bg.mp3");
bgMusic.loop = true;    
bgMusic.volume = 0.4;   

const gameOverSound = new Audio("sounds/game_over.mp3");
gameOverSound.loop = false;
gameOverSound.volume = 0.8;

const eatSound = new Audio("sounds/eat.mp3");
eatSound.volume = 0.6;
eatSound.loop = false;

// ELEMENTS
const board = document.querySelector(".board");
const scoreEl = document.querySelector(".b");
const highscoreEl = document.querySelector(".a");
const timeEl = document.querySelector(".c");
const restartBtn = document.querySelector(".restart");
const startBtn = document.querySelector(".start");

// VARIABLES
const CELL = 40;
const col = board.clientWidth / CELL;
const row = board.clientHeight / CELL;

let grid = {};
let snake = [{ x: 3, y: 3 }];
let direction = "down";
let head = null;
let food = null;

let score = 0;
let highscore = Number(localStorage.getItem("highscore")) || 0;

let gameInterval = null;
let timerInterval = null;
let isStarted = false;
let isGameOver = false;


let seconds = 0;
let minutes = 0;

// CREATE BOARD
for (let x = 0; x < row; x++) {
  for (let y = 0; y < col; y++) {
    const cell = document.createElement("div");
    cell.classList.add("block");
    grid[`${x}-${y}`] = cell;
    board.appendChild(cell);
  }
}

// FODD SPAWN
function spawnFood() {
  // remove old food visually
  if (food) {
    grid[`${food.x}-${food.y}`].classList.remove("food");
  }

  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * row),
      y: Math.floor(Math.random() * col),
    };
  } while (snake.some(seg => seg.x === newFood.x && seg.y === newFood.y));

  food = newFood;
}

// TIMER
function startTimer() {
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    seconds++;
    if (seconds === 60) {
      seconds = 0;
      minutes++;
    }

    timeEl.textContent =
      `Time: ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, 1000);
}

// MOVE SNAKE
function moveSnake() {
  if (direction === "down") head = { x: snake[0].x + 1, y: snake[0].y };
  else if (direction === "up") head = { x: snake[0].x - 1, y: snake[0].y };
  else if (direction === "right") head = { x: snake[0].x, y: snake[0].y + 1 };
  else if (direction === "left") head = { x: snake[0].x, y: snake[0].y - 1 };
}

// GAME LOOP
function render() {
  if (!isStarted || isGameOver) return;

  moveSnake();

  // wall collision
  if (head.x < 0 || head.x >= row || head.y < 0 || head.y >= col) {
    endGame();
    return;
  }

  // self collision
  if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
    endGame();
    return;
  }

  // remove old snake
  snake.forEach(seg => {
    grid[`${seg.x}-${seg.y}`].classList.remove("snake");
  });

  // eat food
 if (head.x === food.x && head.y === food.y) {
  eatSound.currentTime = 0;
  eatSound.play();

  score++;
  if (score > highscore) {
    highscore = score;
    localStorage.setItem("highscore", highscore);
  }

  spawnFood();
  snake.unshift(head);
} else {
  snake.unshift(head);
  snake.pop();
}

  // draw snake
  snake.forEach(seg => {
    grid[`${seg.x}-${seg.y}`].classList.add("snake");
  });

  // draw food (ONLY ONCE)
  grid[`${food.x}-${food.y}`].classList.add("food");

  // UI
  scoreEl.textContent = `Score: ${score}`;
  highscoreEl.textContent = `High score: ${highscore}`;
}

// START GAME
function startGame() {
  if (isStarted) return;

  isStarted = true;
  isGameOver = false;

  startBtn.classList.add("hidden");
  restartBtn.classList.add("hidden");

  bgMusic.currentTime = 0;
bgMusic.play();


  score = 0;
  seconds = 0;
  minutes = 0;

  timeEl.textContent = "Time: 00:00";

  spawnFood();
  startTimer();

  gameInterval = setInterval(render, 200);
}

// END GAME
function endGame() {
 if (isGameOver) return;

  isGameOver = true;
  isStarted = false;

  // stop background music
  bgMusic.pause();
  bgMusic.currentTime = 0;

  // play game over sound
  gameOverSound.currentTime = 0;
  gameOverSound.play();

  clearInterval(gameInterval);
  clearInterval(timerInterval);

  restartBtn.classList.remove("hidden");
  
  
}

// CONTROLES
addEventListener("keydown", e => {
  if (e.key === "Enter" && !isStarted) startGame();

  if (e.key === "ArrowUp" && direction !== "down") direction = "up";
  if (e.key === "ArrowDown" && direction !== "up") direction = "down";
  if (e.key === "ArrowLeft" && direction !== "right") direction = "left";
  if (e.key === "ArrowRight" && direction !== "left") direction = "right";
});

// BUTTONS
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", () => location.reload());

// INITIAL UI
timeEl.textContent = "Time: 00:00";
highscoreEl.textContent = `High score: ${highscore}`;
