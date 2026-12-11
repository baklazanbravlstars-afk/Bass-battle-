function drawCabin(now, w, h, gV, fl) {
  const cx = w / 2;
  const carLv = st.lv.c || 0, frLv = st.lv.fr || 0, bxLv = st.lv.bx || 0, tnLv = st.lv.tn || 0;
  const dim = Math.max(0.35, (vt - 10.5) / 3.9);

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
  sky.addColorStop(0, "#0b1120"); sky.addColorStop(1, "#1e293b");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  const streetAlpha = Math.max(0.05, 1 - DB.up[0].l[tnLv].alpha);
  ctx.fillStyle = "rgba(250, 204, 21, " + (streetAlpha * 0.6) + ")";
  ctx.beginPath(); ctx.arc(cx - 90, 35, 14, 0, 6.28); ctx.arc(cx + 95, 35, 14, 0, 6.28); ctx.fill();

  ctx.fillStyle = "rgba(3, 5, 10, " + (DB.up[0].l[tnLv].alpha * 0.85) + ")";
  ctx.fillRect(0, 0, w, h * 0.55);

  const realFl = (bxLv >= 3 || carLv >= 3) ? fl * 0.35 : fl;
  if (bxLv >= 3 || carLv >= 3) {
    ctx.fillStyle = "#475569"; ctx.fillRect(cx - 5, 10, 10, h * 0.5);
    ctx.fillStyle = "#94a3b8"; ctx.fillRect(cx - 2, 10, 4, h * 0.5);
  }

  ctx.fillStyle = carLv >= 2 ? "#18181b" : "#0f172a";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, 16 + realFl); ctx.lineTo(0, 16 - realFl); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(35, 0); ctx.lineTo(15, h * 0.65); ctx.lineTo(0, h * 0.65); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w - 35, 0); ctx.lineTo(w - 15, h * 0.65); ctx.lineTo(w, h * 0.65); ctx.fill();

  ctx.fillStyle = "#1e293b"; ctx.fillRect(cx - 24, 24 + realFl * 0.8, 48, 22);
  ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 24, 24 + realFl * 0.8, 48, 22);
  ctx.fillStyle = "#ff2a5f"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
  ctx.fillText(cdb.toFixed(1), cx, 39 + realFl * 0.8);

  const dashY = h * 0.48;
  ctx.fillStyle = carLv >= 2 ? "#18181b" : "#111622";
  ctx.beginPath(); ctx.moveTo(0, dashY + 12); ctx.quadraticCurveTo(cx, dashY - 14, w, dashY + 12);
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
  ctx.strokeStyle = carLv >= 2 ? (st.col || "#ff2a5f") : "#273043";
  ctx.lineWidth = carLv >= 2 ? 3 : 2; ctx.stroke();

  if (frLv > 0) {
    ctx.fillStyle = "#090d16"; ctx.fillRect(0, dashY + 18, 28, h - dashY);
    for (let s = 0; s < frLv; s++) {
      const sy = dashY + 34 + s * 24;
      ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(13, sy, 9, 0, 6.28); ctx.fill();
      ctx.fillStyle = "#ff2a5f"; ctx.beginPath(); ctx.arc(13 + realFl * 0.3, sy, 5, 0, 6.28); ctx.fill();
    }
  }

  const tx = cx - 82, ty = dashY + 46, tr = 35;
  ctx.fillStyle = "#090d16"; ctx.beginPath(); ctx.arc(tx, ty, tr, 0, 6.28); ctx.fill();
  ctx.strokeStyle = "rgba(56, 189, 248, " + dim + ")"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(tx, ty, tr - 3, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke();
  ctx.strokeStyle = "rgba(239, 68, 68, " + dim + ")";
  ctx.beginPath(); ctx.arc(tx, ty, tr - 3, Math.PI * 1.85, Math.PI * 2.2); ctx.stroke();
  const rpmRatio = Math.min(1, Math.max(0, (rpm - 600) / 3600));
  const ang = Math.PI * 0.8 + rpmRatio * Math.PI * 1.4;
  ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + Math.cos(ang) * (tr - 7), ty + Math.sin(ang) * (tr - 7)); ctx.stroke();
  ctx.fillStyle = "#94a3b8"; ctx.font = "8px sans-serif"; ctx.fillText("RPM", tx, ty + 18);

  ctx.strokeStyle = carLv >= 1 ? "#0f172a" : "#1e2536"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(tx, ty + 28, 48, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  if (carLv >= 1) {
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(tx, ty + 28, 48, Math.PI * 1.47, Math.PI * 1.53); ctx.stroke();
  }

  const huLv = st.lv.hu || 0;
  const mx = cx - 32, my = dashY + 16, mw = 70, mh = huLv >= 2 ? 44 : 26;
  ctx.fillStyle = "#080b12"; ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = huLv >= 2 ? "#3b82f6" : "#475569"; ctx.lineWidth = 1.5; ctx.strokeRect(mx, my, mw, mh);
  for (let b = 0; b < 8; b++) {
    const bh = bat ? (3 + Math.abs(Math.sin(now / 40 + b)) * (mh - 10) * (0.3 + bl)) : 3;
    ctx.fillStyle = huLv >= 2 ? "#38bdf8" : "#22c55e";
    ctx.fillRect(mx + 6 + b * 7.5, my + mh - 4 - bh, 5, bh);
  }

  const vx = cx + 52, vy = dashY + 12, vw = 68, vh = 34;
  ctx.fillStyle = "#05080f"; ctx.fillRect(vx, vy, vw, vh);
  ctx.strokeStyle = "#334155"; ctx.lineWidth = 2; ctx.strokeRect(vx, vy, vw, vh);
  const lowVolt = vt < 12.2;
  if (!lowVolt || Math.sin(now / 55) > 0) {
    ctx.fillStyle = lowVolt ? "#ef4444" : (vt < 13.0 ? "#facc15" : "#4ade80");
    ctx.font = "bold 18px monospace";
    ctx.fillText(vt.toFixed(1) + "V", vx + vw / 2, vy + 23);
  }

  const kx = cx + 86, ky = dashY + 72, kr = 21;
  ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(kx, ky, kr, 0, 6.28); ctx.fill();
  ctx.strokeStyle = "#64748b"; ctx.lineWidth = 2; ctx.stroke();
  const kAng = Math.PI * 0.75 + (gV / 100) * Math.PI * 1.5;
  ctx.strokeStyle = "#ff2a5f"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(kx + Math.cos(kAng) * (kr - 3), ky + Math.sin(kAng) * (kr - 3)); ctx.stroke();
  ctx.fillStyle = clp ? "#ef4444" : "#334155";
  ctx.beginPath(); ctx.arc(kx - 16, ky - 16, 4, 0, 6.28); ctx.fill();
  ctx.fillStyle = "#cbd5e1"; ctx.font = "8px sans-serif"; ctx.fillText("BASS", kx, ky + kr + 10);
}
