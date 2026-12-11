window.onerror = function(msg, url, line) {
  alert("Ошибка: " + msg + " (строка " + line + ")");
};

const DB = {
  up: [
    { id: "tn", n: "Тонировка", l: [
      { t: "Аквариум (0%)", alpha: 0.15, db: 0, p: 0 },
      { t: "Полусфера (50%)", alpha: 0.45, db: 0.2, p: 1000 },
      { t: "Пятёрка в круг (85%)", alpha: 0.72, db: 0.5, p: 2800 },
      { t: "Бункер в лоб (98%)", alpha: 0.90, db: 0.9, p: 6000 }
    ]},
    { id: "hu", n: "Магнитола (ГУ)", l: [
      { t: "Штатка 2В (ранний клип)", clip: 68, bonus: 1.0, p: 0 },
      { t: "1-DIN Процессор 4В", clip: 78, bonus: 1.015, p: 1800 },
      { t: "2-DIN DSP Экран 5В", clip: 86, bonus: 1.03, p: 5200 },
      { t: "Топ ГУ + Внешний DSP", clip: 93, bonus: 1.045, p: 13000 }
    ]},
    { id: "fr", n: "Фронт (Дверные карты)", l: [
      { t: "Штатные карты", db: 0, w: 50, p: 0 },
      { t: "Подиумы 2x16 + рупор", db: 1.2, w: 300, p: 2200 },
      { t: "Карты 4x20 + 2 рупора", db: 2.8, w: 750, p: 6500 },
      { t: "Калитка 6x20 + 4 рупора", db: 4.8, w: 1500, p: 16500 }
    ]},
    { id: "bx", n: "Короб", l: [
      { t: "Закрытый ящик (ЗЯ)", k: 0.96, wide: 28, p: 0 },
      { t: "Щелевой ФИ", k: 1.0, wide: 20, p: 2000 },
      { t: "200-я Труба с раскрывом", k: 1.03, wide: 15, p: 5800 },
      { t: "Стена БП-4 (с распоркой)", k: 1.065, wide: 12, p: 15500 }
    ]},
    { id: "c", n: "Кузов и салон", l: [
      { t: "Универсал (Сток салон)", k: 1.0, res: 35, p: 0 },
      { t: "Хэтчбек (Спорт руль)", k: 1.02, res: 42, p: 4000 },
      { t: "Седан (Алькантара + неон)", k: 1.035, res: 38, p: 9000 },
      { t: "Броневик SPL (Каркас)", k: 1.06, res: 45, p: 22000 }
    ]},
    { id: "s", n: "Сабвуфер", l: [
      { t: "Mystic 10", b: 121.0, w: 250, p: 0 },
      { t: "Uragan 12", b: 127.5, w: 650, p: 3000 },
      { t: "Barracuda 15A", b: 134.5, w: 1250, p: 7500 },
      { t: "Vibe T15 Extreme", b: 143.0, w: 2800, p: 19000 }
    ]},
    { id: "a", n: "Моноблок", l: [
      { t: "Бюджет 2-кан", m: 1.0, h: 1.0, p: 0 },
      { t: "Monolith 1.800", m: 1.22, h: 1.4, p: 2600 },
      { t: "Monolith 1.1500", m: 1.42, h: 1.85, p: 6800 },
      { t: "Reactor 4000.1", m: 1.68, h: 2.6, p: 17000 }
    ]},
    { id: "p", n: "Питание", l: [
      { t: "Гена 70А сток", v: 1.0, c: 1.0, p: 0 },
      { t: "КГ-50 + AGM", v: 1.55, c: 1.4, p: 2400 },
      { t: "Гена 140А + Дубляж", v: 2.25, c: 1.95, p: 6500 },
      { t: "Секция Титаната", v: 3.6, c: 2.9, p: 16000 }
    ]}
  ],
  rv: [
    { n: "Серёга (Зубило 14)", l: "Двор", d: 123.5, r: 800 },
    { n: "Толян (Классика)", l: "Двор", d: 126.0, r: 1200 },
    { n: "Димон (Приор)", l: "Двор", d: 129.0, r: 1800 },
    { n: "Макс (Гранта Спорт)", l: "Район", d: 132.5, r: 2600 },
    { n: "Илюха (Самурай II)", l: "Район", d: 136.0, r: 3800 },
    { n: "Вадик (Фокус Хэтч)", l: "Район", d: 139.5, r: 5200 },
    { n: "Артур (Калитка Шоу)", l: "Город", d: 143.0, r: 7500 },
    { n: "Денис (Стена 2x15)", l: "Город", d: 147.0, r: 11000 },
    { n: "Король SPL (Броневик)", l: "Профи", d: 151.5, r: 16000 },
    { n: "Батя Автозвука", l: "Легенда", d: 156.0, r: 30000 }
  ],
  cols: new Array("#e2e8f0", "#1e293b", "#ef4444", "#3b82f6", "#eab308"),
  bk: [
    { t: "1. Тонировка и жёсткость", x: "Бункер в лоб затемняет обзор из салона, но укрепляет стёкла и даёт +0.9 дБ к давлению!" },
    { t: "2. Дверные карты и калитки", x: "Прокачка фронта меняет вид дверных карт в салоне и на улице, добавляя до +4.8 дБ с открытой дверью." },
    { t: "3. Салон и распорка", x: "При покупке Стены БП-4 или Броневика в салоне ставится распорка в лобовое, уменьшая флекс." }
  ]
};

