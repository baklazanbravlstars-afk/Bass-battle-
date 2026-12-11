const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
let last = performance.now(), smoke = [], waves = [], wTimer = 0;

function drawScene(now, dt, gV) {
  const rect = cv.parentElement.getBoundingClientRect();
  const w = Math.floor(rect.width) || 360, h = Math.floor(rect.height) || 220;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }

  const power = bat ? Math.max(0, (cdb - 115) / 30) * (0.4 + bl) : 0;
  const shakeX = bat ? (Math.random() - 0.5) * power * 5 : 0;
  const shakeY = bat ? (Math.random() - 0.5) * power * 5 : 0;
  const fl = bat ? Math.sin(now / 15) * (gV / 100) * (3.5 + bl * 7) : 0;

  ctx.save(); ctx.translate(shakeX, shakeY);
  if (camCabin) { drawCabin(now, w, h, gV, fl); ctx.restore(); return; }

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#070913"); bg.addColorStop(0.75, "#111629"); bg.addColorStop(1, "#090b10");
  ctx.fillStyle = bg; ctx.fillRect(-10, -10, w + 20, h + 20);

  const cy = h * 0.76, cx = w / 2;
  ctx.fillStyle = "#151926"; ctx.fillRect(-10, cy + 16, w + 20, h);

  if (bat && power > 0.25) { wTimer += dt; if (wTimer > 0.22) { waves.push({ r: 20, a: 0.55 }); wTimer = 0; } }
  for (let i = waves.length - 1; i >= 0; i--) {
    const wv = waves[i]; wv.r += 140 * dt; wv.a -= 0.75 * dt;
    if (wv.a <= 0) { waves.splice(i, 1); continue; }
    ctx.strokeStyle = "rgba(255, 42, 95, " + wv.a + ")"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx + 30, cy - 50, wv.r, Math.PI, Math.PI * 2); ctx.stroke();
  }

  const carLv = st.lv.c || 0, tnLv = st.lv.tn || 0, frLv = st.lv.fr || 0;
  ctx.fillStyle = st.col || "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(cx - 125, cy); ctx.lineTo(cx - 122, cy - 32); ctx.lineTo(cx - 78, cy - 37);
  if (carLv === 0) { ctx.lineTo(cx - 46, cy - 74 + fl); ctx.lineTo(cx + 88, cy - 74 - fl); ctx.lineTo(cx + 118 + fl * 0.4, cy - 30); }
  else if (carLv === 1) { ctx.lineTo(cx - 44, cy - 72 + fl); ctx.lineTo(cx + 55, cy - 72 - fl); ctx.lineTo(cx + 112 + fl * 0.4, cy - 32); }
  else if (carLv === 2) { ctx.lineTo(cx - 44, cy - 70 + fl); ctx.lineTo(cx + 42, cy - 70 - fl); ctx.lineTo(cx + 75, cy - 37); ctx.lineTo(cx + 118, cy - 34); }
  else { ctx.lineTo(cx - 52, cy - 82 + fl * 0.4); ctx.lineTo(cx + 105, cy - 82 - fl * 0.4); ctx.lineTo(cx + 122, cy - 30); }
  ctx.lineTo(cx + 118, cy); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "rgba(5, 8, 15, " + (0.25 + DB.up[0].l[tnLv].alpha * 0.75) + ")";
  ctx.beginPath(); ctx.moveTo(cx - 42, cy - 66 + fl * 0.6); ctx.lineTo(cx + 12, cy - 66); ctx.lineTo(cx + 12, cy - 39); ctx.lineTo(cx - 66, cy - 39); ctx.closePath(); ctx.fill();

  if (doorOpen) {
    const dw = 46 + frLv * 4;
    ctx.fillStyle = "#0f172a"; ctx.fillRect(cx - 54 + fl * 0.5, cy - 40, dw, 38);
    ctx.strokeStyle = st.col || "#fff"; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 54 + fl * 0.5, cy - 40, dw, 38);
    if (frLv === 0) {
      ctx.fillStyle = "#64748b"; ctx.beginPath(); ctx.arc(cx - 32, cy - 20, 5, 0, 6.28); ctx.fill();
    } else if (frLv === 1) {
      ctx.fillStyle = "#ff2a5f"; ctx.beginPath(); ctx.arc(cx - 42, cy - 16, 6, 0, 6.28); ctx.arc(cx - 26, cy - 16, 6, 0, 6.28); ctx.fill();
      ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(cx - 22, cy - 31, 4, 0, 6.28); ctx.fill();
    } else if (frLv === 2) {
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
        ctx.fillStyle = "#ff2a5f"; ctx.beginPath(); ctx.arc(cx - 44 + c * 15, cy - 26 + r * 15, 6.5, 0, 6.28); ctx.fill();
      }
      ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(cx - 16, cy - 30, 3.5, 0, 6.28); ctx.arc(cx - 16, cy - 16, 3.5, 0, 6.28); ctx.fill();
    } else {
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
        ctx.fillStyle = "#ff2a5f"; ctx.beginPath(); ctx.arc(cx - 46 + c * 13, cy - 25 + r * 14, 6, 0, 6.28); ctx.fill();
        ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.arc(cx - 46 + c * 13, cy - 25 + r * 14, 2, 0, 6.28); ctx.fill();
      }
      for (let t = 0; t < 4; t++) {
        ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(cx - 47 + t * 11, cy - 35, 3, 0, 6.28); ctx.fill();
      }
    }
  }

  if (bat && cdb > (doorOpen ? 120 : 126)) {
    const wind = (cdb - 119) * (doorOpen ? 3.2 : 2.0);
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2;
    for (let j = 0; j < 6; j++) {
      ctx.beginPath(); const wy = cy - 60 + j * 4; ctx.moveTo(cx - 35, wy);
      ctx.quadraticCurveTo(cx - 55 - wind * 0.5, wy - 6 + Math.sin(now / 35 + j) * 6, cx - 75 - wind, wy + Math.cos(now / 30 + j) * 8); ctx.stroke();
    }
  }

  const subR = 16 + (st.lv.s || 0) * 2.5;
  ctx.fillStyle = "#090d16"; ctx.beginPath(); ctx.arc(cx + 82, cy - 50, subR, 0, 6.28); ctx.fill();
  ctx.fillStyle = "#ff2a5f"; ctx.beginPath(); ctx.arc(cx + 82 + fl * 0.9, cy - 50, subR * 0.68 + Math.abs(fl) * 0.35, 0, 6.28); ctx.fill();

  const wheels = new Array(cx - 78, cx + 76);
  for (let i = 0; i < wheels.length; i++) {
    const wx = wheels[i];
    ctx.fillStyle = "#090a0f"; ctx.beginPath(); ctx.arc(wx, cy, 22, 0, 6.28); ctx.fill();
    ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.arc(wx, cy, 13, 0, 6.28); ctx.fill();
  }
  ctx.restore();
}
