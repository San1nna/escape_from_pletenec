(() => {
  const E = window.EFA;
  const { WORLD_W, WORLD_H } = E;
  let viewW = E.VIEW_W;
  let viewH = E.VIEW_H;
  const SAVE_KEY = "escape_angelina_v3";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const el = {
    score: document.getElementById("scoreVal"),
    time: document.getElementById("timeVal"),
    level: document.getElementById("levelVal"),
    combo: document.getElementById("comboVal"),
    coins: document.getElementById("coinsVal"),
    best: document.getElementById("bestVal"),
    dashFill: document.getElementById("dashFill"),
    staminaFill: document.getElementById("staminaFill"),
    smokeFill: document.getElementById("smokeFill"),
    throwBadge: document.getElementById("throwBadge"),
    throwLabel: document.getElementById("throwLabel"),
    missionBanner: document.getElementById("missionBanner"),
    alertBanner: document.getElementById("alertBanner"),
    timePhasePill: document.getElementById("timePhasePill"),
    weatherPill: document.getElementById("weatherPill"),
    riskPill: document.getElementById("riskPill"),
    stealthPill: document.getElementById("stealthPill"),
    toastBox: document.getElementById("toastBox"),
    startOverlay: document.getElementById("startOverlay"),
    pauseOverlay: document.getElementById("pauseOverlay"),
    perkOverlay: document.getElementById("perkOverlay"),
    perkGrid: document.getElementById("perkGrid"),
    gameOverOverlay: document.getElementById("gameOverOverlay"),
    shopOverlay: document.getElementById("shopOverlay"),
    shopCoinsVal: document.getElementById("shopCoinsVal"),
    shopTabs: document.getElementById("shopTabs"),
    shopBody: document.getElementById("shopBody"),
    modeGrid: document.getElementById("modeGrid"),
    endTitle: document.getElementById("endTitle"),
    endSubtitle: document.getElementById("endSubtitle"),
    finalScore: document.getElementById("finalScore"),
    finalTime: document.getElementById("finalTime"),
    runCoins: document.getElementById("runCoins"),
    recordBadge: document.getElementById("recordBadge"),
    startBtn: document.getElementById("startBtn"),
    shopFromStartBtn: document.getElementById("shopFromStartBtn"),
    touchToggleBtn: document.getElementById("touchToggleBtn"),
    resumeBtn: document.getElementById("resumeBtn"),
    restartFromPauseBtn: document.getElementById("restartFromPauseBtn"),
    menuFromPauseBtn: document.getElementById("menuFromPauseBtn"),
    restartBtn: document.getElementById("restartBtn"),
    shopFromOverBtn: document.getElementById("shopFromOverBtn"),
    menuFromOverBtn: document.getElementById("menuFromOverBtn"),
    closeShopBtn: document.getElementById("closeShopBtn"),
    playFromShopBtn: document.getElementById("playFromShopBtn"),
    weatherBtn: document.getElementById("weatherBtn"),
    soundBtn: document.getElementById("soundBtn"),
    fullscreenBtn: document.getElementById("fullscreenBtn"),
    pauseBtn: document.getElementById("pauseBtn"),
    soundOnIcon: document.getElementById("soundOnIcon"),
    soundOffIcon: document.getElementById("soundOffIcon"),
    pauseIcon: document.getElementById("pauseIcon"),
    playIcon: document.getElementById("playIcon"),
    touchControls: document.getElementById("touchControls"),
    joyBase: document.getElementById("joyBase"),
    joyKnob: document.getElementById("joyKnob"),
    touchDash: document.getElementById("touchDash"),
    touchSmoke: document.getElementById("touchSmoke"),
    touchThrow: document.getElementById("touchThrow"),
    touchSprint: document.getElementById("touchSprint"),
    touchPortal: document.getElementById("touchPortal")
  };

  const todayKey = () => new Date().toISOString().slice(0, 10);

  function buildDailyQuests(dayStr) {
    let h = 0;
    for (let i = 0; i < dayStr.length; i++) h = (h * 31 + dayStr.charCodeAt(i)) % 997;
    const picked = [];
    for (let i = 0; i < 3; i++) {
      const q = E.QUEST_POOL[(h + i * 2) % E.QUEST_POOL.length];
      picked.push({ id: q.id, progress: 0, claimed: false });
    }
    return picked;
  }

  function loadSave() {
    const def = {
      coins: 0,
      bestScore: 0,
      bestSpeedrun: 0,
      upgrades: { speed: 0, dash: 0, magnet: 0, shield: 0 },
      passives: { sense: 0, greed: 0, secondWind: 0, smokeMaster: 0 },
      playerSkins: ["student"],
      angelinaSkins: ["classic"],
      activePlayerSkin: "student",
      activeAngelinaSkin: "classic",
      achievements: [],
      stats: { meters: 0, orbs: 0, shieldsUsed: 0, komuna: 0, broccoli: 0, wins: 0, runs: 0 },
      leaderboard: [],
      questDay: todayKey(),
      quests: buildDailyQuests(todayKey())
    };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return def;
      const p = JSON.parse(raw);
      const merged = {
        ...def,
        ...p,
        upgrades: { ...def.upgrades, ...(p.upgrades || {}) },
        passives: { ...def.passives, ...(p.passives || {}) },
        stats: { ...def.stats, ...(p.stats || {}) }
      };
      if (merged.questDay !== todayKey()) {
        merged.questDay = todayKey();
        merged.quests = buildDailyQuests(merged.questDay);
      }
      return merged;
    } catch {
      return def;
    }
  }

  let save = loadSave();
  const persist = () => localStorage.setItem(SAVE_KEY, JSON.stringify(save));

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const formatTime = (sec) => {
    const t = Math.floor(sec);
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  };

  const keys = new Set();
  const weatherOrder = ["clear", "fog", "rain", "wind"];
  const weatherNames = { clear: "Ясно", fog: "Туман", rain: "Дождь", wind: "Ветер" };

  let mode = "survival";
  let state = "start";
  let shopReturnState = "start";
  let shopTab = "upgrades";
  let lastTs = 0;

  let elapsed = 0;
  let score = 0;
  let bonusScore = 0;
  let runCoins = 0;
  let level = 1;
  let combo = 1;
  let comboTimer = 0;
  let boostTimer = 0;
  let doubleCoinTimer = 0;
  let shakeTime = 0;
  let slowMoTimer = 0;
  let pulsePhase = 0;
  let dayPhase = 0.3;
  let weather = "clear";
  let weatherTimer = 35;
  let lightningFlash = 0;
  let nextPerkAt = 30;
  let perkMods = { speedMul: 1, magnetAdd: 0, smokeMul: 1, coinAdd: 0, staminaMul: 1 };

  let camX = 0;
  let camY = 0;
  let joyVec = { x: 0, y: 0 };
  let touchSprintHeld = false;
  let runStats = { orbs: 0, smokes: 0, throws: 0, portals: 0, komuna: 0 };

  const player = {
    x: 240,
    y: 720,
    vx: 0,
    vy: 0,
    r: 15,
    dirX: 1,
    dirY: 0,
    dashCooldown: 0,
    dashTime: 0,
    dashVecX: 1,
    dashVecY: 0,
    stamina: 100,
    smokeCooldown: 0,
    portalCooldown: 0,
    shields: 0,
    secondWindReady: false,
    invulnTime: 0,
    walkPhase: 0,
    hidden: false,
    stillTime: 0,
    heldThrow: null
  };

  const chaser = {
    x: 1260,
    y: 256,
    vx: 0,
    vy: 0,
    r: 18,
    baseSpeed: 162,
    dirX: -1,
    dirY: 0,
    dashCooldown: 7,
    dashWindup: 0,
    dashTime: 0,
    dashVecX: -1,
    dashVecY: 0,
    avoidDir: 1,
    walkPhase: 0,
    stunTime: 0,
    blindTime: 0,
    slowTime: 0,
    rageTimer: 45,
    rageTime: 0,
    phrase: "",
    phraseTimer: 0
  };

  const orb = { x: 540, y: 310, r: 10 };
  const komunaBonus = { active: false, x: 1260, y: 274, r: 11, timer: 14 };
  const broccoliBonus = { active: false, x: 905, y: 274, r: 11, timer: 20 };
  const throwPickup = { active: false, x: 760, y: 710, r: 10, kind: "broccoli", timer: 10 };

  let courtyardCoins = [];
  let storyItems = [];
  let friends = [];
  let projectiles = [];
  let smokeClouds = [];
  let footprints = [];
  let footprintTimer = 0;
  let particles = [];
  let tram = { active: false, warn: 0, x: -240, y: 500, w: 190, h: 44, dir: 1, timer: 18 };
  let cadets = [];
  let cats = [];
  let seagulls = [];
  let rainDrops = Array.from({ length: 85 }, () => ({ x: Math.random() * viewW, y: Math.random() * viewH }));
  let leaves = Array.from({ length: 24 }, () => ({
    x: Math.random() * viewW,
    y: Math.random() * viewH,
    rot: Math.random() * 6,
    color: Math.random() > 0.5 ? "#d97706" : "#b45309"
  }));

  function showToast(title, text) {
    const node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = `<strong>${title}</strong>${text}`;
    el.toastBox.appendChild(node);
    setTimeout(() => node.remove(), 3400);
  }

  function unlockAchievement(id) {
    if (save.achievements.includes(id)) return;
    const item = E.ACHIEVEMENTS.find((a) => a.id === id);
    if (!item) return;
    save.achievements.push(id);
    save.coins += 5;
    persist();
    showToast("Достижение (+5 мон.)", item.name);
    E.audio.tone(580, 980, 0.22, "triangle", 0.09);
  }

  function updateQuests() {
    for (const qState of save.quests) {
      if (qState.claimed) continue;
      const meta = E.QUEST_POOL.find((q) => q.id === qState.id);
      if (!meta) continue;
      const val = meta.stat === "time" ? Math.floor(elapsed) : (runStats[meta.stat] || 0);
      if (val > qState.progress) qState.progress = Math.min(meta.target, val);
    }
    persist();
  }

  function addCoins(base) {
    let mult = mode === "hardcore" ? 3 : 1;
    if (doubleCoinTimer > 0) mult *= 2;
    let total = base * mult + perkMods.coinAdd;
    if (Math.random() < save.passives.greed * 0.25) total += 1;
    save.coins += total;
    runCoins += total;
    persist();
  }

  function sayPhrase(kind) {
    const list = E.PHRASES[kind] || E.PHRASES.chase;
    chaser.phrase = list[Math.floor(Math.random() * list.length)];
    chaser.phraseTimer = 2.4;
  }

  function spawnParticles(x, y, color, count = 10, speed = 130) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (0.35 + Math.random() * 0.65) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        r: 2 + Math.random() * 3,
        color
      });
    }
  }

  function circleHitsRect(x, y, r, rect) {
    const cx = clamp(x, rect.x, rect.x + rect.w);
    const cy = clamp(y, rect.y, rect.y + rect.h);
    return dist(x, y, cx, cy) < r;
  }

  function resolveCircleRect(entity, rect) {
    const cx = clamp(entity.x, rect.x, rect.x + rect.w);
    const cy = clamp(entity.y, rect.y, rect.y + rect.h);
    const dx = entity.x - cx;
    const dy = entity.y - cy;
    const d = Math.hypot(dx, dy);
    if (d >= entity.r) return false;
    if (d > 0.0001) {
      const ov = entity.r - d;
      entity.x += (dx / d) * ov;
      entity.y += (dy / d) * ov;
    } else {
      entity.y = rect.y + rect.h + entity.r;
    }
    return true;
  }

  function resolveWorld(entity, canParkour = false) {
    entity.x = clamp(entity.x, entity.r + 8, WORLD_W - entity.r - 8);
    entity.y = clamp(entity.y, entity.r + 8, WORLD_H - entity.r - 8);
    for (const rect of E.OBSTACLES) {
      if (canParkour && rect.low) continue;
      resolveCircleRect(entity, rect);
    }
  }

  function isPointFree(x, y, r, minPlayerDist = 0) {
    if (x < r + 28 || x > WORLD_W - r - 28 || y < r + 28 || y > WORLD_H - r - 28) return false;
    if (minPlayerDist > 0 && dist(x, y, player.x, player.y) < minPlayerDist) return false;
    for (const rect of E.OBSTACLES) {
      if (circleHitsRect(x, y, r + 14, rect)) return false;
    }
    return true;
  }

  function placeItem(target, minPlayerDist = 140) {
    for (let i = 0; i < 90; i++) {
      const x = 60 + Math.random() * (WORLD_W - 120);
      const y = 220 + Math.random() * (WORLD_H - 280);
      if (isPointFree(x, y, target.r, minPlayerDist)) {
        target.x = x;
        target.y = y;
        return;
      }
    }
    target.x = 540;
    target.y = 300;
  }

  function isBlocked(x, y, r) {
    if (x < r + 10 || x > WORLD_W - r - 10 || y < r + 10 || y > WORLD_H - r - 10) return true;
    for (const rect of E.OBSTACLES) {
      if (circleHitsRect(x, y, r + 2, rect)) return true;
    }
    return false;
  }

  function inPuddle(x, y) {
    for (const p of E.PUDDLES) {
      const nx = (x - p.x) / p.rx;
      const ny = (y - p.y) / p.ry;
      if (nx * nx + ny * ny <= 1) return true;
    }
    return false;
  }

  const getDashCooldown = () => Math.max(1.4, 3.5 - save.upgrades.dash * 0.35);
  const getDashSpeed = () => 620 + save.upgrades.dash * 45;
  const getPlayerSpeed = () => (240 + save.upgrades.speed * 14) * perkMods.speedMul;
  const getMagnetRadius = () => (save.upgrades.magnet > 0 ? 40 + save.upgrades.magnet * 30 : 0) + perkMods.magnetAdd;
  const getSmokeCooldown = () => Math.max(4, (14 - save.passives.smokeMaster * 2.5) * perkMods.smokeMul);

  function getChaserVector(tx, ty) {
    const baseAngle = Math.atan2(ty - chaser.y, tx - chaser.x);
    const probe = chaser.r + 24;
    if (!isBlocked(chaser.x + Math.cos(baseAngle) * probe, chaser.y + Math.sin(baseAngle) * probe, chaser.r)) {
      return { x: Math.cos(baseAngle), y: Math.sin(baseAngle) };
    }
    for (const step of [0.45, 0.9, 1.35, 1.8]) {
      for (const sign of [chaser.avoidDir, -chaser.avoidDir]) {
        const a = baseAngle + step * sign;
        if (!isBlocked(chaser.x + Math.cos(a) * probe, chaser.y + Math.sin(a) * probe, chaser.r)) {
          chaser.avoidDir = sign;
          return { x: Math.cos(a), y: Math.sin(a) };
        }
      }
    }
    chaser.avoidDir *= -1;
    return { x: Math.cos(baseAngle), y: Math.sin(baseAngle) };
  }

  function initAmbientEntities() {
    cadets = [
      { x: 460, y: 270, dir: 1, speed: 52, phase: 0 },
      { x: 1080, y: 295, dir: -1, speed: 46, phase: 2 },
      { x: 640, y: 710, dir: 1, speed: 48, phase: 4 }
    ];
    cats = [
      { name: "Катюша", x: 840, y: 236, vx: 0, vy: 0, scared: 0, color: "#f97316", tail: 0 }
    ];
    seagulls = [
      { x: 200, y: 180, vx: 64, vy: 18, wing: 0 },
      { x: 1100, y: 420, vx: -58, vy: 14, wing: 2 }
    ];
    courtyardCoins = [
      { x: 100, y: 110, collected: false },
      { x: 182, y: 95, collected: false },
      { x: 260, y: 115, collected: false },
      { x: 182, y: 165, collected: false }
    ];
  }

  function resetGame() {
    elapsed = 0;
    score = 0;
    bonusScore = 0;
    runCoins = 0;
    level = 1;
    combo = 1;
    comboTimer = 0;
    boostTimer = 0;
    doubleCoinTimer = 0;
    shakeTime = 0;
    slowMoTimer = 0;
    nextPerkAt = 30;
    perkMods = { speedMul: 1, magnetAdd: 0, smokeMul: 1, coinAdd: 0, staminaMul: 1 };
    runStats = { orbs: 0, smokes: 0, throws: 0, portals: 0, komuna: 0 };

    weather = mode === "hardcore" ? "fog" : "clear";
    weatherTimer = 35;
    particles = [];
    projectiles = [];
    smokeClouds = [];
    footprints = [];
    friends = [];

    player.x = 240;
    player.y = 720;
    player.vx = 0;
    player.vy = 0;
    player.dirX = 1;
    player.dirY = 0;
    player.dashCooldown = 0;
    player.dashTime = 0;
    player.stamina = 100;
    player.smokeCooldown = 0;
    player.portalCooldown = 0;
    player.shields = mode === "hardcore" ? 0 : save.upgrades.shield;
    player.secondWindReady = mode !== "hardcore" && save.passives.secondWind > 0;
    player.invulnTime = 0;
    player.walkPhase = 0;
    player.hidden = false;
    player.stillTime = 0;
    player.heldThrow = null;

    const sp = E.ANGELINA_SPAWNS[Math.floor(Math.random() * E.ANGELINA_SPAWNS.length)];
    chaser.x = sp.x;
    chaser.y = sp.y;
    chaser.vx = 0;
    chaser.vy = 0;
    chaser.dirX = -1;
    chaser.dirY = 0;
    chaser.dashCooldown = 7;
    chaser.dashWindup = 0;
    chaser.dashTime = 0;
    chaser.stunTime = 0;
    chaser.blindTime = 0;
    chaser.slowTime = 0;
    chaser.rageTimer = 45;
    chaser.rageTime = 0;
    chaser.phrase = "";
    chaser.phraseTimer = 0;

    komunaBonus.active = false;
    komunaBonus.timer = 14;
    broccoliBonus.active = false;
    broccoliBonus.timer = 20;
    throwPickup.active = false;
    throwPickup.timer = 10;
    tram = { active: false, warn: 0, x: -240, y: 500, w: 190, h: 44, dir: 1, timer: 18 };

    storyItems = E.STORY_ITEMS.map((item) => ({ ...item, collected: false }));
    initAmbientEntities();
    placeItem(orb, 180);

    camX = clamp(player.x - viewW / 2, 0, Math.max(0, WORLD_W - viewW));
    camY = clamp(player.y - viewH / 2, 0, Math.max(0, WORLD_H - viewH));

    save.stats.runs += 1;
    persist();
    updateHud();
  }

  function setState(next) {
    state = next;
    el.startOverlay.classList.toggle("hidden", state !== "start");
    el.pauseOverlay.classList.toggle("hidden", state !== "paused");
    el.perkOverlay.classList.toggle("hidden", state !== "perk");
    el.gameOverOverlay.classList.toggle("hidden", state !== "gameover");
    el.shopOverlay.classList.toggle("hidden", state !== "shop");
    el.pauseIcon.classList.toggle("hidden", state === "paused");
    el.playIcon.classList.toggle("hidden", state !== "paused");
    el.alertBanner.classList.toggle("hidden", !(state === "playing" && chaser.rageTime > 0));
  }

  function startGame() {
    E.audio.ensure();
    if ((window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window) && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    resetGame();
    setState("playing");
    lastTs = performance.now();
  }

  function openPerkPicker() {
    const pool = [...E.PERKS].sort(() => Math.random() - 0.5).slice(0, 3);
    el.perkGrid.innerHTML = "";
    for (const perk of pool) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "perk-card";
      btn.innerHTML = `<strong>${perk.name}</strong><span>${perk.desc}</span>`;
      btn.addEventListener("click", () => {
        if (perk.id === "turbo") perkMods.speedMul += 0.15;
        else if (perk.id === "stormMagnet") perkMods.magnetAdd += 90;
        else if (perk.id === "quickSmoke") perkMods.smokeMul *= 0.6;
        else if (perk.id === "goldRush") perkMods.coinAdd += 1;
        else if (perk.id === "extraShield") player.shields += 1;
        else if (perk.id === "endlessStamina") perkMods.staminaMul *= 0.5;
        E.audio.tone(520, 920, 0.18, "triangle", 0.09);
        setState("playing");
        lastTs = performance.now();
      });
      el.perkGrid.appendChild(btn);
    }
    setState("perk");
  }

  function triggerDash() {
    if (state !== "playing" || player.dashCooldown > 0) return;
    const vec = getPlayerInput();
    const len = Math.hypot(vec.x, vec.y);
    player.dashVecX = len > 0 ? vec.x / len : player.dirX;
    player.dashVecY = len > 0 ? vec.y / len : player.dirY;
    player.dashTime = 0.2;
    player.dashCooldown = getDashCooldown();
    spawnParticles(player.x, player.y, "#38bdf8", 12, 160);
    E.audio.tone(520, 190, 0.14, "triangle", 0.09);
  }

  function triggerSmoke() {
    if (state !== "playing" || player.smokeCooldown > 0) return;
    player.smokeCooldown = getSmokeCooldown();
    smokeClouds.push({ x: player.x, y: player.y, r: 92, life: 3.2 });
    runStats.smokes += 1;
    if (dist(player.x, player.y, chaser.x, chaser.y) < 140) {
      chaser.blindTime = 2.5;
      sayPhrase("blind");
      unlockAchievement("smokeNinja");
    }
    spawnParticles(player.x, player.y, "#cbd5e1", 18, 90);
    E.audio.tone(240, 90, 0.26, "sawtooth", 0.07);
    updateQuests();
  }

  function triggerThrow() {
    if (state !== "playing" || !player.heldThrow) return;
    projectiles.push({
      x: player.x,
      y: player.y,
      vx: player.dirX * 520,
      vy: player.dirY * 520,
      kind: player.heldThrow,
      life: 1.4
    });
    player.heldThrow = null;
    E.audio.tone(420, 620, 0.12, "sine", 0.08);
  }

  function triggerPortal() {
    if (state !== "playing" || player.portalCooldown > 0) return;
    for (const p of E.PORTALS) {
      if (dist(player.x, player.y, p.x, p.y) <= p.r + 14) {
        player.x = p.targetX;
        player.y = p.targetY;
        player.portalCooldown = 10;
        runStats.portals += 1;
        spawnParticles(player.x, player.y, "#38bdf8", 14, 140);
        E.audio.tone(360, 740, 0.16, "triangle", 0.09);
        updateQuests();
        return;
      }
    }
  }

  function getPlayerInput() {
    let x = joyVec.x;
    let y = joyVec.y;
    if (keys.has("KeyW") || (mode !== "twoplayer" && keys.has("ArrowUp"))) y -= 1;
    if (keys.has("KeyS") || (mode !== "twoplayer" && keys.has("ArrowDown"))) y += 1;
    if (keys.has("KeyA") || (mode !== "twoplayer" && keys.has("ArrowLeft"))) x -= 1;
    if (keys.has("KeyD") || (mode !== "twoplayer" && keys.has("ArrowRight"))) x += 1;
    return { x, y };
  }

  function absorbHit(isSecondWind = false) {
    if (isSecondWind) {
      player.secondWindReady = false;
      showToast("Второе дыхание", "Авто-рывок спас тебя!");
    } else {
      player.shields -= 1;
      save.stats.shieldsUsed += 1;
    }
    player.invulnTime = 1.5;
    chaser.stunTime = 1.2;
    chaser.dashWindup = 0;
    chaser.dashTime = 0;
    slowMoTimer = 0.35;
    const dx = chaser.x - player.x;
    const dy = chaser.y - player.y;
    const d = Math.hypot(dx, dy) || 1;
    chaser.x += (dx / d) * 115;
    chaser.y += (dy / d) * 115;
    resolveWorld(chaser);
    shakeTime = 0.25;
    spawnParticles(player.x, player.y, "#38bdf8", 22, 200);
    E.audio.tone(320, 680, 0.22, "triangle", 0.1);
    persist();
  }

  function finishGame(victory = false, reason = "", customTitle = "") {
    slowMoTimer = 0.35;
    updateQuests();
    if (victory) {
      save.stats.wins += 1;
      addCoins(15);
      if (mode === "story") unlockAchievement("marineskoGrad");
      if (mode === "speedrun" && elapsed < 60) unlockAchievement("speedDemon");
      if (mode === "speedrun" && (save.bestSpeedrun === 0 || elapsed < save.bestSpeedrun)) {
        save.bestSpeedrun = Number(elapsed.toFixed(1));
      }
    }

    const isNewRecord = score > save.bestScore;
    if (isNewRecord) save.bestScore = score;

    save.leaderboard.push({ score, time: Math.floor(elapsed), mode });
    save.leaderboard.sort((a, b) => b.score - a.score);
    save.leaderboard = save.leaderboard.slice(0, 5);
    persist();

    el.endTitle.textContent = victory ? "Победа!" : (customTitle || "Плетенец догнал тебя");
    el.endSubtitle.textContent = reason;
    el.endSubtitle.classList.toggle("hidden", !reason);
    el.finalScore.textContent = String(score);
    el.finalTime.textContent = formatTime(elapsed);
    el.runCoins.textContent = `+${runCoins}`;
    el.recordBadge.classList.toggle("hidden", !isNewRecord);
    el.best.textContent = String(save.bestScore);
    el.coins.textContent = String(save.coins);
    shakeTime = 0.35;
    spawnParticles(player.x, player.y, victory ? "#34d399" : "#f43f5e", 28, 220);
    E.audio.tone(victory ? 520 : 220, victory ? 980 : 62, 0.4, victory ? "triangle" : "sawtooth", 0.11);
    setState("gameover");
  }

  function updateHud() {
    el.score.textContent = String(score);
    el.time.textContent = formatTime(elapsed);
    el.level.textContent = String(level);
    el.combo.textContent = `x${combo}`;
    el.coins.textContent = String(save.coins);
    el.best.textContent = String(save.bestScore);
    el.dashFill.style.width = `${Math.round(clamp(1 - player.dashCooldown / getDashCooldown(), 0, 1) * 100)}%`;
    el.staminaFill.style.width = `${Math.round(clamp(player.stamina, 0, 100))}%`;
    el.smokeFill.style.width = `${Math.round(clamp(1 - player.smokeCooldown / getSmokeCooldown(), 0, 1) * 100)}%`;
    el.throwBadge.classList.toggle("hidden", !player.heldThrow);
    if (player.heldThrow) {
      el.throwLabel.textContent = player.heldThrow === "broccoli" ? "Брокколи [Q]" : "Кофе [Q]";
    }
    const phase = dayPhase % 1;
    el.timePhasePill.textContent = phase < 0.25 ? "Закат" : phase < 0.5 ? "Вечер" : phase < 0.75 ? "Ночь" : "Рассвет";
    el.weatherPill.textContent = weatherNames[weather];
    el.stealthPill.classList.toggle("hidden", !player.hidden);
    el.alertBanner.classList.toggle("hidden", !(state === "playing" && chaser.rageTime > 0));
    const nearPortal = player.portalCooldown <= 0 && E.PORTALS.some((p) => dist(player.x, player.y, p.x, p.y) <= p.r + 20);
    el.touchThrow.classList.toggle("ready", Boolean(player.heldThrow));
    el.touchPortal.classList.toggle("ready", nearPortal);
    el.touchSprint.classList.toggle("active", touchSprintHeld);

    if (mode === "story") {
      const done = storyItems.filter((i) => i.collected).length;
      el.missionBanner.classList.remove("hidden");
      el.missionBanner.textContent = done < 3
        ? `До пары: собрано ${done}/3 (Конспект, Брокколи, Комуна)`
        : "Всё собрано! Беги ко входу в Колледж Маринеско!";
    } else if (mode === "speedrun") {
      el.missionBanner.classList.remove("hidden");
      el.missionBanner.textContent = `Спидран: ${runStats.orbs} / 20 сфер`;
    } else if (mode === "twoplayer") {
      el.missionBanner.classList.remove("hidden");
      el.missionBanner.textContent = "2 Игрока: WASD убегает | Стрелки + RShift — Плетенец";
    } else {
      el.missionBanner.classList.add("hidden");
    }
  }

  function update(rawDt) {
    if (slowMoTimer > 0) slowMoTimer = Math.max(0, slowMoTimer - rawDt);
    const dt = slowMoTimer > 0 ? rawDt * 0.35 : rawDt;
    pulsePhase += dt * 4;
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - rawDt);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      if (p.life <= 0) particles.splice(i, 1);
    }

    if (state !== "playing") return;

    elapsed += dt;
    dayPhase += dt / 120;
    if (elapsed >= 90) unlockAchievement("untouchable");
    if (mode === "hardcore" && elapsed >= 45) unlockAchievement("nightmare");

    if (mode !== "hardcore") {
      weatherTimer -= dt;
      if (weatherTimer <= 0) {
        weatherTimer = 35;
        weather = weatherOrder[(weatherOrder.indexOf(weather) + 1) % weatherOrder.length];
      }
    }
    if (weather === "rain") {
      for (const r of rainDrops) {
        r.x -= 90 * dt;
        r.y += 420 * dt;
        if (r.y > viewH) { r.y = -10; r.x = Math.random() * viewW; }
        if (r.x < 0) r.x += viewW;
      }
      if (lightningFlash > 0) lightningFlash = Math.max(0, lightningFlash - dt * 2.5);
      else if (Math.random() < dt * 0.08) lightningFlash = 1;
    } else if (weather === "wind") {
      for (const l of leaves) {
        l.x += 110 * dt;
        l.y += 45 * dt;
        l.rot += 2.4 * dt;
        if (l.x > viewW + 10) l.x = -10;
        if (l.y > viewH + 10) l.y = -10;
      }
    }

    const nextLevel = 1 + Math.floor(elapsed / 15);
    if (nextLevel > level) {
      addCoins((nextLevel - level) * 2);
      level = nextLevel;
      if (level >= 4 && friends.length < 2 && mode !== "twoplayer") {
        friends.push({
          x: 1500,
          y: friends.length === 0 ? 310 : 720,
          dir: -1,
          speed: 105 + friends.length * 15,
          r: 14,
          phase: 0
        });
      }
      E.audio.tone(500, 760, 0.16, "sine", 0.08);
    }

    if (mode === "survival" && elapsed >= nextPerkAt) {
      nextPerkAt += 30;
      openPerkPicker();
      return;
    }

    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    player.smokeCooldown = Math.max(0, player.smokeCooldown - dt);
    player.portalCooldown = Math.max(0, player.portalCooldown - dt);
    player.invulnTime = Math.max(0, player.invulnTime - dt);
    boostTimer = Math.max(0, boostTimer - dt);
    doubleCoinTimer = Math.max(0, doubleCoinTimer - dt);

    const prevPX = player.x;
    const prevPY = player.y;
    const inp = getPlayerInput();
    const len = Math.hypot(inp.x, inp.y);
    const sprinting = (keys.has("ShiftLeft") || touchSprintHeld) && player.stamina > 4 && len > 0;

    if (sprinting) {
      player.stamina = Math.max(0, player.stamina - 28 * perkMods.staminaMul * dt);
    } else {
      player.stamina = Math.min(100, player.stamina + 18 * dt);
    }

    const slippery = inPuddle(player.x, player.y);
    if (player.dashTime > 0) {
      player.dashTime = Math.max(0, player.dashTime - dt);
      player.vx = player.dashVecX * getDashSpeed();
      player.vy = player.dashVecY * getDashSpeed();
      if (Math.random() < 0.7) spawnParticles(player.x, player.y, "#38bdf8", 1, 45);
    } else if (len > 0) {
      player.dirX = inp.x / len;
      player.dirY = inp.y / len;
      const spd = getPlayerSpeed() * (sprinting ? 1.24 : 1) * (boostTimer > 0 ? 1.28 : 1);
      const tx = player.dirX * spd;
      const ty = player.dirY * spd;
      const blend = slippery ? clamp(dt * 2.6, 0, 1) : 1;
      player.vx += (tx - player.vx) * blend;
      player.vy += (ty - player.vy) * blend;
      player.stillTime = 0;
    } else {
      const drag = slippery ? 0.94 : 0.72;
      player.vx *= drag;
      player.vy *= drag;
      player.stillTime += dt;
    }

    player.x += player.vx * dt;
    player.y += player.vy * dt;
    resolveWorld(player, player.dashTime > 0);
    const movedP = Math.hypot(player.x - prevPX, player.y - prevPY);
    player.walkPhase += movedP * 0.14;
    save.stats.meters += movedP / 16;

    const inHideSpot = E.HIDE_ZONES.some((h) => dist(player.x, player.y, h.x, h.y) < h.r);
    player.hidden = inHideSpot && player.stillTime > 0.45 && dist(player.x, player.y, chaser.x, chaser.y) > 85;

    footprintTimer -= dt;
    if (movedP > 1.5 && footprintTimer <= 0) {
      footprintTimer = 0.24;
      footprints.push({ x: player.x, y: player.y, life: 5 });
      if (footprints.length > 26) footprints.shift();
    }
    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      if (footprints[i].life <= 0) footprints.splice(i, 1);
    }

    for (let i = smokeClouds.length - 1; i >= 0; i--) {
      const s = smokeClouds[i];
      s.life -= dt;
      if (dist(s.x, s.y, chaser.x, chaser.y) < s.r) chaser.blindTime = Math.max(chaser.blindTime, 1.4);
      if (s.life <= 0) smokeClouds.splice(i, 1);
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      if (dist(pr.x, pr.y, chaser.x, chaser.y) < chaser.r + 10) {
        chaser.slowTime = 2.6;
        runStats.throws += 1;
        sayPhrase("slow");
        spawnParticles(chaser.x, chaser.y, pr.kind === "broccoli" ? "#22c55e" : "#f59e0b", 14, 150);
        E.audio.tone(280, 150, 0.16, "triangle", 0.09);
        projectiles.splice(i, 1);
        updateQuests();
        continue;
      }
      if (pr.life <= 0 || isBlocked(pr.x, pr.y, 4)) projectiles.splice(i, 1);
    }

    const prevCX = chaser.x;
    const prevCY = chaser.y;
    chaser.stunTime = Math.max(0, chaser.stunTime - dt);
    chaser.blindTime = Math.max(0, chaser.blindTime - dt);
    chaser.slowTime = Math.max(0, chaser.slowTime - dt);
    if (chaser.phraseTimer > 0) chaser.phraseTimer -= dt;

    if (mode !== "twoplayer") {
      if (chaser.rageTime > 0) {
        chaser.rageTime -= dt;
      } else {
        chaser.rageTimer -= dt;
        if (chaser.rageTimer <= 0) {
          chaser.rageTime = 6;
          chaser.rageTimer = 45;
          sayPhrase("rage");
          showToast("Внимание", "Объявлена воздушная тревога");
          E.audio.tone(280, 620, 0.55, "sawtooth", 0.08);
          setTimeout(() => E.audio.tone(620, 260, 0.65, "sawtooth", 0.07), 520);
        }
      }
    }

    const modeMult = mode === "hardcore" ? 1.25 : 1;
    const rageMult = chaser.rageTime > 0 ? 1.22 : 1;
    const slowMult = chaser.slowTime > 0 ? 0.55 : 1;
    const cSpeed = (chaser.baseSpeed + (level - 1) * 12) * modeMult * rageMult * slowMult;

    if (chaser.stunTime <= 0) {
      if (mode === "twoplayer") {
        let ax = 0;
        let ay = 0;
        if (keys.has("ArrowUp")) ay -= 1;
        if (keys.has("ArrowDown")) ay += 1;
        if (keys.has("ArrowLeft")) ax -= 1;
        if (keys.has("ArrowRight")) ax += 1;
        chaser.dashCooldown = Math.max(0, chaser.dashCooldown - dt);
        if (keys.has("ShiftRight") && chaser.dashCooldown <= 0) {
          chaser.dashTime = 0.25;
          chaser.dashCooldown = 4.5;
          const l = Math.hypot(ax, ay);
          chaser.dashVecX = l > 0 ? ax / l : chaser.dirX;
          chaser.dashVecY = l > 0 ? ay / l : chaser.dirY;
        }
        if (chaser.dashTime > 0) {
          chaser.dashTime -= dt;
          chaser.x += chaser.dashVecX * (cSpeed + 220) * dt;
          chaser.y += chaser.dashVecY * (cSpeed + 220) * dt;
        } else if (ax !== 0 || ay !== 0) {
          const l = Math.hypot(ax, ay);
          chaser.dirX = ax / l;
          chaser.dirY = ay / l;
          chaser.x += chaser.dirX * (cSpeed + 35) * dt;
          chaser.y += chaser.dirY * (cSpeed + 35) * dt;
        }
      } else if (chaser.blindTime > 0) {
        const a = Math.sin(pulsePhase * 2) * 1.4;
        chaser.x += Math.cos(a) * cSpeed * 0.45 * dt;
        chaser.y += Math.sin(a) * cSpeed * 0.45 * dt;
      } else {
        let tx = player.x;
        let ty = player.y;
        if (player.hidden) {
          const fp = footprints[footprints.length - 1];
          if (fp) { tx = fp.x; ty = fp.y; }
        } else if (level >= 3) {
          tx = clamp(player.x + player.vx * 0.45, 40, WORLD_W - 40);
          ty = clamp(player.y + player.vy * 0.45, 40, WORLD_H - 40);
        }
        if (chaser.dashWindup > 0) {
          chaser.dashWindup -= dt;
          const v = getChaserVector(tx, ty);
          chaser.dirX = v.x;
          chaser.dirY = v.y;
          chaser.x += v.x * cSpeed * 0.35 * dt;
          chaser.y += v.y * cSpeed * 0.35 * dt;
          if (chaser.dashWindup <= 0) {
            chaser.dashTime = 0.32;
            chaser.dashVecX = v.x;
            chaser.dashVecY = v.y;
          }
        } else if (chaser.dashTime > 0) {
          chaser.dashTime -= dt;
          chaser.x += chaser.dashVecX * (cSpeed + 190) * dt;
          chaser.y += chaser.dashVecY * (cSpeed + 190) * dt;
        } else {
          chaser.dashCooldown -= dt;
          const v = getChaserVector(tx, ty);
          chaser.dirX = v.x;
          chaser.dirY = v.y;
          const cSlip = inPuddle(chaser.x, chaser.y) ? clamp(dt * 3, 0, 1) : 1;
          chaser.vx += (v.x * cSpeed - chaser.vx) * cSlip;
          chaser.vy += (v.y * cSpeed - chaser.vy) * cSlip;
          chaser.x += chaser.vx * dt;
          chaser.y += chaser.vy * dt;
          if (elapsed > 15 && chaser.dashCooldown <= 0 && !player.hidden && dist(player.x, player.y, chaser.x, chaser.y) < 340) {
            chaser.dashWindup = 0.52;
            chaser.dashCooldown = Math.max(4.5, 8 - level * 0.35);
          }
        }
        if (chaser.phraseTimer <= 0 && Math.random() < dt * 0.16) sayPhrase("chase");
      }
    }
    resolveWorld(chaser);
    chaser.walkPhase += Math.hypot(chaser.x - prevCX, chaser.y - prevCY) * 0.14;

    for (const f of friends) {
      f.x += f.dir * f.speed * dt;
      f.phase += f.speed * dt * 0.14;
      if (f.x < 420 || f.x > 1780) f.dir *= -1;
      if (player.invulnTime <= 0 && dist(player.x, player.y, f.x, f.y) < player.r + f.r - 2) {
        if (player.shields > 0) absorbHit(false);
        else if (player.secondWindReady) absorbHit(true);
        else { finishGame(false, "Тебя перехватил друг Плетенца"); return; }
      }
    }

    if (!tram.active) {
      tram.timer -= dt;
      if (tram.timer <= 0 && tram.warn <= 0) {
        tram.warn = 2.4;
        tram.dir = Math.random() > 0.5 ? 1 : -1;
        tram.x = tram.dir > 0 ? -210 : WORLD_W + 210;
        E.audio.tone(660, 520, 0.25, "sine", 0.08);
      } else if (tram.warn > 0) {
        tram.warn -= dt;
        if (tram.warn <= 0) tram.active = true;
      }
    } else {
      tram.x += tram.dir * 520 * dt;
      const tr = { x: tram.x - tram.w / 2, y: tram.y - tram.h / 2, w: tram.w, h: tram.h };
      if (circleHitsRect(chaser.x, chaser.y, chaser.r, tr)) {
        chaser.stunTime = 1.6;
        chaser.y = tram.y + (chaser.y < tram.y ? -52 : 52);
      }
      if (player.invulnTime <= 0 && circleHitsRect(player.x, player.y, player.r, tr)) {
        if (player.shields > 0) absorbHit(false);
        else if (player.secondWindReady) absorbHit(true);
        else { finishGame(false, "Осторожнее, троллейбус №9!"); return; }
      }
      if ((tram.dir > 0 && tram.x > WORLD_W + 260) || (tram.dir < 0 && tram.x < -260)) {
        tram.active = false;
        tram.timer = 20 + Math.random() * 10;
      }
    }

    for (const c of cadets) {
      c.x += c.dir * c.speed * dt;
      c.phase += c.speed * dt * 0.14;
      if (c.x < 380 || c.x > 1750) c.dir *= -1;
    }

    for (const cat of cats) {
      cat.tail += dt * 4.5;
      if (cat.scared > 0) {
        cat.scared -= dt;
        cat.x = clamp(cat.x + cat.vx * dt, 40, WORLD_W - 40);
        cat.y = clamp(cat.y + cat.vy * dt, 220, WORLD_H - 40);
        if (dist(cat.x, cat.y, chaser.x, chaser.y) < 90 && chaser.stunTime <= 0) {
          chaser.stunTime = 1.4;
          sayPhrase("cat");
        }
      } else if (dist(player.x, player.y, cat.x, cat.y) < 55) {
        const a = Math.atan2(cat.y - player.y, cat.x - player.x);
        cat.vx = Math.cos(a) * 180;
        cat.vy = Math.sin(a) * 180;
        cat.scared = 1.4;
      }
    }

    for (const g of seagulls) {
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.wing += dt * 7;
      if (g.x > WORLD_W + 80) g.x = -80;
      if (g.x < -80) g.x = WORLD_W + 80;
      if (g.y > WORLD_H + 80) g.y = -80;
    }

    const magR = getMagnetRadius();
    if (magR > 0) {
      for (const item of [orb, komunaBonus, broccoliBonus]) {
        if (item !== orb && !item.active) continue;
        const d = dist(player.x, player.y, item.x, item.y);
        if (d > 1 && d < magR) {
          item.x += ((player.x - item.x) / d) * 260 * dt;
          item.y += ((player.y - item.y) / d) * 260 * dt;
        }
      }
    }

    if (dist(player.x, player.y, orb.x, orb.y) < player.r + orb.r + 4) {
      combo = Math.min(5, comboTimer > 0 ? combo + 1 : 1);
      comboTimer = 4.6;
      if (combo >= 5) unlockAchievement("comboMaster");
      bonusScore += 100 * combo;
      runStats.orbs += 1;
      save.stats.orbs += 1;
      unlockAchievement("firstOrb");
      addCoins(combo >= 4 ? 2 : 1);
      spawnParticles(orb.x, orb.y, "#fbbf24", 14, 150);
      E.audio.tone(620 + combo * 45, 960, 0.12, "sine", 0.08);
      if (mode === "speedrun" && runStats.orbs >= 20) {
        finishGame(true, `Спидран завершён за ${formatTime(elapsed)}!`);
        return;
      }
      placeItem(orb, 160);
      updateQuests();
    }

    for (const c of courtyardCoins) {
      if (!c.collected && dist(player.x, player.y, c.x, c.y) < player.r + 11) {
        c.collected = true;
        addCoins(2);
        bonusScore += 120;
        unlockAchievement("courtyardRaider");
        spawnParticles(c.x, c.y, "#fbbf24", 12, 140);
        E.audio.tone(720, 1080, 0.12, "sine", 0.08);
      }
    }

    if (!komunaBonus.active) {
      komunaBonus.timer -= dt;
      if (komunaBonus.timer <= 0) { komunaBonus.active = true; komunaBonus.x = 1260; komunaBonus.y = 274; }
    } else if (dist(player.x, player.y, komunaBonus.x, komunaBonus.y) < player.r + 14) {
      komunaBonus.active = false;
      komunaBonus.timer = 18;
      boostTimer = 4.5;
      player.stamina = 100;
      player.dashCooldown = 0;
      runStats.komuna += 1;
      save.stats.komuna += 1;
      if (save.stats.komuna >= 3) unlockAchievement("komunaFan");
      showToast("Эспрессо из Комуны", "Супер-скорость и полная стамина!");
      E.audio.tone(480, 920, 0.18, "triangle", 0.09);
      updateQuests();
    }

    if (!broccoliBonus.active) {
      broccoliBonus.timer -= dt;
      if (broccoliBonus.timer <= 0) { broccoliBonus.active = true; broccoliBonus.x = 905; broccoliBonus.y = 274; }
    } else if (dist(player.x, player.y, broccoliBonus.x, broccoliBonus.y) < player.r + 14) {
      broccoliBonus.active = false;
      broccoliBonus.timer = 22;
      doubleCoinTimer = 10;
      if (mode !== "hardcore") player.shields += 1;
      save.stats.broccoli += 1;
      if (save.stats.broccoli >= 3) unlockAchievement("broccoliLover");
      showToast("Смузи из Брокколи", "x2 монеты на 10с и щит!");
      E.audio.tone(420, 840, 0.18, "triangle", 0.09);
    }

    if (!throwPickup.active && !player.heldThrow) {
      throwPickup.timer -= dt;
      if (throwPickup.timer <= 0) {
        throwPickup.active = true;
        throwPickup.kind = Math.random() > 0.5 ? "broccoli" : "coffee";
        placeItem(throwPickup, 120);
      }
    } else if (throwPickup.active && dist(player.x, player.y, throwPickup.x, throwPickup.y) < player.r + 14) {
      throwPickup.active = false;
      throwPickup.timer = 14;
      player.heldThrow = throwPickup.kind;
      E.audio.tone(540, 740, 0.12, "sine", 0.08);
    }

    if (mode === "story") {
      for (const item of storyItems) {
        if (!item.collected && dist(player.x, player.y, item.x, item.y) < player.r + 18) {
          item.collected = true;
          showToast("Собрано", item.name);
          E.audio.tone(540, 880, 0.16, "triangle", 0.09);
        }
      }
      if (storyItems.every((i) => i.collected) && dist(player.x, player.y, E.COLLEGE_EXIT.x, E.COLLEGE_EXIT.y) < E.COLLEGE_EXIT.r) {
        finishGame(true, "Ты успел на пару в Колледж Маринеско!");
        return;
      }
    }

    const gap = dist(player.x, player.y, chaser.x, chaser.y);
    const risky = gap < 140 && !player.hidden;
    el.riskPill.classList.toggle("hidden", !risky);
    if (risky) bonusScore += Math.floor(45 * dt);

    score = bonusScore + Math.floor(elapsed * 5);
    const tension = clamp((320 - gap) / 260, 0, 1);
    E.audio.updateMusic(dt, tension);

    if (player.invulnTime <= 0 && gap < player.r + chaser.r - 3) {
      if (player.shields > 0) absorbHit(false);
      else if (player.secondWindReady) absorbHit(true);
      else {
        if (mode === "twoplayer") {
          finishGame(false, "Игрок 2 (Плетенец) победил!");
        } else if (chaser.rageTime > 0) {
          finishGame(false, "Попался во время воздушной тревоги — спускаемся в укрытие.", "Плетенец ведёт тебя в бомбоубежище");
        } else {
          finishGame(false, "", "Плетенец заставляет писать рапорт");
        }
        return;
      }
    }

    const focusX = mode === "twoplayer" ? (player.x + chaser.x) / 2 : player.x;
    const focusY = mode === "twoplayer" ? (player.y + chaser.y) / 2 : player.y;
    camX += (clamp(focusX - viewW / 2, 0, Math.max(0, WORLD_W - viewW)) - camX) * clamp(dt * 7, 0, 1);
    camY += (clamp(focusY - viewH / 2, 0, Math.max(0, WORLD_H - viewH)) - camY) * clamp(dt * 7, 0, 1);

    updateHud();
  }

  function drawHuman(x, y, dirX, dirY, walkPhase, skin, isAngelina = false) {
    const sx = x - camX;
    const sy = y - camY;
    const angle = Math.atan2(dirY, dirX);
    const armSwing = Math.sin(walkPhase) * 5.4;

    ctx.save();
    ctx.fillStyle = "rgba(2, 6, 23, 0.36)";
    ctx.beginPath();
    ctx.ellipse(sx + 2, sy + 5, isAngelina ? 18 : 15, isAngelina ? 14 : 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(sx, sy);
    ctx.rotate(angle);

    if (isAngelina) {
      const sway = Math.sin(walkPhase) * 3.2;
      ctx.save();
      ctx.shadowColor = chaser.rageTime > 0 ? "rgba(239, 68, 68, 0.95)" : skin.aura;
      ctx.shadowBlur = chaser.rageTime > 0 ? 28 : 18;
      ctx.fillStyle = "rgba(244, 63, 94, 0.16)";
      ctx.beginPath();
      ctx.arc(0, 0, chaser.r + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = "#f7c9b6";
      ctx.beginPath();
      ctx.ellipse(2 + armSwing, -18.5, 6.2, 3.6, 0.2, 0, Math.PI * 2);
      ctx.ellipse(2 - armSwing, 18.5, 6.2, 3.6, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = skin.coat;
      ctx.strokeStyle = skin.trim;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(1.5, 0, 17.5, 20.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(11.5, 0, 10.5, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.beginPath();
      ctx.ellipse(14.5, -4, 4.5, 2.8, -0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      for (const bx of [13.5, 17.8]) {
        ctx.beginPath();
        ctx.arc(bx, 0, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4, -5);
      ctx.lineTo(10, 0);
      ctx.lineTo(4, 5);
      ctx.stroke();

      ctx.fillStyle = "#fde2d2";
      ctx.beginPath();
      ctx.arc(3.5, 0, 9.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#e2b29d";
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.beginPath();
      ctx.ellipse(0.6, -3.6, 4.2, 2.2, -0.35, 0, Math.PI * 2);
      ctx.fill();

      for (const side of [-1, 1]) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(8.2, side * 3.8, 2.1, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1f2937";
        ctx.beginPath();
        ctx.arc(9, side * 3.8, 1.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(10.8, side * 5.6);
        ctx.lineTo(10.1, side * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4.2, -9.2);
      ctx.lineTo(9.2, -7.2);
      ctx.moveTo(4.2, 9.2);
      ctx.lineTo(9.2, 7.2);
      ctx.moveTo(9.8, -1.6);
      ctx.lineTo(9.8, 1.6);
      ctx.stroke();

      for (const side of [-1, 1]) {
        ctx.fillStyle = "rgba(186, 230, 253, 0.28)";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(7.4, side * 4.2 - 2.6, 4.6, 5.2, 1.6);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = "#f7c9b6";
      ctx.beginPath();
      ctx.ellipse(1 + armSwing, -12, 5.4, 3.1, 0.2, 0, Math.PI * 2);
      ctx.ellipse(1 - armSwing, 12, 5.4, 3.1, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = skin.coat;
      ctx.strokeStyle = skin.trim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-2, 0, 9.5, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = skin.accent;
      ctx.beginPath();
      ctx.ellipse(0, -4, 4.2, 2, -0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fde2d2";
      ctx.beginPath();
      ctx.arc(3.2, 0, 8.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = skin.hair;
      ctx.beginPath();
      ctx.arc(1.2, 0, 8.9, Math.PI * 0.56, Math.PI * 1.44);
      ctx.closePath();
      ctx.fill();

      if (skin.hat === "sailor" || skin.hat === "captain") {
        ctx.fillStyle = skin.hat === "captain" ? "#1e293b" : "#f8fafc";
        ctx.strokeStyle = skin.hat === "captain" ? "#facc15" : "#1e3a8a";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(2, 0, 8.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (skin.hat === "cap") {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(2.2, 0, 8.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(6, -5, 6, 10);
      }

      for (const side of [-1, 1]) {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(8.1, side * 3.3, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawMinimap() {
    const mw = 154;
    const mh = 88;
    const mx = viewW - mw - 12;
    const my = viewH - mh - 12;
    const sx = mw / WORLD_W;
    const sy = mh / WORLD_H;

    ctx.save();
    ctx.fillStyle = "rgba(11, 17, 32, 0.82)";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
    for (const r of E.OBSTACLES) {
      ctx.fillRect(mx + r.x * sx, my + r.y * sy, Math.max(2, r.w * sx), Math.max(2, r.h * sy));
    }

    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(mx + orb.x * sx, my + orb.y * sy, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(mx + player.x * sx, my + player.y * sy, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.arc(mx + chaser.x * sx, my + chaser.y * sy, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCadet(c) {
    const sx = c.x - camX;
    const sy = c.y - camY;
    const angle = c.dir >= 0 ? 0 : Math.PI;
    const armSwing = Math.sin(c.phase) * 5;

    ctx.save();
    ctx.fillStyle = "rgba(2, 6, 23, 0.34)";
    ctx.beginPath();
    ctx.ellipse(sx + 2, sy + 5, 15, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(sx, sy);
    ctx.rotate(angle);

    ctx.fillStyle = "#f7c9b6";
    ctx.beginPath();
    ctx.ellipse(1 + armSwing, -12, 5.4, 3.1, 0.2, 0, Math.PI * 2);
    ctx.ellipse(1 - armSwing, 12, 5.4, 3.1, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 10, 13.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.moveTo(-11.5, -10.5);
    ctx.lineTo(1.5, -10.5);
    ctx.lineTo(3.5, 0);
    ctx.lineTo(1.5, 10.5);
    ctx.lineTo(-11.5, 10.5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 0.85;
    for (const off of [0, 1.8, 3.6]) {
      ctx.beginPath();
      ctx.moveTo(-10.5 + off, -9.5 + off * 0.45);
      ctx.lineTo(-10.5 + off, 9.5 - off * 0.45);
      ctx.stroke();
    }

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.ellipse(8.2, 0, 4.8, 6.8, 0, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(2.6, 0, 9.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(2.2, 0, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(8.4, 0, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function draw() {
    ctx.save();
    if (shakeTime > 0) {
      const mag = shakeTime * 14;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    E.map.drawWorld(ctx, camX, camY, pulsePhase);

    for (const fp of footprints) {
      ctx.fillStyle = `rgba(148, 163, 184, ${(fp.life / 12).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(fp.x - camX, fp.y - camY, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const c of courtyardCoins) {
      if (c.collected) continue;
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(c.x - camX, c.y - camY, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    if (mode === "story") {
      for (const item of storyItems) {
        if (item.collected) continue;
        const ix = item.x - camX;
        const iy = item.y - camY;
        ctx.save();
        ctx.shadowColor = item.color;
        ctx.shadowBlur = 14;
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.arc(ix, iy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "700 10px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(item.name, ix, iy - 14);
        ctx.restore();
      }
      if (storyItems.every((i) => i.collected)) {
        const ex = E.COLLEGE_EXIT.x - camX;
        const ey = E.COLLEGE_EXIT.y - camY;
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ex, ey, 22 + Math.sin(pulsePhase * 2) * 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    const orbPulse = 1 + Math.sin(pulsePhase) * 0.14;
    ctx.save();
    ctx.shadowColor = "rgba(251, 191, 36, 0.85)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(orb.x - camX, orb.y - camY, orb.r * orbPulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (komunaBonus.active) {
      ctx.save();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(komunaBonus.x - camX, komunaBonus.y - camY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fef3c7";
      ctx.fillText("Эспрессо", komunaBonus.x - camX, komunaBonus.y - camY - 14);
      ctx.restore();
    }

    if (broccoliBonus.active) {
      ctx.save();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(broccoliBonus.x - camX, broccoliBonus.y - camY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#dcfce7";
      ctx.fillText("Смузи", broccoliBonus.x - camX, broccoliBonus.y - camY - 14);
      ctx.restore();
    }

    if (throwPickup.active) {
      ctx.save();
      ctx.fillStyle = throwPickup.kind === "broccoli" ? "#4ade80" : "#fb923c";
      ctx.beginPath();
      ctx.arc(throwPickup.x - camX, throwPickup.y - camY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(throwPickup.kind === "broccoli" ? "Брокколи" : "Кофе", throwPickup.x - camX, throwPickup.y - camY - 13);
      ctx.restore();
    }

    for (const c of cadets) {
      drawCadet(c);
    }

    for (const cat of cats) {
      const cx = cat.x - camX;
      const cy = cat.y - camY;
      const wag = Math.sin(cat.tail) * 4;
      ctx.save();
      ctx.fillStyle = "rgba(2, 6, 23, 0.3)";
      ctx.beginPath();
      ctx.ellipse(cx + 1, cy + 4, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy);
      ctx.quadraticCurveTo(cx - 13, cy - 4 + wag * 0.6, cx - 15, cy - 2 + wag * 0.7);
      ctx.stroke();
      ctx.strokeStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 2.5 + wag * 0.5);
      ctx.quadraticCurveTo(cx - 15, cy - 5 + wag * 0.7, cx - 16.5, cy - 1 + wag * 0.6);
      ctx.stroke();
      ctx.strokeStyle = "#111827";
      ctx.beginPath();
      ctx.moveTo(cx - 15.5, cy - 2 + wag * 0.65);
      ctx.lineTo(cx - 18.5, cy + wag * 0.5);
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 9.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.ellipse(cx - 2.5, cy - 2.2, 4.2, 2.8, -0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.ellipse(cx - 5.5, cy + 1.8, 3.6, 2.6, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 0.5, cy + 2.6, 2.6, 1.9, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f472b6";
      ctx.fillRect(cx + 3, cy - 4.5, 3, 9);

      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(cx + 8, cy - 1, 5.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(cx + 6.4, cy - 3, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(cx + 9.6, cy - 3.2, 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.moveTo(cx + 5, cy - 5);
      ctx.lineTo(cx + 6.5, cy - 10);
      ctx.lineTo(cx + 9, cy - 5.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(cx + 9, cy - 5.5);
      ctx.lineTo(cx + 11.5, cy - 10);
      ctx.lineTo(cx + 12.5, cy - 4.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(cx + 10, cy - 2, 1, 0, Math.PI * 2);
      ctx.arc(cx + 10, cy + 1, 1, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "600 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fbcfe8";
      ctx.fillText(cat.name, cx + 2, cy - 14);
      ctx.restore();
    }

    for (const f of friends) {
      drawHuman(f.x, f.y, f.dir, 0, f.phase, E.ANGELINA_SKINS[1], true);
    }

    if (tram.warn > 0) {
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.22 + Math.abs(Math.sin(pulsePhase * 4)) * 0.25).toFixed(3)})`;
      ctx.fillRect(0, tram.y - camY - 24, viewW, 48);
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillStyle = "#e0f2fe";
      ctx.textAlign = "center";
      ctx.fillText("ТРОЛЛЕЙБУС №9!", viewW / 2, tram.y - camY + 4);
    }
    if (tram.active) {
      const tx = tram.x - camX - tram.w / 2;
      const ty = tram.y - camY - tram.h / 2;
      const frontX = tram.dir > 0 ? tx + tram.w : tx;
      const backX = tram.dir > 0 ? tx : tx + tram.w;

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tram.x - camX - tram.dir * 8, tram.y - camY - 6);
      ctx.lineTo(backX - tram.dir * 34, tram.y - camY - 9);
      ctx.moveTo(tram.x - camX - tram.dir * 8, tram.y - camY + 6);
      ctx.lineTo(backX - tram.dir * 34, tram.y - camY + 9);
      ctx.stroke();

      ctx.fillStyle = "#dc2626";
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(tx, ty, tram.w, tram.h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(tx + 12, ty + 6, tram.w - 24, tram.h - 12, 6);
      ctx.fill();

      ctx.fillStyle = "#fef08a";
      ctx.fillRect(frontX + (tram.dir > 0 ? -4 : 0), ty + 7, 4, 8);
      ctx.fillRect(frontX + (tram.dir > 0 ? -4 : 0), ty + tram.h - 15, 4, 8);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(backX + (tram.dir > 0 ? 0 : -4), ty + 7, 4, 8);
      ctx.fillRect(backX + (tram.dir > 0 ? 0 : -4), ty + tram.h - 15, 4, 8);

      ctx.fillStyle = "#991b1b";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ТРОЛЛЕЙБУС №9", tram.x - camX, tram.y - camY + 4);
    }

    for (const pr of projectiles) {
      ctx.fillStyle = pr.kind === "broccoli" ? "#22c55e" : "#f59e0b";
      ctx.beginPath();
      ctx.arc(pr.x - camX, pr.y - camY, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - camX, p.y - camY, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    if (player.hidden) ctx.globalAlpha = 0.45;
    else if (player.invulnTime > 0 && Math.floor(player.invulnTime * 16) % 2 === 0) ctx.globalAlpha = 0.5;
    const pSkin = E.PLAYER_SKINS.find((s) => s.id === save.activePlayerSkin) || E.PLAYER_SKINS[0];
    if (boostTimer > 0) {
      ctx.strokeStyle = "rgba(52, 211, 153, 0.8)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(player.x - camX, player.y - camY, player.r + 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (player.shields > 0) {
      ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(player.x - camX, player.y - camY, player.r + 11, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawHuman(player.x, player.y, player.dirX, player.dirY, player.walkPhase, pSkin, false);
    ctx.restore();

    if (chaser.dashWindup > 0) {
      ctx.strokeStyle = "rgba(244, 63, 94, 0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(chaser.x - camX, chaser.y - camY, chaser.r + 18, 0, Math.PI * 2);
      ctx.stroke();
    }

    const aSkin = E.ANGELINA_SKINS.find((s) => s.id === save.activeAngelinaSkin) || E.ANGELINA_SKINS[0];
    drawHuman(chaser.x, chaser.y, chaser.dirX, chaser.dirY, chaser.walkPhase, aSkin, true);

    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fda4af";
    ctx.fillText("Плетенец", chaser.x - camX, chaser.y - camY - 26);

    if (chaser.phraseTimer > 0 && chaser.phrase) {
      const bx = chaser.x - camX;
      const by = chaser.y - camY - 46;
      const tw = ctx.measureText(chaser.phrase).width + 14;
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.strokeStyle = "rgba(244, 63, 94, 0.65)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx - tw / 2, by - 11, tw, 20, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(chaser.phrase, bx, by + 3);
    }

    for (const s of smokeClouds) {
      const grad = ctx.createRadialGradient(s.x - camX, s.y - camY, 10, s.x - camX, s.y - camY, s.r);
      grad.addColorStop(0, "rgba(203, 213, 225, 0.72)");
      grad.addColorStop(1, "rgba(148, 163, 184, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x - camX, s.y - camY, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const g of seagulls) {
      const gx = g.x - camX;
      const gy = g.y - camY;
      const flap = Math.sin(g.wing) * 6;
      ctx.fillStyle = "rgba(2, 6, 23, 0.22)";
      ctx.beginPath();
      ctx.ellipse(gx + 16, gy + 24, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(gx - 10, gy + flap);
      ctx.quadraticCurveTo(gx - 4, gy - 4, gx, gy);
      ctx.quadraticCurveTo(gx + 4, gy - 4, gx + 10, gy + flap);
      ctx.stroke();
    }

    E.map.drawAtmosphere(ctx, camX, camY, player.x - camX, player.y - camY, dayPhase, weather, rainDrops, leaves, lightningFlash);

    if (save.passives.sense > 0) {
      const cx = chaser.x - camX;
      const cy = chaser.y - camY;
      if (cx < 0 || cx > viewW || cy < 0 || cy > viewH) {
        const a = Math.atan2(chaser.y - player.y, chaser.x - player.x);
        const ax = clamp(viewW / 2 + Math.cos(a) * (viewW / 2 - 28), 26, viewW - 26);
        const ay = clamp(viewH / 2 + Math.sin(a) * (viewH / 2 - 28), 26, viewH - 26);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(a);
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-7, -6);
        ctx.lineTo(-7, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    const gap = dist(player.x, player.y, chaser.x, chaser.y);
    if (state === "playing" && (gap < 230 || chaser.rageTime > 0)) {
      const danger = clamp((230 - gap) / 170, chaser.rageTime > 0 ? 0.25 : 0, 1) * 0.45;
      const grad = ctx.createRadialGradient(viewW / 2, viewH / 2, viewH * 0.3, viewW / 2, viewH / 2, viewW * 0.62);
      grad.addColorStop(0, "rgba(244, 63, 94, 0)");
      grad.addColorStop(1, `rgba(244, 63, 94, ${danger.toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    drawMinimap();
    ctx.restore();
  }

  function renderModes() {
    el.modeGrid.innerHTML = "";
    for (const m of E.MODES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `mode-card${mode === m.id ? " active" : ""}`;
      btn.innerHTML = `<strong>${m.name}</strong><span>${m.desc}</span>`;
      btn.addEventListener("click", () => { mode = m.id; renderModes(); });
      el.modeGrid.appendChild(btn);
    }
  }

  function renderShop() {
    el.shopCoinsVal.textContent = String(save.coins);
    for (const b of el.shopTabs.querySelectorAll(".tab-btn")) {
      b.classList.toggle("active", b.dataset.tab === shopTab);
    }

    if (shopTab === "upgrades" || shopTab === "passives") {
      const list = shopTab === "upgrades" ? E.UPGRADES : E.PASSIVES;
      const store = shopTab === "upgrades" ? save.upgrades : save.passives;
      const grid = document.createElement("div");
      grid.className = "upgrade-grid";
      for (const item of list) {
        const lvl = store[item.id];
        const maxed = lvl >= item.max;
        const cost = maxed ? 0 : item.costs[lvl];
        const dots = Array.from({ length: item.max }, (_, i) => `<span class="level-dot${i < lvl ? " filled" : ""}"></span>`).join("");
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
          <div class="upgrade-top">
            <div class="upgrade-icon">${item.icon}</div>
            <div class="upgrade-meta">
              <div class="upgrade-name">${item.name}</div>
              <div class="upgrade-desc">${item.desc}</div>
            </div>
          </div>
          <div class="upgrade-footer">
            <div class="level-dots">${dots}</div>
            <button class="buy-btn" type="button" data-buy="${shopTab}:${item.id}" ${!maxed && save.coins >= cost ? "" : "disabled"}>
              ${maxed ? "Макс." : `${cost} мон.`}
            </button>
          </div>`;
        grid.appendChild(card);
      }
      el.shopBody.innerHTML = "";
      el.shopBody.appendChild(grid);
    } else if (shopTab === "skins") {
      el.shopBody.innerHTML = `
        <div class="section-title">Скины игрока</div>
        <div class="upgrade-grid" id="pSkinsGrid"></div>
        <div class="section-title">Скины Плетенца</div>
        <div class="upgrade-grid" id="aSkinsGrid"></div>`;
      const pGrid = el.shopBody.querySelector("#pSkinsGrid");
      const aGrid = el.shopBody.querySelector("#aSkinsGrid");
      for (const s of E.PLAYER_SKINS) {
        const owned = save.playerSkins.includes(s.id);
        const active = save.activePlayerSkin === s.id;
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
          <div class="upgrade-top">
            <span class="swatch" style="background:${s.coat}"></span>
            <div class="upgrade-meta"><div class="upgrade-name">${s.name}</div><div class="upgrade-desc">${owned ? "Открыт" : `Цена: ${s.cost} мон.`}</div></div>
          </div>
          <div class="upgrade-footer"><span></span>
            <button class="buy-btn${active ? " equipped" : ""}" type="button" data-skin="player:${s.id}" ${owned || save.coins >= s.cost ? "" : "disabled"}>
              ${active ? "Надет" : owned ? "Выбрать" : `${s.cost} мон.`}
            </button>
          </div>`;
        pGrid.appendChild(card);
      }
      for (const s of E.ANGELINA_SKINS) {
        const owned = save.angelinaSkins.includes(s.id);
        const active = save.activeAngelinaSkin === s.id;
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
          <div class="upgrade-top">
            <span class="swatch" style="background:${s.coat}"></span>
            <div class="upgrade-meta"><div class="upgrade-name">${s.name}</div><div class="upgrade-desc">${owned ? "Открыт" : `Цена: ${s.cost} мон.`}</div></div>
          </div>
          <div class="upgrade-footer"><span></span>
            <button class="buy-btn${active ? " equipped" : ""}" type="button" data-skin="angelina:${s.id}" ${owned || save.coins >= s.cost ? "" : "disabled"}>
              ${active ? "Надет" : owned ? "Выбрать" : `${s.cost} мон.`}
            </button>
          </div>`;
        aGrid.appendChild(card);
      }
    } else if (shopTab === "quests") {
      const stack = document.createElement("div");
      stack.className = "list-stack";
      for (const qs of save.quests) {
        const meta = E.QUEST_POOL.find((q) => q.id === qs.id);
        if (!meta) continue;
        const ready = qs.progress >= meta.target && !qs.claimed;
        const row = document.createElement("div");
        row.className = `list-row${qs.claimed ? " done" : ""}`;
        row.innerHTML = `
          <div><strong>${meta.title}</strong><div class="upgrade-desc">Прогресс: ${qs.progress}/${meta.target}</div></div>
          <button class="buy-btn${qs.claimed ? " equipped" : ""}" type="button" data-claim="${meta.id}" ${ready ? "" : "disabled"}>
            ${qs.claimed ? "Забрано" : `+${meta.reward} мон.`}
          </button>`;
        stack.appendChild(row);
      }
      el.shopBody.innerHTML = "";
      el.shopBody.appendChild(stack);
    } else {
      const lbRows = save.leaderboard.length
        ? save.leaderboard.map((r, i) => `<div class="list-row"><span>#${i + 1} · ${r.mode}</span><strong>${r.score} очк. (${formatTime(r.time)})</strong></div>`).join("")
        : `<div class="list-row"><span>Пока нет забегов</span></div>`;
      const achRows = E.ACHIEVEMENTS.map((a) => {
        const has = save.achievements.includes(a.id);
        return `<div class="list-row${has ? " done" : ""}"><div><strong>${a.name}</strong><div class="upgrade-desc">${a.desc}</div></div><span>${has ? "Открыто" : "Закрыто"}</span></div>`;
      }).join("");
      el.shopBody.innerHTML = `
        <div class="stats-grid">
          <div class="stat-tile"><span class="label">Пробег (м)</span><strong>${Math.floor(save.stats.meters)}</strong></div>
          <div class="stat-tile"><span class="label">Сферы</span><strong>${save.stats.orbs}</strong></div>
          <div class="stat-tile"><span class="label">Побед</span><strong>${save.stats.wins}</strong></div>
        </div>
        <div class="section-title">Топ-5 рекордов</div>
        <div class="list-stack">${lbRows}</div>
        <div class="section-title">Достижения (${save.achievements.length}/${E.ACHIEVEMENTS.length})</div>
        <div class="list-stack">${achRows}</div>`;
    }
  }

  function setupTouch() {
    let activeId = null;
    const resetJoy = () => {
      activeId = null;
      joyVec = { x: 0, y: 0 };
      el.joyKnob.style.transform = "translate(-50%, -50%)";
    };
    const updateJoy = (e) => {
      const rect = el.joyBase.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const d = Math.hypot(dx, dy);
      const maxR = Math.max(24, rect.width * 0.32);
      const nx = d > maxR ? (dx / d) * maxR : dx;
      const ny = d > maxR ? (dy / d) * maxR : dy;
      el.joyKnob.style.transform = `translate(calc(-50% + ${nx.toFixed(1)}px), calc(-50% + ${ny.toFixed(1)}px))`;
      joyVec = { x: nx / maxR, y: ny / maxR };
    };
    el.joyBase.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      activeId = e.pointerId;
      el.joyBase.setPointerCapture(e.pointerId);
      updateJoy(e);
    });
    el.joyBase.addEventListener("pointermove", (e) => {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      updateJoy(e);
    });
    el.joyBase.addEventListener("pointerup", resetJoy);
    el.joyBase.addEventListener("pointercancel", resetJoy);
    el.touchControls.addEventListener("contextmenu", (e) => e.preventDefault());
    el.touchDash.addEventListener("pointerdown", (e) => { e.preventDefault(); triggerDash(); });
    el.touchSmoke.addEventListener("pointerdown", (e) => { e.preventDefault(); triggerSmoke(); });
    el.touchThrow.addEventListener("pointerdown", (e) => { e.preventDefault(); triggerThrow(); });
    el.touchPortal.addEventListener("pointerdown", (e) => { e.preventDefault(); triggerPortal(); });
    el.touchSprint.addEventListener("pointerdown", (e) => { e.preventDefault(); touchSprintHeld = true; });
    el.touchSprint.addEventListener("pointerup", () => { touchSprintHeld = false; });
    el.touchSprint.addEventListener("pointercancel", () => { touchSprintHeld = false; });
    el.touchSprint.addEventListener("pointerleave", () => { touchSprintHeld = false; });
  }

  function setupCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(320, window.innerWidth);
    const h = Math.max(240, window.innerHeight);
    const scale = Math.max(w / WORLD_W, h / WORLD_H, Math.min(w, h) < 600 ? 0.85 : 1);
    viewW = w / scale;
    viewH = h / scale;
    E.VIEW_W = viewW;
    E.VIEW_H = viewH;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  }

  function loop(ts) {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    keys.add(e.code);
    if (e.code === "Space") triggerDash();
    else if (e.code === "KeyE") triggerSmoke();
    else if (e.code === "KeyQ") triggerThrow();
    else if (e.code === "KeyF") triggerPortal();
    else if (e.code === "KeyP" || e.code === "Escape") {
      if (state === "playing") setState("paused");
      else if (state === "paused") { setState("playing"); lastTs = performance.now(); }
      else if (state === "shop") setState(shopReturnState);
    } else if (e.code === "KeyR" && (state === "gameover" || state === "paused")) {
      startGame();
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.code));

  el.shopTabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tab]");
    if (btn) { shopTab = btn.dataset.tab; renderShop(); }
  });

  el.shopBody.addEventListener("click", (e) => {
    const buy = e.target.closest("[data-buy]");
    if (buy) {
      const [kind, id] = buy.dataset.buy.split(":");
      const list = kind === "upgrades" ? E.UPGRADES : E.PASSIVES;
      const store = kind === "upgrades" ? save.upgrades : save.passives;
      const item = list.find((x) => x.id === id);
      const lvl = store[id];
      if (item && lvl < item.max && save.coins >= item.costs[lvl]) {
        save.coins -= item.costs[lvl];
        store[id] = lvl + 1;
        persist();
        E.audio.tone(540, 880, 0.14, "triangle", 0.09);
        updateHud();
        renderShop();
      }
      return;
    }
    const sk = e.target.closest("[data-skin]");
    if (sk) {
      const [who, id] = sk.dataset.skin.split(":");
      const list = who === "player" ? E.PLAYER_SKINS : E.ANGELINA_SKINS;
      const ownedArr = who === "player" ? save.playerSkins : save.angelinaSkins;
      const item = list.find((x) => x.id === id);
      if (!item) return;
      if (!ownedArr.includes(id)) {
        if (save.coins < item.cost) return;
        save.coins -= item.cost;
        ownedArr.push(id);
      }
      if (who === "player") save.activePlayerSkin = id;
      else save.activeAngelinaSkin = id;
      persist();
      E.audio.tone(540, 880, 0.14, "triangle", 0.09);
      renderShop();
      return;
    }
    const cl = e.target.closest("[data-claim]");
    if (cl) {
      const qs = save.quests.find((q) => q.id === cl.dataset.claim);
      const meta = E.QUEST_POOL.find((q) => q.id === cl.dataset.claim);
      if (qs && meta && !qs.claimed && qs.progress >= meta.target) {
        qs.claimed = true;
        save.coins += meta.reward;
        persist();
        E.audio.tone(620, 980, 0.16, "triangle", 0.09);
        updateHud();
        renderShop();
      }
    }
  });

  el.startBtn.addEventListener("click", startGame);
  el.restartBtn.addEventListener("click", startGame);
  el.restartFromPauseBtn.addEventListener("click", startGame);
  el.playFromShopBtn.addEventListener("click", startGame);
  el.resumeBtn.addEventListener("click", () => { setState("playing"); lastTs = performance.now(); });
  el.menuFromPauseBtn.addEventListener("click", () => setState("start"));
  el.menuFromOverBtn.addEventListener("click", () => setState("start"));
  el.closeShopBtn.addEventListener("click", () => setState(shopReturnState));
  el.shopFromStartBtn.addEventListener("click", () => { shopReturnState = "start"; renderShop(); setState("shop"); });
  el.shopFromOverBtn.addEventListener("click", () => { shopReturnState = "gameover"; renderShop(); setState("shop"); });
  el.pauseBtn.addEventListener("click", () => {
    if (state === "playing") setState("paused");
    else if (state === "paused") { setState("playing"); lastTs = performance.now(); }
  });
  el.weatherBtn.addEventListener("click", () => {
    weather = weatherOrder[(weatherOrder.indexOf(weather) + 1) % weatherOrder.length];
    updateHud();
  });
  el.soundBtn.addEventListener("click", () => {
    const next = !E.audio.isEnabled();
    E.audio.setEnabled(next);
    el.soundOnIcon.classList.toggle("hidden", !next);
    el.soundOffIcon.classList.toggle("hidden", next);
  });
  el.touchToggleBtn.addEventListener("click", () => {
    el.touchControls.classList.toggle("hidden");
  });

  if (!document.documentElement.requestFullscreen) {
    el.fullscreenBtn.classList.add("hidden");
  } else {
    el.fullscreenBtn.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => {});
    });
  }

  if (window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window) {
    el.touchControls.classList.remove("hidden");
  }
  window.addEventListener("pointerdown", () => E.audio.ensure(), { once: true });

  setupTouch();
  E.map.build();
  setupCanvas();
  window.addEventListener("resize", setupCanvas);
  renderModes();
  updateHud();
  draw();
  lastTs = performance.now();
  requestAnimationFrame(loop);
})();
