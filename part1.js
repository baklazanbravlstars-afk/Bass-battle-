window.onerror = function(msg, url, line) {
  alert("Ошибка: " + msg + " (строка " + line + ")");
};

const DB = {
  up: [
    { id: "c", n: "Кузов", l: [
      { t: "Универсал Wing", k: 1.0, res: 35, p: 0 },
      { t: "Хэтчбек Зубило", k: 1.02, res: 42, p: 3500 },
      { t: "Седан Приор", k: 1.035, res: 38, p: 8000 },
      { t: "Броневик SPL", k: 1.06, res: 45, p: 18000 }
    ]},
    { id: "s", n: "Сабвуфер", l: [
      { t: "Mystic 10", b: 121.0, w: 250, p: 0 },
      { t: "Uragan 12", b: 127.5, w: 650, p: 2500 },
      { t: "Barracuda 15A", b: 134.5, w: 1250, p: 6500 },
      { t: "Vibe T15 Extreme", b: 143.0, w: 2800, p: 16000 }
    ]},
    { id: "a", n: "Моноблок", l: [
      { t: "Бюджет 2-кан", m: 1.0, h: 1.0, p: 0 },
      { t: "Monolith 1.800", m: 1.22, h: 1.4, p: 2200 },
      { t: "Monolith 1.1500", m: 1.42, h: 1.85, p: 5800 },
      { t: "Reactor 4000.1", m: 1.68, h: 2.6, p: 14500 }
    ]},
    { id: "p", n: "Питание", l: [
      { t: "Гена 70А сток", v: 1.0, c: 1.0, p: 0 },
      { t: "КГ-50 + AGM", v: 1.55, c: 1.4, p: 2000 },
      { t: "Гена 140А + Дубляж", v: 2.25, c: 1.95, p: 5500 },
      { t: "Секция Титаната", v: 3.6, c: 2.9, p: 14000 }
    ]}
  ],
  rv: [
    { n: "Серёга (Зубило 14)", l: "Двор", d: 124.5, r: 1000 },
    { n: "Димон (Приор)", l: "Двор", d: 128.5, r: 2000 },
    { n: "Илюха (Самурай II)", l: "Район", d: 135.5, r: 4500 },
    { n: "Король SPL (Броневик)", l: "Профи", d: 143.5, r: 10000 },
    { n: "Батя Автозвука", l: "Легенда", d: 151.0, r: 25000 }
  ],
  cols: new Array("#e2e8f0", "#1e293b", "#ef4444", "#3b82f6", "#eab308"),
  bk: [
    { t: "1. Кузов и резонанс", x: "Универсал давит низы (35 Гц), Хэтчбек — верха (42 Гц). Броневик даёт +6% к давлению." },
    { t: "2. Открытая дверь", x: "Открытая дверь снимает 2 дБ пика, но мощно выдувает ветер и охлаждает саб быстрее." },
    { t: "3. GAIN и CLIP", x: "Выше 75% летит CLIP — катушка греется и теряет дБ. На 105°C саб сгорит." }
  ]
};

let st = JSON.parse(localStorage.getItem("bb_ok_v3")) || { m: 1500, rec: 121.0, ri: 0, col: "#e2e8f0", lv: { c: 0, s: 0, a: 0, p: 0 } };
const sv = () => localStorage.setItem("bb_ok_v3", JSON.stringify(st));

let bat = false, tm = 15, pk = 0, cdb = 0, vt = 14.2, tp = 28, engT = 85, rpm = 850, gas = false, clp = false, bl = 0, doorOpen = false, curTrkFreq = 35;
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
