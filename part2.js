// part2.js — 10 современных треков (808, Phonk, Trap, Memphis) + звуки поломок

function parseArr(str) {
  return str.trim().split(/\s+/).map(Number);
}

const TRACKS = [
  {
    name: "1. Night Drive Phonk (33 Гц)", bpm: 132, peakFreq: 33, synthType: "cowbell",
    bass:   parseArr("33 0 33 0 0 33 0 33 36 0 33 0 29 0 33 0"),
    slides: parseArr("0 0 0 0 0 0 0 1 0 0 0 0 1 0 0 0"),
    melody: parseArr("523 0 622 523 0 466 523 0 622 0 784 622 523 0 466 0"),
    hats:   parseArr("1 1 1 1 1 1 2 1 1 1 1 1 1 2 2 1")
  },
  {
    name: "2. Memphis Ghost 808 (29 Гц)", bpm: 140, peakFreq: 29, synthType: "bell",
    bass:   parseArr("29 0 0 29 0 0 29 0 34 0 29 0 26 0 29 0"),
    slides: parseArr("0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0"),
    melody: parseArr("440 0 523 0 659 0 523 0 440 0 587 0 523 0 493 0"),
    hats:   parseArr("1 0 1 1 1 1 1 0 1 0 1 2 1 1 1 1")
  },
  {
    name: "3. Low Bass Wind (26 Гц — Жесть)", bpm: 124, peakFreq: 26, synthType: "pad",
    bass:   parseArr("26 26 0 0 26 0 28 0 26 26 0 0 24 0 26 0"),
    slides: parseArr("0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0"),
    melody: parseArr("329 0 0 0 392 0 0 0 349 0 0 0 293 0 0 0"),
    hats:   parseArr("1 0 1 0 1 0 1 0 1 0 1 0 1 1 1 0")
  },
  {
    name: "4. Street Trap Bounce (38 Гц)", bpm: 146, peakFreq: 38, synthType: "pluck",
    bass:   parseArr("38 0 38 0 0 38 45 0 38 0 38 0 51 0 45 0"),
    slides: parseArr("0 0 0 0 0 0 1 0 0 0 0 0 1 0 1 0"),
    melody: parseArr("587 0 698 587 0 523 587 0 698 0 880 698 587 0 523 0"),
    hats:   parseArr("1 1 2 1 1 1 1 2 1 1 2 1 2 2 1 1")
  },
  {
    name: "5. Drift King Cowbell (35 Гц)", bpm: 138, peakFreq: 35, synthType: "cowbell",
    bass:   parseArr("35 0 35 35 0 35 0 39 35 0 31 0 35 0 41 0"),
    slides: parseArr("0 0 0 0 0 0 0 1 0 0 0 0 0 0 1 0"),
    melody: parseArr("554 554 0 659 0 554 493 0 554 0 740 0 659 554 493 0"),
    hats:   parseArr("1 1 1 1 2 1 1 1 1 1 1 1 1 2 2 2")
  },
  {
    name: "6. Deep Sub Destroyer (28 Гц)", bpm: 128, peakFreq: 28, synthType: "bell",
    bass:   parseArr("28 0 0 0 28 0 31 0 28 0 0 0 25 0 28 0"),
    slides: parseArr("0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0"),
    melody: parseArr("415 0 493 0 622 0 493 0 392 0 466 0 587 0 466 0"),
    hats:   parseArr("1 0 1 1 1 0 1 1 1 0 1 1 1 2 1 0")
  },
  {
    name: "7. Dark Drill Glides (36 Гц)", bpm: 142, peakFreq: 36, synthType: "pluck",
    bass:   parseArr("36 0 0 36 0 0 43 54 36 0 0 36 0 48 43 0"),
    slides: parseArr("0 0 0 0 0 0 1 1 0 0 0 0 0 1 1 0"),
    melody: parseArr("523 0 0 587 0 0 622 0 523 0 0 466 0 0 392 0"),
    hats:   parseArr("1 0 1 1 0 1 1 0 1 0 1 2 0 1 2 1")
  },
  {
    name: "8. Slowed & Reverb 808 (30 Гц)", bpm: 112, peakFreq: 30, synthType: "pad",
    bass:   parseArr("30 0 0 0 30 0 0 0 34 0 0 0 27 0 30 0"),
    slides: parseArr("0 0 0 0 0 0 0 0 1 0 0 0 1 0 0 0"),
    melody: parseArr("392 0 0 0 466 0 0 0 440 0 0 0 349 0 0 0"),
    hats:   parseArr("1 0 1 0 1 0 1 0 1 0 1 0 1 0 2 0")
  },
  {
    name: "9. Club Punch Bass (44 Гц)", bpm: 135, peakFreq: 44, synthType: "cowbell",
    bass:   parseArr("44 0 44 0 44 0 49 0 44 0 44 0 52 0 49 0"),
    slides: parseArr("0 0 0 0 0 0 1 0 0 0 0 0 1 0 1 0"),
    melody: parseArr("659 0 784 0 659 0 587 0 659 0 880 0 784 0 659 0"),
    hats:   parseArr("1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 2")
  },
  {
    name: "10. Sine Sweep 25->50 Гц (Замер)", bpm: 120, peakFreq: 35, synthType: "none",
    bass:   parseArr("25 27 29 31 33 35 37 39 41 43 45 47 49 50 40 30"),
    slides: parseArr("1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1"),
    melody: parseArr("0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0"),
    hats:   parseArr("0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0")
  }
];

