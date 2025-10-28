const imageSets = [
  "apple.PNG", "banana.PNG", "grapes.PNG", "strawbery.PNG",
  "cherry.PNG", "kiwi.PNG", "pineapple.PNG", "watermellon.PNG",
  "avacado.PNG", "lemon.PNG", "coconut.PNG", "eggplant.PNG",
  "corn.PNG", "carrot.PNG", "cookie.PNG", "donut.PNG"
];

const gameBoard = document.getElementById("gameBoard");
const restartBtn = document.getElementById("restartBtn");
const themeBtn = document.getElementById("themeBtn");
const message = document.getElementById("message");
const movesEl = document.getElementById("moves");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");

const correctSound = document.getElementById("correctSound");
const wrongSound = document.getElementById("wrongSound");
const bgMusic = document.getElementById("bgMusic");

let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let score = 0;
let timer;
let timeLimit = 60;
let currentTime;
let pairsCount = 8;
let currentLevel = "hard";

// ---- Timer ----
function startTimer() {
  clearInterval(timer);
  currentTime = timeLimit;
  timerEl.textContent = `Time: ${currentTime}s`;
  timer = setInterval(() => {
    currentTime--;
    timerEl.textContent = `Time: ${currentTime}s`;
    if(currentTime <= 0) {
      clearInterval(timer);
      message.textContent = "⏰ Time's Up! Try Again!";
      disableBoard();
      stopMusic();
    }
  }, 1000);
}

// ---- Shuffle ----
function shuffle(array) {
  return array.sort(() => 0.5 - Math.random());
}

// ---- Disable Board ----
function disableBoard() {
  document.querySelectorAll(".card").forEach(card => card.removeEventListener("click", flipCard));
}

// ---- Setup Level ----
function setupLevel() {
  flippedCards = [];
  matchedPairs = 0;
  moves = 0;
  score = 0;
  movesEl.textContent = "Moves: 0";
  scoreEl.textContent = "Score: 0";
  message.textContent = "";

  if(currentLevel === "easy") pairsCount = 4;
  else if(currentLevel === "medium") pairsCount = 6;
  else pairsCount = 8;

  startTimer();
  bgMusic.currentTime = 0;
  bgMusic.volume = 0.3;
  bgMusic.play();

  let gameImages = shuffle([...imageSets].slice(0, pairsCount));
  gameImages = shuffle([...gameImages, ...gameImages]);

  createBoard(gameImages);
}

// ---- Create Board ----
function createBoard(images) {
  gameBoard.innerHTML = '';
  images.forEach(imgSrc => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.name = imgSrc;
    card.innerHTML = `
      <div class="front">?</div>
      <img class="back" src="${imgSrc}" alt="${imgSrc}">
    `;
    card.addEventListener("click", flipCard);
    gameBoard.appendChild(card);
  });
}

// ---- Flip Card ----
function flipCard() {
  if (flippedCards.length < 2 && !this.classList.contains("flip")) {
    this.classList.add("flip");
    flippedCards.push(this);

    if (flippedCards.length === 2) {
      moves++;
      movesEl.textContent = `Moves: ${moves}`;
      setTimeout(checkMatch, 800);
    }
  }
}

// ---- Check Match ----
function checkMatch() {
  const [card1, card2] = flippedCards;
  if (card1.dataset.name === card2.dataset.name) {
    matchedPairs++;
    score += 10;
    correctSound.play();
    scoreEl.textContent = `Score: ${score}`;
    card1.classList.add("matched");
    card2.classList.add("matched");
    if(matchedPairs === pairsCount) {
      message.textContent = `🎉 You Won! Score: ${score} 🎉`;
      clearInterval(timer);
      startConfetti();
      stopMusic();
    }
  } else {
    score -= 2;
    scoreEl.textContent = `Score: ${score}`;
    wrongSound.play();
    setTimeout(() => {
      card1.classList.remove("flip");
      card2.classList.remove("flip");
    }, 500);
  }
  flippedCards = [];
}

// ---- Light/Dark Mode ----
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeBtn.textContent = document.body.classList.contains("dark") ? "☀️ Light Mode" : "🌙 Dark Mode";
});

// ---- Restart ----
restartBtn.addEventListener("click", setupLevel);

// ---- Set Level ----
function setLevel(level) {
  currentLevel = level;
  setupLevel();
}

// ---- Stop Music ----
function stopMusic() {
  bgMusic.pause();
  bgMusic.currentTime = 0;
}

// ---- Confetti Animation ----
function startConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  let confetti = [];
  for(let i=0; i<150; i++) {
    confetti.push({
      x: Math.random()*canvas.width,
      y: Math.random()*canvas.height-100,
      r: Math.random()*6+4,
      d: Math.random()*10+2,
      color: `hsl(${Math.random()*360}, 100%, 50%)`,
      tilt: Math.random()*10-10,
      tiltAngleIncrement: Math.random()*0.07+0.05
    });
  }

  function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    confetti.forEach(c => {
      ctx.beginPath();
      ctx.lineWidth = c.r/2;
      ctx.strokeStyle = c.color;
      ctx.moveTo(c.x + c.tilt + c.r/4, c.y);
      ctx.lineTo(c.x + c.tilt, c.y + c.tilt + c.r/4);
      ctx.stroke();
      c.tilt += c.tiltAngleIncrement;
      c.y += (Math.cos(c.d) + 3 + c.r/2)/2;
      if(c.y > canvas.height) c.y = -10;
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// ---- Initialize ----
setupLevel();
