// part2.js — Реальные SPL/Front треки (music/1.mp3 .. 8.mp3) + загрузка с iPhone + звуки поломок

const TRACKS = [
  { name: "1. Extreme Bass Test (25-45 Гц — Замер)", file: "music/1.mp3", peakFreq: 33 },
  { name: "2. Drift Phonk 808 (Повседнев / Ветер)",   file: "music/2.mp3", peakFreq: 31 },
  { name: "3. MADNESS Low Bass (Тест просадов)",     file: "music/3.mp3", peakFreq: 29 },
  { name: "4. Shadow Memphis Slowed (28 Гц Жесть)",  file: "music/4.mp3", peakFreq: 28 },
  { name: "5. Cartoon - On & On (Тест фронта)",      file: "music/5.mp3", peakFreq: 42 },
  { name: "6. Elektronomia - Sky High (Рупора)",     file: "music/6.mp3", peakFreq: 45 },
  { name: "7. Janji - Heroes Tonight (Мидбас)",      file: "music/7.mp3", peakFreq: 40 },
  { name: "8. Different Heaven - My Heart (Панч)",   file: "music/8.mp3", peakFreq: 38 }
];

const AUDIO = {
  ctx: null,
  player: null,
  source: null,
  analyser: null,
  freqData: null,
  masterGain: null,
  shaper: null,
  noiseBuffer: null,
  currentBassLevel: 0,
  currentFreq: 33,
  beltOsc: null,
  beltGain: null,
  useCustom: false,
  lastKnockTime: 0,
  lastRattleTime: 0
};

function makeSatCurve(amount) {
  const n = 44100;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = amount === 0 ? x : Math.tanh(x * amount);
  }
  return curve;
}

function initAudio() {
  if (AUDIO.ctx) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  AUDIO.ctx = new AudioCtx();

  AUDIO.player = new Audio();
  AUDIO.player.crossOrigin = "anonymous";
  AUDIO.player.loop = true;
  AUDIO.player.src = TRACKS[STATE.trackIdx].file;

  AUDIO.source = AUDIO.ctx.createMediaElementSource(AUDIO.player);
  AUDIO.analyser = AUDIO.ctx.createAnalyser();
  AUDIO.analyser.fftSize = 2048;
  AUDIO.freqData = new Uint8Array(AUDIO.analyser.frequencyBinCount);

  AUDIO.shaper = AUDIO.ctx.createWaveShaper();
  AUDIO.shaper.curve = makeSatCurve(0);

  AUDIO.masterGain = AUDIO.ctx.createGain();
  AUDIO.masterGain.gain.value = 0.85;

  AUDIO.source.connect(AUDIO.analyser);
  AUDIO.analyser.connect(AUDIO.shaper);
  AUDIO.shaper.connect(AUDIO.masterGain);
  AUDIO.masterGain.connect(AUDIO.ctx.destination);

  const bufSize = AUDIO.ctx.sampleRate * 1.5;
  AUDIO.noiseBuffer = AUDIO.ctx.createBuffer(1, bufSize, AUDIO.ctx.sampleRate);
  const data = AUDIO.noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

  AUDIO.beltOsc = AUDIO.ctx.createOscillator();
  AUDIO.beltOsc.type = "sawtooth";
  AUDIO.beltOsc.frequency.value = 2400;
  AUDIO.beltGain = AUDIO.ctx.createGain();
  AUDIO.beltGain.gain.value = 0;
  AUDIO.beltOsc.connect(AUDIO.beltGain);
  AUDIO.beltGain.connect(AUDIO.ctx.destination);
  AUDIO.beltOsc.start();
}

function selectBuiltinTrack(idx) {
  STATE.trackIdx = idx;
  AUDIO.useCustom = false;
  STATE.customTrackName = "";
  if (!AUDIO.player) return;

  const wasPlaying = STATE.isPlaying;
  AUDIO.player.src = TRACKS[idx].file;
  if (wasPlaying && !STATE.fuseBlown && STATE.coilHealth > 0) {
    AUDIO.player.play();
  }
}

