const defaultState = {
  money: 1500,
  recordDb: 121.0,
  rivalIndex: 0,
  levels: { sub: 0, amp: 0, power: 0, vibro: 0 }
};

let state = JSON.parse(localStorage.getItem("bassBattleSave")) || JSON.parse(JSON.stringify(defaultState));

function saveState() {
  localStorage.setItem("bassBattleSave", JSON.stringify(state));
}

let isBattling = false;
let battleTime = 15.0;
let peakBattleDb = 0;
let currentDb = 0;
let voltage = 14.2;
let coilTemp = 28.0;
let rpm = 850;
let isGasPressed = false;
let isClipping = false;
let audioBassLevel = 0;

let audioCtx = null;
let osc = null;
let subGain = null;
let analyser = null;
let freqData = null;
let customAudioEl = null;
let customSource = null;
let isCustomMp3 = false;
let beatTimer = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    freqData = new Uint8Array(analyser.frequencyBinCount);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function stopSound() {
  if (osc) { try { osc.stop(); osc.disconnect(); } catch (e) {} osc = null; }
  if (beatTimer) { clearInterval(beatTimer); beatTimer = null; }
  if (customAudioEl) { customAudioEl.pause(); customAudioEl.currentTime = 0; }
}

function startSound() {
  initAudio();
  stopSound();

  const trackVal = document.getElementById("track-select").value;
  const gainNorm = Number(document.getElementById("ctrl-gain").value) / 100;

  if (isCustomMp3 && customAudioEl) {
    customAudioEl.volume = Math.min(1, gainNorm * 1.1);
    customAudioEl.play().catch(() => {});
    return;
  }

  subGain = audioCtx.createGain();
  subGain.gain.value = gainNorm * 0.45;
  subGain.connect(analyser);
  analyser.connect(audioCtx.destination);

  if (trackVal === "808") {
    const notes = new Array(36, 32, 40, 30);
    let step = 0;
    const playStep = () => {
      if (!isBattling) return;
      const now = audioCtx.currentTime;
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(notes[step % notes.length] * 1.8, now);
      o.frequency.exponentialRampToValueAtTime(notes[step % notes.length], now + 0.08);

      const vol = (Number(document.getElementById("ctrl-gain").value) / 100) * 0.55;
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.01, now + 0.36);

      o.connect(g);
      g.connect(analyser);
      o.start(now);
      o.stop(now + 0.38);
      step++;
    };
    playStep();
    beatTimer = setInterval(playStep, 400);
  } else {
    const freq = Number(trackVal);
    osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    osc.connect(subGain);
    osc.start();
  }
}

document.getElementById("mp3-upload").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  initAudio();
  const url = URL.createObjectURL(file);
  if (!customAudioEl) {
    customAudioEl = new Audio();
    customAudioEl.crossOrigin = "anonymous";
    customSource = audioCtx.createMediaElementSource(customAudioEl);
    customSource.connect(analyser);
    analyser.connect(audioCtx.destination);
  }
  customAudioEl.src = url;
  isCustomMp3 = true;

  const sel = document.getElementById("track-select");
  let opt = sel.querySelector('option[value="custom"]');
  if (!opt) {
    opt = document.createElement("option");
    opt.value = "custom";
    sel.appendChild(opt);
  }
  opt.textContent = "🎵 " + file.name.slice(0, 22);
  sel.value = "custom";
});

document.getElementById("track-select").addEventListener("change", (e) => {
  isCustomMp3 = e.target.value === "custom";
});

const canvas = document.getElementById("game-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07080d);
scene.fog = new THREE.FogExp2(0x07080d, 0.045);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(3.4, 2.1, 4.6);
camera.lookAt(0, 0.7, 0);

const ambientLight = new THREE.AmbientLight(0x404866, 1.4);
scene.add(ambientLight);

const neonPink = new THREE.PointLight(0xff2a5f, 3.5, 15);
neonPink.position.set(-3, 3, 2);
scene.add(neonPink);

const neonBlue = new THREE.PointLight(0x38bdf8, 3.5, 15);
neonBlue.position.set(3, 2.5, -2);
scene.add(neonBlue);

const grid = new THREE.GridHelper(30, 30, 0xff2a5f, 0x1a1f33);
scene.add(grid);

const carGroup = new THREE.Group();
scene.add(carGroup);

const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.4, roughness: 0.35 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x11131a, metalness: 0.2, roughness: 0.7 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.1 });

