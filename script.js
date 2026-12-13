const questions = [
  {
    question: "HTML stands for what?",
    options: [
      "Hyper Trainer Marking Language",
      "HyperText Markup Language",
      "HighText Machine Language",
      "HyperText Marketing Language"
    ],
    answer: 1
  },
  {
    question: "Which language is used to style web pages?",
    options: ["HTML", "Python", "CSS", "SQL"],
    answer: 2
  },
  {
    question: "Which one is a JavaScript data type?",
    options: ["Boolean", "Folder", "Screen", "Browser"],
    answer: 0
  },
  {
    question: "Which HTML tag is used to create a hyperlink?",
    options: ["<link>", "<a>", "<href>", "<url>"],
    answer: 1
  },
  {
    question: "Which symbol is used for a single-line comment in JavaScript?",
    options: ["<!-- -->", "**", "//", "##"],
    answer: 2
  },
  {
    question: "Which method displays a message in the browser console?",
    options: [
      "console.log()",
      "print.console()",
      "message()",
      "write.log()"
    ],
    answer: 0
  },
  {
    question: "Which CSS property changes text color?",
    options: ["font-style", "text-size", "color", "background"],
    answer: 2
  },
  {
    question: "Which HTML tag is used for the largest heading?",
    options: ["<heading>", "<h6>", "<head>", "<h1>"],
    answer: 3
  },
  {
    question: "Which keyword declares a variable that can be reassigned?",
    options: ["const", "let", "fixed", "static"],
    answer: 1
  },
  {
    question: "Which part of a URL usually comes first?",
    options: ["Protocol", "File extension", "Page title", "Image"],
    answer: 0
  }
];

const QUESTION_TIME = 15;

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const nameInput = document.getElementById("player-name");
const startButton = document.getElementById("start-btn");
const nextButton = document.getElementById("next-btn");
const restartButton = document.getElementById("restart-btn");

const welcomeText = document.getElementById("welcome-text");
const questionCount = document.getElementById("question-count");
const progressBar = document.getElementById("progress-bar");
const timerDisplay = document.getElementById("timer");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const feedback = document.getElementById("feedback");

const resultTitle = document.getElementById("result-title");
const resultMessage = document.getElementById("result-message");
const finalScore = document.getElementById("final-score");
const reviewContainer = document.getElementById("review-container");
const leaderboardList = document.getElementById("leaderboard-list");

let playerName = "";
let currentQuestionIndex = 0;
let score = 0;
let timeLeft = QUESTION_TIME;
let timerId = null;
let answered = false;
let playerAnswers = [];

startButton.addEventListener("click", startQuiz);
nextButton.addEventListener("click", goToNextQuestion);
restartButton.addEventListener("click", returnToStart);

nameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    startQuiz();
  }
});

function startQuiz() {
  playerName = nameInput.value.trim() || "Player";
  currentQuestionIndex = 0;
  score = 0;
  playerAnswers = [];

  startScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");

  welcomeText.textContent = `Good luck, ${playerName}!`;
  showQuestion();
}

function showQuestion() {
  clearInterval(timerId);

  answered = false;
  timeLeft = QUESTION_TIME;
  nextButton.disabled = true;
  nextButton.textContent =
    currentQuestionIndex === questions.length - 1 ? "See Results" : "Next";

  feedback.textContent = "";
  feedback.className = "";

  const currentQuestion = questions[currentQuestionIndex];

  questionCount.textContent =
    `Question ${currentQuestionIndex + 1} of ${questions.length}`;

  progressBar.style.width =
    `${(currentQuestionIndex / questions.length) * 100}%`;

  questionText.textContent = currentQuestion.question;
  optionsContainer.innerHTML = "";

  currentQuestion.options.forEach((option, optionIndex) => {
    const button = document.createElement("button");
    button.className = "option-btn";
    button.textContent = option;
    button.addEventListener("click", () => selectAnswer(optionIndex));
    optionsContainer.appendChild(button);
  });

  updateTimer();
  timerId = setInterval(countDown, 1000);
}

function countDown() {
  timeLeft -= 1;
  updateTimer();

  if (timeLeft <= 0) {
    clearInterval(timerId);
    handleTimeout();
  }
}

