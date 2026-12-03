
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");

const computerBtn = document.getElementById("computerBtn");
const twoPlayerBtn = document.getElementById("twoPlayerBtn");
const difficultyBox = document.getElementById("difficulty");
const soundBtn = document.getElementById("soundBtn");

const scoreXText = document.getElementById("scoreX");
const scoreOText = document.getElementById("scoreO");
const scoreDrawText = document.getElementById("scoreDraw");

const playerOneName = document.getElementById("playerOneName");
const playerTwoName = document.getElementById("playerTwoName");

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = true;

let mode = "computer";
let difficulty = "easy";
let soundOn = true;

let scoreX = 0;
let scoreO = 0;
let scoreDraw = 0;

const winPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

// Sound effect
function playSound(frequency = 400) {
  if (!soundOn) return;

  try {
    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audio.currentTime + 0.15
    );

    oscillator.stop(audio.currentTime + 0.15);
    oscillator.onended = () => audio.close();
  } catch (error) {
    console.log("Sound unavailable");
  }
}

// Check winner
function getWinner(arr) {
  for (let pattern of winPatterns) {
    const [a, b, c] = pattern;

    if (
      arr[a] &&
      arr[a] === arr[b] &&
      arr[b] === arr[c]
    ) {
      return {
        winner: arr[a],
        pattern: pattern
      };
    }
  }

  return null;
}

// Handle a cell click
function handleClick(event) {
  const index = Number(event.target.dataset.index);

  if (!gameActive || board[index] !== "") return;

  makeMove(index, currentPlayer);

  if (!gameActive) return;

  if (mode === "computer") {
    currentPlayer = "O";
    statusText.textContent = "Computer's turn";

    setTimeout(computerMove, 400);
  } else {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.textContent = currentPlayer + "'s turn";
  }
}

// Make a move
function makeMove(index, player) {
  if (!gameActive || board[index] !== "") return;

  board[index] = player;

  cells[index].textContent = player;
  cells[index].classList.add(player.toLowerCase());

  playSound(player === "X" ? 450 : 550);

  checkGame();
}

// Check game status
function checkGame() {
  const result = getWinner(board);

  if (result) {
    gameActive = false;

    result.pattern.forEach(index => {
      cells[index].classList.add("winner");
    });

    if (result.winner === "X") {
      scoreX++;
    } else {
      scoreO++;
    }

    updateScore();

    if (mode === "computer") {
      statusText.textContent =
        result.winner === "X" ? "You won! 🎉" : "Computer won!";
    } else {
      statusText.textContent = result.winner + " wins! 🎉";
    }

    playSound(700);
    return;
  }

  if (!board.includes("")) {
    gameActive = false;
    scoreDraw++;
    updateScore();
    statusText.textContent = "It's a draw!";
  }
}

// Computer move
function computerMove() {
  if (!gameActive || mode !== "computer") return;

  let index;

  if (difficulty === "easy") {
    index = randomMove();
  } else if (difficulty === "medium") {
    index = mediumMove();
  } else {
    index = hardMove();
  }

  if (index !== undefined) {
    makeMove(index, "O");
  }

  if (gameActive) {
    currentPlayer = "X";
    statusText.textContent = "Your turn";
  }
}

// Random move
function randomMove() {
  const available = board
    .map((value, index) => value === "" ? index : null)
    .filter(index => index !== null);

  return available[Math.floor(Math.random() * available.length)];
}

// Find a winning or blocking move
function findWinningMove(player) {
  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = player;

      const wins = getWinner(board);

      board[i] = "";

      if (wins) return i;
    }
  }

  return null;
}

// Medium difficulty
function mediumMove() {
  // Try to win
  let move = findWinningMove("O");
  if (move !== null) return move;

  // Block the player
  move = findWinningMove("X");
  if (move !== null) return move;

  // Take center
  if (board[4] === "") return 4;

  // Otherwise random
  return randomMove();
}

// Hard difficulty: Minimax algorithm
function minimax(arr, isMaximizing) {
  const result = getWinner(arr);

  if (result?.winner === "O") return 10;
  if (result?.winner === "X") return -10;
  if (!arr.includes("")) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;

    for (let i = 0; i < 9; i++) {
      if (arr[i] === "") {
        arr[i] = "O";
        let score = minimax(arr, false);
        arr[i] = "";
        bestScore = Math.max(score, bestScore);
      }
    }

    return bestScore;
  } else {
    let bestScore = Infinity;

    for (let i = 0; i < 9; i++) {
      if (arr[i] === "") {
        arr[i] = "X";
        let score = minimax(arr, true);
        arr[i] = "";
        bestScore = Math.min(score, bestScore);
      }
    }

    return bestScore;
  }
}

function hardMove() {
  let bestScore = -Infinity;
  let bestMove;

  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = "O";

      let score = minimax(board, false);

      board[i] = "";

      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }

  return bestMove;
}

// Update score display
function updateScore() {
  scoreXText.textContent = scoreX;
  scoreOText.textContent = scoreO;
  scoreDrawText.textContent = scoreDraw;
}

// Start a new game
function newGame() {
  board = ["", "", "", "", "", "", "", "", ""];
  currentPlayer = "X";
  gameActive = true;

  cells.forEach(cell => {
    cell.textContent = "";
    cell.className = "cell";
  });

  statusText.textContent = "Your turn";
}

// Change game mode
computerBtn.addEventListener("click", () => {
  mode = "computer";

  computerBtn.classList.add("active");
  twoPlayerBtn.classList.remove("active");

  difficultyBox.style.display = "flex";

  playerOneName.textContent = "You (X)";
  playerTwoName.textContent = "Computer (O)";

  newGame();
});

twoPlayerBtn.addEventListener("click", () => {
  mode = "twoPlayer";

  twoPlayerBtn.classList.add("active");
  computerBtn.classList.remove("active");

  difficultyBox.style.display = "none";

  playerOneName.textContent = "Player 1 (X)";
  playerTwoName.textContent = "Player 2 (O)";

  newGame();
});

// Difficulty selection
document.querySelectorAll(".difficulty button").forEach(button => {
  button.addEventListener("click", () => {
    difficulty = button.dataset.level;

    document.querySelectorAll(".difficulty button")
      .forEach(btn => btn.classList.remove("active"));

    button.classList.add("active");

    newGame();
  });
});

// Sound on/off
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? "Sound: On" : "Sound: Off";
});

// New game
document.getElementById("newGameBtn").addEventListener("click", newGame);

// Reset score
document.getElementById("resetBtn").addEventListener("click", () => {
  scoreX = 0;
  scoreO = 0;
  scoreDraw = 0;

  updateScore();
  newGame();
});

// Cell events
cells.forEach(cell => {
  cell.addEventListener("click", handleClick);
});
