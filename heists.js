const tabsBox = document.querySelector('.tabs');
tabsBox.innerHTML += `
  <button class="tab-btn" id="tab-races" onclick="switchTab('races')">🏁 ГОНКИ ЛС</button>
  <button class="tab-btn" id="tab-heists" onclick="switchTab('heists')">💼 ДЕЛА И ОГРАБЛЕНИЯ</button>
`;

const HEISTS_DB = [
  { id: 'simeon', title: 'Заказ Симона: Угон спорткара', reqClass: 'ANY', reward: 180000, risk: 'Низкий', desc: 'Перегнать элитную тачку в доки Терминала без царапин. Подойдёт любая машина из гаража.' },
  { id: 'jewelry', title: 'Ограбление ювелирного Vangelico', reqClass: 'SPORTS', reward: 650000, risk: 'Средний', desc: 'Быстрый налёт и уход по тоннелям метро. Требуется спорткар или суперкар в гараже.' },
  { id: 'pacific', title: 'Налёт на банк Pacific Standard', reqClass: 'SUPER', reward: 1450000, risk: 'Высокий', desc: 'Крупный куш на бульваре Вайнвуд. Для отрыва от перехватчиков нужен суперкар класса SUPER.' },
  { id: 'casino', title: 'Ограбление казино Diamond', reqClass: 'SUPER', reward: 2600000, risk: 'Экстрим', desc: 'Главное дело Лос-Сантоса: взлом хранилища и уход на гиперкаре по шоссе Грейт-Оушен.' }
];

const origSwitchTab = switchTab;
switchTab = function(tab) {
  playUiSound(540);
  activeTab = tab;
  ['shop', 'garage', 'races', 'heists'].forEach(t => {
    const el = document.getElementById('tab-' + t);
    if (el) el.classList.toggle('active', t === tab);
  });
  document.querySelector('.filters').style.display = (tab === 'shop' || tab === 'garage') ? 'flex' : 'none';
  if (tab === 'heists') renderHeists();
  else if (tab === 'races' && typeof renderRaces === 'function') renderRaces();
  else renderCars();
};

function hasRequiredCar(reqClass) {
  if (!garage.length) return false;
  if (reqClass === 'ANY') return true;
  return garage.some(g => {
    const c = CARS_DB.find(x => x.id === g.id);
    if (!c) return false;
    if (reqClass === 'SPORTS') return c.cls === 'SPORTS' || c.cls === 'SUPER';
    return c.cls === reqClass;
  });
}

