const DB = {
  up: [
    { id: "s", n: "Сабвуфер", l: [{ t: "Mystery 10", b: 121, w: 250, p: 0 }, { t: "Урал 12", b: 127.5, w: 650, p: 2500 }, { t: "Piranha 15A", b: 134, w: 1200, p: 6500 }, { t: "Pride T15", b: 142.5, w: 2800, p: 16000 }] },
    { id: "a", n: "Моноблок", l: [{ t: "2-кан", m: 1, h: 1, p: 0 }, { t: "1.800D", m: 1.2, h: 1.4, p: 2200 }, { t: "1.1500D", m: 1.4, h: 1.8, p: 5800 }, { t: "4000.1", m: 1.65, h: 2.5, p: 14500 }] },
    { id: "p", n: "Питание", l: [{ t: "Гена 70А", v: 1, c: 1, p: 0 }, { t: "КГ-50 + AGM", v: 1.5, c: 1.4, p: 2000 }, { t: "Гена 140А", v: 2.2, c: 1.9, p: 5500 }, { t: "Титанат", v: 3.5, c: 2.8, p: 14000 }] }
  ],
  rv: [
    { n: "Серёга (2114)", l: "Двор", d: 124.5, r: 1000 },
    { n: "Димон (Приора)", l: "Двор", d: 128.5, r: 2000 },
    { n: "Илюха (Mark II)", l: "Район", d: 135.0, r: 4500 },
    { n: "Чемпион SPL", l: "Профи", d: 143.0, r: 10000 }
  ],
  bk: [
    { t: "1. GAIN и CLIP", x: "Выше 75% горит CLIP — саб сгорает выше 105°C." },
    { t: "2. Порт короба", x: "Ставь ПОРТ на частоту выбранного трека." },
    { t: "3. ГАЗ", x: "Жми ГАЗ, чтобы напряжение не упало ниже 11.0В (Protect)." }
  ]
};
let st = JSON.parse(localStorage.getItem("bb_ok")) || { m: 1500, rec: 121, ri: 0, lv: { s: 0, a: 0, p: 0 } };
const sv = () => localStorage.setItem("bb_ok", JSON.stringify(st));
let bat = false, tm = 15, pk = 0, cdb = 0, vt = 14.2, tp = 28, rpm = 850, gas = false, clp = false, bl = 0;
let ac, osc, sg, an, fd, mp3, ms, cmp3 = false, bi;

function initA() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 64; fd = new Uint8Array(an.frequencyBinCount); }
  if (ac.state === "suspended") ac.resume();
}
function stopA() {
  if (osc) { try { osc.stop(); osc.disconnect(); } catch (e) {} osc = null; }
  if (bi) { clearInterval(bi); bi = null; }
  if (mp3) { mp3.pause(); mp3.currentTime = 0; }
}
function startA() {
  initA(); stopA();
  const tr = document.getElementById("trk").value, gn = document.getElementById("c-g").value / 100;
  if (cmp3 && mp3) { mp3.volume = Math.min(1, gn); mp3.play().catch(() => {}); return; }
  sg = ac.createGain(); sg.gain.value = gn / 2.2; sg.connect(an); an.connect(ac.destination);
  if (tr === "808") {
    const sq = new Array(36, 32, 40, 30); let i = 0;
    const k = () => { if (!bat) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(sq[i % 4] + 25, t); o.frequency.exponentialRampToValueAtTime(sq[i % 4], t + 0.08); g.gain.setValueAtTime(document.getElementById("c-g").value / 200, t); g.gain.exponentialRampToValueAtTime(0.01, t + 0.35); o.connect(g); g.connect(an); o.start(t); o.stop(t + 0.36); i++; };
    k(); bi = setInterval(k, 400);
  } else { osc = ac.createOscillator(); osc.frequency.value = Number(tr); osc.connect(sg); osc.start(); }
}
