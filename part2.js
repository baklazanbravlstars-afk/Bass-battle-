document.getElementById("up").onchange = e => {
  const f = e.target.files[0]; if (!f) return; initA();
  if (!mp3) { mp3 = new Audio(); ms = ac.createMediaElementSource(mp3); ms.connect(fSub); }
  mp3.src = URL.createObjectURL(f); cmp3 = true;
  const s = document.getElementById("trk");
  let o = s.querySelector('option[value="c"]') || document.createElement("option");
  o.value = "c"; o.textContent = "🎵 " + f.name.slice(0, 15);
  s.appendChild(o); s.value = "c";
};
document.getElementById("trk").onchange = e => { cmp3 = e.target.value === "c"; };

function ui() {
  const r = DB.rv[Math.min(st.ri, DB.rv.length - 1)];
  document.getElementById("u-mon").textContent = Math.floor(st.m);
  document.getElementById("u-lig").textContent = r.l;
  document.getElementById("u-rec").textContent = st.rec.toFixed(1);
  document.getElementById("r-name").textContent = r.n;
  document.getElementById("r-db").textContent = r.d.toFixed(1);
  document.getElementById("prz").textContent = "+" + r.r + " ₽";
}

function gar() {
  const l = document.getElementById("g-list"); l.innerHTML = "";
  DB.up.forEach(c => {
    const lv = st.lv[c.id], cur = c.l[lv], nxt = c.l[lv + 1], d = document.createElement("div"); d.className = "card";
    d.innerHTML = `<div><h4>${c.n}: ${cur.t}</h4><p>${nxt ? "След: " + nxt.t : "Максимум"}</p></div>
      <button class='buy' ${!nxt || st.m < nxt.p ? "disabled" : ""}>${nxt ? nxt.p + " ₽" : "МАКС"}</button>`;
    if (nxt) d.querySelector("button").onclick = () => {
      if (st.m >= nxt.p) { st.m -= nxt.p; st.lv[c.id]++; sv(); ui(); gar(); }
    };
    l.appendChild(d);
  });
}

function bok() {
  const l = document.getElementById("b-list"); l.innerHTML = "";
  DB.bk.forEach(b => {
    const d = document.createElement("div"); d.className = "book";
    d.innerHTML = `<h4>${b.t}</h4><p>${b.x}</p>`; l.appendChild(d);
  });
}

["g", "l", "s", "p"].forEach(k => {
  const e = document.getElementById("c-" + k);
  e.oninput = () => {
    document.getElementById("v-" + k).textContent = e.value;
    if (sg && k === "g") sg.gain.value = e.value / 220;
    if (cmp3 && mp3 && k === "g") mp3.volume = Math.min(1, e.value / 100);
    if (k === "l" || k === "s") updFilters();
  };
});

const bGas = document.getElementById("b-gas");
bGas.onpointerdown = e => { e.preventDefault(); gas = true; };
window.onpointerup = () => gas = false;
window.onpointercancel = () => gas = false;

document.getElementById("b-ad").onclick = () => { st.m += 2000; sv(); ui(); gar(); };
document.getElementById("b-go").onclick = () => {
  if (bat) return;
  bat = true; tm = 15; pk = 0; tp = 30; engT = 85; vt = 14.2;
  document.getElementById("b-go").disabled = true;
  startA();
};

document.querySelectorAll("nav button").forEach(b => {
  b.onclick = () => {
    document.querySelectorAll("nav button,.panel").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); document.getElementById(b.dataset.p).classList.add("active");
    if (b.dataset.p === "p-gar") gar();
  };
});

