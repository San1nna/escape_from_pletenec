(() => {
  const WORLD_W = 1920;
  const WORLD_H = 1100;
  const VIEW_W = 960;
  const VIEW_H = 600;

  const MODES = [
    { id: "survival", name: "Выживание", desc: "Классический забег с перками и уровнями" },
    { id: "story", name: "До пары", desc: "Собери конспект, перекус и кофе до входа в колледж" },
    { id: "hardcore", name: "Кошмар", desc: "Без щитов, туман, Плетенец +25%, монеты x3" },
    { id: "speedrun", name: "Спидран", desc: "Собери 20 сфер как можно быстрее" },
    { id: "twoplayer", name: "2 Игрока", desc: "WASD убегает, Стрелки + RShift — Плетенец" }
  ];

  const UPGRADES = [
    {
      id: "speed",
      name: "Скорость",
      desc: "+14 к базовой скорости бега за уровень",
      max: 5,
      costs: [4, 8, 14, 22, 32],
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>'
    },
    {
      id: "dash",
      name: "Рывок и паркур",
      desc: "Быстрее перезарядка и сильнее рывок через скамейки",
      max: 5,
      costs: [4, 8, 14, 22, 32],
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>'
    },
    {
      id: "magnet",
      name: "Магнит",
      desc: "Притягивает сферы и бонусы на расстоянии",
      max: 5,
      costs: [5, 10, 16, 24, 34],
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15-4-4 6.75-6.77a7.79 7.79 0 0 1 11 11L13 22l-4-4 6.39-6.36a2.14 2.14 0 0 0-3-3L6 15"></path></svg>'
    },
    {
      id: "shield",
      name: "Щит",
      desc: "Заряд защиты от касания Плетенца на забег",
      max: 3,
      costs: [8, 18, 32],
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>'
    }
  ];

  const PASSIVES = [
    {
      id: "sense",
      name: "Шестое чувство",
      desc: "Стрелка-индикатор показывает Плетенца за кадром",
      max: 1,
      costs: [10],
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>'
    },
    {
      id: "greed",
      name: "Жадность",
      desc: "+25% к шансу двойных монет за уровень",
      max: 4,
      costs: [8, 15, 24, 36],
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v10"></path><path d="M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"></path></svg>'
    },
    {
      id: "secondWind",
      name: "Второе дыхание",
      desc: "Авто-рывок спасения при смертельном касании раз за забег",
      max: 1,
      costs: [25],
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"></path><path d="M9.6 4.6A2 2 0 1 1 11 8H2"></path><path d="M12.6 19.4A2 2 0 1 0 14 16H2"></path></svg>'
    },
    {
      id: "smokeMaster",
      name: "Дымовая завеса",
      desc: "Сокращает перезарядку дымовой шашки на 2.5 с",
      max: 3,
      costs: [7, 14, 24],
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><path d="M12 2v3"></path><path d="M12 19v3"></path><path d="M4.93 4.93l2.12 2.12"></path><path d="M16.95 16.95l2.12 2.12"></path></svg>'
    }
  ];

  const PLAYER_SKINS = [
    { id: "student", name: "Студент", cost: 0, coat: "#0284c7", trim: "#075985", accent: "#38bdf8", hair: "#1e293b", hat: null },
    { id: "cadet", name: "Курсант Маринеско", cost: 15, coat: "#f8fafc", trim: "#1e3a8a", accent: "#2563eb", hair: "#0f172a", hat: "sailor" },
    { id: "tourist", name: "Турист", cost: 22, coat: "#f59e0b", trim: "#b45309", accent: "#fde68a", hair: "#78350f", hat: "cap" },
    { id: "runner", name: "Ночной бегун", cost: 30, coat: "#10b981", trim: "#065f46", accent: "#6ee7b7", hair: "#0f172a", hat: null },
    { id: "legend", name: "Легенда Одессы", cost: 50, coat: "#6366f1", trim: "#312e81", accent: "#facc15", hair: "#fbbf24", hat: "captain" }
  ];

  const ANGELINA_SKINS = [
    { id: "classic", name: "Классика", cost: 0, coat: "#1e293b", trim: "#0f172a", hair1: "#1f2937", hair2: "#334155", hair3: "#64748b", aura: "rgba(244, 63, 94, 0.55)" },
    { id: "evening", name: "Строгий", cost: 18, coat: "#3b0764", trim: "#1e1b4b", hair1: "#27170e", hair2: "#452716", hair3: "#7c4a2d", aura: "rgba(168, 85, 247, 0.55)" },
    { id: "winter", name: "Зимний", cost: 25, coat: "#0f766e", trim: "#134e4a", hair1: "#334155", hair2: "#64748b", hair3: "#cbd5e1", aura: "rgba(45, 212, 191, 0.55)" },
    { id: "neon", name: "Неоновый", cost: 40, coat: "#be123c", trim: "#881337", hair1: "#0f172a", hair2: "#e11d48", hair3: "#fde047", aura: "rgba(236, 72, 153, 0.72)" }
  ];

  const PERKS = [
    { id: "turbo", name: "Турбо-кеды", desc: "+15% к скорости бега до конца забега" },
    { id: "stormMagnet", name: "Магнит-шторм", desc: "+90 px к радиусу магнита до конца забега" },
    { id: "quickSmoke", name: "Двойной дым", desc: "Перезарядка дыма быстрее на 40%" },
    { id: "goldRush", name: "Золотая лихорадка", desc: "+1 бонусная монета за каждую сферу" },
    { id: "extraShield", name: "Запасной щит", desc: "+1 заряд щита прямо сейчас" },
    { id: "endlessStamina", name: "Морская закалка", desc: "Стамина тратится в 2 раза медленнее" }
  ];

  const ACHIEVEMENTS = [
    { id: "firstOrb", name: "Первая сфера", desc: "Собери первую золотую сферу" },
    { id: "marineskoGrad", name: "Выпускник Маринеско", desc: "Победи в режиме «До пары»" },
    { id: "komunaFan", name: "Завсегдатай Комуны", desc: "Выпей эспрессо в Комуне 3 раза" },
    { id: "broccoliLover", name: "Любитель Брокколи", desc: "Подбери смузи в Брокколи 3 раза" },
    { id: "untouchable", name: "Неуловимый", desc: "Продержись 90 секунд в одном забеге" },
    { id: "comboMaster", name: "Одесский ритм", desc: "Достигни комбо x5" },
    { id: "courtyardRaider", name: "Свой во дворике", desc: "Собери монеты в секретном одесском дворике" },
    { id: "smokeNinja", name: "В тумане", desc: "Ослепи Плетенца дымовой шашкой" },
    { id: "nightmare", name: "Кошмар наяву", desc: "Продержись 45 секунд в режиме «Кошмар»" },
    { id: "speedDemon", name: "Молния Канатной", desc: "Заверши спидран быстрее 60 секунд" }
  ];

  const QUEST_POOL = [
    { id: "orbs15", title: "Собери 15 сфер за забег", target: 15, reward: 12, stat: "orbs" },
    { id: "survive60", title: "Продержись 60 секунд", target: 60, reward: 14, stat: "time" },
    { id: "smoke2", title: "Примени дымовую шашку 2 раза", target: 2, reward: 10, stat: "smokes" },
    { id: "throw2", title: "Попади броском в Плетенца 2 раза", target: 2, reward: 14, stat: "throws" },
    { id: "portal2", title: "Пройди через дверь Брокколи/Комуны 2 раза", target: 2, reward: 10, stat: "portals" },
    { id: "komuna1", title: "Выпей эспрессо у Комуны", target: 1, reward: 10, stat: "komuna" }
  ];

  const PHRASES = {
    chase: ["Стой!", "Я тебя вижу!", "Далеко не убежишь!", "Куда побежал?!", "Опять в Комуну?!", "От Маринеско не скрыться!"],
    rage: ["ВОЗДУШНАЯ ТРЕВОГА!", "ВСЕ В УКРЫТИЕ!", "ТРЕВОГА ПО ОДЕССЕ!"],
    blind: ["Ничего не вижу!", "Кто пустил дым?!", "Где ты?!"],
    slow: ["Эй, аккуратнее!", "Это что, брокколи?!", "Горячий кофе!"],
    cat: ["Ой, Катюша!", "Катюша, не мешай!", "Какая милая кошка!"]
  };

  const OBSTACLES = [
    { x: 24, y: 20, w: 316, h: 24, type: "wall", low: false },
    { x: 24, y: 44, w: 24, h: 196, type: "wall", low: false },
    { x: 316, y: 44, w: 24, h: 196, type: "wall", low: false },
    { x: 24, y: 216, w: 126, h: 24, type: "wall", low: false },
    { x: 222, y: 216, w: 118, h: 24, type: "wall", low: false },
    { x: 370, y: 112, w: 340, h: 92, type: "college", low: false },
    { x: 780, y: 112, w: 250, h: 92, type: "broccoli", low: false },
    { x: 1110, y: 112, w: 300, h: 92, type: "komuna", low: false },
    { x: 1490, y: 112, w: 390, h: 92, type: "house", low: false },
    { x: 640, y: 350, w: 114, h: 48, type: "car", color: "#64748b", low: false },
    { x: 1380, y: 350, w: 114, h: 48, type: "car", color: "#475569", low: false },
    { x: 290, y: 598, w: 114, h: 48, type: "car", color: "#3b5278", low: false },
    { x: 960, y: 598, w: 114, h: 48, type: "car", color: "#7f1d1d", low: false },
    { x: 485, y: 745, w: 112, h: 48, type: "anchor", low: true },
    { x: 180, y: 785, w: 128, h: 36, type: "bench", low: true },
    { x: 830, y: 785, w: 128, h: 36, type: "bench", low: true },
    { x: 1480, y: 785, w: 128, h: 36, type: "bench", low: true },
    { x: 1150, y: 755, w: 96, h: 52, type: "planter", low: true },
    { x: 340, y: 935, w: 110, h: 54, type: "planter", low: true },
    { x: 1020, y: 940, w: 110, h: 54, type: "planter", low: true },
    { x: 1620, y: 930, w: 110, h: 54, type: "planter", low: true }
  ];

  const HIDE_ZONES = [
    { x: 92, y: 92, r: 34, label: "Дворик" },
    { x: 680, y: 955, r: 36, label: "Кусты" },
    { x: 1340, y: 955, r: 36, label: "Кусты" },
    { x: 1448, y: 244, r: 32, label: "Столики" }
  ];

  const PUDDLES = [
    { x: 430, y: 420, rx: 52, ry: 22 },
    { x: 1060, y: 560, rx: 58, ry: 24 },
    { x: 1560, y: 425, rx: 48, ry: 20 },
    { x: 740, y: 710, rx: 44, ry: 18 }
  ];

  const PORTALS = [
    { id: "broccoliDoor", x: 905, y: 222, r: 24, targetX: 1260, targetY: 228, label: "Брокколи" },
    { id: "komunaDoor", x: 1260, y: 222, r: 24, targetX: 905, targetY: 228, label: "Комуна" }
  ];

  const LAMPS = [
    { x: 240, y: 332 },
    { x: 600, y: 332 },
    { x: 1040, y: 332 },
    { x: 1460, y: 332 },
    { x: 1800, y: 332 },
    { x: 360, y: 668 },
    { x: 900, y: 668 },
    { x: 1420, y: 668 }
  ];

  const ANGELINA_SPAWNS = [
    { x: 540, y: 248 },
    { x: 1260, y: 256 },
    { x: 1760, y: 280 },
    { x: 1620, y: 850 }
  ];

  const COURTYARD_RECT = { x: 48, y: 44, w: 268, h: 172 };

  const STORY_ITEMS = [
    { id: "notes", name: "Конспект у колледжа", x: 540, y: 274, color: "#38bdf8" },
    { id: "snack", name: "Перекус в Брокколи", x: 905, y: 268, color: "#22c55e" },
    { id: "coffee", name: "Кофе в Комуне", x: 1260, y: 268, color: "#f59e0b" }
  ];

  const COLLEGE_EXIT = { x: 540, y: 224, r: 34 };

  window.EFA = {
    WORLD_W,
    WORLD_H,
    VIEW_W,
    VIEW_H,
    MODES,
    UPGRADES,
    PASSIVES,
    PLAYER_SKINS,
    ANGELINA_SKINS,
    PERKS,
    ACHIEVEMENTS,
    QUEST_POOL,
    PHRASES,
    OBSTACLES,
    HIDE_ZONES,
    PUDDLES,
    PORTALS,
    LAMPS,
    ANGELINA_SPAWNS,
    COURTYARD_RECT,
    STORY_ITEMS,
    COLLEGE_EXIT
  };
})();