function updateTimer() {
  timerDisplay.textContent = `${timeLeft}s`;
  timerDisplay.classList.toggle("warning", timeLeft <= 5);
}

function selectAnswer(selectedIndex) {
  if (answered) return;

  answered = true;
  clearInterval(timerId);

  const currentQuestion = questions[currentQuestionIndex];
  const optionButtons = optionsContainer.querySelectorAll(".option-btn");
  const isCorrect = selectedIndex === currentQuestion.answer;

  playerAnswers.push(selectedIndex);

  optionButtons.forEach((button, index) => {
    button.disabled = true;

    if (index === currentQuestion.answer) {
      button.classList.add("correct");
    }
  });

  if (isCorrect) {
    score += 1;
    feedback.textContent = "Correct! 🎉";
    feedback.className = "good";
  } else {
    optionButtons[selectedIndex].classList.add("wrong");
    feedback.textContent = "Not quite. The correct answer is highlighted.";
    feedback.className = "bad";
  }

  nextButton.disabled = false;
}

function handleTimeout() {
  if (answered) return;

  answered = true;

  const currentQuestion = questions[currentQuestionIndex];
  const optionButtons = optionsContainer.querySelectorAll(".option-btn");

  playerAnswers.push(null);

  optionButtons.forEach((button, index) => {
    button.disabled = true;

    if (index === currentQuestion.answer) {
      button.classList.add("correct");
    }
  });

  feedback.textContent = "Time is up! The correct answer is highlighted.";
  feedback.className = "bad";
  nextButton.disabled = false;
}

function goToNextQuestion() {
  if (!answered) return;

  currentQuestionIndex += 1;

  if (currentQuestionIndex < questions.length) {
    showQuestion();
  } else {
    showResults();
  }
}

function showResults() {
  clearInterval(timerId);
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  const percentage = Math.round((score / questions.length) * 100);

  resultTitle.textContent = `Well done, ${playerName}!`;
  resultMessage.textContent = `You answered ${score} out of ${questions.length} questions correctly.`;
  finalScore.textContent = `${percentage}%`;

  progressBar.style.width = "100%";
  createReview();
  saveScore();
  renderLeaderboard();
}

function createReview() {
  reviewContainer.innerHTML = "";

  questions.forEach((question, index) => {
    const chosenIndex = playerAnswers[index];
    const isCorrect = chosenIndex === question.answer;

    const item = document.createElement("div");
    item.className = `review-item ${isCorrect ? "right" : "incorrect"}`;

    const questionHeading = document.createElement("strong");
    questionHeading.textContent = `${index + 1}. ${question.question}`;

    const yourAnswer = document.createElement("div");
    yourAnswer.textContent =
      `Your answer: ${
        chosenIndex === null || chosenIndex === undefined
          ? "No answer"
          : question.options[chosenIndex]
      }`;

    const correctAnswer = document.createElement("div");
    correctAnswer.textContent =
      `Correct answer: ${question.options[question.answer]}`;

    item.append(questionHeading, yourAnswer, correctAnswer);
    reviewContainer.appendChild(item);
  });
}

function saveScore() {
  const scores = getScores();

  scores.push({
    name: playerName,
    score,
    total: questions.length,
    percentage: Math.round((score / questions.length) * 100)
  });

  scores.sort((a, b) => b.score - a.score);
  localStorage.setItem("quizZoneScores", JSON.stringify(scores.slice(0, 5)));
}

function getScores() {
  try {
    return JSON.parse(localStorage.getItem("quizZoneScores")) || [];
  } catch {
    return [];
  }
}

function renderLeaderboard() {
  leaderboardList.innerHTML = "";
  const scores = getScores();

  if (scores.length === 0) {
    const item = document.createElement("li");
    item.textContent = "No scores yet. Be the first!";
    leaderboardList.appendChild(item);
    return;
  }

  scores.forEach((entry) => {
    const item = document.createElement("li");
    item.textContent =
      `${entry.name} — ${entry.score}/${entry.total} (${entry.percentage}%)`;
    leaderboardList.appendChild(item);
  });
}

function returnToStart() {
  clearInterval(timerId);
  resultScreen.classList.add("hidden");
  quizScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
  nameInput.value = playerName === "Player" ? "" : playerName;
  renderLeaderboard();
}

renderLeaderboard();
