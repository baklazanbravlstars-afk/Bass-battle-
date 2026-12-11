// part3.js — Реалистичная графика салона, лобового стекла, флекса и сабвуфера

const GFX = {
  canvas: null,
  ctx: null,
  w: 0,
  h: 0,
  smokeParticles: [],
  roadOffset: 0
};

function initGraphics() {
  GFX.canvas = document.getElementById("gameCanvas");
  GFX.ctx = GFX.canvas.getContext("2d");
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
}

function resizeCanvas() {
  if (!GFX.canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = GFX.canvas.parentElement.getBoundingClientRect();
  GFX.w = rect.width;
  GFX.h = rect.height;
  GFX.canvas.width = GFX.w * dpr;
  GFX.canvas.height = GFX.h * dpr;
  GFX.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function renderScene(dt) {
  const ctx = GFX.ctx;
  const w = GFX.w;
  const h = GFX.h;
  if (!ctx || w === 0) return;

  ctx.clearRect(0, 0, w, h);

  // Сила тряски камеры от давления (SPL)
  const shakePower = STATE.isPlaying && STATE.spl > 122
    ? Math.pow((STATE.spl - 122) / 14, 1.8) * AUDIO.currentBassLevel
    : 0;
  const sx = (Math.random() - 0.5) * shakePower * 3.2;
  const sy = (Math.random() - 0.5) * shakePower * 3.2;

  ctx.save();
  ctx.translate(sx, sy);

  // 1. НОЧНОЙ ФОН ЗА ЛОБОВЫМ СТЕКЛОМ (небо + фонари + капот)
  drawOutside(ctx, w, h, dt);

  // 2. ЛОБОВОЕ СТЕКЛО, ФЛЕКС, БЛИКИ И ТРЕЩИНЫ
  drawWindshield(ctx, w, h, shakePower);

  // 3. СТОЙКИ КУЗОВА И САЛОННОЕ ЗЕРКАЛО
  drawPillarsAndMirror(ctx, w, h, shakePower);

  // 4. ТОРПЕДО И ПРИБОРНАЯ ПАНЕЛЬ (с просадом подсветки)
  drawDashboard(ctx, w, h);

  // 5. КОРОБ В КАРПЕТЕ И РЕАЛИСТИЧНЫЙ САБВУФЕР С ХОДОМ И ДЫМОМ
  drawSubwooferSystem(ctx, w, h, dt);

  ctx.restore();
}

function drawOutside(ctx, w, h, dt) {
  // Ночное небо
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.52);
  skyGrad.addColorStop(0, "#05070d");
  skyGrad.addColorStop(0.6, "#0d1322");
  skyGrad.addColorStop(1, "#1c2438");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-10, -10, w + 20, h * 0.55);

  // Огни ночного города на горизонте
  ctx.fillStyle = "rgba(255, 190, 90, 0.35)";
  for (let i = 0; i < 24; i++) {
    const lx = ((i * 73) % (w + 40)) - 20;
    const ly = h * 0.36 + ((i * 19) % 18);
    ctx.fillRect(lx, ly, 3, 2);
  }

  // Асфальт
  ctx.fillStyle = "#111216";
  ctx.fillRect(-10, h * 0.39, w + 20, h * 0.2);

  // Капот машины в перспективе (с бликами от фонарей)
  const hoodGrad = ctx.createLinearGradient(0, h * 0.39, 0, h * 0.56);
  hoodGrad.addColorStop(0, "#1e222b");
  hoodGrad.addColorStop(0.5, "#12151c");
  hoodGrad.addColorStop(1, "#090b0f");

  ctx.beginPath();
  ctx.moveTo(w * 0.18, h * 0.39);
  ctx.lineTo(w * 0.82, h * 0.39);
  ctx.lineTo(w * 0.96, h * 0.55);
  ctx.lineTo(w * 0.04, h * 0.55);
  ctx.closePath();
  ctx.fillStyle = hoodGrad;
  ctx.fill();

  // Ребра жесткости на капоте
  ctx.strokeStyle = "rgba(255,255,255,0.07)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.28, h * 0.39);
  ctx.lineTo(w * 0.20, h * 0.54);
  ctx.moveTo(w * 0.72, h * 0.39);
  ctx.lineTo(w * 0.80, h * 0.54);
  ctx.stroke();
}