function end(w) {
  bat = false; stopA(); document.getElementById("b-go").disabled = false;
  const r = DB.rv[Math.min(st.ri, DB.rv.length - 1)], t = document.getElementById("m-t"), d = document.getElementById("m-d"), rw = document.getElementById("m-r");
  if (w === "p") { t.textContent = "PROTECT!"; t.style.color = "#ef4444"; d.textContent = "Просад ниже 11.0В! Играй газом."; rw.textContent = "+150 ₽"; st.m += 150; }
  else if (w === "b") { t.textContent = "САБ СГОРЕЛ!"; t.style.color = "#f97316"; d.textContent = "Катушка 105°C! Убавь GAIN или настрой порт."; rw.textContent = "-200 ₽"; st.m = Math.max(0, st.m - 200); }
  else if (pk >= r.d) { t.textContent = "ПОБЕДА!"; t.style.color = "#4ade80"; d.textContent = `Пик ${pk.toFixed(1)} дБ (Цель ${r.d} дБ)`; rw.textContent = `+${r.r} ₽`; st.m += r.r; if (pk > st.rec) st.rec = pk; if (st.ri < DB.rv.length - 1) st.ri++; }
  else { t.textContent = "МАЛО ДБ!"; t.style.color = "#facc15"; d.textContent = `Выдал ${pk.toFixed(1)} дБ из ${r.d} дБ`; const p = Math.floor(r.r / 4); rw.textContent = `+${p} ₽`; st.m += p; }
  sv(); ui(); document.getElementById("mod").classList.remove("hidden");
}

