// part2.js — 8 Slowed & 808 треков + загрузка своих MP3 с анализатором + звуки поломок

function parseNums(str) {
  return str.trim().split(/\s+/).map(Number);
}

const TRACKS = [
  {
    name: "1. Locked Up Vibe (Slowed 32 Гц)", bpm: 88, peakFreq: 32,
    chords: ["130.8 155.6 196.0 233.1", "103.8 130.8 155.6 196.0", "87.3 103.8 130.8 155.6", "98.0 116.5 146.8 174.6"],
    bass:   parseNums("32.7 0 0 32.7 0 0 38.9 0 31.0 0 0 29.1 0 0 32.7 49.0"),
    slides: parseNums("0 0 0 0 0 0 1 0 0 0 0 0 0 0 1 0"),
    hats:   parseNums("1 0 1 0 1 0 1 2 1 0 1 0 1 0 2 1")
  },
  {
    name: "2. Midnight Panamera (Slowed 30 Гц)", bpm: 85, peakFreq: 30,
    chords: ["116.5 138.6 174.6 207.7", "92.5 116.5 138.6 174.6", "77.8 92.5 116.5 138.6", "87.3 103.8 130.8 155.6"],
    bass:   parseNums("29.1 0 0 0 29.1 0 34.6 0 27.5 0 0 0 29.1 0 43.6 0"),
    slides: parseNums("0 0 0 0 0 0 1 0 0 0 0 0 0 0 1 0"),
    hats:   parseNums("1 0 1 0 1 0 1 0 1 0 1 0 1 2 1 0")
  },
  {
    name: "3. Black Tint 808 (Slowed 28 Гц)", bpm: 82, peakFreq: 28,
    chords: ["110.0 130.8 164.8 196.0", "87.3 110.0 130.8 164.8", "73.4 87.3 110.0 130.8", "82.4 98.0 123.5 146.8"],
    bass:   parseNums("27.5 27.5 0 0 27.5 0 32.7 0 26.0 0 0 27.5 0 0 41.2 0"),
    slides: parseNums("0 0 0 0 0 0 1 0 0 0 0 0 0 0 1 0"),
    hats:   parseNums("1 0 0 1 1 0 1 0 1 0 0 1 1 0 2 0")
  },
  {
    name: "4. Southern Memphis Tape (34 Гц)", bpm: 94, peakFreq: 34,
    chords: ["138.6 164.8 207.7 246.9", "110.0 138.6 164.8 207.7", "92.5 110.0 138.6 164.8", "103.8 123.5 155.6 185.0"],
    bass:   parseNums("34.6 0 34.6 0 0 34.6 41.2 0 34.6 0 31.0 0 34.6 0 51.9 46.2"),
    slides: parseNums("0 0 0 0 0 0 1 0 0 0 0 0 0 0 1 1"),
    hats:   parseNums("1 1 1 1 1 1 2 1 1 1 1 1 1 2 2 1")
  },
  {
    name: "5. Low Wind Trunk Flex (26 Гц Жесть)", bpm: 80, peakFreq: 26,
    chords: ["103.8 123.5 155.6 185.0", "82.4 103.8 123.5 155.6", "69.3 82.4 103.8 123.5", "77.8 92.5 116.5 138.6"],
    bass:   parseNums("26.0 0 0 0 26.0 0 29.1 0 24.5 0 0 0 26.0 0 38.9 0"),
    slides: parseNums("0 0 0 0 0 0 1 0 0 0 0 0 0 0 1 0"),
    hats:   parseNums("1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0")
  },
  {
    name: "6. Street Smoke & Reverb (33 Гц)", bpm: 90, peakFreq: 33,
    chords: ["130.8 155.6 196.0 233.1", "116.5 138.6 174.6 207.7", "103.8 130.8 155.6 196.0", "98.0 116.5 146.8 174.6"],
    bass:   parseNums("32.7 0 32.7 0 0 38.9 49.0 0 29.1 0 29.1 0 32.7 0 43.6 0"),
    slides: parseNums("0 0 0 0 0 1 1 0 0 0 0 0 0 0 1 0"),
    hats:   parseNums("1 0 1 1 1 0 1 2 1 0 1 1 1 2 1 1")
  },
  {
    name: "7. Dark Hood Glides (36 Гц)", bpm: 96, peakFreq: 36,
    chords: ["146.8 174.6 220.0 261.6", "116.5 146.8 174.6 220.0", "98.0 116.5 146.8 174.6", "110.0 130.8 164.8 196.0"],
    bass:   parseNums("36.7 0 0 36.7 0 43.6 55.0 0 36.7 0 32.7 0 36.7 49.0 43.6 0"),
    slides: parseNums("0 0 0 0 0 1 1 0 0 0 0 0 1 1 0 0"),
    hats:   parseNums("1 1 2 1 1 1 1 2 1 1 2 1 2 2 1 1")
  },
  {
    name: "8. Sine Sweep 25->50 Гц (Боевой замер)", bpm: 110, peakFreq: 35,
    chords: [],
    bass:   parseNums("25 27 29 31 33 35 37 39 41 43 45 47 49 50 40 30"),
    slides: parseNums("1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1"),
    hats:   parseNums("0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0")
  }
];