const AUDIO = {
  ctx: null,
  masterGain: null,
  subFilter: null,
  lpfFilter: null,
  shaper: null,
  noiseBuffer: null,
  step: 0,
  nextNoteTime: 0,
  currentBassLevel: 0,
  currentFreq: 35,
  beltOsc: null,
  beltGain: null
};

function initAudio() {
  if (AUDIO.ctx) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  AUDIO.ctx = new AudioCtx();

  AUDIO.masterGain = AUDIO.ctx.createGain();
  AUDIO.masterGain.gain.value = 0.7;

  AUDIO.subFilter = AUDIO.ctx.createBiquadFilter();
  AUDIO.subFilter.type = "highpass";
  AUDIO.subFilter.frequency.value = STATE.subsonic;

  AUDIO.lpfFilter = AUDIO.ctx.createBiquadFilter();
  AUDIO.lpfFilter.type = "lowpass";
  AUDIO.lpfFilter.frequency.value = STATE.lpf;

  AUDIO.shaper = AUDIO.ctx.createWaveShaper();
  AUDIO.shaper.curve = makeDistortionCurve(0);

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

function makeDistortionCurve(amount) {
  const n = 44100;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = amount === 0 ? x : Math.tanh(x * (1 + amount * 6));
  }
  return curve;
}

function updateAudioParams() {
  if (!AUDIO.ctx) return;
  AUDIO.subFilter.frequency.setTargetAtTime(STATE.subsonic, AUDIO.ctx.currentTime, 0.05);
  AUDIO.lpfFilter.frequency.setTargetAtTime(STATE.lpf, AUDIO.ctx.currentTime, 0.05);

  const volNorm = STATE.isPlaying ? (STATE.vol / 62) : 0;
  AUDIO.masterGain.gain.setTargetAtTime(volNorm * 0.85, AUDIO.ctx.currentTime, 0.05);

  AUDIO.shaper.curve = makeDistortionCurve(STATE.isClipping ? 1.5 : 0.15);

  if (STATE.beltSqueal && STATE.isPlaying) {
    AUDIO.beltOsc.frequency.setTargetAtTime(2200 + Math.random() * 600, AUDIO.ctx.currentTime, 0.04);
    AUDIO.beltGain.gain.setTargetAtTime(0.06, AUDIO.ctx.currentTime, 0.05);
  } else {
    AUDIO.beltGain.gain.setTargetAtTime(0, AUDIO.ctx.currentTime, 0.05);
  }
}