const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
let last = performance.now(), smoke = [], waves = [], wTimer = 0;

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.05); last = now;

  // Физика мотора и перегрев от долгой отсечки
  if (gas && engT < 112) engT += 3.8 * dt;
  else engT = Math.max(85, engT - 5.5 * dt);
  const overheat = engT > 108;
  const targetRpm = (gas && !overheat) ? 3600 : 850;
  rpm += (targetRpm - rpm) / 7;
  const rpmEl = document.getElementById("rpm");
  rpmEl.textContent = overheat ? `ПЕРЕГРЕВ ${Math.round(engT)}°C!` : `${Math.round(rpm)} об/мин`;
  rpmEl.style.color = overheat ? "#ef4444" : "#fff";

  const sub = DB.up[0].l[st.lv.s], amp = DB.up[1].l[st.lv.a], pwr = DB.up[2].l[st.lv.p];
  const gV = Number(document.getElementById("c-g").value), lpf = Number(document.getElementById("c-l").value);
  const subF = Number(document.getElementById("c-s").value), prt = Number(document.getElementById("c-p").value);
  const tr = document.getElementById("trk").value, trF = (tr === "808" || tr === "c") ? 36 : Number(tr);

  if (bat) {
    tm -= dt; document.getElementById("tm").textContent = Math.max(0, tm).toFixed(1) + "с";
    if (an && fd) { an.getByteFrequencyData(fd); bl = Math.max(0.3, (fd[0] + fd[1] + fd[2]) / 765); } else bl = 0.85;

    // Резонанс порта и превышение хода ниже настройки
    const diff = prt - trF;
    const pEf = Math.max(0.76, 1.06 - Math.abs(diff) / 60);
    const belowPort = diff > 4 ? (diff - 4) * 0.14 : 0; // риск превышения хода
    const boxRise = 1 + Math.max(0, 1 - Math.abs(diff) / 15) * 0.25; // рост импеданса в резонансе

    // Термокомпрессия (горячая катушка теряет КПД)
    const thermLoss = tp > 55 ? 1 - ((tp - 55) / 50) * 0.035 : 1;
    const gB = 0.72 + (gV / 285) + Math.sqrt(amp.m) / 14.5;
    cdb = sub.b * gB * pEf * thermLoss * (lpf < 55 ? 0.86 : 1) * (subF > prt ? 0.82 : 1) * (0.94 + bl / 11);
    if (cdb > pk) pk = cdb;

    // Нагрузка на питание и нагрев катушки
    const pDr = ((gV / 100) * (sub.w / 580) * amp.m) / boxRise;
    const gGn = (rpm / 1280) * pwr.c;
    const dr = Math.max(0, pDr - gGn) / pwr.v;
    vt += ((14.4 - dr * 2.3) - vt) / 10;

    clp = gV > 75 || vt < 12.0;
    const heatRate = ((clp ? (gV - 60) / 2.6 : 0) + belowPort * 8) / amp.h;
    tp = heatRate > 0 ? tp + heatRate * dt : Math.max(28, tp - 4.5 * dt);

    if (vt < 11.0) end("p");
    else if (tp >= 105) end("b");
    else if (tm <= 0) end("t");
  } else {
    cdb = cdb / 1.15; vt += (14.2 - vt) / 10; tp = Math.max(28, tp - 0.15); clp = false; bl = 0;
    document.getElementById("tm").textContent = "ГОТОВ";
  }

  document.getElementById("db").textContent = cdb.toFixed(1);
  const ve = document.getElementById("vt"); ve.textContent = vt.toFixed(1) + "В"; ve.style.color = vt < 11.8 ? "#ef4444" : "#4ade80";
  const te = document.getElementById("tp"); te.textContent = Math.round(tp) + "°C"; te.style.color = tp > 75 ? "#f97316" : "#38bdf8";
  document.getElementById("cl").style.color = clp ? "#ef4444" : "#64748b";

  // ОТРИСОВКА СЦЕНЫ
  cv.width = cv.clientWidth; cv.height = cv.clientHeight;
  const w = cv.width, h = cv.height;
  const power = bat ? Math.max(0, (cdb - 115) / 30) * (0.4 + bl) : 0;
  const shakeX = bat ? (Math.random() - 0.5) * power * 5 : 0;
  const shakeY = bat ? (Math.random() - 0.5) * power * 5 : 0;
  const fl = bat ? Math.sin(now / 15) * (gV / 100) * (3.5 + bl * 7) : 0;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Ночной фон и неон
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#070913"); bg.addColorStop(0.75, "#111629"); bg.addColorStop(1, "#090b10");
  ctx.fillStyle = bg; ctx.fillRect(-10, -10, w + 20, h + 20);

  // Фонари на заднем плане
  [0.2, 0.8].forEach(pos => {
    const lx = w * pos;
    ctx.fillStyle = "#1e293b"; ctx.fillRect(lx - 2, h * 0.22, 4, h * 0.55);
    const lg = ctx.createRadialGradient(lx, h * 0.22, 2, lx, h * 0.22, 55);
    lg.addColorStop(0, "rgba(250, 204, 21, 0.35)"); lg.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, h * 0.22, 55, 0, 6.28); ctx.fill();
  });

  // Асфальт
  const cy = h * 0.76, cx = w / 2;
  ctx.fillStyle = "#151926"; ctx.fillRect(-10, cy + 16, w + 20, h);
  ctx.strokeStyle = "#2a3147"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, cy + 16); ctx.lineTo(w, cy + 16); ctx.stroke();

  // Ударные волны звука от крыши
  if (bat && power > 0.25) {
    wTimer += dt;
    if (wTimer > 0.22) { waves.push({ r: 20, a: 0.55 }); wTimer = 0; }
  }
  waves.forEach((wv, i) => {
    wv.r += 140 * dt; wv.a -= 0.75 * dt;
    if (wv.a <= 0) { waves.splice(i, 1); return; }
    ctx.strokeStyle = `rgba(255, 42, 95, ${wv.a})`; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx + 30, cy - 50, wv.r, Math.PI, Math.PI * 2); ctx.stroke();
  });

  // Неоновая подсветка днища
  const neon = ctx.createRadialGradient(cx, cy + 16, 10, cx, cy + 16, 135);
  neon.addColorStop(0, `rgba(255, 42, 95, ${0.25 + power * 0.45})`); neon.addColorStop(1, "rgba(255, 42, 95, 0)");
  ctx.fillStyle = neon; ctx.fillRect(cx - 140, cy, 280, 28);

  // Кузов универсала (с флексом крыши и багажника)
  const bodyG = ctx.createLinearGradient(0, cy - 75, 0, cy);
  bodyG.addColorStop(0, "#f1f5f9"); bodyG.addColorStop(1, "#94a3b8");
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.moveTo(cx - 125, cy);
  ctx.lineTo(cx - 122, cy - 32);
  ctx.lineTo(cx - 78, cy - 37);
  ctx.lineTo(cx - 46, cy - 74 + fl); // лобовое + флекс крыши
  ctx.lineTo(cx + 88, cy - 74 - fl); // крыша универсала
  ctx.lineTo(cx + 118 + fl * 0.4, cy - 30); // крышка багажника флексит
  ctx.lineTo(cx + 118, cy);
  ctx.closePath(); ctx.fill();

  // Стёкла (тонировка)
  ctx.fillStyle = "#0b1120";
  ctx.beginPath(); // переднее ctx.moveTo(cx - 42, cy - 68 + fl * 0.7); ctx.lineTo(cx + 12, cy - 68);