const AUDIO = {
  ctx: null,
  masterGain: null,
  subFilter: null,
  lpfFilter: null,
  shaper: null,
  delayNode: null,
  noiseBuffer: null,
  step: 0,
  nextNoteTime: 0,
  currentBassLevel: 0,
  currentFreq: 32,
  beltOsc: null,
  beltGain: null,
  // Для пользовательских MP3 файлов
  customEl: null,
  customSrc: null,
  analyser: null,
  freqData: null,
  useCustom: false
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

  AUDIO.masterGain = AUDIO.ctx.createGain();
  AUDIO.masterGain.gain.value = 0.85;

  AUDIO.subFilter = AUDIO.ctx.createBiquadFilter();
  AUDIO.subFilter.type = "highpass";
  AUDIO.subFilter.frequency.value = STATE.subsonic;

  AUDIO.lpfFilter = AUDIO.ctx.createBiquadFilter();
  AUDIO.lpfFilter.type = "lowpass";
  AUDIO.lpfFilter.frequency.value = STATE.lpf;

  AUDIO.shaper = AUDIO.ctx.createWaveShaper();
  AUDIO.shaper.curve = makeSatCurve(1.4);

  // Реверб / Дилей для Slowed атмосферы
  AUDIO.delayNode = AUDIO.ctx.createDelay();
  AUDIO.delayNode.delayTime.value = 0.34;
  const fb = AUDIO.ctx.createGain();
  fb.gain.value = 0.36;
  const dlp = AUDIO.ctx.createBiquadFilter();
  dlp.type = "lowpass";
  dlp.frequency.value = 1150;
  AUDIO.delayNode.connect(dlp);
  dlp.connect(fb);
  fb.connect(AUDIO.delayNode);
  dlp.connect(AUDIO.masterGain);

  AUDIO.subFilter.connect(AUDIO.lpfFilter);
  AUDIO.lpfFilter.connect(AUDIO.shaper);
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

function loadCustomAudioFile(file) {
  initAudio();
  if (AUDIO.ctx.state === "suspended") AUDIO.ctx.resume();

  const url = URL.createObjectURL(file);
  if (!AUDIO.customEl) {
    AUDIO.customEl = new Audio();
    AUDIO.customEl.crossOrigin = "anonymous";
    AUDIO.customEl.loop = true;

    AUDIO.customSrc = AUDIO.ctx.createMediaElementSource(AUDIO.customEl);
    AUDIO.analyser = AUDIO.ctx.createAnalyser();
    AUDIO.analyser.fftSize = 2048;
    AUDIO.freqData = new Uint8Array(AUDIO.analyser.frequencyBinCount);

    AUDIO.customSrc.connect(AUDIO.analyser);
    AUDIO.analyser.connect(AUDIO.masterGain);
  }

  AUDIO.customEl.src = url;
  AUDIO.useCustom = true;
  STATE.customTrackName = file.name.replace(/\.[^/.]+$/, "");
  STATE.isPlaying = true;
  AUDIO.customEl.play();
}

function updateAudioParams() {
  if (!AUDIO.ctx) return;
  AUDIO.subFilter.frequency.setTargetAtTime(STATE.subsonic, AUDIO.ctx.currentTime, 0.05);
  AUDIO.lpfFilter.frequency.setTargetAtTime(STATE.lpf, AUDIO.ctx.currentTime, 0.05);

  const volNorm = STATE.isPlaying ? (STATE.vol / 62) : 0;
  AUDIO.masterGain.gain.setTargetAtTime(volNorm * 0.9, AUDIO.ctx.currentTime, 0.05);

  AUDIO.shaper.curve = makeSatCurve(STATE.isClipping ? 3.2 : 1.3);

  if (STATE.beltSqueal && STATE.isPlaying) {
    AUDIO.beltOsc.frequency.setTargetAtTime(2200 + Math.random() * 600, AUDIO.ctx.currentTime, 0.04);
    AUDIO.beltGain.gain.setTargetAtTime(0.06, AUDIO.ctx.currentTime, 0.05);
  } else {
    AUDIO.beltGain.gain.setTargetAtTime(0, AUDIO.ctx.currentTime, 0.05);
  }

  if (AUDIO.customEl) {
    if (STATE.isPlaying && AUDIO.useCustom && !STATE.fuseBlown && STATE.coilHealth > 0) {
      if (AUDIO.customEl.paused) AUDIO.customEl.play();
    } else {
      if (!AUDIO.customEl.paused) AUDIO.customEl.pause();
    }
  }
}

function scheduleSlowedStep(time, stepIdx) {
  const tr = TRACKS[STATE.trackIdx];
  const stepDur = (60 / tr.bpm) / 4;
  const s16 = stepIdx % 16;

  // 1. Атмосферный Slowed-пэд (раз в 16 шагов)
  if (s16 === 0 && tr.chords.length > 0) {
    const chStr = tr.chords[Math.floor(stepIdx / 16) % tr.chords.length];
    const freqs = parseNums(chStr);
    freqs.forEach(function(freq) {
      const o1 = AUDIO.ctx.createOscillator();
      const o2 = AUDIO.ctx.createOscillator();
      const f = AUDIO.ctx.createBiquadFilter();
      const g = AUDIO.ctx.createGain();

      o1.type = "sawtooth";
      o2.type = "triangle";
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * 1.004, time);

      f.type = "lowpass";
      f.frequency.setValueAtTime(620, time);
      f.frequency.linearRampToValueAtTime(920, time + stepDur * 8);
      f.frequency.linearRampToValueAtTime(480, time + stepDur * 16);

      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(0.055, time + stepDur * 3);
      g.gain.exponentialRampToValueAtTime(0.001, time + stepDur * 16.5);

      o1.connect(f);
      o2.connect(f);
      f.connect(g);
      g.connect(AUDIO.masterGain);
      g.connect(AUDIO.delayNode);

      o1.start(time);
      o2.start(time);
      o1.stop(time + stepDur * 17);
      o2.stop(time + stepDur * 17);
    });
  }

  // 2. Жирный 808 бас (Синус + сатурированный треугольник для урчания)
  const bf = tr.bass[s16];
  if (bf > 0) {
    AUDIO.currentFreq = bf;
    AUDIO.currentBassLevel = 1.0;

    const sub = AUDIO.ctx.createOscillator();
    const harm = AUDIO.ctx.createOscillator();
    const harmSat = AUDIO.ctx.createWaveShaper();
    const lp = AUDIO.ctx.createBiquadFilter();
    const g = AUDIO.ctx.createGain();

    sub.type = "sine";
    harm.type = "triangle";
    harmSat.curve = makeSatCurve(2.2);
    lp.type = "lowpass";
    lp.frequency.value = 175;

    sub.frequency.setValueAtTime(bf * 2.4, time);
    sub.frequency.exponentialRampToValueAtTime(bf, time + 0.05);
    harm.frequency.setValueAtTime(bf * 2.4, time);
    harm.frequency.exponentialRampToValueAtTime(bf, time + 0.05);

    if (tr.slides[s16]) {
      const next = tr.bass[(s16 + 1) % 16] || bf * 1.3;
      sub.frequency.setValueAtTime(bf, time + stepDur * 0.45);
      sub.frequency.exponentialRampToValueAtTime(next, time + stepDur * 0.98);
      harm.frequency.setValueAtTime(bf, time + stepDur * 0.45);
      harm.frequency.exponentialRampToValueAtTime(next, time + stepDur * 0.98);
    }

    const drive = Math.min(1.0, STATE.gain / 75);
g.gain.setValueAtTime(0.01, time);
g.gain.linearRampToValueAtTime(drive, time + 0.02);
g.gain.exponentialRampToValueAtTime(0.001, time + stepDur * 3.1);
sub.connect(g);
harm.connect(harmSat);
harmSat.connect(lp);
lp.connect(g);
g.connect(AUDIO.subFilter);
sub.start(time);
harm.start(time);
sub.stop(time + stepDur * 3.2);
harm.stop(time + stepDur * 3.2);
if (getDead().lvl < 2 && STATE.vol > 20) {
playRattle(time, stepDur, getDead().lvl === 0 ? 0.13 : 0.04);
}
if (STATE.bottomingOut) {
playCoilKnock(time);
}
} else {
AUDIO.currentBassLevel *= 0.72;
}
// 3. Мягкий Slowed снэйр с дилеем
if ((s16 === 4 || s16 === 12) && tr.chords.length > 0) {
const src = AUDIO.ctx.createBufferSource();
src.buffer = AUDIO.noiseBuffer;
const f = AUDIO.ctx.createBiquadFilter();
f.type = "bandpass";
f.frequency.value = 1100;
f.Q.value = 0.85;
const g = AUDIO.ctx.createGain();
g.gain.setValueAtTime(0.22, time);
g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
src.connect(f);
f.connect(g);
g.connect(AUDIO.masterGain);
g.connect(AUDIO.delayNode);
src.start(time);
src.stop(time + 0.23);
}
// 4. Хэты
if (tr.hats[s16] > 0) {
playHat(time);
if (tr.hats[s16] === 2) playHat(time + stepDur * 0.5);
}
}
function playHat(time) {
const src = AUDIO.ctx.createBufferSource();
src.buffer = AUDIO.noiseBuffer;
const f = AUDIO.ctx.createBiquadFilter();
f.type = "highpass";
f.frequency.value = 5800;
const g = AUDIO.ctx.createGain();
g.gain.setValueAtTime(0.075, time);
g.gain.exponentialRampToValueAtTime(0.001, time + 0.055);
src.connect(f);
f.connect(g);
g.connect(AUDIO.masterGain);
src.start(time);
src.stop(time + 0.06);
}
function playRattle(time, dur, level) {
const src = AUDIO.ctx.createBufferSource();
src.buffer = AUDIO.noiseBuffer;
const filt = AUDIO.ctx.createBiquadFilter();
filt.type = "bandpass";
filt.frequency.value = 260 + Math.random() * 140;
filt.Q.value = 5;
const gain = AUDIO.ctx.createGain();
gain.gain.setValueAtTime(level, time);
gain.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.8);
src.connect(filt);
filt.connect(gain);
gain.connect(AUDIO.ctx.destination);
src.start(time);
src.stop(time + dur * 0.85);
}
function playCoilKnock(time) {
const osc = AUDIO.ctx.createOscillator();
const gain = AUDIO.ctx.createGain();
osc.type = "square";
osc.frequency.setValueAtTime(140, time);
osc.frequency.exponentialRampToValueAtTime(45, time + 0.04);
gain.gain.setValueAtTime(0.45, time);
gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
osc.connect(gain);
gain.connect(AUDIO.ctx.destination);
osc.start(time);
osc.stop(time + 0.05);
}
function tickAudioScheduler() {
if (!AUDIO.ctx || !STATE.isPlaying || STATE.fuseBlown || STATE.coilHealth <= 0) {
AUDIO.currentBassLevel = 0;
return;
}
// Если играет свой MP3 файл — анализируем его реальный саббас (20-75 Гц)
if (AUDIO.useCustom && AUDIO.analyser) {
AUDIO.analyser.getByteFrequencyData(AUDIO.freqData);
const binHz = AUDIO.ctx.sampleRate / AUDIO.analyser.fftSize;
let maxVal = 0;
let peakHz = 32;
for (let i = 1; i <= 6; i++) {
if (AUDIO.freqData[i] > maxVal) {
maxVal = AUDIO.freqData[i];
peakHz = Math.round(i * binHz);
}
}
AUDIO.currentBassLevel = Math.pow(maxVal / 255, 1.3);
AUDIO.currentFreq = Math.max(24, Math.min(60, peakHz));
return;
}
const tr = TRACKS[STATE.trackIdx];
const stepDur = (60 / tr.bpm) / 4;
while (AUDIO.nextNoteTime < AUDIO.ctx.currentTime + 0.12) {
scheduleSlowedStep(AUDIO.nextNoteTime, AUDIO.step);
AUDIO.nextNoteTime += stepDur;
AUDIO.step += 1;
}
}