let st = JSON.parse(localStorage.getItem("bb_ok_v5")) || { m: 1500, rec: 121.0, ri: 0, col: "#e2e8f0", lv: { tn: 0, hu: 0, fr: 0, bx: 0, c: 0, s: 0, a: 0, p: 0 } };
const sv = () => localStorage.setItem("bb_ok_v5", JSON.stringify(st));

let bat = false, tm = 15, pk = 0, cdb = 0, vt = 14.2, tp = 28, engT = 85, rpm = 850, gas = false, clp = false, bl = 0, doorOpen = false, curTrkFreq = 35, camCabin = true;
let ac, osc, sg, fLpf, fSub, an, fd, mp3, ms, cmp3 = false, bi;

function initA() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    fSub = ac.createBiquadFilter(); fSub.type = "highpass"; fSub.frequency.value = 25;
    fLpf = ac.createBiquadFilter(); fLpf.type = "lowpass"; fLpf.frequency.value = 80;
    an = ac.createAnalyser(); an.fftSize = 64;
    fd = new Uint8Array(an.frequencyBinCount);
    const merger = ac.createChannelMerger(2);
    fSub.connect(fLpf); fLpf.connect(an);
    an.connect(merger, 0, 0); an.connect(merger, 0, 1);
    merger.connect(ac.destination);
  }
  if (ac.state === "suspended") ac.resume();
}

function updFilters() {
  if (!fSub || !fLpf) return;
  fSub.frequency.value = Number(document.getElementById("c-s").value);
  fLpf.frequency.value = Number(document.getElementById("c-l").value);
}

function stopA() {
  if (osc) { try { osc.stop(); osc.disconnect(); } catch (e) {} osc = null; }
  if (bi) { clearInterval(bi); bi = null; }
  if (mp3) { mp3.pause(); mp3.currentTime = 0; }
}

function startA() {
  initA(); stopA(); updFilters();
  const tr = document.getElementById("trk").value;
  const gn = document.getElementById("c-g").value / 100;
  if (cmp3 && mp3) { mp3.volume = Math.min(1, gn); mp3.play().catch(() => {}); curTrkFreq = 36; return; }
  sg = ac.createGain(); sg.gain.value = gn / 2.2; sg.connect(fSub);

  const patterns = {
    memphis: { notes: new Array(36, 36, 31, 38, 33, 30), step: 340, drop: 26 },
    wind: { notes: new Array(31, 29, 27, 32), step: 550, drop: 14 },
    club: { notes: new Array(42, 42, 36, 44, 38, 35), step: 290, drop: 30 }
  };

  if (patterns[tr]) {
    const pt = patterns[tr]; let i = 0;
    const playNote = () => {
      if (!bat) return;
      const f = pt.notes[i % pt.notes.length]; curTrkFreq = f;
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f + pt.drop, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.07);
      const vol = document.getElementById("c-g").value / 180;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + (pt.step / 1000) * 0.92);
      o.connect(g); g.connect(fSub); o.start(t); o.stop(t + (pt.step / 1000) * 0.95); i++;
    };
    playNote(); bi = setInterval(playNote, pt.step);
  } else {
    curTrkFreq = Number(tr);
    osc = ac.createOscillator(); osc.frequency.value = curTrkFreq; osc.connect(sg); osc.start();
  }
}
