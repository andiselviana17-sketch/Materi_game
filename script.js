const numberNames = [
  "",
  "satu",
  "dua",
  "tiga",
  "empat",
  "lima",
  "enam",
  "tujuh",
  "delapan",
  "sembilan",
  "sepuluh"
];

const state = {
  selected: 1,
  quizAnswer: 1,
  score: 0,
  drawing: false
};

const tabs = document.querySelectorAll(".tab-button");
const activities = document.querySelectorAll(".activity");
const selectedNumber = document.getElementById("selectedNumber");
const fingerStage = document.getElementById("fingerStage");
const quizFingerStage = document.getElementById("quizFingerStage");
const numberGrid = document.getElementById("numberGrid");
const quizAnswers = document.getElementById("quizAnswers");
const sayNumberBtn = document.getElementById("sayNumberBtn");
const nextNumberBtn = document.getElementById("nextNumberBtn");
const newQuizBtn = document.getElementById("newQuizBtn");
const resetQuizBtn = document.getElementById("resetQuizBtn");
const quizFeedback = document.getElementById("quizFeedback");
const scoreText = document.getElementById("scoreText");
const traceNumber = document.getElementById("traceNumber");
const traceDigit = document.getElementById("traceDigit");
const traceWord = document.getElementById("traceWord");
const traceSheet = document.getElementById("traceSheet");
const traceCanvas = document.getElementById("traceCanvas");
const clearTraceBtn = document.getElementById("clearTraceBtn");
const randomTraceBtn = document.getElementById("randomTraceBtn");
const canvasContext = traceCanvas.getContext("2d");

function randomNumber() {
  return Math.floor(Math.random() * 10) + 1;
}

function handTemplate(count, side) {
  const visible = Math.max(0, Math.min(5, count));
  const fingers = [1, 2, 3, 4, 5]
    .map((number) => `<div class="finger finger-${number}${number > visible ? " folded" : ""}"></div>`)
    .join("");

  return `
    <div class="hand ${side}-hand" aria-label="${visible} jari">
      ${fingers}
      <div class="palm"></div>
      <div class="wrist"></div>
    </div>
  `;
}

function renderHands(target, number) {
  const leftCount = Math.min(number, 5);
  const rightCount = Math.max(0, number - 5);
  target.innerHTML = handTemplate(leftCount, "left") + handTemplate(rightCount, "right");
}

function setSelectedNumber(number) {
  state.selected = number;
  selectedNumber.textContent = number;
  renderHands(fingerStage, number);
  document.querySelectorAll("#numberGrid .number-button").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.number) === number);
  });
}

function renderNumberButtons() {
  numberGrid.innerHTML = "";
  quizAnswers.innerHTML = "";

  for (let number = 1; number <= 10; number += 1) {
    const button = document.createElement("button");
    button.className = "number-button";
    button.type = "button";
    button.dataset.number = number;
    button.textContent = number;
    button.setAttribute("aria-label", `Pilih angka ${number}`);
    button.addEventListener("click", () => setSelectedNumber(number));
    numberGrid.appendChild(button);

    const answer = button.cloneNode(true);
    answer.addEventListener("click", () => checkQuiz(number));
    quizAnswers.appendChild(answer);
  }
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "id-ID";
  utterance.rate = 0.82;
  utterance.pitch = 1.08;
  window.speechSynthesis.speak(utterance);
}

function playTone(success) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const context = new AudioContext();
  const notes = success ? [523, 659, 784] : [392, 330];

  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.001, context.currentTime + index * 0.13);
    gain.gain.exponentialRampToValueAtTime(0.14, context.currentTime + index * 0.13 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + index * 0.13 + 0.12);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(context.currentTime + index * 0.13);
    oscillator.stop(context.currentTime + index * 0.13 + 0.13);
  });
}

function newQuiz() {
  state.quizAnswer = randomNumber();
  renderHands(quizFingerStage, state.quizAnswer);
  quizFeedback.textContent = "Ayo pilih jawaban yang benar.";
}

function checkQuiz(number) {
  if (number === state.quizAnswer) {
    state.score += 10;
    scoreText.textContent = state.score;
    quizFeedback.textContent = `Benar! Itu angka ${number}, dibaca ${numberNames[number]}.`;
    playTone(true);
    window.setTimeout(newQuiz, 900);
    return;
  }

  quizFeedback.textContent = "Coba hitung lagi jarinya satu per satu.";
  playTone(false);
}

function resetQuiz() {
  state.score = 0;
  scoreText.textContent = state.score;
  newQuiz();
}

function renderTraceOptions() {
  traceNumber.innerHTML = "";
  for (let number = 1; number <= 10; number += 1) {
    const option = document.createElement("option");
    option.value = number;
    option.textContent = `${number} - ${numberNames[number]}`;
    traceNumber.appendChild(option);
  }
}

function setTraceNumber(number) {
  traceNumber.value = String(number);
  traceDigit.textContent = number;
  traceWord.textContent = numberNames[number];
  clearCanvas();
}

function resizeCanvas() {
  const rect = traceSheet.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  traceCanvas.width = Math.floor(rect.width * ratio);
  traceCanvas.height = Math.floor(rect.height * ratio);
  traceCanvas.style.width = `${rect.width}px`;
  traceCanvas.style.height = `${rect.height}px`;
  canvasContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  canvasContext.lineCap = "round";
  canvasContext.lineJoin = "round";
  canvasContext.lineWidth = 18;
  canvasContext.strokeStyle = "#1688df";
}

function clearCanvas() {
  resizeCanvas();
  canvasContext.clearRect(0, 0, traceCanvas.width, traceCanvas.height);
}

function canvasPoint(event) {
  const rect = traceCanvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  };
}

function startDrawing(event) {
  state.drawing = true;
  traceCanvas.setPointerCapture(event.pointerId);
  const point = canvasPoint(event);
  canvasContext.beginPath();
  canvasContext.moveTo(point.x, point.y);
}

function draw(event) {
  if (!state.drawing) return;
  const point = canvasPoint(event);
  canvasContext.lineTo(point.x, point.y);
  canvasContext.stroke();
}

function stopDrawing() {
  state.drawing = false;
  canvasContext.closePath();
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.target;
    tabs.forEach((item) => item.classList.toggle("active", item === tab));
    activities.forEach((activity) => activity.classList.toggle("active", activity.id === target));
    if (target === "trace") window.setTimeout(resizeCanvas, 60);
  });
});

sayNumberBtn.addEventListener("click", () => speak(`${state.selected}. ${numberNames[state.selected]}.`));
nextNumberBtn.addEventListener("click", () => {
  const next = state.selected === 10 ? 1 : state.selected + 1;
  setSelectedNumber(next);
});

newQuizBtn.addEventListener("click", newQuiz);
resetQuizBtn.addEventListener("click", resetQuiz);
traceNumber.addEventListener("change", () => setTraceNumber(Number(traceNumber.value)));
clearTraceBtn.addEventListener("click", clearCanvas);
randomTraceBtn.addEventListener("click", () => setTraceNumber(randomNumber()));
traceCanvas.addEventListener("pointerdown", startDrawing);
traceCanvas.addEventListener("pointermove", draw);
traceCanvas.addEventListener("pointerup", stopDrawing);
traceCanvas.addEventListener("pointercancel", stopDrawing);
window.addEventListener("resize", resizeCanvas);

renderNumberButtons();
renderTraceOptions();
setSelectedNumber(1);
resetQuiz();
setTraceNumber(1);
resizeCanvas();
