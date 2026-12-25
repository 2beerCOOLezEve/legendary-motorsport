let balance = Number(localStorage.getItem('lm_balance') || 5000000);
let garage = JSON.parse(localStorage.getItem('lm_garage') || '[]');
let activeTab = 'shop';
let classFilter = 'ALL';
let selectedColor = '#ff2a85';

function playUiSound(freq = 620, dur = 0.06) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'triangle'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch (e) {}
}

function saveState() {
  localStorage.setItem('lm_balance', balance);
  localStorage.setItem('lm_garage', JSON.stringify(garage));
  document.getElementById('balance').textContent = '$' + balance.toLocaleString('en-US');
  document.getElementById('garage-count').textContent = garage.length;
}

function addCash(amount) {
  playUiSound(880, 0.12);
  balance += amount;
  saveState();
}

function switchTab(tab) {
  playUiSound(540);
  activeTab = tab;
  document.getElementById('tab-shop').classList.toggle('active', tab === 'shop');
  document.getElementById('tab-garage').classList.toggle('active', tab === 'garage');
  renderCars();
}

function setClassFilter(cls, btn) {
  playUiSound(600);
  classFilter = cls;
  document.querySelectorAll('.flt-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderCars();
}

function renderCars() {
  const grid = document.getElementById('cars-grid');
  const sort = document.getElementById('sort-select').value;
  let list = activeTab === 'shop' ? [...CARS_DB] : garage.map(g => ({ ...CARS_DB.find(c => c.id === g.id), customColor: g.color, garageUid: g.uid }));

  if (classFilter !== 'ALL') list = list.filter(c => c.cls === classFilter);
  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  if (sort === 'speed') list.sort((a, b) => b.speed - a.speed);

  grid.innerHTML = '';
  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:50px;color:var(--muted);">В гараже пока пусто — купи свой первый суперкар в каталоге!</div>`;
    return;
  }

  list.forEach(car => {
    const ownedCount = garage.filter(g => g.id === car.id).length;
    const color = car.customColor || car.defaultColor;
    const card = document.createElement('div');
    card.className = 'car-card';
    card.innerHTML = `
      <div class="car-preview" style="background:radial-gradient(circle at center, ${color}33 0%, rgba(10,10,16,0.92) 100%);">
        <span class="car-class-badge">${car.cls}</span>
        ${ownedCount ? `<span class="car-owned-badge">В ГАРАЖЕ: ${ownedCount}</span>` : ''}
        ${getCarVisual(car, color, false)}
      </div>
      <div class="car-info">
        <div class="car-brand">${car.brand}</div>
        <div class="car-name">${car.name}</div>
        <div class="car-desc">${car.desc}</div>
      </div>
      <div class="car-price-bar">
        <span style="font-size:11px;color:var(--muted);">${activeTab === 'garage' ? 'ПРОДАТЬ (70%)' : 'ЗАКАЗАТЬ'}</span>
        <span>$${car.price.toLocaleString('en-US')}</span>
      </div>
    `;
    card.onclick = () => openCarModal(car);
    grid.appendChild(card);
  });
}