function drawWindshield(ctx, w, h, shakePower) {
  // Флекс стекла (волна при сильном басе)
  const flexY = Math.sin(performance.now() * 0.06) * shakePower * 1.4;

  // Полупрозрачный градиент тонировки/блика стекла
  const glassGrad = ctx.createLinearGradient(0, 0, w, h * 0.5);
  glassGrad.addColorStop(0, "rgba(120, 180, 255, 0.07)");
  glassGrad.addColorStop(0.45, "rgba(255, 255, 255, 0.02)");
  glassGrad.addColorStop(0.5, `rgba(180, 220, 255, ${0.06 + shakePower * 0.015})`);
  glassGrad.addColorStop(1, "rgba(10, 15, 25, 0.15)");

  ctx.fillStyle = glassGrad;
  ctx.fillRect(0, 0, w, h * 0.54);

  // Искажающийся от флекса блик на лобовом
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(w * 0.15, h * 0.05);
  ctx.quadraticCurveTo(w * 0.35, h * 0.25 + flexY, w * 0.25, h * 0.48);
  ctx.stroke();

  // Отрисовка паутины трещин
  ctx.strokeStyle = "rgba(235, 245, 255, 0.78)";
  ctx.lineWidth = 1.3;
  STATE.cracks.forEach(c => {
    const cx = c.x * w;
    const cy = c.y * h * 0.52 + flexY * 0.5;
    c.branches.forEach(b => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const midX = cx + b.dx * w * 0.5 + 3;
      const midY = cy + b.dy * h * 0.26 - 2;
      ctx.lineTo(midX, midY);
      ctx.lineTo(cx + b.dx * w, cy + b.dy * h * 0.52);
      ctx.stroke();
    });
  });
}

function drawPillarsAndMirror(ctx, w, h, shakePower) {
  // Левая и правая передние стойки
  const pillarGrad = ctx.createLinearGradient(0, 0, w * 0.16, 0);
  pillarGrad.addColorStop(0, "#0b0b0e");
  pillarGrad.addColorStop(1, "#1c1d24");

  ctx.fillStyle = pillarGrad;
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(w * 0.13, -10);
  ctx.lineTo(w * 0.05, h * 0.55);
  ctx.lineTo(-10, h * 0.55);
  ctx.closePath();
  ctx.fill();

  const pillarGradR = ctx.createLinearGradient(w * 0.84, 0, w, 0);
  pillarGradR.addColorStop(0, "#1c1d24");
  pillarGradR.addColorStop(1, "#0b0b0e");

  ctx.fillStyle = pillarGradR;
  ctx.beginPath();
  ctx.moveTo(w + 10, -10);
  ctx.lineTo(w * 0.87, -10);
  ctx.lineTo(w * 0.95, h * 0.55);
  ctx.lineTo(w + 10, h * 0.55);
  ctx.closePath();
  ctx.fill();

  // Потолок и козырек
  ctx.fillStyle = "#0e0f13";
  ctx.fillRect(0, -10, w, h * 0.055);

  // Салонное зеркало заднего вида
  ctx.save();
  const mirrorX = w * 0.5;
  const mirrorY = STATE.mirrorFallen ? h * 0.44 : h * 0.085;
  const rot = STATE.mirrorFallen
    ? 0.42 + Math.sin(performance.now() * 0.01) * 0.05
    : STATE.mirrorAngle + (Math.random() - 0.5) * shakePower * 0.08;

  ctx.translate(mirrorX, mirrorY);
  ctx.rotate(rot);

  // Ножка зеркала (или оборванный провод если упало)
  ctx.strokeStyle = "#18181f";
  ctx.lineWidth = STATE.mirrorFallen ? 2 : 6;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, 0);
  ctx.stroke();

  // Корпус зеркала
  ctx.fillStyle = "#15161c";
  ctx.strokeStyle = "#2d303d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-48, -12, 96, 26, 7);
  ctx.fill();
  ctx.stroke();

  // Отражающая поверхность
  const mirGrad = ctx.createLinearGradient(-44, -9, 44, 11);
  mirGrad.addColorStop(0, "#1e293b");
  mirGrad.addColorStop(0.5, "#334155");
  mirGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = mirGrad;
  ctx.beginPath();
  ctx.roundRect(-44, -9, 88, 20, 5);
  ctx.fill();
  ctx.restore();
}

