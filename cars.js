const CARS_DB = [
  { id: 'zentorno', brand: 'Pegassi', name: 'Zentorno', cls: 'SUPER', price: 725000, defaultColor: '#ff2a85', speed: 94, accel: 92, brake: 85, handling: 90, desc: 'Агрессивный гиперкар с углепластиковым кузовом и дверями-ножницами.' },
  { id: 'adder', brand: 'Truffade', name: 'Adder', cls: 'SUPER', price: 1000000, defaultColor: '#00f0ff', speed: 96, accel: 88, brake: 82, handling: 84, desc: 'Классика миллионеров Рокфорд-Хиллз и набережной Оушен-Драйв.' },
  { id: 't20', brand: 'Progen', name: 'T20', cls: 'SUPER', price: 2200000, defaultColor: '#a855f7', speed: 97, accel: 95, brake: 90, handling: 94, desc: 'Активное антикрыло и гибридная тяга для бескомпромиссного разгона.' },
  { id: 'turismo', brand: 'Grotti', name: 'Turismo R', cls: 'SUPER', price: 500000, defaultColor: '#f43f5e', speed: 92, accel: 91, brake: 86, handling: 91, desc: 'Итальянский трековый болид с идеально сбалансированной развесовкой.' },
  { id: 'osiris', brand: 'Pegassi', name: 'Osiris', cls: 'SUPER', price: 1950000, defaultColor: '#38bdf8', speed: 95, accel: 93, brake: 88, handling: 92, desc: 'Ультралёгкий монокок и фирменные двери типа «крыло чайки».' },
  { id: 'krieger', brand: 'Benefactor', name: 'Krieger', cls: 'SUPER', price: 2875000, defaultColor: '#10b981', speed: 99, accel: 97, brake: 93, handling: 96, desc: 'Король кольцевых гонок с феноменальной прижимной силой.' },
  { id: 'emerus', brand: 'Progen', name: 'Emerus', cls: 'SUPER', price: 2750000, defaultColor: '#f59e0b', speed: 98, accel: 96, brake: 92, handling: 95, desc: 'Чистокровный гоночный прототип, допущенный на городские улицы.' },
  { id: 'ignus', brand: 'Pegassi', name: 'Ignus', cls: 'SUPER', price: 2765000, defaultColor: '#ec4899', speed: 98, accel: 96, brake: 91, handling: 95, desc: 'Футуристичный суперкар нового поколения с гибридным V12.' },
  { id: 'banshee', brand: 'Bravado', name: 'Banshee 900R', cls: 'SPORTS', price: 565000, defaultColor: '#38bdf8', speed: 93, accel: 89, brake: 80, handling: 86, desc: 'Широкий обвес, двойной турбонаддув и мгновенный уход в дрифт.' },
  { id: 'elegy', brand: 'Annis', name: 'Elegy Retro', cls: 'SPORTS', price: 904000, defaultColor: '#f59e0b', speed: 89, accel: 90, brake: 84, handling: 92, desc: 'Легенда уличных ночных заездов с полным приводом.' },
  { id: 'pariah', brand: 'Ocelot', name: 'Pariah', cls: 'SPORTS', price: 1420000, defaultColor: '#ff2a85', speed: 97, accel: 91, brake: 85, handling: 88, desc: 'Самый быстрый спорткар по максимальной скорости на прямой.' },
  { id: 'italigto', brand: 'Grotti', name: 'Itali GTO', cls: 'SPORTS', price: 1965000, defaultColor: '#ef4444', speed: 96, accel: 94, brake: 89, handling: 93, desc: 'Атмосферный V12 с невероятным откликом на педаль газа.' },
  { id: 'jesterrr', brand: 'Dinka', name: 'Jester RR', cls: 'SPORTS', price: 1970000, defaultColor: '#00f0ff', speed: 92, accel: 91, brake: 87, handling: 92, desc: 'Японское купе для ночного Вайс-Сити и дрифт-трасс.' },
  { id: 'duke', brand: 'Imponte', name: "Duke O'Death", cls: 'MUSCLE', price: 665000, defaultColor: '#e5e7eb', speed: 87, accel: 86, brake: 75, handling: 76, desc: 'Бронированный маслкар с чудовищным крутящим моментом V8.' },
  { id: 'gauntlet', brand: 'Bravado', name: 'Gauntlet Hellfire', cls: 'MUSCLE', price: 745000, defaultColor: '#10b981', speed: 90, accel: 93, brake: 78, handling: 79, desc: 'Современный американский зверь для прямых трасс Леониды.' },
  { id: 'dominator', brand: 'Vapid', name: 'Dominator ASP', cls: 'MUSCLE', price: 1775000, defaultColor: '#a855f7', speed: 91, accel: 92, brake: 82, handling: 84, desc: 'Культовый уличный маслкар с агрессивным обвесом и компрессором.' }
];

function getCarSVG(color, cls) {
  if (cls === 'MUSCLE') {
    return `<svg viewBox="0 0 260 95" width="220" height="80"><path d="M18 66 L26 44 L75 40 L105 24 L175 24 L208 42 L244 46 L246 66 Z" fill="${color}"/><path d="M108 28 L170 28 L194 42 L88 42 Z" fill="#0c0c12"/><circle cx="64" cy="68" r="16" fill="#111" stroke="#fff" stroke-width="3"/><circle cx="198" cy="68" r="16" fill="#111" stroke="#fff" stroke-width="3"/></svg>`;
  }
  if (cls === 'SPORTS') {
    return `<svg viewBox="0 0 260 95" width="220" height="80"><path d="M14 66 L28 46 L82 40 L118 23 L176 23 L214 42 L246 48 L244 66 Z" fill="${color}"/><path d="M120 27 L172 27 L198 42 L95 42 Z" fill="#0c0c12"/><circle cx="62" cy="68" r="16" fill="#111" stroke="#fff" stroke-width="3"/><circle cx="200" cy="68" r="16" fill="#111" stroke="#fff" stroke-width="3"/></svg>`;
  }
  return `<svg viewBox="0 0 260 95" width="220" height="80"><path d="M12 66 L32 45 L92 36 L132 21 L182 22 L222 41 L248 49 L245 66 Z" fill="${color}"/><path d="M134 25 L178 26 L205 40 L105 40 Z" fill="#0c0c12"/><polygon points="22,45 36,34 42,45" fill="${color}"/><circle cx="64" cy="68" r="16" fill="#111" stroke="#fff" stroke-width="3"/><circle cx="202" cy="68" r="16" fill="#111" stroke="#fff" stroke-width="3"/></svg>`;
}

function tryNextImg(imgEl, id, cls, color) {
  const step = Number(imgEl.dataset.step || 0);
  if (step === 0) { imgEl.dataset.step = 1; imgEl.src = `img/${id}.png`; }
  else if (step === 1) { imgEl.dataset.step = 2; imgEl.src = `img/${id}.webp`; }
  else { imgEl.outerHTML = getCarSVG(color, cls); }
}

function getCarVisual(car, color, isModal = false) {
  const style = isModal
    ? `width:100%;max-height:175px;object-fit:cover;border-radius:12px;border:2px solid ${color};box-shadow:0 10px 25px ${color}55;`
    : `width:100%;height:100%;object-fit:cover;`;
  return `<img src="img/${car.id}.jpg" data-step="0" alt="${car.name}" style="${style}" onerror="tryNextImg(this,'${car.id}','${car.cls}','${color}')">`;
}
