// part5.js — Главный игровой цикл, управление на iPhone и автосохранение

let lastFrameTime = performance.now();
let saveTimer = 0;

function loadProgress() {
  try {
    const raw = localStorage.getItem("bassBattleSave_v2");
    if (!raw) return;
    const saved = JSON.parse(raw);
    const keys = [
      "cash", "trackIdx", "vol", "gain", "subsonic", "lpf",
      "subId", "ampId", "powerId", "deadId",
      "fuseBlown", "mirrorFallen", "cracks", "coilHealth"
    ];
    keys.forEach(k => {
      if (saved[k] !== undefined) STATE[k] = saved[k];
    });
  } catch (e) {}
}

function saveProgress() {
  try {
    const data = {
      cash: Math.floor(STATE.cash),
      trackIdx: STATE.trackIdx,
      vol: STATE.vol,
      gain: STATE.gain,
      subsonic: STATE.subsonic,
      lpf: STATE.lpf,
      subId: STATE.subId,
      ampId: STATE.ampId,
      powerId: STATE.powerId,
      deadId: STATE.deadId,
      fuseBlown: STATE.fuseBlown,
      mirrorFallen: STATE.mirrorFallen,
      cracks: STATE.cracks,
      coilHealth: STATE.coilHealth
    };
    localStorage.setItem("bassBattleSave_v2", JSON.stringify(data));
  } catch (e) {}
}

function initUI() {
  // 1. Заполняем список 10 треков
  const trackSelect = document.getElementById("track-select");
  TRACKS.forEach((tr, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = tr.name;
    trackSelect.appendChild(opt);
  });
  trackSelect.value = STATE.trackIdx;
  trackSelect.addEventListener("change", (e) => {
    STATE.trackIdx = parseInt(e.target.value, 10);
    AUDIO.step = 0;
  });

  // 2. Переключение вкладок
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      const target = document.getElementById(btn.dataset.tab);
      if (target) target.classList.add("active");
      if (btn.dataset.tab === "panel-garage") renderGarage();
    });
  });

  // 3. Ползунки громкости и настроек усилка
  bindSlider("vol-slider", "vol-num", "vol", "");
  bindSlider("gain-slider", "gain-num", "gain", "%");
  bindSlider("subsonic-slider", "subsonic-num", "subsonic", " Гц");
  bindSlider("lpf-slider", "lpf-num", "lpf", " Гц");

  // 4. Кнопка ВАЛИТЬ / СТОП (с разблокировкой AudioContext для iOS Safari)
  const btnPlay = document.getElementById("btn-play");
  btnPlay.addEventListener("click", () => {
    initAudio();
    if (AUDIO.ctx && AUDIO.ctx.state === "suspended") {
      AUDIO.ctx.resume();
    }

    if (STATE.fuseBlown) {
      STATE.alertText = "СГОРЕЛ ПРЕДОХРАНИТЕЛЬ! ЗАМЕНИ В ГАРАЖЕ";
      return;
    }
    if (STATE.coilHealth <= 0) {
      STATE.alertText = "САБВУФЕР СГОРЕЛ! ПЕРЕМОТКА В ГАРАЖЕ";
      return;
    }

    STATE.isPlaying = !STATE.isPlaying;
    if (STATE.isPlaying) {
      AUDIO.nextNoteTime = AUDIO.ctx.currentTime + 0.05;
      btnPlay.textContent = "⏹ СТОП";
      btnPlay.style.background = "#475569";
    } else {
      btnPlay.textContent = "▶ ВАЛИТЬ";
      btnPlay.style.background = "#e11d48";
    }
  });

  // 5. Педаль ГАЗА (работает при удержании пальцем или мышью)
  const btnGas = document.getElementById("btn-gas");
  const setGas = (active) => {
    STATE.gasPressed = active;
    btnGas.style.background = active ? "#0284c7" : "#272732";
    btnGas.textContent = active ? "⚡ ОБОРОТЫ: 3000!" : "⚡ ГАЗ (2500 об/мин)";
  };

  btnGas.addEventListener("touchstart", (e) => { e.preventDefault(); setGas(true); }, { passive: false });
  btnGas.addEventListener("touchend", (e) => { e.preventDefault(); setGas(false); });
  btnGas.addEventListener("touchcancel", () => setGas(false));
  btnGas.addEventListener("mousedown", () => setGas(true));
  btnGas.addEventListener("mouseup", () => setGas(false));
  btnGas.addEventListener("mouseleave", () => setGas(false));
}

function bindSlider(sliderId, labelId, stateKey, suffix) {
  const slider = document.getElementById(sliderId);
  const label = document.getElementById(labelId);
  slider.value = STATE[stateKey];
  label.textContent = STATE[stateKey] + suffix;

  slider.addEventListener("input", (e) => {
    STATE[stateKey] = parseInt(e.target.value, 10);
    label.textContent = STATE[stateKey] + suffix;
  });
}

function updateHUD() {
  const voltEl = document.getElementById("volt-val");
  const splEl = document.getElementById("spl-val");
  const tempEl = document.getElementById("temp-val");
  const cashEl = document.getElementById("cash-val");
  const banner = document.getElementById("alert-banner");
  const btnPlay = document.getElementById("btn-play");

  voltEl.textContent = STATE.voltage.toFixed(1) + " V";
  voltEl.style.color = STATE.voltage < 11.5 ? "#ef4444" : (STATE.voltage < 12.6 ? "#fbbf24" : "#38bdf8");

  splEl.textContent = STATE.spl.toFixed(1) + " dB";

  tempEl.textContent = Math.round(STATE.coilTemp) + "°C";
  tempEl.style.color = STATE.coilTemp > 105 ? "#ef4444" : (STATE.coilTemp > 80 ? "#fbbf24" : "#4ade80");

  cashEl.textContent = Math.floor(STATE.cash).toLocaleString("ru-RU") + " ₽";

  if (STATE.alertText) {
    banner.textContent = STATE.alertText;
    banner.style.display = "block";
  } else {
    banner.style.display = "none";
  }

  // Синхронизация кнопки если вырубило пред или сгорел саб
  if (!STATE.isPlaying && btnPlay.textContent !== "▶ ВАЛИТЬ") {
    btnPlay.textContent = "▶ ВАЛИТЬ";
    btnPlay.style.background = "#e11d48";
  }
}

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  tickAudioScheduler();
  updatePhysics(dt, AUDIO.currentBassLevel, AUDIO.currentFreq);
  updateAudioParams();
  renderScene(dt);
  updateHUD();

  saveTimer += dt;
  if (saveTimer >= 3.0) {
    saveTimer = 0;
    saveProgress();
  }

  requestAnimationFrame(gameLoop);
}

// Запуск при загрузке страницы
window.addEventListener("DOMContentLoaded", () => {
  loadProgress();
  initGraphics();
  initUI();
  renderGarage();
  requestAnimationFrame(gameLoop);
});