const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.55, 4.1), bodyMat);
lowerBody.position.y = 0.55;
carGroup.add(lowerBody);

const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 2.5), bodyMat);
cabin.position.set(0, 1.05, 0.15);
carGroup.add(cabin);

const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.55), glassMat);
windshield.position.set(0, 1.05, 1.41);
windshield.rotation.x = -0.35;
carGroup.add(windshield);

const trunkDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.9), bodyMat);
trunkDoor.position.set(0, 1.48, -1.45);
trunkDoor.rotation.x = 0.45;
carGroup.add(trunkDoor);

const subBox = new THREE.Mesh(
  new THREE.BoxGeometry(1.1, 0.52, 0.65),
  new THREE.MeshStandardMaterial({ color: 0x1e2230, roughness: 0.8 })
);
subBox.position.set(0, 0.85, -1.55);
carGroup.add(subBox);

const coneMat = new THREE.MeshStandardMaterial({ color: 0xff2a5f, roughness: 0.4 });
const subCone = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.12, 24), coneMat);
subCone.rotation.x = Math.PI / 2;
subCone.position.set(0, 0.86, -1.89);
carGroup.add(subCone);

const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20);
wheelGeo.rotateZ(Math.PI / 2);
const wheelPositions = new Array(
  new Array(-0.88, 0.34, 1.25),
  new Array(0.88, 0.34, 1.25),
  new Array(-0.88, 0.34, -1.25),
  new Array(0.88, 0.34, -1.25)
);
wheelPositions.forEach((pos) => {
  const w = new THREE.Mesh(wheelGeo, darkMat);
  w.position.set(pos[0], pos[1], pos[2]);
  carGroup.add(w);
});

function resizeRenderer() {
  const container = document.getElementById("canvas-container");
  const w = container.clientWidth;
  const h = container.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resizeRenderer);
resizeRenderer();

function updateTopUI() {
  const rival = GAME_DATA.rivals[Math.min(state.rivalIndex, GAME_DATA.rivals.length - 1)];
  document.getElementById("ui-money").textContent = Math.floor(state.money);
  document.getElementById("ui-league").textContent = rival.league;
  document.getElementById("ui-record").textContent = state.recordDb.toFixed(1);
  document.getElementById("rival-name").textContent = "Соперник: " + rival.name;
  document.getElementById("rival-db").textContent = rival.targetDb.toFixed(1);
  document.getElementById("prize-label").textContent = "Награда: +" + rival.reward + " ₽";
}

function renderGarage() {
  const list = document.getElementById("garage-list");
  list.innerHTML = "";
  GAME_DATA.upgrades.forEach((cat) => {
    const curLvl = state.levels[cat.id];
    const curItem = cat.levels[curLvl];
    const nextItem = cat.levels[curLvl + 1];

    const card = document.createElement("div");
    card.className = "item-card";
    card.innerHTML = `
      <div class="item-info">
        <h4>${cat.name}: ${curItem.title}</h4>
        <p>${nextItem ? "След: " + nextItem.title + " (" + nextItem.desc + ")" : "Максимальный уровень!"}</p>
      </div>
      <button class="buy-btn" ${!nextItem || state.money < nextItem.price ? "disabled" : ""}>
        ${nextItem ? nextItem.price + " ₽" : "МАКС"}
      </button>
    `;
    if (nextItem) {
      card.querySelector("button").addEventListener("click", () => {
        if (state.money >= nextItem.price) {
          state.money -= nextItem.price;
          state.levels[cat.id]++;
          saveState();
          updateTopUI();
          renderGarage();
        }
      });
    }
    list.appendChild(card);
  });
}

function renderBook() {
  const list = document.getElementById("book-list");
  list.innerHTML = "";
  GAME_DATA.bookChapters.forEach((ch) => {
    const div = document.createElement("div");
    div.className = "book-card";
    div.innerHTML = `<h4>${ch.title}</h4><p>${ch.text}</p>`;
    list.appendChild(div);
  });
}

