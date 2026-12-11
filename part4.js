// part4.js — Гараж, магазин железа и ремонт поломок

function renderGarage() {
  const container = document.getElementById("garage-list");
  if (!container) return;

  let html = "";

  // 1. БЛОК РЕМОНТА (показываем только при наличии поломок или износа)
  const needsRepair = STATE.fuseBlown || STATE.mirrorFallen || STATE.cracks.length > 0 || STATE.coilHealth < 95;
  if (needsRepair) {
    html += `<div style="background:#1c1418; border:1px solid #be123c; border-radius:8px; padding:8px; margin-bottom:8px;">
      <div style="font-size:11px; font-weight:800; color:#fb7185; margin-bottom:6px;">РЕМОНТ И ОБСЛУЖИВАНИЕ</div>`;

    if (STATE.fuseBlown) {
      html += makeActionRow("Сгорел предохранитель (ANL)", "300 ₽", "repairFuse()", "repair");
    }
    if (STATE.coilHealth < 95) {
      const rewindCost = Math.round((100 - STATE.coilHealth) * 25 + 500);
      const label = STATE.coilHealth <= 0 ? "Саб сгорел! Перемотка катушки" : `Износ катушки (${Math.round(STATE.coilHealth)}%)`;
      html += makeActionRow(label, `${rewindCost} ₽`, `repairCoil(${rewindCost})`, "repair");
    }
    if (STATE.mirrorFallen) {
      html += makeActionRow("Приклеить салонное зеркало", "400 ₽", "repairMirror()", "repair");
    }
    if (STATE.cracks.length > 0) {
      const glassCost = STATE.cracks.length * 1500;
      html += makeActionRow(`Замена лобового (трещин: ${STATE.cracks.length})`, `${glassCost} ₽`, `repairGlass(${glassCost})`, "repair");
    }

    html += `</div>`;
  }

  // 2. МАГАЗИН ЖЕЛЕЗА И ТЮНИНГА
  html += renderUpgradeSection("САБВУФЕР", DB.subs, STATE.subId, "subId", (item) => `${item.rms}Вт | Xmax ${item.xmax}мм | Fs ${item.fs}Гц`);
  html += renderUpgradeSection("УСИЛИТЕЛЬ", DB.amps, STATE.ampId, "ampId", (item) => `${item.power}Вт | КПД ${Math.round(item.eff * 100)}%`);
  html += renderUpgradeSection("ПИТАНИЕ И ГЕНЕРАТОР", DB.power, STATE.powerId, "powerId", (item) => `Гена ${item.amps}А | АКБ ${item.cap}Ач`);
  html += renderUpgradeSection("ШУМОИЗОЛЯЦИЯ", DB.deadening, STATE.deadId, "deadId", (item) => `Прибавка +${item.bonusDb} дБ`);

  container.innerHTML = html;
}

function renderUpgradeSection(title, list, currentId, stateKey, descFn) {
  let block = `<div style="background:#181820; border:1px solid #2a2a36; border-radius:8px; padding:8px; margin-bottom:8px;">
    <div style="font-size:10px; font-weight:800; color:#94a3b8; margin-bottom:6px;">${title}</div>`;

  list.forEach((item, idx) => {
    const isInstalled = idx === currentId;
    const isOwned = idx < currentId; // Считаем прошлые ступени пройденными
    const subInfo = `<div style="font-size:10px; color:#888899;">${descFn(item)}</div>`;

    if (isInstalled) {
      block += `<div style="display:flex; justify-content:space-between; align-items:center; padding:5px 0; border-bottom:1px solid #23232e;">
        <div><div style="font-size:12px; font-weight:700; color:#4ade80;">✓ ${item.name}</div>${subInfo}</div>
        <span style="font-size:11px; color:#4ade80; font-weight:700;">СТОИТ</span>
      </div>`;
    } else if (isOwned) {
      block += `<div style="display:flex; justify-content:space-between; align-items:center; padding:5px 0; border-bottom:1px solid #23232e;">
        <div><div style="font-size:12px; color:#aaa;">${item.name}</div>${subInfo}</div>
        <button class="action-btn" style="flex:0 0 auto; padding:5px 10px; font-size:11px;" onclick="equipItem('${stateKey}', ${idx}, 0)">Вернуть</button>
      </div>`;
    } else {
      const canBuy = STATE.cash >= item.price;
      block += `<div style="display:flex; justify-content:space-between; align-items:center; padding:5px 0; border-bottom:1px solid #23232e;">
        <div><div style="font-size:12px; font-weight:600; color:#fff;">${item.name}</div>${subInfo}</div>
        <button class="action-btn ${canBuy ? "primary" : ""}" style="flex:0 0 auto; padding:6px 10px; font-size:11px; opacity:${canBuy ? 1 : 0.45};"
          onclick="equipItem('${stateKey}', ${idx}, ${item.price})">${item.price.toLocaleString("ru-RU")} ₽</button>
      </div>`;
    }
  });

  block += `</div>`;
  return block;
}

function makeActionRow(label, costText, fnCall, btnClass) {
  return `<div style="display:flex; justify-content:space-between; align-items:center; padding:4px 0;">
    <span style="font-size:12px; color:#f8fafc;">${label}</span>
    <button class="action-btn ${btnClass}" style="flex:0 0 auto; padding:6px 10px; font-size:11px;" onclick="${fnCall}">${costText}</button>
  </div>`;
}

// Покупка или установка железа
function equipItem(stateKey, idx, price) {
  if (STATE.cash < price) return;
  STATE.cash -= price;
  STATE[stateKey] = idx;
  if (stateKey === "subId") {
    STATE.coilHealth = 100;
    STATE.coilTemp = 25;
  }
  renderGarage();
}

// Функции ремонта
function repairFuse() {
  if (STATE.cash < 300) return;
  STATE.cash -= 300;
  STATE.fuseBlown = false;
  renderGarage();
}

function repairCoil(cost) {
  if (STATE.cash < cost) return;
  STATE.cash -= cost;
  STATE.coilHealth = 100;
  STATE.coilTemp = 25;
  renderGarage();
}

function repairMirror() {
  if (STATE.cash < 400) return;
  STATE.cash -= 400;
  STATE.mirrorFallen = false;
  STATE.mirrorAngle = 0;
  renderGarage();
}

function repairGlass(cost) {
  if (STATE.cash < cost) return;
  STATE.cash -= cost;
  STATE.cracks = [];
  renderGarage();
}
