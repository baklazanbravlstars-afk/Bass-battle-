document.getElementById("up").onchange = e => {
  const f = e.target.files[0]; if (!f) return; initA();
  if (!mp3) { mp3 = new Audio(); ms = ac.createMediaElementSource(mp3); ms.connect(an); an.connect(ac.destination); }
  mp3.src = URL.createObjectURL(f); cmp3 = true;
  const s = document.getElementById("trk"); let o = s.querySelector('option[value="c"]') || document.createElement("option");
  o.value = "c"; o.textContent = "🎵 " + f.name.slice(0, 15); s.appendChild(o); s.value = "c";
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
    d.innerHTML = "<div><h4>" + c.n + ": " + cur.t + "</h4><p>" + (nxt ? "След: " + nxt.t : "Максимум") + "</p></div><button class='buy' " + (!nxt || st.m < nxt.p ? "disabled" : "") + ">" + (nxt ? nxt.p + " ₽" : "МАКС") + "</button>";
    if (nxt) d.querySelector("button").onclick = () => { if (st.m >= nxt.p) { st.m -= nxt.p; st.lv[c.id]++; sv(); ui(); gar(); } };
    l.appendChild(d);
  });
}
function bok() {
  const l = document.getElementById("b-list"); l.innerHTML = "";
  DB.bk.forEach(b => { const d = document.createElement("div"); d.className = "book"; d.innerHTML = "<h4>" + b.t + "</h4><p>" + b.x + "</p>"; l.appendChild(d); });
}

new Array("g", "l", "s", "p").forEach(k => {
  const e = document.getElementById("c-" + k);
  e.oninput = () => { document.getElementById("v-" + k).textContent = e.value; if (sg && k === "g") sg.gain.value = e.value / 220; };
});
document.getElementById("b-gas").onpointerdown = () => gas = true;
window.onpointerup = () => gas = false;
document.getElementById("b-ad").onclick = () => { st.m += 2000; sv(); ui(); gar(); };
document.getElementById("b-go").onclick = () => { if (bat) return; bat = true; tm = 15; pk = 0; tp = 30; vt = 14.2; document.getElementById("b-go").disabled = true; startA(); };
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
  if (w === "p") { t.textContent = "PROTECT!"; t.style.color = "#ef4444"; d.textContent = "Просад ниже 11.0В! Жми ГАЗ."; rw.textContent = "+150 ₽"; st.m += 150; }
  else if (w === "b") { t.textContent = "САБ СГОРЕЛ!"; t.style.color = "#f97316"; d.textContent = "Перегрев! Убавь GAIN."; rw.textContent = "-200 ₽"; st.m = Math.max(0, st.m - 200); }
  else if (pk >= r.d) { t.textContent = "ПОБЕДА!"; t.style.color = "#4ade80"; d.textContent = "Пик " + pk.toFixed(1) + " дБ (Цель " + r.d + " дБ)"; rw.textContent = "+" + r.r + " ₽"; st.m += r.r; if (pk > st.rec) st.rec = pk; if (st.ri < DB.rv.length - 1) st.ri++; }
  else { t.textContent = "МАЛО ДБ!"; t.style.color = "#facc15"; d.textContent = "Выдал " + pk.toFixed(1) + " дБ из " + r.d + " дБ"; const p = Math.floor(r.r / 4); rw.textContent = "+" + p + " ₽"; st.m += p; }
  sv(); ui(); document.getElementById("mod").classList.remove("hidden");
}