function renderHeists() {
  const grid = document.getElementById('cars-grid');
  grid.innerHTML = '';
  HEISTS_DB.forEach(h => {
    const ready = hasRequiredCar(h.reqClass);
    const card = document.createElement('div');
    card.className = 'car-card';
    card.style.cursor = 'default';
    card.innerHTML = `
      <div class="car-info" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="car-brand">РИСК: ${h.risk}</span>
            <span style="font-size:11px;font-weight:800;color:${ready ? '#4ade80' : '#f87171'};">${ready ? '✅ ТРАНСПОРТ ГОТОВ' : '🔒 НУЖЕН АВТО: ' + h.reqClass}</span>
          </div>
          <div class="car-name">${h.title}</div>
          <div class="car-desc">${h.desc}</div>
        </div>
        <div>
          <div style="font-size:12px;color:var(--muted);margin-bottom:8px;">ДОЛЯ С ДЕЛА: <b style="color:#4ade80;font-size:16px;font-family:monospace;">+$${h.reward.toLocaleString('en-US')}</b></div>
          <button class="buy-btn" style="opacity:${ready ? 1 : 0.45};" onclick="startHeistMinigame('${h.id}')">${ready ? 'НАЧАТЬ ОПЕРАЦИЮ' : 'КУПИТЕ АВТО В ГАРАЖ'}</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

let hackTimer = null;
function startHeistMinigame(heistId) {
  const h = HEISTS_DB.find(x => x.id === heistId);
  if (!h || !hasRequiredCar(h.reqClass)) {
    playUiSound(220, 0.2);
    return alert('Сначала купи подходящую машину в каталоге автосалона!');
  }
  playUiSound(720);
  const modal = document.getElementById('car-modal');
  const box = document.getElementById('modal-content');
  let pos = 0, dir = 2.6;

  box.innerHTML = `
    <div class="modal-top">
      <div><div style="font-size:11px;color:var(--cyan);font-weight:800;">ВЗЛОМ СЕЙФА // СИСТЕМА ПЕРЕХВАТА</div><div style="font-size:20px;font-weight:900;">${h.title}</div></div>
      <button onclick="stopHack();closeModal()" style="background:none;border:none;color:#fff;font-size:22px;cursor:pointer;">✕</button>
    </div>
    <div style="padding:28px;text-align:center;">
      <p style="font-size:13px;color:var(--muted);margin-bottom:20px;">Останови лазерный сканер строго внутри <b style="color:#4ade80;">ЗЕЛЁНОЙ ЗОНЫ</b>, чтобы вскрыть замок (штраф за промах: <b style="color:#ef4444;">-$3,000,000</b>)!</p>
      <div style="position:relative;height:28px;background:#1a1a24;border-radius:14px;border:1px solid var(--border);overflow:hidden;margin-bottom:24px;">
        <div style="position:absolute;left:40%;width:20%;height:100%;background:rgba(74,222,128,0.35);border-left:2px solid #4ade80;border-right:2px solid #4ade80;"></div>
        <div id="hack-pin" style="position:absolute;left:0%;top:0;width:6px;height:100%;background:#ff2a85;box-shadow:0 0 12px #ff2a85;"></div>
      </div>
      <button class="buy-btn" id="hack-stop-btn">🔓 ВЗЛОМАТЬ ЗАМОК (ПРОБЕЛ)</button>
    </div>
  `;
  modal.style.display = 'flex';

  hackTimer = setInterval(() => {
    pos += dir;
    if (pos >= 98 || pos <= 0) dir *= -1;
    const pin = document.getElementById('hack-pin');
    if (pin) pin.style.left = pos + '%';
  }, 16);

  document.getElementById('hack-stop-btn').onclick = () => {
    stopHack();
    if (pos >= 39 && pos <= 61) {
      playUiSound(980, 0.25);
      balance += h.reward;
      saveState();
      box.innerHTML = `<div style="padding:36px;text-align:center;"><div style="font-size:46px;margin-bottom:10px;">💰</div><h2 style="color:#4ade80;margin-bottom:8px;">ДЕЛО ВЫПОЛНЕНО!</h2><p style="color:var(--muted);margin-bottom:20px;">Вы чисто ушли от погони. На счёт Maze Bank зачислено <b>+$${h.reward.toLocaleString('en-US')}</b></p><button class="buy-btn" onclick="closeModal()">ЗАБРАТЬ КУШ</button></div>`;
    } else {
      playUiSound(180, 0.35);
      const fine = 3000000;
      balance = Math.max(0, balance - fine);
      saveState();
      if (typeof setWanted === 'function') setWanted(wantedStars + 3);
      box.innerHTML = `<div style="padding:36px;text-align:center;"><div style="font-size:46px;margin-bottom:10px;">🚨</div><h2 style="color:#ef4444;margin-bottom:8px;">ПРОВАЛ И ОБЛАВА LSPD!</h2><p style="color:var(--muted);margin-bottom:20px;">Сканер ушёл мимо зелёной зоны — залог и штраф составили <b style="color:#ef4444;">-$3,000,000</b> со счёта Maze Bank (+3 ★ розыска)!</p><button class="buy-btn" style="background:#374151;" onclick="closeModal()">СКРЫТЬСЯ</button></div>`;
    }
  };
}

function stopHack() { if (hackTimer) { clearInterval(hackTimer); hackTimer = null; } }