function drawDashboard(ctx, w, h) {
  const dashTop = h * 0.51;

  // Текстура пластика торпедо
  const dashGrad = ctx.createLinearGradient(0, dashTop, 0, h * 0.65);
  dashGrad.addColorStop(0, "#23252e");
  dashGrad.addColorStop(0.35, "#15161c");
  dashGrad.addColorStop(1, "#0b0c10");

  ctx.fillStyle = dashGrad;
  ctx.beginPath();
  ctx.moveTo(-10, dashTop + 12);
  ctx.quadraticCurveTo(w * 0.5, dashTop - 16, w + 10, dashTop + 12);
  ctx.lineTo(w + 10, h * 0.66);
  ctx.lineTo(-10, h * 0.66);
  ctx.closePath();
  ctx.fill();

  // Козырек приборной панели (слева или справа в стиле JDM/классики)
  ctx.fillStyle = "#101116";
  ctx.beginPath();
  ctx.roundRect(w * 0.08, dashTop - 8, w * 0.36, 46, 14);
  ctx.fill();
  ctx.strokeStyle = "#2c2f3b";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Подсветка приборки (тускнеет при жестком просаде вольтажа!)
  const dimFactor = Math.max(0.25, Math.min(1, (STATE.voltage - 9.5) / 4.5));
  ctx.fillStyle = `rgba(56, 189, 248, ${0.85 * dimFactor})`;
  ctx.beginPath();
  ctx.arc(w * 0.19, dashTop + 16, 13, Math.PI * 0.85, Math.PI * 2.15);
  ctx.strokeStyle = `rgba(56, 189, 248, ${0.8 * dimFactor})`;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(w * 0.33, dashTop + 16, 13, Math.PI * 0.85, Math.PI * 2.15);
  ctx.stroke();

  // Стрелка тахометра (реагирует на кнопку ГАЗ)
  const rpmAngle = STATE.gasPressed ? 0.4 : -0.7;
  ctx.strokeStyle = `rgba(244, 63, 94, ${dimFactor})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.33, dashTop + 16);
  ctx.lineTo(w * 0.33 + Math.cos(rpmAngle) * 10, dashTop + 16 + Math.sin(rpmAngle) * 10);
  ctx.stroke();

  // Цифровой вольтметр на торпедо
  ctx.fillStyle = "#08090c";
  ctx.fillRect(w * 0.56, dashTop + 4, 66, 22);
  ctx.strokeStyle = "#333645";
  ctx.strokeRect(w * 0.56, dashTop + 4, 66, 22);

  ctx.font = "bold 13px monospace";
  ctx.fillStyle = STATE.voltage < 11.8 ? "#ef4444" : "#38bdf8";
  ctx.fillText(STATE.voltage.toFixed(1) + "V", w * 0.56 + 10, dashTop + 19);
}

function drawSubwooferSystem(ctx, w, h, dt) {
  const boxTop = h * 0.62;
  const boxH = h - boxTop;

  // Короб в темном карпете
  const boxGrad = ctx.createLinearGradient(0, boxTop, 0, h);
  boxGrad.addColorStop(0, "#1c1d22");
  boxGrad.addColorStop(1, "#0d0e11");
  ctx.fillStyle = boxGrad;
  ctx.fillRect(0, boxTop, w, boxH);

  // Верхняя грань короба
  ctx.fillStyle = "#282a32";
  ctx.fillRect(0, boxTop, w, 6);

  // Щелевой фазоинвертор (порт) справа
  const portW = Math.min(44, w * 0.13);
  const portX = w - portW - 16;
  const portY = boxTop + 16;
  const portH = boxH - 28;

  ctx.fillStyle = "#050507";
  ctx.fillRect(portX, portY, portW, portH);
  ctx.strokeStyle = "#2f323d";
  ctx.lineWidth = 2;
  ctx.strokeRect(portX, portY, portW, portH);

  // Дым из порта при перегреве катушки (> 95°C)
  if (STATE.coilTemp > 95 && STATE.isPlaying) {
    if (Math.random() < dt * 18) {
      GFX.smokeParticles.push({
        x: portX + portW * 0.5 + (Math.random() - 0.5) * 16,
        y: portY + portH * 0.3,
        vx: (Math.random() - 0.5) * 18,
        vy: -25 - Math.random() * 35,
        r: 6 + Math.random() * 8,
        alpha: 0.55
      });
    }
  }

  // Центр динамика
  const cx = (portX - 12) * 0.5 + 8;
  const cy = boxTop + boxH * 0.52;
  const maxR = Math.min(cx - 14, boxH * 0.44);

  // Динамический ход диффузора (вперед-назад)
  const wave = Math.sin(performance.now() * 0.085);
  const strokeOffset = STATE.coneExcursion * wave * 9;
  const r = maxR + strokeOffset * 0.45;

  // 1. Внешняя корзина / прижимное кольцо
  ctx.beginPath();
  ctx.arc(cx, cy, maxR + 5, 0, Math.PI * 2);
ctx.fillStyle = "#141519";
ctx.fill();
ctx.strokeStyle = "#343742";
ctx.lineWidth = 2;
ctx.stroke();
// 2. Широкий резиновый подвес (губа) с объемным бликом
const surGrad = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
surGrad.addColorStop(0, "#111215");
surGrad.addColorStop(0.5, "#32353f");
surGrad.addColorStop(1, "#0d0e11");
ctx.beginPath();
ctx.arc(cx, cy, r, 0, Math.PI * 2);
ctx.fillStyle = surGrad;
ctx.fill();
// Двойная красная прострочка подвеса
ctx.save();
ctx.setLineDash([4, 4]);
ctx.strokeStyle = "#e11d48";
ctx.lineWidth = 1.4;
ctx.beginPath();
ctx.arc(cx, cy, r * 0.77, 0, Math.PI * 2);
ctx.stroke();
ctx.restore();
// 3. Диффузор из прессованной целлюлозы
const coneR = r * 0.75;
const coneGrad = ctx.createRadialGradient(cx - coneR * 0.2, cy - coneR * 0.2, coneR * 0.1, cx, cy, coneR);
coneGrad.addColorStop(0, "#2b2e36");
coneGrad.addColorStop(1, "#131418");
ctx.beginPath();
ctx.arc(cx, cy, coneR, 0, Math.PI * 2);
ctx.fillStyle = coneGrad;
ctx.fill();
// 4. Колпак (пыльник) с логотипом
const capR = coneR * 0.44;
const capGrad = ctx.createRadialGradient(cx - capR * 0.3, cy - capR * 0.3, 2, cx, cy, capR);
capGrad.addColorStop(0, "#3f4350");
capGrad.addColorStop(0.7, "#1a1c22");
capGrad.addColorStop(1, "#0c0d10");
ctx.beginPath();
ctx.arc(cx, cy, capR, 0, Math.PI * 2);
ctx.fillStyle = capGrad;
ctx.fill();
ctx.strokeStyle = "#2c2f3a";
ctx.lineWidth = 1.5;
ctx.stroke();
// Надпись на колпаке
ctx.fillStyle = "#e11d48";
ctx.font = "bold 10px sans-serif";
ctx.textAlign = "center";
ctx.fillText("SPL BASS", cx, cy + 3);
ctx.textAlign = "left";
// Индикатор CLIP на усилителе (сверху слева на коробе)
ctx.fillStyle = STATE.isClipping ? "#ef4444" : "#1f2937";
ctx.beginPath();
ctx.arc(18, boxTop + 20, 5, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#9ca3af";
ctx.font = "bold 9px sans-serif";
ctx.fillText("CLIP", 28, boxTop + 23);
// Отрисовка частиц дыма
for (let i = GFX.smokeParticles.length - 1; i >= 0; i--) {
const p = GFX.smokeParticles[i];
p.x += p.vx * dt;
p.y += p.vy * dt;
p.r += dt * 12;
p.alpha -= dt * 0.32;
if (p.alpha <= 0) {
GFX.smokeParticles.splice(i, 1);
continue;
}
ctx.fillStyle = rgba(210, 215, 225, ${p.alpha});
ctx.beginPath();
ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
ctx.fill();
}
}
