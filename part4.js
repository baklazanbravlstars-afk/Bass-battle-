function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.05); last = now;

  if (gas && engT < 112) engT += 3.8 * dt;
  else engT = Math.max(85, engT - 5.5 * dt);
  const overheat = engT > 108;
  const targetRpm = (gas && !overheat) ? 3600 : 850;
  rpm += (targetRpm - rpm) / 7;
  const rpmEl = document.getElementById("rpm");
  rpmEl.textContent = overheat ? "ПЕРЕГРЕВ " + Math.round(engT) + "°C!" : Math.round(rpm) + " об/мин";
  rpmEl.style.color = overheat ? "#ef4444" : "#fff";

  const tn = DB.up[0].l[st.lv.tn || 0];
  const hu = DB.up[1].l[st.lv.hu || 0];
  const fr = DB.up[2].l[st.lv.fr || 0];
  const bx = DB.up[3].l[st.lv.bx || 0];
  const car = DB.up[4].l[st.lv.c || 0];
  const sub = DB.up[5].l[st.lv.s || 0];
  const amp = DB.up[6].l[st.lv.a || 0];
  const pwr = DB.up[7].l[st.lv.p || 0];

  const gV = Number(document.getElementById("c-g").value), lpf = Number(document.getElementById("c-l").value);
  const subF = Number(document.getElementById("c-s").value), prt = Number(document.getElementById("c-p").value);

  if (bat) {
    tm -= dt; document.getElementById("tm").textContent = Math.max(0, tm).toFixed(1) + "с";
    if (an && fd) { an.getByteFrequencyData(fd); bl = Math.max(0.3, (fd[0] + fd[1] + fd[2]) / 765); } else bl = 0.85;

    const diff = prt - curTrkFreq;
    const carBonus = 1 + Math.max(0, 1 - Math.abs(car.res - curTrkFreq) / 20) * 0.025;
    const pEf = Math.max(0.76, 1.06 - Math.abs(diff) / (bx.wide * 3));
    const belowPort = diff > 4 ? (diff - 4) * 0.14 : 0;
    const boxRise = 1 + Math.max(0, 1 - Math.abs(diff) / 15) * 0.25;
    const thermLoss = tp > 55 ? 1 - ((tp - 55) / 50) * 0.035 : 1;
    const doorMult = doorOpen ? 0.985 : 1.0;
    const frontBonus = (doorOpen ? fr.db : fr.db * 0.3) + tn.db;

    const gB = 0.72 + (gV / 285) + Math.sqrt(amp.m) / 14.5;
    cdb = sub.b * hu.bonus * bx.k * car.k * carBonus * doorMult * gB * pEf * thermLoss * (lpf < 55 ? 0.86 : 1) * (subF > prt ? 0.82 : 1) * (0.94 + bl / 11) + frontBonus;
    if (cdb > pk) pk = cdb;

    const totalWatts = sub.w + (doorOpen ? fr.w : fr.w * 0.4);
    const pDr = ((gV / 100) * (totalWatts / 580) * amp.m) / boxRise;
    const gGn = (rpm / 1280) * pwr.c;
    const dr = Math.max(0, pDr - gGn) / pwr.v;
    vt += ((14.4 - dr * 2.3) - vt) / 10;

    clp = gV > hu.clip || vt < 12.0;
    const coolMult = doorOpen ? 1.6 : 1.0;
    const heatRate = ((clp ? (gV - (hu.clip - 15)) / 2.6 : 0) + belowPort * 8) / (amp.h * coolMult);
    tp = heatRate > 0 ? tp + heatRate * dt : Math.max(28, tp - 4.5 * coolMult * dt);

    if (vt < 11.0) end("p"); else if (tp >= 105) end("b"); else if (tm <= 0) end("t");
  } else {
    cdb = cdb / 1.15; vt += (14.2 - vt) / 10; tp = Math.max(28, tp - 0.15); clp = false; bl = 0;
    document.getElementById("tm").textContent = "ГОТОВ";
  }

  document.getElementById("db").textContent = cdb.toFixed(1);
  const ve = document.getElementById("vt"); ve.textContent = vt.toFixed(1) + "В"; ve.style.color = vt < 11.8 ? "#ef4444" : "#4ade80";
  const te = document.getElementById("tp"); te.textContent = Math.round(tp) + "°C"; te.style.color = tp > 75 ? "#f97316" : "#38bdf8";
  document.getElementById("cl").style.color = clp ? "#ef4444" : "#64748b";
  drawScene(now, dt, gV);
}

ui(); gar(); bok(); requestAnimationFrame(loop);