const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  rpm += ((gas ? 3400 : 850) - rpm) / 8;
  document.getElementById("rpm").textContent = Math.round(rpm) + " об/мин";
  const sub = DB.up[0].l[st.lv.s], amp = DB.up[1].l[st.lv.a], pwr = DB.up[2].l[st.lv.p];
  const gV = Number(document.getElementById("c-g").value), lpf = Number(document.getElementById("c-l").value);
  const subF = Number(document.getElementById("c-s").value), prt = Number(document.getElementById("c-p").value);
  const tr = document.getElementById("trk").value, trF = (tr === "808" || tr === "c") ? 36 : Number(tr);

  if (bat) {
    tm -= dt; document.getElementById("tm").textContent = Math.max(0, tm).toFixed(1) + "с";
    if (an && fd) { an.getByteFrequencyData(fd); bl = Math.max(0.35, (fd[0] + fd[1]) / 510); } else bl = 0.85;
    const pEf = Math.max(0.75, 1.05 - Math.abs(prt - trF) / 65);
    const gB = 0.72 + (gV / 290) + Math.sqrt(amp.m) / 15;
    cdb = sub.b * gB * pEf * (lpf < 55 ? 0.85 : 1) * (subF > prt ? 0.82 : 1) * (0.94 + bl / 12);
    if (cdb > pk) pk = cdb;
    const pDr = (gV / 100) * (sub.w / 600) * amp.m, gGn = (rpm / 1300) * pwr.c;
    const dr = Math.max(0, pDr - gGn) / pwr.v;
    vt += ((14.3 - dr * 2.2) - vt) / 12; clp = gV > 76 || vt < 12.1;
    tp = clp ? tp + ((gV - 65) / 2.8 / amp.h) * dt : Math.max(28, tp - 4 * dt);
    if (vt < 11.0) end("p"); else if (tp >= 105) end("b"); else if (tm <= 0) end("t");
  } else {
    cdb = cdb / 1.15; vt += (14.2 - vt) / 10; tp = Math.max(28, tp - 0.1); clp = false; bl = 0;
    document.getElementById("tm").textContent = "ГОТОВ";
  }

  document.getElementById("db").textContent = cdb.toFixed(1);
  const ve = document.getElementById("vt"); ve.textContent = vt.toFixed(1) + "В"; ve.style.color = vt < 11.8 ? "#ef4444" : "#4ade80";
  const te = document.getElementById("tp"); te.textContent = Math.round(tp) + "°C"; te.style.color = tp > 75 ? "#f97316" : "#38bdf8";
  document.getElementById("cl").style.color = clp ? "#ef4444" : "#64748b";

  cv.width = cv.clientWidth; cv.height = cv.clientHeight;
  const w = cv.width, h = cv.height, fl = bat ? Math.sin(now / 16) * (gV / 100) * (4 + bl * 6) : 0;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#1e2438"; ctx.lineWidth = 1;
  for (let i = 0; i < w; i += 30) { ctx.beginPath(); ctx.moveTo(i, h / 1.3); ctx.lineTo(i - 40, h); ctx.stroke(); }
  const cx = w / 2, cy = h / 1.45;
  ctx.fillStyle = "#e2e8f0"; ctx.beginPath();
  ctx.moveTo(cx - 120, cy); ctx.lineTo(cx - 115, cy - 35); ctx.lineTo(cx - 75, cy - 38);
  ctx.lineTo(cx - 45, cy - 72 + fl); ctx.lineTo(cx + 85, cy - 72 - fl); ctx.lineTo(cx + 115, cy - 32);
  ctx.lineTo(cx + 115, cy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.fillRect(cx - 40, cy - 66 + fl / 2, 55, 28); ctx.fillRect(cx + 22, cy - 66 - fl / 2, 58, 28);
  ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(cx + 95, cy - 48, 22, 0, 6.28); ctx.fill();
  ctx.fillStyle = "#ff2a5f"; ctx.beginPath(); ctx.arc(cx + 95 + fl, cy - 48, 14 + Math.abs(fl) / 3, 0, 6.28); ctx.fill();
  ctx.fillStyle = "#111";
  [cx - 75, cx + 75].forEach(wx => { ctx.beginPath(); ctx.arc(wx, cy, 22, 0, 6.28); ctx.fill(); ctx.strokeStyle = "#555"; ctx.lineWidth = 3; ctx.stroke(); });
  if (bat) {
    ctx.strokeStyle = "rgba(255,42,95,0.6)"; ctx.lineWidth = 2;
    for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.arc(cx + 105, cy - 48, 15 + r * 14, -0.8, 0.8); ctx.stroke(); }
  }
}
ui(); gar(); bok(); requestAnimationFrame(loop);