function scheduleStep(time, stepIdx) {
  const tr = TRACKS[STATE.trackIdx];
  const stepDur = (60 / tr.bpm) / 4;
  const bassFreq = tr.bass[stepIdx];
  const isSlide = tr.slides[stepIdx];
  const melFreq = tr.melody[stepIdx];
  const hatType = tr.hats[stepIdx];

  if (bassFreq > 0) {
    AUDIO.currentFreq = bassFreq;
    AUDIO.currentBassLevel = 1.0;

    const osc = AUDIO.ctx.createOscillator();
    const gain = AUDIO.ctx.createGain();
    osc.type = "sine";

    osc.frequency.setValueAtTime(bassFreq * 2.2, time);
    osc.frequency.exponentialRampToValueAtTime(bassFreq, time + 0.045);

    if (isSlide) {
      const nextFreq = tr.bass[(stepIdx + 1) % 16] || bassFreq * 1.25;
      osc.frequency.setValueAtTime(bassFreq, time + stepDur * 0.4);
      osc.frequency.exponentialRampToValueAtTime(nextFreq, time + stepDur * 0.95);
    }

    const drive = Math.min(1.0, (STATE.gain / 80));
    gain.gain.setValueAtTime(0.01, time);
    gain.gain.linearRampToValueAtTime(drive, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + stepDur * 1.35);

    osc.connect(gain);
    gain.connect(AUDIO.subFilter);
    osc.start(time);
    osc.stop(time + stepDur * 1.4);

    if (getDead().lvl < 2 && STATE.vol > 20) {
      playRattle(time, stepDur, getDead().lvl === 0 ? 0.14 : 0.04);
    }

    if (STATE.bottomingOut) {
      playCoilKnock(time);
    }
  } else {
    AUDIO.currentBassLevel *= 0.65;
  }

  if (melFreq > 0 && tr.synthType !== "none") {
    playSynth(time, melFreq, stepDur, tr.synthType);
  }

  if ((stepIdx === 4 || stepIdx === 12) && tr.synthType !== "none") {
    playSnare(time);
  }

  if (hatType > 0) {
    playHat(time, 0.05);
    if (hatType === 2) {
      playHat(time + stepDur * 0.5, 0.04);
    }
  }
}

function playSynth(time, freq, dur, type) {
  const osc = AUDIO.ctx.createOscillator();
  const gain = AUDIO.ctx.createGain();

  if (type === "cowbell") {
    osc.type = "square";
    const filt = AUDIO.ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.value = freq * 1.5;
    filt.Q.value = 3.0;
    osc.connect(filt);
    filt.connect(gain);
  } else if (type === "bell") {
    osc.type = "triangle";
    osc.connect(gain);
  } else {
    osc.type = "sawtooth";
    const filt = AUDIO.ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 1400;
    osc.connect(filt);
    filt.connect(gain);
  }

  osc.frequency.setValueAtTime(freq, time);
  gain.gain.setValueAtTime(0.14, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur * (type === "pad" ? 1.8 : 0.85));

  gain.connect(AUDIO.masterGain);
  osc.start(time);
  osc.stop(time + dur * 1.9);
}

function playSnare(time) {
  const src = AUDIO.ctx.createBufferSource();
  src.buffer = AUDIO.noiseBuffer;
  const filt = AUDIO.ctx.createBiquadFilter();
  filt.type = "highpass";
  filt.frequency.value = 900;
  const gain = AUDIO.ctx.createGain();
  gain.gain.setValueAtTime(0.22, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

  src.connect(filt);
  filt.connect(gain);
  gain.connect(AUDIO.masterGain);
  src.start(time);
  src.stop(time + 0.15);
}

function playHat(time, len) {
  const src = AUDIO.ctx.createBufferSource();
  src.buffer = AUDIO.noiseBuffer;
  const filt = AUDIO.ctx.createBiquadFilter();
  filt.type = "highpass";
  filt.frequency.value = 6500;
  const gain = AUDIO.ctx.createGain();
  gain.gain.setValueAtTime(0.09, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + len);

  src.connect(filt);
  filt.connect(gain);
  gain.connect(AUDIO.masterGain);
  src.start(time);
  src.stop(time + len + 0.01);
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
const tr = TRACKS[STATE.trackIdx];
const stepDur = (60 / tr.bpm) / 4;
while (AUDIO.nextNoteTime < AUDIO.ctx.currentTime + 0.1) {
scheduleStep(AUDIO.nextNoteTime, AUDIO.step);
AUDIO.nextNoteTime += stepDur;
AUDIO.step = (AUDIO.step + 1) % 16;
}
}
