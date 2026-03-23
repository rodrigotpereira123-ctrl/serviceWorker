const workInput = document.getElementById("workMinutes");
const breakInput = document.getElementById("breakMinutes");
const modeLabel = document.getElementById("modeLabel");
const timeLeftEl = document.getElementById("timeLeft");
const progressBar = document.getElementById("progressBar");
const startPauseBtn = document.getElementById("startPauseBtn");
const resetBtn = document.getElementById("resetBtn");
const historyList = document.getElementById("historyList");
const totalSessionsEl = document.getElementById("totalSessions");
const testFetchBtn = document.getElementById("testFetchBtn");
const fetchPayloadEl = document.getElementById("fetchPayload");

const HISTORY_KEY = "pomodoroHistoryV1";
const TOTAL_KEY = "pomodoroTotalV1";

let isRunning = false;
let isWorkMode = true;
let totalSecondsForMode = 25 * 60;
let secondsLeft = totalSecondsForMode;
let timerId = null;

function twoDigits(value) {
  return String(value).padStart(2, "0");
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${twoDigits(minutes)}:${twoDigits(seconds)}`;
}

function readNumberInput(input, fallback) {
  const value = Number(input.value);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function getModeSeconds() {
  const work = readNumberInput(workInput, 25) * 60;
  const rest = readNumberInput(breakInput, 5) * 60;
  return isWorkMode ? work : rest;
}

function updateTimerUI() {
  modeLabel.textContent = `Modo: ${isWorkMode ? "Foco" : "Descanso"}`;
  timeLeftEl.textContent = formatTime(secondsLeft);
  const progress = ((totalSecondsForMode - secondsLeft) / totalSecondsForMode) * 100;
  progressBar.style.width = `${Math.max(0, Math.min(100, progress))}%`;
}

function loadHistory() {
  const historyRaw = localStorage.getItem(HISTORY_KEY);
  const totalRaw = localStorage.getItem(TOTAL_KEY);
  const entries = historyRaw ? JSON.parse(historyRaw) : [];
  const total = totalRaw ? Number(totalRaw) : 0;

  totalSessionsEl.textContent = String(total || 0);
  historyList.innerHTML = "";

  entries.forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = `${entry.date} ${entry.time} - Sessao ${entry.sessionNumber}`;
    historyList.appendChild(li);
  });
}

function saveCompletedSession() {
  const now = new Date();
  const historyRaw = localStorage.getItem(HISTORY_KEY);
  const totalRaw = localStorage.getItem(TOTAL_KEY);
  const entries = historyRaw ? JSON.parse(historyRaw) : [];
  const total = (totalRaw ? Number(totalRaw) : 0) + 1;

  const entry = {
    date: now.toLocaleDateString("pt-PT"),
    time: now.toLocaleTimeString("pt-PT"),
    sessionNumber: total,
  };

  entries.unshift(entry);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, 50)));
  localStorage.setItem(TOTAL_KEY, String(total));
  loadHistory();
}

function switchMode() {
  if (isWorkMode) {
    saveCompletedSession();
  }
  isWorkMode = !isWorkMode;
  totalSecondsForMode = getModeSeconds();
  secondsLeft = totalSecondsForMode;
  updateTimerUI();
}

function tick() {
  if (secondsLeft > 0) {
    secondsLeft -= 1;
    updateTimerUI();
    return;
  }

  switchMode();
}

function startTimer() {
  if (isRunning) {
    return;
  }

  isRunning = true;
  startPauseBtn.textContent = "Pausar";
  timerId = setInterval(tick, 1000);
}

function pauseTimer() {
  isRunning = false;
  startPauseBtn.textContent = "Iniciar";
  clearInterval(timerId);
  timerId = null;
}

function resetTimer() {
  pauseTimer();
  isWorkMode = true;
  totalSecondsForMode = readNumberInput(workInput, 25) * 60;
  secondsLeft = totalSecondsForMode;
  updateTimerUI();
}

startPauseBtn.addEventListener("click", () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

resetBtn.addEventListener("click", resetTimer);

workInput.addEventListener("change", () => {
  if (!isRunning && isWorkMode) {
    totalSecondsForMode = readNumberInput(workInput, 25) * 60;
    secondsLeft = totalSecondsForMode;
    updateTimerUI();
  }
});

breakInput.addEventListener("change", () => {
  if (!isRunning && !isWorkMode) {
    totalSecondsForMode = readNumberInput(breakInput, 5) * 60;
    secondsLeft = totalSecondsForMode;
    updateTimerUI();
  }
});

testFetchBtn.addEventListener("click", async () => {
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/todos/1");
    const data = await response.json();
    fetchPayloadEl.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    fetchPayloadEl.textContent = `Erro no fetch: ${error.message}`;
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js");
    } catch (error) {
      console.error("Falha ao registar service worker:", error);
    }
  });

  navigator.serviceWorker.addEventListener("message", (event) => {
    if (!event.data || event.data.type !== "FETCH_PAYLOAD") {
      return;
    }
    const payloadText = JSON.stringify(event.data.payload, null, 2);
    fetchPayloadEl.textContent = `Payload visto no SW:\n${payloadText}`;
  });
}

loadHistory();
updateTimerUI();