function loadCustomAudioFile(file) {
  initAudio();
  if (AUDIO.ctx.state === "suspended") AUDIO.ctx.resume();

  const url = URL.createObjectURL(file);
  AUDIO.player.src = url;
  AUDIO.useCustom = true;
  STATE.customTrackName = file.name.replace(/\.[^/.]+$/, "");
  STATE.isPlaying = true;
  AUDIO.player.play();
}

function updateAudioParams() {
  if (!AUDIO.ctx || !AUDIO.player) return;

  const volNorm = STATE.isPlaying ? (STATE.vol / 62) : 0;
  AUDIO.masterGain.gain.setTargetAtTime(volNorm, AUDIO.ctx.currentTime, 0.05);

  AUDIO.shaper.curve = makeSatCurve(STATE.isClipping ? 2.8 : 0);

  if (STATE.beltSqueal && STATE.isPlaying) {
    AUDIO.beltOsc.frequency.setTargetAtTime(2200 + Math.random() * 600, AUDIO.ctx.currentTime, 0.04);
    AUDIO.beltGain.gain.setTargetAtTime(0.05, AUDIO.ctx.currentTime, 0.05);
  } else {
    AUDIO.beltGain.gain.setTargetAtTime(0, AUDIO.ctx.currentTime, 0.05);
  }

  if (STATE.isPlaying && !STATE.fuseBlown && STATE.coilHealth > 0) {
    if (AUDIO.player.paused) AUDIO.player.play();
  } else {
    if (!AUDIO.player.paused) AUDIO.player.pause();
  }
}

function playRattle(level) {
  const now = AUDIO.ctx.currentTime;
  if (now - AUDIO.lastRattleTime < 0.09) return;
  AUDIO.lastRattleTime = now;

  const src = AUDIO.ctx.createBufferSource();
  src.buffer = AUDIO.noiseBuffer;
  const filt = AUDIO.ctx.createBiquadFilter();
  filt.type = "bandpass";
  filt.frequency.value = 260 + Math.random() * 140;
  filt.Q.value = 5;
  const gain = AUDIO.ctx.createGain();
  gain.gain.setValueAtTime(level, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  src.connect(filt);
  filt.connect(gain);
  gain.connect(AUDIO.ctx.destination);
  src.start(now);
  src.stop(now + 0.085);
}

function playCoilKnock() {
  const now = AUDIO.ctx.currentTime;
  if (now - AUDIO.lastKnockTime < 0.11) return;
  AUDIO.lastKnockTime = now;

  const osc = AUDIO.ctx.createOscillator();
  const gain = AUDIO.ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(45, now + 0.04);
  gain.gain.setValueAtTime(0.45, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  osc.connect(gain);
  gain.connect(AUDIO.ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

function tickAudioScheduler() {
  if (!AUDIO.ctx || !STATE.isPlaying || STATE.fuseBlown || STATE.coilHealth <= 0 || !AUDIO.analyser) {
    AUDIO.currentBassLevel = 0;
    return;
  }

  AUDIO.analyser.getByteFrequencyData(AUDIO.freqData);
  const binHz = AUDIO.ctx.sampleRate / AUDIO.analyser.fftSize;
  let maxVal = 0;
  let peakHz = AUDIO.useCustom ? 32 : TRACKS[STATE.trackIdx].peakFreq;

  for (let i = 1; i <= 7; i++) {
    if (AUDIO.freqData[i] > maxVal) {
      maxVal = AUDIO.freqData[i];
      peakHz = Math.round(i * binHz);
    }
  }

  AUDIO.currentBassLevel = Math.pow(maxVal / 255, 1.25);
  AUDIO.currentFreq = Math.max(24, Math.min(65, peakHz));

  if (AUDIO.currentBassLevel > 0.65) {
    if (getDead().lvl < 2 && STATE.vol > 20) {
      playRattle(getDead().lvl === 0 ? 0.12 : 0.035);
    }
    if (STATE.bottomingOut) {
      playCoilKnock();
    }
  }
}
