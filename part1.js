// part1.js — База железа, состояние системы и физика поломок

const DB = {
  subs: [
    { id: 0, name: "Mystery MBB-252A (Актив)", rms: 250, xmax: 8, sens: 86, fs: 38, price: 0 },
    { id: 1, name: "DL Audio Piranha 15A", rms: 600, xmax: 14, sens: 89, fs: 33, price: 8500 },
    { id: 2, name: "Ural Bulava 15", rms: 900, xmax: 18, sens: 90, fs: 31, price: 14000 },
    { id: 3, name: "Pride Junior Pro 15", rms: 1500, xmax: 24, sens: 91, fs: 29, price: 24000 },
    { id: 4, name: "Deaf Bonce Apocalypse DB-3015R", rms: 2800, xmax: 32, sens: 92, fs: 27, price: 48000 }
  ],
  amps: [
    { id: 0, name: "Встроенный усь (250 Вт)", power: 250, eff: 0.65, price: 0 },
    { id: 1, name: "DL Audio Gryphon Pro 1.1500", power: 1500, eff: 0.78, price: 12000 },
    { id: 2, name: "Kicx HeadShot HS2100", power: 2100, eff: 0.80, price: 19500 },
    { id: 3, name: "Pride Apollo (4500 Вт)", power: 4500, eff: 0.84, price: 39000 }
  ],
  power: [
    { id: 0, name: "Штат Гена 80А + Кислота 60Ач", amps: 80, cap: 60, price: 0 },
    { id: 1, name: "Гена 135А + AGM 100Ач", amps: 135, cap: 100, price: 11000 },
    { id: 2, name: "WPS 253А + Секция Титаната 40Ач", amps: 253, cap: 250, price: 28000 }
  ],
  deadening: [
    { id: 0, name: "Голый металл (Дребезжит всё)", lvl: 0, bonusDb: 0, price: 0 },
    { id: 1, name: "Вибра 2мм (Двери и багажник)", lvl: 1, bonusDb: 1.8, price: 6000 },
    { id: 2, name: "Бетон 4мм + Распорки", lvl: 2, bonusDb: 4.2, price: 18000 }
  ]
};

const STATE = {
  cash: 5000,
  isPlaying: false,
  gasPressed: false,
  trackIdx: 0,

  // Настройки ГУ и усилка
  vol: 25,       // 0..62
  gain: 45,      // 10..100%
  subsonic: 25,  // 15..40 Гц
  lpf: 80,       // 45..120 Гц

  // Установленное железо (индексы из DB)
  subId: 0,
  ampId: 0,
  powerId: 0,
  deadId: 0,

  // Телеметрия в реальном времени
  voltage: 14.4,
  spl: 0,
  coilTemp: 25,
  coneExcursion: 0, // -1 .. +1 (относительно Xmax)
  isClipping: false,
  beltSqueal: false,
  bottomingOut: false, // Стук катушки

  // Поломки (реальные факторы)
  fuseBlown: false,
  mirrorFallen: false,
  mirrorAngle: 0,
  cracks: [],       // Массив трещин на лобовом [{x, y, lines}]
  coilHealth: 100,  // 0..100% (при 0 саб сгорает)
  alertText: ""
};

function getSub() { return DB.subs[STATE.subId]; }
function getAmp() { return DB.amps[STATE.ampId]; }
function getPower() { return DB.power[STATE.powerId]; }
function getDead() { return DB.deadening[STATE.deadId]; }

