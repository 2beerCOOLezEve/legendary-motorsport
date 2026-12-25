let wantedStars = Number(localStorage.getItem('lm_wanted') || 0);
let blinkToggle = false;

const wantedBox = document.createElement('div');
wantedBox.style.cssText = 'display:flex;align-items:center;gap:10px;background:rgba(0,0,0,0.5);border:1px solid var(--border);padding:6px 12px;border-radius:12px;';
wantedBox.innerHTML = `
  <div id="stars-display" style="font-size:15px;letter-spacing:2px;">☆☆☆☆☆</div>
  <button id="evade-btn" style="display:none;background:#2563eb;color:#fff;border:none;padding:4px 10px;border-radius:8px;font-size:11px;font-weight:800;cursor:pointer;">🚓 УЙТИ ОТ ПОГОНИ</button>
`;
document.querySelector('.lm-nav-inner').appendChild(wantedBox);

function setWanted(n) {
  wantedStars = Math.max(0, Math.min(5, n));
  localStorage.setItem('lm_wanted', wantedStars);
  const full = '★'.repeat(wantedStars);
  const empty = '☆'.repeat(5 - wantedStars);
  document.getElementById('stars-display').innerHTML = `<span id="active-stars" style="color:#fff;">${full}</span><span style="color:#4b5563;">${empty}</span>`;
  document.getElementById('evade-btn').style.display = wantedStars > 0 ? 'inline-block' : 'none';
}

// Мигание звёзд красно-синим как в GTA V
setInterval(() => {
  const el = document.getElementById('active-stars');
  if (!el || wantedStars === 0) return;
  blinkToggle = !blinkToggle;
  el.style.color = blinkToggle ? '#ef4444' : '#3b82f6';
}, 400);

// Привязываем начисление звёзд к покупке/ограблениям/гонкам (через изменение баланса)
let prevBal = balance;
const origSaveState = saveState;
saveState = function() {
  if (balance > prevBal + 40000) {
    setWanted(wantedStars + (Math.random() > 0.35 ? 2 : 1));
  }
  prevBal = balance;
  origSaveState();
};

// Блокируем гонки при 5 звёздах
const origLaunchRace = launchRace;
launchRace = function(raceId) {
  if (wantedStars >= 5) {
    playUiSound(180, 0.25);
    return alert('🚨 5 ЗВЁЗД РОЗЫСКА! Весь город оцеплен LSPD. Сначала уйди от погони!');
  }
  origLaunchRace(raceId);
};

// Мини-игра отрыва от полиции + звонок Лестеру
document.getElementById('evade-btn').onclick = () => {
  const bribe = wantedStars * 40000;
  const modal = document.getElementById('car-modal');
  const box = document.getElementById('modal-content');
  let escapePct = 35;

  box.innerHTML = `
    <div class="modal-top">
      <div><div style="font-size:11px;color:#60a5fa;font-weight:800;">LSPD // УРОВЕНЬ РОЗЫСКА: ${wantedStars} ★</div><div style="font-size:20px;font-weight:900;">УХОД ОТ ПОЛИЦЕЙСКОЙ ПОГОНИ</div></div>
      <button onclick="closeModal()" style="background:none;border:none;color:#fff;font-size:22px;cursor:pointer;">✕</button>
    </div>
    <div style="padding:24px;text-align:center;">
      <p style="font-size:13px;color:var(--muted);margin-bottom:14px;">Жми на газ, чтобы оторваться от патрулей, или заплати Лестеру за снятие звёзд!</p>
      <div class="stat-bar" style="height:14px;margin-bottom:18px;"><div id="esc-bar" class="stat-fill" style="width:35%;"></div></div>
      <div style="display:flex;gap:12px;">
        <button class="buy-btn" id="gas-escape-btn" style="flex:1;">🔥 ГАЗ В ПОЛ (ОТОРВАТЬСЯ)</button>
        <button class="buy-btn" id="lester-btn" style="flex:1;background:#1e293b;border:1px solid var(--cyan);">📞 ЛЕСТЕР (-$${bribe.toLocaleString('en-US')})</button>
      </div>
    </div>
  `;
  modal.style.display = 'flex';

  const copPress = setInterval(() => {
    escapePct = Math.max(0, escapePct - (2 + wantedStars * 0.7));
    const b = document.getElementById('esc-bar');
    if (b) b.style.width = escapePct + '%';
    if (escapePct <= 0 || modal.style.display === 'none') clearInterval(copPress);
  }, 120);

  document.getElementById('gas-escape-btn').onclick = () => {
    playUiSound(760, 0.06);
    escapePct += 14;
    if (escapePct >= 100) {
      clearInterval(copPress);
      playUiSound(980, 0.2);
      setWanted(0);
      closeModal();
    }
  };

  document.getElementById('lester-btn').onclick = () => {
    if (balance < bribe) return alert('Не хватает денег на счету Maze Bank для звонка Лестеру!');
    clearInterval(copPress);
    balance -= bribe;
    prevBal = balance;
    origSaveState();
    setWanted(0);
    playUiSound(900, 0.2);
    closeModal();
  };
};

setWanted(wantedStars);