function openCarModal(car) {
  playUiSound(700);
  selectedColor = car.customColor || car.defaultColor;
  const palette = [
    { hex: '#ff2a85', name: 'Неоновый закат' },
    { hex: '#ef4444', name: 'Гоночный красный' },
    { hex: '#00f0ff', name: 'Электрик синий' },
    { hex: '#a855f7', name: 'Полуночный пурпур' },
    { hex: '#f59e0b', name: 'Солнечный оранж' },
    { hex: '#10b981', name: 'Изумруд Лос-Сантоса' },
    { hex: '#ffffff', name: 'Ледяной белый' },
    { hex: '#18181b', name: 'Чёрный карбон' }
  ];
  const modal = document.getElementById('car-modal');
  const box = document.getElementById('modal-content');
  const isGarageItem = activeTab === 'garage';
  const sellPrice = Math.round(car.price * 0.7);

  box.innerHTML = `
    <div class="modal-top">
      <div>
        <div style="font-size:11px;font-weight:800;color:var(--cyan);letter-spacing:1px;">${car.brand} // КЛАСС: ${car.cls}</div>
        <div style="font-size:24px;font-weight:900;">${car.name}</div>
      </div>
      <button onclick="closeModal()" style="background:none;border:none;color:#fff;font-size:22px;cursor:pointer;">✕</button>
    </div>
    <div class="modal-body">
      <div>
        <div id="modal-preview-box" style="background:radial-gradient(circle at center, ${selectedColor}33 0%, rgba(255,255,255,0.02) 100%);border-radius:16px;padding:12px;margin-bottom:14px;">
          <div id="modal-car-svg">${getCarVisual(car, selectedColor, true)}</div>
        </div>
        <div style="font-size:11px;font-weight:800;color:var(--cyan);margin-bottom:4px;">ОПИСАНИЕ МОДЕЛИ</div>
        <p style="font-size:13px;color:#d1d5db;line-height:1.5;margin-bottom:14px;">${car.desc} Оснащён спортивной трансмиссией, усиленными тормозами и фирменной отделкой салона для дорог Лос-Сантоса.</p>
        ${renderStat('МАКС. СКОРОСТЬ', car.speed)}
        ${renderStat('УСКОРЕНИЕ', car.accel)}
        ${renderStat('ТОРМОЖЕНИЕ', car.brake)}
        ${renderStat('СЦЕПЛЕНИЕ', car.handling)}
      </div>
      <div style="display:flex;flex-direction:column;justify-content:space-between;background:rgba(255,255,255,0.02);border:1px solid var(--border);border-radius:16px;padding:18px;">
        <div>
          <div style="font-size:11px;font-weight:800;color:var(--muted);">1. ВЫБЕРИТЕ ЦВЕТ КУЗОВА:</div>
          <div id="color-label" style="font-size:13px;font-weight:700;color:#fff;margin-top:4px;">Заводской цвет</div>
          <div class="color-dots" style="flex-wrap:wrap;">${palette.map(p => `<div class="c-dot" title="${p.name}" style="background:${p.hex}" onclick="pickColor('${p.hex}','${car.id}','${p.name}')"></div>`).join('')}</div>
          ${!isGarageItem ? `
            <div style="font-size:11px;font-weight:800;color:var(--muted);margin-bottom:6px;">2. АДРЕС ДОСТАВКИ В ЛОС-САНТОСЕ:</div>
            <select id="garage-loc" class="garage-select">
              <option value="Eclipse Towers (Гараж 1)">Eclipse Towers — Бульвар Эклипс</option>
              <option value="Del Perro Heights">Del Perro Heights — Пляж Дель-Перро</option>
              <option value="Maze Bank West">Офисный гараж Maze Bank West</option>
              <option value="Автоклуб ЛС">Автоклуб Лос-Сантоса (Сайпресс-Флэтс)</option>
            </select>
          ` : `<div style="font-size:12px;color:var(--cyan);margin-top:10px;">📍 Припаркован: ${car.location || 'Eclipse Towers'}</div>`}
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-top:12px;border-top:1px solid var(--border);">
            <span style="font-size:12px;color:var(--muted);">${isGarageItem ? 'ЦЕНА ВЫКУПА:' : 'ИТОГОВАЯ ЦЕНА:'}</span>
            <span style="font-size:20px;font-weight:900;font-family:monospace;color:#4ade80;">$${(isGarageItem ? sellPrice : car.price).toLocaleString('en-US')}</span>
          </div>
          ${isGarageItem
            ? `<button class="buy-btn" style="background:#ef4444;" onclick="sellCar('${car.garageUid}', ${sellPrice})">ПРОДАТЬ АВТО</button>`
            : `<button class="buy-btn" onclick="buyCar('${car.id}', ${car.price})">ЗАКАЗАТЬ СЕЙЧАС</button>`}
        </div>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
}

function renderStat(label, val) {
  let segs = '';
  for (let i = 0; i < 5; i++) {
    const fill = Math.max(0, Math.min(100, (val - i * 20) * 5));
    segs += `<div class="gta-seg"><div class="gta-seg-fill" style="width:${fill}%"></div></div>`;
  }
  return `<div class="stat-row"><div class="stat-label"><span>${label}</span><span>${val}/100</span></div><div class="gta-bars">${segs}</div></div>`;
}

function pickColor(c, carId, colorName) {
  playUiSound(640);
  selectedColor = c;
  const car = CARS_DB.find(x => x.id === carId);
  if (colorName) document.getElementById('color-label').textContent = colorName;
  document.getElementById('modal-preview-box').style.background = `radial-gradient(circle at center, ${c}33 0%, rgba(255,255,255,0.02) 100%)`;
  document.getElementById('modal-car-svg').innerHTML = getCarVisual(car, c, true);
}

function buyCar(id, price) {
  if (balance < price) {
    playUiSound(220, 0.2);
    return alert('Недостаточно средств на счёте Maze Bank! Нажми «+ $1M» в шапке.');
  }
  playUiSound(960, 0.16);
  const locEl = document.getElementById('garage-loc');
  const location = locEl ? locEl.value : 'Eclipse Towers';
  balance -= price;
  garage.push({ uid: 'car_' + Date.now(), id, color: selectedColor, location });
  saveState();
  closeModal();
  renderCars();
}

function sellCar(uid, sellPrice) {
  playUiSound(500, 0.14);
  garage = garage.filter(g => g.uid !== uid);
  balance += sellPrice;
  saveState();
  closeModal();
  renderCars();
}

function closeModal() { document.getElementById('car-modal').style.display = 'none'; }

saveState();
renderCars();
