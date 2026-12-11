const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
let last = performance.now(), smoke = [], waves = [], wTimer = 0;

function drawScene(now, dt, gV) {
  cv.width = cv.clientWidth; cv.height = cv.clientHeight;
  const w = cv.width, h = cv.height;
  const power = bat ? Math.max(0, (cdb - 115) / 30) * (0.4 + bl) : 0;
  const shakeX = bat ? (Math.random() - 0.5) * power * 5 : 0;
  const shakeY = bat ? (Math.random() - 0.5) * power * 5 : 0;
  const fl = bat ? Math.sin(now / 15) * (gV / 100) * (3.5 + bl * 7) : 0;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#070913"); bg.addColorStop(0.75, "#111629"); bg.addColorStop(1, "#090b10");
  ctx.fillStyle = bg; ctx.fillRect(-10, -10, w + 20, h + 20);

  new Array(0.2, 0.8).forEach(pos => {
    const lx = w * pos;
    ctx.fillStyle = "#1e293b"; ctx.fillRect(lx - 2, h * 0.22, 4, h * 0.55);
    const lg = ctx.createRadialGradient(lx, h * 0.22, 2, lx, h * 0.22, 55);
    lg.addColorStop(0, "rgba(250, 204, 21, 0.35)"); lg.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, h * 0.22, 55, 0, 6.28); ctx.fill();
  });

  const cy = h * 0.76, cx = w / 2;
  ctx.fillStyle = "#151926"; ctx.fillRect(-10, cy + 16, w + 20, h);
  ctx.strokeStyle = "#2a3147"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, cy + 16); ctx.lineTo(w, cy + 16); ctx.stroke();

  if (bat && power > 0.25) {
    wTimer += dt;
    if (wTimer > 0.22) { waves.push({ r: 20, a: 0.55 }); wTimer = 0; }
  }
  waves.forEach((wv, i) => {
    wv.r += 140 * dt; wv.a -= 0.75 * dt;
    if (wv.a <= 0) { waves.splice(i, 1); return; }
    ctx.strokeStyle = "rgba(255, 42, 95, " + wv.a + ")"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx + 30, cy - 50, wv.r, Math.PI, Math.PI * 2); ctx.stroke();
  });

  const neon = ctx.createRadialGradient(cx, cy + 16, 10, cx, cy + 16, 135);
  neon.addColorStop(0, "rgba(255, 42, 95, " + (0.25 + power * 0.45) + ")"); neon.addColorStop(1, "rgba(255, 42, 95, 0)");
  ctx.fillStyle = neon; ctx.fillRect(cx - 140, cy, 280, 28);

  const bodyG = ctx.createLinearGradient(0, cy - 75, 0, cy);
  bodyG.addColorStop(0, "#f1f5f9"); bodyG.addColorStop(1, "#94a3b8");
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.moveTo(cx - 125, cy); ctx.lineTo(cx - 122, cy - 32); ctx.lineTo(cx - 78, cy - 37);
  ctx.lineTo(cx - 46, cy - 74 + fl); ctx.lineTo(cx + 88, cy - 74 - fl);
  ctx.lineTo(cx + 118 + fl * 0.4, cy - 30); ctx.lineTo(cx + 118, cy);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#0b1120";
  ctx.beginPath(); ctx.moveTo(cx - 42, cy - 68 + fl * 0.7); ctx.lineTo(cx + 12, cy - 68); ctx.lineTo(cx + 12, cy - 39); ctx.lineTo(cx - 66, cy - 39); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 20, cy - 68 - fl * 0.3); ctx.lineTo(cx + 83, cy - 68 - fl); ctx.lineTo(cx + 104, cy - 39); ctx.lineTo(cx + 20, cy - 39); ctx.closePath(); ctx.fill();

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

  ctx.fillStyle = "#090d16"; ctx.beginPath(); ctx.arc(cx + 92, cy - 52, 20, 0, 6.28); ctx.fill();
  ctx.fillStyle = "#ff2a5f"; ctx.beginPath(); ctx.arc(cx + 92 + fl * 0.9, cy - 52, 13 + Math.abs(fl) * 0.35, 0, 6.28); ctx.fill();
  ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(cx + 92 + fl * 1.1, cy - 52, 5, 0, 6.28); ctx.fill();

  const headAlpha = Math.max(0.15, (vt - 10.8) / 3.6);
  ctx.fillStyle = "rgba(254, 249, 195, " + headAlpha + ")"; ctx.fillRect(cx - 124, cy - 28, 7, 10);
  const beam = ctx.createLinearGradient(cx - 124, cy - 23, cx - 210, cy - 10);
  beam.addColorStop(0, "rgba(254, 249, 195, " + (headAlpha * 0.45) + ")"); beam.addColorStop(1, "rgba(254, 249, 195, 0)");
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(cx - 124, cy - 28); ctx.lineTo(cx - 210, cy - 42); ctx.lineTo(cx - 210, cy + 12); ctx.lineTo(cx - 124, cy - 18); ctx.fill();

  ctx.fillStyle = "#ef4444"; ctx.fillRect(cx + 114, cy - 28, 5, 11);

  if (bat && tp > 75 && Math.random() < (tp - 70) / 40) {
    smoke.push({ x: cx + 95, y: cy - 62, vx: 15 + Math.random() * 20, vy: -25 - Math.random() * 20, r: 5, a: 0.7 });
  }
  smoke.forEach((s, i) => {
    s.x += s.vx * dt; s.y += s.vy * dt; s.r += 14 * dt; s.a -= 0.45 * dt;
    if (s.a <= 0) { smoke.splice(i, 1); return; }
    ctx.fillStyle = "rgba(203, 213, 225, " + s.a + ")"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
  });

  new Array(cx - 78, cx + 76).forEach(wx => {
    ctx.fillStyle = "#090a0f"; ctx.beginPath(); ctx.arc(wx, cy, 22, 0, 6.28); ctx.fill();
    ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.arc(wx, cy, 13, 0, 6.28); ctx.fill();
    ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(wx, cy, 5, 0, 6.28); ctx.fill();
  });

  ctx.restore();
}