// Расчет физики системы каждый кадр (dt в секундах)
function updatePhysics(dt, currentBassLevel, currentFreq) {
  const sub = getSub();
  const amp = getAmp();
  const pwr = getPower();
  const dead = getDead();

  STATE.alertText = "";
  STATE.isClipping = false;
  STATE.beltSqueal = false;
  STATE.bottomingOut = false;

  if (!STATE.isPlaying || STATE.fuseBlown || STATE.coilHealth <= 0) {
    // Остывание и восстановление вольтажа в покое
    const targetV = STATE.gasPressed ? 14.6 : 14.2;
    STATE.voltage += (targetV - STATE.voltage) * dt * 2.5;
    STATE.coilTemp = Math.max(25, STATE.coilTemp - dt * 3.5);
    STATE.spl = Math.max(0, STATE.spl - dt * 60);
    STATE.coneExcursion *= 0.8;

    if (STATE.fuseBlown) STATE.alertText = "СГОРЕЛ ПРЕДОХРАНИТЕЛЬ! ЗАМЕНИ В ГАРАЖЕ";
    if (STATE.coilHealth <= 0) STATE.alertText = "САБВУФЕР СГОРЕЛ! ПЕРЕМОТКА В ГАРАЖЕ";
    return;
  }

  // 1. Влияние фильтров (Subsonic и LPF) на пропускаемую частоту
  let filterMult = 1.0;
  if (currentFreq < STATE.subsonic) {
    filterMult = Math.max(0.15, 1 - (STATE.subsonic - currentFreq) * 0.12);
  }
  if (currentFreq > STATE.lpf) {
    filterMult = Math.max(0.1, 1 - (currentFreq - STATE.lpf) * 0.05);
  }

  // 2. Мощность сигнала (от громкости и гейна)
  const signalDrive = (STATE.vol / 62) * (STATE.gain / 75) * currentBassLevel * filterMult;
  const reqWatts = amp.power * Math.min(1.4, signalDrive * signalDrive);

  // 3. Питание и просады
  const genSupply = pwr.amps * (STATE.gasPressed ? 1.0 : 0.45); // На холостых гена отдает ~45%
  const currentDraw = reqWatts / (STATE.voltage * amp.eff);
  const deficit = Math.max(0, currentDraw - genSupply);

  const baseV = STATE.gasPressed ? 14.6 : 14.1;
  const dropV = (deficit / (pwr.cap * 0.25)) * 1.4;
  const targetVoltage = Math.max(9.2, baseV - dropV);
  STATE.voltage += (targetVoltage - STATE.voltage) * dt * 6;

  // Свист ремня генератора при большой нагрузке на холостых
  if (!STATE.gasPressed && deficit > 45 && currentBassLevel > 0.6) {
    STATE.beltSqueal = true;
    STATE.alertText = "СВИСТ РЕМНЯ ГЕНЕРАТОРА! ДАЙ ГАЗУ!";
  }

  // Перегорание предохранителя при жестком просаде ниже 10.1 В
  if (STATE.voltage < 10.1 && Math.random() < dt * 0.45) {
    STATE.fuseBlown = true;
    STATE.isPlaying = false;
    return;
  }

  // 4. Клипп (искажения из-за просада или перекрученного гейна/громкости)
  const clipThreshold = (STATE.voltage / 14.4) * 1.05;
  if (signalDrive > clipThreshold || STATE.voltage < 11.8) {
    STATE.isClipping = true;
    STATE.alertText = "КЛИПП! ПРОСАД ИЛИ ПЕРЕКРУЧЕН GAIN!";
  }

  // 5. Ход диффузора (Xmax) — растет на частотах ниже настройки короба (Fs)
  const lowFreqBoost = currentFreq < sub.fs ? (1 + (sub.fs - currentFreq) * 0.14) : 1.0;
  const excursionRatio = (Math.sqrt(reqWatts / sub.rms) * lowFreqBoost) * currentBassLevel;
  STATE.coneExcursion = Math.min(1.35, excursionRatio);

  // Превышение хода (стук катушки о керн)
  if (excursionRatio > 1.08) {
    STATE.bottomingOut = true;
    STATE.coilHealth = Math.max(0, STATE.coilHealth - dt * 6);
    STATE.alertText = "ПРЕВЫШЕНИЕ ХОДА! ПОДНИМИ SUBSONIC!";
  }

  // 6. Нагрев катушки (клипп греет в 3.5 раза быстрее)
  const heatRate = (reqWatts / sub.rms) * (STATE.isClipping ? 9.5 : 2.5) * currentBassLevel;
  STATE.coilTemp += (heatRate - 1.8) * dt;
  STATE.coilTemp = Math.max(25, STATE.coilTemp);

  if (STATE.coilTemp > 115) {
    STATE.coilHealth = Math.max(0, STATE.coilHealth - (STATE.coilTemp - 115) * dt * 0.35);
    if (!STATE.alertText) STATE.alertText = "ПЕРЕГРЕВ КАТУШКИ! ЗАПАХ ЛАКА!";
  }

  // 7. Расчет реального звукового давления (SPL dB)
  if (currentBassLevel > 0.05) {
    const effectiveWatts = Math.min(reqWatts, sub.rms * 1.25) * (STATE.voltage / 14.4);
    const rawDb = sub.sens + 10 * Math.log10(Math.max(1, effectiveWatts)) + 24 + dead.bonusDb;
    const targetSpl = Math.min(162, rawDb * (0.75 + 0.25 * currentBassLevel));
    STATE.spl += (targetSpl - STATE.spl) * dt * 15;
  } else {
    STATE.spl = Math.max(110, STATE.spl - dt * 35);
  }

  // 8. Механические разрушения кузова от давления
  // Отрыв салонного зеркала от 138+ дБ
  if (!STATE.mirrorFallen && STATE.spl > 138 && currentBassLevel > 0.7) {
    STATE.mirrorAngle += (Math.random() - 0.5) * 0.35;
    if (Math.random() < dt * 0.18) {
      STATE.mirrorFallen = true;
    }
  }

  // Трещины лобового стекла от 144+ дБ на низких частотах (ниже 36 Гц)
  if (STATE.spl > 144 && currentFreq <= 36 && currentBassLevel > 0.75 && STATE.cracks.length < 7) {
    if (Math.random() < dt * 0.14) {
      addWindshieldCrack();
    }
  }

  // Заработок денег за кач (чем выше дБ, тем быстрее капают призовые)
  if (STATE.spl > 125 && currentBassLevel > 0.4) {
    const earnRate = Math.pow((STATE.spl - 120) / 10, 2.1) * 3.5;
    STATE.cash += earnRate * dt;
  }
}

function addWindshieldCrack() {
  const startX = 0.2 + Math.random() * 0.6;
  const startY = 0.2 + Math.random() * 0.45;
  const branches = [];
  const count = 4 + Math.floor(Math.random() * 4);
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const len = 0.06 + Math.random() * 0.12;
    branches.push({
      dx: Math.cos(angle) * len,
      dy: Math.sin(angle) * len
    });
  }
  STATE.cracks.push({ x: startX, y: startY, branches });
}