ctx.lineTo(cx + 12, cy - 39); ctx.lineTo(cx - 66, cy - 39); ctx.closePath(); ctx.fill();
ctx.beginPath(); // заднее стекло багажника
ctx.moveTo(cx + 20, cy - 68 - fl * 0.3); ctx.lineTo(cx + 83, cy - 68 - fl);
ctx.lineTo(cx + 104, cy - 39); ctx.lineTo(cx + 20, cy - 39); ctx.closePath(); ctx.fill();
// Хейртрик (поток воздуха из переднего окна при высоком SPL)
if (bat && cdb > 125) {
const wind = (cdb - 124) * 2.2;
ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2;
for (let j = 0; j < 5; j++) {
ctx.beginPath();
const wy = cy - 62 + j * 4.5;
ctx.moveTo(cx - 35, wy);
ctx.quadraticCurveTo(cx - 55 - wind * 0.5, wy - 6 + Math.sin(now / 35 + j) * 6, cx - 75 - wind, wy + Math.cos(now / 30 + j) * 8);
ctx.stroke();
}
}
// Сабвуфер в багажнике с ходом диффузора
ctx.fillStyle = "#090d16"; ctx.beginPath(); ctx.arc(cx + 92, cy - 52, 20, 0, 6.28); ctx.fill();
ctx.fillStyle = "#ff2a5f"; ctx.beginPath(); ctx.arc(cx + 92 + fl * 0.9, cy - 52, 13 + Math.abs(fl) * 0.35, 0, 6.28); ctx.fill();
ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(cx + 92 + fl * 1.1, cy - 52, 5, 0, 6.28); ctx.fill();
// Фары (тускнеют при просаде напряжения!)
const headAlpha = Math.max(0.15, (vt - 10.8) / 3.6);
ctx.fillStyle = rgba(254, 249, 195, ${headAlpha});
ctx.fillRect(cx - 124, cy - 28, 7, 10);
const beam = ctx.createLinearGradient(cx - 124, cy - 23, cx - 210, cy - 10);
beam.addColorStop(0, rgba(254, 249, 195, ${headAlpha * 0.45})); beam.addColorStop(1, "rgba(254, 249, 195, 0)");
ctx.fillStyle = beam;
ctx.beginPath(); ctx.moveTo(cx - 124, cy - 28); ctx.lineTo(cx - 210, cy - 42); ctx.lineTo(cx - 210, cy + 12); ctx.lineTo(cx - 124, cy - 18); ctx.fill();
// Стоп-сигнал
ctx.fillStyle = "#ef4444"; ctx.fillRect(cx + 114, cy - 28, 5, 11);
// Дым при перегреве катушки (> 75°C)
if (bat && tp > 75 && Math.random() < (tp - 70) / 40) {
smoke.push({ x: cx + 95, y: cy - 62, vx: 15 + Math.random() * 20, vy: -25 - Math.random() * 20, r: 5, a: 0.7 });
}
smoke.forEach((s, i) => {
s.x += s.vx * dt; s.y += s.vy * dt; s.r += 14 * dt; s.a -= 0.45 * dt;
if (s.a <= 0) { smoke.splice(i, 1); return; }
ctx.fillStyle = rgba(203, 213, 225, ${s.a});
ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
});
// Колёса с литыми дисками
[cx - 78, cx + 76].forEach(wx => {
ctx.fillStyle = "#090a0f"; ctx.beginPath(); ctx.arc(wx, cy, 22, 0, 6.28); ctx.fill();
ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.arc(wx, cy, 13, 0, 6.28); ctx.fill();
ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(wx, cy, 5, 0, 6.28); ctx.fill();
});
ctx.restore();
}
ui(); gar(); bok(); requestAnimationFrame(loop);
