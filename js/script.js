// ===============================
// 🔥 SUPABASE CONFIG
// ===============================
const supabaseUrl = "https://yqhthiaskajgrpykauza.supabase.co";
const supabaseKey = "sb_publishable_cnGhSngeSM8bNVnjCgdN-A_8X8I_S-6";

const db = window.supabase.createClient(supabaseUrl, supabaseKey);

// ===============================
// 🎮 VARIABLES DEL JUEGO
// ===============================
let questions = [];
let selectedQuestions = [];
let currentQuestion = 0;
let score = 0;
let playerName = "";

// ===============================
// 🎯 ELEMENTOS DEL DOM
// ===============================
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const startBtn = document.getElementById("start-btn");
const playerNameInput = document.getElementById("player-name");

const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const progressEl = document.getElementById("progress");
const resultText = document.getElementById("result-text");

// ===============================
// 🚀 INICIO DEL JUEGO
// ===============================
startBtn.addEventListener("click", startGame);

async function startGame() {
  playerName = playerNameInput.value.trim();

  if (playerName === "") {
    alert("Ingrese su nombre");
    return;
  }

  try {
    const response = await fetch("questions/questions.json"); // 🔥 ruta corregida
    questions = await response.json();

    selectedQuestions = shuffleArray(questions).slice(0, 15);

    currentQuestion = 0;
    score = 0;

    startScreen.classList.add("hidden");
    quizScreen.classList.remove("hidden");

    loadQuestion();

  } catch (error) {
    console.error("Error cargando preguntas:", error);
  }
}

// ===============================
// ❓ CARGAR PREGUNTA
// ===============================
function loadQuestion() {
  const q = selectedQuestions[currentQuestion];

  questionEl.classList.remove("fade-in");
  void questionEl.offsetWidth;
  questionEl.classList.add("fade-in");

  questionEl.textContent = q.question;
  optionsEl.innerHTML = "";

  progressEl.textContent = `Pregunta ${currentQuestion + 1} de 15`;

  q.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.textContent = option;
    button.classList.add("option-btn");

    button.style.animationDelay = `${index * 0.1}s`;

    button.addEventListener("click", () => checkAnswer(index, button));

    optionsEl.appendChild(button);
  });
}

// ===============================
// ✅ CHECK RESPUESTA
// ===============================
function checkAnswer(index, clickedButton) {
  const correctIndex = selectedQuestions[currentQuestion].answer;
  const buttons = document.querySelectorAll(".option-btn");

  buttons.forEach(btn => btn.disabled = true);

  if (index === correctIndex) {
    clickedButton.classList.add("correct");
    score++;
  } else {
    clickedButton.classList.add("wrong");
    buttons[correctIndex].classList.add("correct");
  }

  setTimeout(() => {
    currentQuestion++;

    if (currentQuestion < 15) {
      loadQuestion();
    } else {
      showResult();
    }
  }, 1200);
}

// ===============================
// 🏁 RESULTADO FINAL
// ===============================
async function showResult() {
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  resultText.textContent = `Tu puntaje fue ${score} de 15`;

  await saveScore(playerName, score);
  await loadLeaderboard();
}

// ===============================
// 💾 GUARDAR SCORE
// ===============================
async function saveScore(name, score) {
  const { error } = await db
    .from("scores")
    .insert([{ name: name, score: score }]);

  if (error) {
    console.error("Error guardando:", error);
  }
}

// ===============================
// 📊 LEADERBOARD
// ===============================
async function loadLeaderboard() {
  const list = document.getElementById("leaderboard-list");
  list.innerHTML = "";

  const { data, error } = await db
    .from("scores")
    .select("*")
    .order("score", { ascending: false })
    .limit(5);

  if (error) {
    console.error("Error cargando:", error);
    return;
  }

  data.forEach((player, index) => {
    const li = document.createElement("li");
    li.textContent = `${index + 1}. ${player.name} - ${player.score}`;
    list.appendChild(li);
  });
}

// ===============================
// 🔀 MEZCLAR
// ===============================
function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

// ===============================
// 🔄 CARGAR LEADERBOARD AL INICIO
// ===============================
loadLeaderboard();