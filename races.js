const RACES_DB = [
  { id: 'dock', name: 'Ночной спринт: Доки ЛС', bet: 50000, botPower: 84, botName: 'Annis Elegy (Бот)' },
  { id: 'vinewood', name: 'Серпантин Вайнвуд-Хиллз', bet: 150000, botPower: 91, botName: 'Grotti Turismo R (Бот)' },
  { id: 'highway', name: 'Шоссе Грейт-Оушен (Без правил)', bet: 400000, botPower: 96, botName: 'Benefactor Krieger (Бот)' }
];

let raceLoop = null;

function renderRaces() {
  const grid = document.getElementById('cars-grid');
  if (!garage.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:50px;color:var(--muted);">У тебя пока нет машин в гараже! Купи первую тачку в каталоге, чтобы выйти на старт.</div>`;
    return;
  }

  const carOptions = garage.map((g, i) => {
    const c = CARS_DB.find(x => x.id === g.id);
    return `<option value="${i}">${c.brand} ${c.name} (Скорость: ${c.speed} / Разгон: ${c.accel})</option>`;
  }).join('');

  grid.innerHTML = `
    <div style="grid-column:1/-1;background:var(--panel);border:1px solid var(--border);border-radius:18px;padding:18px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;">
      <div>
        <div style="font-size:11px;font-weight:800;color:var(--cyan);">ВЫБОР БОЛИДА ИЗ ГАРАЖА</div>
        <div style="font-size:15px;font-weight:700;">На какой машине выезжаем на заезд?</div>
      </div>
      <select id="race-car-select" class="garage-select" style="width:auto;min-width:280px;margin:0;">${carOptions}</select>
    </div>
  `;

  RACES_DB.forEach(r => {
    const card = document.createElement('div');
    card.className = 'car-card';
    card.style.cursor = 'default';
    card.innerHTML = `
      <div class="car-info" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
        <div>
          <div class="car-brand">СОПЕРНИК: ${r.botName}</div>
          <div class="car-name">${r.name}</div>
          <div class="car-desc">Ставка за вход: <b>$${r.bet.toLocaleString('en-US')}</b> • Приз победителю: <b style="color:#4ade80;">$${(r.bet * 2).toLocaleString('en-US')}</b></div>
        </div>
        <button class="buy-btn" onclick="launchRace('${r.id}')">🏁 СТАРТ ЗАЕЗДА ($${r.bet.toLocaleString('en-US')})</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function launchRace(raceId) {
  const race = RACES_DB.find(r => r.id === raceId);
  if (balance < race.bet) {
    playUiSound(220, 0.2);
    return alert('Не хватает денег на ставку! Заработай в разделе «Дела и ограбления».');
  }
  const gIdx = Number(document.getElementById('race-car-select').value || 0);
  const gItem = garage[gIdx];
  const car = CARS_DB.find(c => c.id === gItem.id);

  balance -= race.bet;
  saveState();
  playUiSound(800, 0.15);

  const modal = document.getElementById('car-modal');
  const box = document.getElementById('modal-content');
  let myDist = 0, botDist = 0, rpm = 20, gear = 1, nitroUsed = false;

  box.innerHTML = `
    <div class="modal-top">
      <div><div style="font-size:11px;color:var(--cyan);font-weight:800;">УЛИЧНЫЙ ЗАЕЗД // ${car.name}</div><div style="font-size:20px;font-weight:900;">${race.name}</div></div>
      <button onclick="endRaceLoop();closeModal()" style="background:none;border:none;color:#fff;font-size:22px;cursor:pointer;">✕</button>
    </div>
    <div style="padding:24px;">
      <div style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;"><b>ТЫ (${car.name})</b><span id="my-pct">0%</span></div>
        <div class="stat-bar" style="height:12px;"><div id="my-bar" class="stat-fill" style="width:0%;"></div></div>
      </div>
      <div style="margin-bottom:22px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:4px;"><span>${race.botName}</span><span id="bot-pct">0%</span></div>
        <div class="stat-bar" style="height:12px;"><div id="bot-bar" style="height:100%;background:#ef4444;width:0%;"></div></div>
      </div>
      <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:14px;padding:16px;text-align:center;">
        <div style="font-size:12px;color:var(--muted);margin-bottom:6px;">ТАХОМЕТР (ПЕРЕДАЧА <b id="gear-num" style="color:#fff;">1</b>/5) — ЖМИ ПЕРЕКЛЮЧЕНИЕ В ЗЕЛЁНОЙ ЗОНЕ!</div>
        <div style="position:relative;height:22px;background:#14141c;border-radius:11px;overflow:hidden;margin-bottom:16px;">
          <div style="position:absolute;left:72%;width:18%;height:100%;background:rgba(74,222,128,0.4);"></div>
          <div id="rpm-bar" style="height:100%;width:20%;background:linear-gradient(90deg,#00f0ff,#ff2a85);"></div>
        </div>
        <div style="display:flex;gap:12px;">
          <button class="buy-btn" id="shift-btn" style="flex:1;">⚡ ПЕРЕКЛЮЧИТЬ ПЕРЕДАЧУ</button>
          <button class="buy-btn" id="nitro-btn" style="flex:1;background:linear-gradient(135deg,#00f0ff,#2563eb);color:#000;">🔥 НИТРО (1 ЗАРЯД)</button>
        </div>
      </div>
    </div>
  `;
  modal.style.display = 'flex';

  const playerPower = (car.speed * 0.6 + car.accel * 0.4);

  document.getElementById('shift-btn').onclick = () => {
    if (gear >= 5) return;
    if (rpm >= 70 && rpm <= 92) {
      playUiSound(920, 0.1);
      myDist += 7; // Идеальное переключение даёт рывок вперёд
    } else {
      playUiSound(350, 0.1);
    }
    gear++;
    rpm = 25;
    document.getElementById('gear-num').textContent = gear;
  };

  document.getElementById('nitro-btn').onclick = () => {
    if (nitroUsed) return;
    nitroUsed = true;
    playUiSound(1100, 0.25);
    myDist += 14;
    const nb = document.getElementById('nitro-btn');
    nb.style.opacity = '0.35';
    nb.textContent = 'НИТРО ИСПОЛЬЗОВАНО';
  };

  raceLoop = setInterval(() => {
    rpm = Math.min(100, rpm + 2.4);
    const rb = document.getElementById('rpm-bar');
    if (rb) rb.style.width = rpm + '%';

    const rpmPenalty = rpm > 95 ? 0.65 : 1;
    myDist += (playerPower / 115) * (0.7 + gear * 0.12) * rpmPenalty;
    botDist += (race.botPower / 115) * 1.05;

    const mb = document.getElementById('my-bar'), bb = document.getElementById('bot-bar');
    if (mb) mb.style.width = Math.min(100, myDist) + '%';
    if (bb) bb.style.width = Math.min(100, botDist) + '%';
    const mp = document.getElementById('my-pct'), bp = document.getElementById('bot-pct');
    if (mp) mp.textContent = Math.min(100, Math.round(myDist)) + '%';
    if (bp) bp.textContent = Math.min(100, Math.round(botDist)) + '%';

    if (myDist >= 100 || botDist >= 100) {
      endRaceLoop();
      const won = myDist >= botDist;
      const prize = race.bet * 2;
      if (won) { balance += prize; saveState(); playUiSound(980, 0.25); }
      else { playUiSound(200, 0.3); }

      box.innerHTML = `<div style="padding:36px;text-align:center;"><div style="font-size:48px;margin-bottom:10px;">${won ? '🏆' : '💨'}</div><h2 style="color:${won ? '#4ade80' : '#ef4444'};margin-bottom:8px;">${won ? 'ПОБЕДА НА ФИНИШЕ!' : 'СОПЕРНИК ОКАЗАЛСЯ БЫСТРЕЕ'}</h2><p style="color:var(--muted);margin-bottom:20px;">${won ? `Ты забрал банк заезда: <b>+$${prize.toLocaleString('en-US')}</b>` : 'Попробуй идеальнее переключать передачи или возьми более быстрый суперкар!'}</p><button class="buy-btn" onclick="closeModal();renderRaces()">ВЕРНУТЬСЯ К ТРАССАМ</button></div>`;
    }
  }, 50);
}

function endRaceLoop() { if (raceLoop) { clearInterval(raceLoop); raceLoop = null; } }
