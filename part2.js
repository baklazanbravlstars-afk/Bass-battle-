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

document.getElementById("b-door").onclick = e => {
  doorOpen = !doorOpen;
  e.target.textContent = doorOpen ? "🚪 Открыта" : "🚪 Закрыта";
  e.target.classList.toggle("open", doorOpen);
};

document.getElementById("r-prev").onclick = () => { if (st.ri > 0) { st.ri--; sv(); ui(); } };
document.getElementById("r-next").onclick = () => { if (st.ri < DB.rv.length - 1) { st.ri++; sv(); ui(); } };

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
  const cl = document.getElementById("c-list"); cl.innerHTML = "";
  DB.cols.forEach(c => {
    const b = document.createElement("button"); b.className = "cdot"; b.style.background = c;
    b.onclick = () => { st.col = c; sv(); };
    cl.appendChild(b);
  });

  const l = document.getElementById("g-list"); l.innerHTML = "";
  DB.up.forEach(c => {
    const lv = st.lv[c.id] || 0, cur = c.l[lv], nxt = c.l[lv + 1], d = document.createElement("div"); d.className = "card";
    d.innerHTML = "<div><h4>" + c.n + ": " + cur.t + "</h4><p>" + (nxt ? "След: " + nxt.t : "Максимум") + "</p></div>" +
      "<button class='buy' " + (!nxt || st.m < nxt.p ? "disabled" : "") + ">" + (nxt ? nxt.p + " ₽" : "МАКС") + "</button>";
    if (nxt) d.querySelector("button").onclick = () => {
      if (st.m >= nxt.p) { st.m -= nxt.p; st.lv[c.id] = lv + 1; sv(); ui(); gar(); }
    };
    l.appendChild(d);
  });
}

function bok() {
  const l = document.getElementById("b-list"); l.innerHTML = "";
  DB.bk.forEach(b => {
    const d = document.createElement("div"); d.className = "book";
    d.innerHTML = "<h4>" + b.t + "</h4><p>" + b.x + "</p>"; l.appendChild(d);
  });
}

new Array("g", "l", "s", "p").forEach(k => {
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
  else if (w === "b") { t.textContent = "САБ СГОРЕЛ!"; t.style.color = "#f97316"; d.textContent = "Катушка 105°C! Убавь GAIN или открой дверь."; rw.textContent = "-200 ₽"; st.m = Math.max(0, st.m - 200); }
  else if (pk >= r.d) { t.textContent = "ПОБЕДА!"; t.style.color = "#4ade80"; d.textContent = "Пик " + pk.toFixed(1) + " дБ (Цель " + r.d + " дБ)"; rw.textContent = "+" + r.r + " ₽"; st.m += r.r; if (pk > st.rec) st.rec = pk; if (st.ri < DB.rv.length - 1) st.ri++; }
  else { t.textContent = "МАЛО ДБ!"; t.style.color = "#facc15"; d.textContent = "Выдал " + pk.toFixed(1) + " дБ из " + r.d + " дБ"; const p = Math.floor(r.r / 4); rw.textContent = "+" + p + " ₽"; st.m += p; }
  sv(); ui(); document.getElementById("mod").classList.remove("hidden");
}
