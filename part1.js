window.onerror = function(msg, url, line) {
  alert("Ошибка: " + msg + " (строка " + line + ")");
};

const DB = {
  up: [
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
    { n: "Король SPL (Броневик)", l: "Профи", d: 143.5, r: 10000 }
  ],
  bk: [
    { t: "1. GAIN, CLIP и термокомпрессия", x: "Выше 75% летит CLIP — катушка греется и теряет до 3 дБ. На 105°C саб сгорит." },
    { t: "2. Порт и ход дифа", x: "Ставь ПОРТ близко к частоте трека. Если трек сильно ниже порта — саб превысит ход и задымит." },
    { t: "3. ГАЗ и просады", x: "Подгазовывай для вольтажа, но не держи в отсечке постоянно — мотор закипит и сбросит обороты." }
  ]
};

let st = JSON.parse(localStorage.getItem("bb_ok_v2")) || { m: 1500, rec: 121.0, ri: 0, lv: { s: 0, a: 0, p: 0 } };
const sv = () => localStorage.setItem("bb_ok_v2", JSON.stringify(st));

let bat = false, tm = 15, pk = 0, cdb = 0, vt = 14.2, tp = 28, engT = 85, rpm = 850, gas = false, clp = false, bl = 0;
let ac, osc, sg, fLpf, fSub, an, fd, mp3, ms, cmp3 = false, bi;

function initA() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    fSub = ac.createBiquadFilter(); fSub.type = "highpass"; fSub.frequency.value = 25;
    fLpf = ac.createBiquadFilter(); fLpf.type = "lowpass"; fLpf.frequency.value = 80;
    an = ac.createAnalyser(); an.fftSize = 64;
    fd = new Uint8Array(an.frequencyBinCount);
    fSub.connect(fLpf); fLpf.connect(an); an.connect(ac.destination);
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
  if (cmp3 && mp3) { mp3.volume = Math.min(1, gn); mp3.play().catch(() => {}); return; }
  sg = ac.createGain(); sg.gain.value = gn / 2.2; sg.connect(fSub);
  if (tr === "808") {
    const sq = new Array(36, 32, 40, 30);
    let i = 0;
    const k = () => {
      if (!bat) return;
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(sq[i % 4] + 24, t);
      o.frequency.exponentialRampToValueAtTime(sq[i % 4], t + 0.08);
      g.gain.setValueAtTime(document.getElementById("c-g").value / 200, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + 0.35);
      o.connect(g); g.connect(fSub); o.start(t); o.stop(t + 0.36); i++;
    };
    k(); bi = setInterval(k, 400);
  } else {
    osc = ac.createOscillator();
    osc.frequency.value = Number(tr);
    osc.connect(sg); osc.start();
  }
}