new Array("gain", "lpf", "sub", "port").forEach((id) => {
  const el = document.getElementById("ctrl-" + id);
  el.addEventListener("input", () => {
    document.getElementById("val-" + id).textContent = el.value;
    if (subGain && id === "gain") {
      subGain.gain.value = (Number(el.value) / 100) * 0.45;
    }
  });
});

const gasBtn = document.getElementById("btn-gas");
gasBtn.addEventListener("pointerdown", () => { isGasPressed = true; });
window.addEventListener("pointerup", () => { isGasPressed = false; });

document.getElementById("btn-ad-bonus").addEventListener("click", () => {
  state.money += 2000;
  saveState();
  updateTopUI();
  renderGarage();
  alert("Бонус +2000 ₽ зачислен на баланс!");
});

document.getElementById("btn-start-battle").addEventListener("click", () => {
  if (isBattling) return;
  isBattling = true;
  battleTime = 15.0;
  peakBattleDb = 0;
  coilTemp = 30.0;
  voltage = 14.2;

  document.getElementById("btn-start-battle").disabled = true;
  document.getElementById("rival-badge").classList.remove("hidden");
  startSound();
});

document.getElementById("btn-close-modal").addEventListener("click", () => {const gV = Number(document.getElementById("ctrl-gain").value), lpf = Number(document.getElementById("ctrl-lpf").value);
const subF = Number(document.getElementById("ctrl-sub").value), port = Number(document.getElementById("ctrl-port").value);
const tr = document.getElementById("track-select").value, trF = (tr === "808" || tr === "custom") ? 36 : Number(tr);
if (battling) {
timer -= dt; document.getElementById("battle-timer").textContent = Math.max(0, timer).toFixed(1) + "с";
if (analyser && fData) { analyser.getByteFrequencyData(fData); bassLvl = Math.max(0.35, (fData[0]+fData[1]+fData[2])/765); }
else bassLvl = 0.85;
const pEff = Math.max(0.75, 1.05 - Math.abs(port - trF) * 0.015);
curDb = (sub.baseDb + vib.dbBonus) * (0.72 + (gV / 100) * 0.34 * Math.sqrt(amp.powerMult)) * pEff * (lpf < 55 ? 0.85 : 1) * (subF > port ? 0.82 : 1) * (0.94 + bassLvl * 0.08);
if (curDb > peakDb) peakDb = curDb;
const drain = Math.max(0, (gV / 100) * (sub.maxPower / 600) * amp.powerMult - (rpm / 1000) * 0.75 * pwr.chargeSpeed) / pwr.voltDropResist;
volt += ((14.3 - drain * 2.2) - volt) * dt * 3;
clip = gV > 76 || volt < 12.1;
temp = clip ? temp + ((gV - 65) * 0.35 / amp.heatResist) * dt : Math.max(28, temp - 4 * dt);
if (volt < 11.0) endBattle("protect");
else if (temp >= 105) endBattle("burn");
else if (timer <= 0) endBattle("time");
} else {
curDb += (0 - curDb) * dt * 8; volt += (14.2 - volt) * dt * 4; temp = Math.max(28, temp - 6 * dt); clip = false; bassLvl = 0;
document.getElementById("battle-timer").textContent = "ГОТОВ";
}
document.getElementById("live-db").textContent = curDb.toFixed(1);
const vEl = document.getElementById("live-volt"); vEl.textContent = ⚡ ${volt.toFixed(1)} В; vEl.className = volt < 11.8 ? "volt-low" : "volt-ok";
const tEl = document.getElementById("live-temp"); tEl.textContent = 🌡 ${Math.round(temp)}°C; tEl.className = temp > 75 ? "temp-hot" : "temp-ok";
document.getElementById("live-clip").className = clip ? "clip-on" : "clip-off";
const flex = battling ? Math.pow(gV / 100, 1.5) * (0.5 + bassLvl) : 0;
cone.position.z = -1.89 - Math.sin(el * 55) * 0.06 * flex;
cabin.position.y = 1.05 + Math.sin(el * 70) * 0.015 * flex;
camera.position.x = Math.sin(el * 0.35) * 4.5; camera.position.z = Math.cos(el * 0.35) * 4.5; camera.lookAt(0, 0.75, 0);
renderer.render(scene, camera);
}
updateUI(); renderGarage(); renderBook(); loop();
