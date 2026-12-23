(() => {
  const E = window.EFA;
  const mapCanvas = document.createElement("canvas");
  const mapCtx = mapCanvas.getContext("2d");

  function seededNoise(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function drawSidewalk(target, yStart, height, rand) {
    const tileW = 36;
    const tileH = 26;
    for (let y = yStart; y < yStart + height; y += tileH) {
      const row = Math.floor((y - yStart) / tileH);
      const shift = (row % 2) * (tileW / 2);
      for (let x = -tileW; x < E.WORLD_W + tileW; x += tileW) {
        const tx = x + shift;
        const base = 74 + Math.floor(rand() * 14);
        const h = Math.min(tileH, yStart + height - y);
        target.fillStyle = `rgb(${base + 4}, ${base + 2}, ${base - 4})`;
        target.fillRect(tx + 1, y + 1, tileW - 2, h - 2);
        target.fillStyle = "rgba(255, 248, 230, 0.05)";
        target.fillRect(tx + 1, y + 1, tileW - 2, 2);
        target.fillStyle = "rgba(15, 23, 42, 0.22)";
        target.fillRect(tx + 1, y + h - 2, tileW - 2, 2);
      }
    }
  }

  function drawCurb(target, y, shadowDir) {
    target.fillStyle = "rgba(2, 6, 23, 0.42)";
    target.fillRect(0, shadowDir > 0 ? y + 6 : y - 8, E.WORLD_W, 8);
    target.fillStyle = "#64748b";
    target.fillRect(0, y, E.WORLD_W, 6);
    target.fillStyle = "rgba(241, 245, 249, 0.22)";
    target.fillRect(0, y + 1, E.WORLD_W, 1.5);
    target.fillStyle = "rgba(15, 23, 42, 0.35)";
    for (let x = 0; x < E.WORLD_W; x += 48) {
      target.fillRect(x, y, 2, 6);
    }
  }

  function drawRoad(target, rand) {
    const roadTop = 340;
    const roadH = 320;
    const asphalt = target.createLinearGradient(0, roadTop, 0, roadTop + roadH);
    asphalt.addColorStop(0, "#1f252e");
    asphalt.addColorStop(0.5, "#262d38");
    asphalt.addColorStop(1, "#1e242d");
    target.fillStyle = asphalt;
    target.fillRect(0, roadTop, E.WORLD_W, roadH);

    for (let i = 0; i < 1800; i++) {
      const rx = rand() * E.WORLD_W;
      const ry = roadTop + rand() * roadH;
      target.fillStyle = rand() > 0.5 ? "rgba(255, 255, 255, 0.04)" : "rgba(0, 0, 0, 0.14)";
      target.fillRect(rx, ry, rand() > 0.75 ? 2 : 1, 1);
    }

    target.fillStyle = "rgba(241, 245, 249, 0.36)";
    target.fillRect(0, 497, E.WORLD_W, 2);
    target.fillRect(0, 502, E.WORLD_W, 2);
    target.fillStyle = "rgba(15, 23, 42, 0.45)";
    target.fillRect(0, 491, E.WORLD_W, 1.5);
    target.fillRect(0, 508, E.WORLD_W, 1.5);

    target.fillStyle = "rgba(241, 245, 249, 0.55)";
    for (let x = 18; x < E.WORLD_W; x += 64) {
      if ((x > 495 && x < 595) || (x > 1210 && x < 1310)) continue;
      target.fillRect(x, 434, 34, 3);
      target.fillRect(x, 566, 34, 3);
    }

    for (const zx of [508, 1222]) {
      for (let y = roadTop + 16; y < roadTop + roadH - 18; y += 26) {
        target.fillStyle = "rgba(241, 245, 249, 0.72)";
        target.fillRect(zx, y, 68, 14);
      }
    }

    drawCurb(target, roadTop - 5, 1);
    drawCurb(target, roadTop + roadH - 1, -1);
  }

  function drawParkGround(target, rand) {
    const grad = target.createLinearGradient(0, 820, 0, E.WORLD_H);
    grad.addColorStop(0, "#1c3324");
    grad.addColorStop(1, "#122318");
    target.fillStyle = grad;
    target.fillRect(0, 820, E.WORLD_W, E.WORLD_H - 820);

    target.fillStyle = "#475569";
    target.fillRect(0, 816, E.WORLD_W, 6);

    for (let i = 0; i < 900; i++) {
      const gx = rand() * E.WORLD_W;
      const gy = 824 + rand() * (E.WORLD_H - 830);
      target.strokeStyle = rand() > 0.5 ? "rgba(52, 101, 66, 0.5)" : "rgba(74, 134, 88, 0.3)";
      target.lineWidth = 1;
      target.beginPath();
      target.moveTo(gx, gy);
      target.lineTo(gx + (rand() - 0.5) * 3, gy - (3 + rand() * 4));
      target.stroke();
    }

    target.fillStyle = "rgba(92, 86, 76, 0.55)";
    target.beginPath();
    target.roundRect(500, 820, 90, 260, 12);
    target.roundRect(1210, 820, 90, 260, 12);
    target.roundRect(500, 920, 800, 56, 12);
    target.fill();
  }

  function drawSignPlate(target, cx, y, text, bg, border, fg, fontSize = 11) {
    target.save();
    target.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const tw = target.measureText(text).width;
    const w = tw + 18;
    const h = fontSize + 10;
    target.fillStyle = bg;
    target.strokeStyle = border;
    target.lineWidth = 1.4;
    target.beginPath();
    target.roundRect(cx - w / 2, y, w, h, 4);
    target.fill();
    target.stroke();
    target.fillStyle = fg;
    target.textAlign = "center";
    target.textBaseline = "middle";
    target.fillText(text, cx, y + h / 2 + 0.5);
    target.restore();
  }

  function drawWall(target, r) {
    target.save();
    target.fillStyle = "rgba(2, 6, 23, 0.45)";
    target.fillRect(r.x + 5, r.y + 6, r.w, r.h);
    target.fillStyle = "#b09265";
    target.strokeStyle = "#5c472a";
    target.lineWidth = 1.5;
    target.fillRect(r.x, r.y, r.w, r.h);
    target.strokeRect(r.x, r.y, r.w, r.h);
    target.restore();
  }

  function drawCollege(target, r, rand) {
    target.save();
    const light = target.createRadialGradient(r.x + r.w / 2, r.y + r.h + 10, 12, r.x + r.w / 2, r.y + r.h + 30, 190);
    light.addColorStop(0, "rgba(253, 224, 140, 0.24)");
    light.addColorStop(1, "rgba(253, 224, 140, 0)");
    target.fillStyle = light;
    target.fillRect(r.x - 40, r.y + r.h, r.w + 80, 110);

    target.fillStyle = "rgba(2, 6, 23, 0.5)";
    target.fillRect(r.x + 8, r.y + r.h, r.w, 12);

    const stone = target.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    stone.addColorStop(0, "#7c674a");
    stone.addColorStop(0.6, "#c8aa78");
    stone.addColorStop(1, "#a98a5b");
    target.fillStyle = stone;
    target.fillRect(r.x, r.y, r.w, r.h);

    for (let i = 0; i < 6; i++) {
      target.fillStyle = rand() > 0.5 ? "rgba(255, 240, 200, 0.08)" : "rgba(62, 44, 24, 0.08)";
      target.fillRect(r.x + i * 56, r.y, 52, r.h - 24);
    }

    target.fillStyle = "#8a6d45";
    target.fillRect(r.x, r.y, r.w, 14);
    target.fillStyle = "#e2c897";
    target.fillRect(r.x, r.y + 14, r.w, 5);

    for (const offset of [34, 86, 254, 306]) {
      const wx = r.x + offset - 13;
      const wy = r.y + 28;
      target.fillStyle = "#4b3822";
      target.beginPath();
      target.roundRect(wx - 2, wy - 2, 30, 34, 4);
      target.fill();
      target.fillStyle = "#f5d08a";
      target.globalAlpha = 0.72;
      target.beginPath();
      target.roundRect(wx, wy, 26, 30, 3);
      target.fill();
      target.globalAlpha = 1;
    }

    target.fillStyle = "#6c5639";
    target.fillRect(r.x + 126, r.y + 28, 88, 64);
    target.fillStyle = "#3f2e1d";
    target.beginPath();
    target.roundRect(r.x + 146, r.y + 42, 48, 50, [8, 8, 0, 0]);
    target.fill();

    for (const lx of [r.x + 139, r.x + 201]) {
      target.fillStyle = "#d97706";
      target.beginPath();
      target.arc(lx, r.y + 52, 3.2, 0, Math.PI * 2);
      target.fill();
      target.fillStyle = "#fef3c7";
      target.beginPath();
      target.arc(lx, r.y + 52, 1.5, 0, Math.PI * 2);
      target.fill();
    }

    const bx = r.x + 226;
    const by = r.y + 58;
    target.strokeStyle = "#f8fafc";
    target.lineWidth = 4;
    target.beginPath();
    target.arc(bx, by, 7, 0, Math.PI * 2);
    target.stroke();
    target.strokeStyle = "#ea580c";
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI / 2) - 0.28;
      target.beginPath();
      target.arc(bx, by, 7, a0, a0 + 0.56);
      target.stroke();
    }

    const drawChainSide = (x0, x1) => {
      const posts = [x0, (x0 + x1) / 2, x1];
      target.strokeStyle = "#1e293b";
      target.lineWidth = 2.4;
      for (let i = 0; i < posts.length - 1; i++) {
        target.beginPath();
        target.moveTo(posts[i], r.y + r.h + 4);
        target.quadraticCurveTo((posts[i] + posts[i + 1]) / 2, r.y + r.h + 10, posts[i + 1], r.y + r.h + 4);
        target.stroke();
      }
      for (const px of posts) {
        target.fillStyle = "#0f172a";
        target.beginPath();
        target.arc(px, r.y + r.h + 4, 4.2, 0, Math.PI * 2);
        target.fill();
      }
    };
    drawChainSide(r.x + 16, r.x + 108);
    drawChainSide(r.x + 232, r.x + 324);

    const rx = r.x + r.w / 2;
    const ry = r.y + r.h + 62;
    target.save();
    target.translate(rx, ry);
    target.fillStyle = "rgba(15, 23, 42, 0.25)";
    target.beginPath();
    target.arc(0, 0, 28, 0, Math.PI * 2);
    target.fill();
    target.strokeStyle = "rgba(226, 200, 151, 0.48)";
    target.lineWidth = 1.4;
    target.stroke();
    for (let i = 0; i < 8; i++) {
      target.save();
      target.rotate((i * Math.PI) / 4);
      const longRay = i % 2 === 0;
      const len = longRay ? 20 : 13;
      const half = longRay ? 4.2 : 2.6;
      target.fillStyle = longRay ? "rgba(226, 200, 151, 0.65)" : "rgba(148, 163, 184, 0.45)";
      target.beginPath();
      target.moveTo(0, -len);
      target.lineTo(half, 0);
      target.lineTo(0, 0);
      target.closePath();
      target.fill();
      target.fillStyle = longRay ? "rgba(30, 58, 95, 0.72)" : "rgba(30, 41, 59, 0.55)";
      target.beginPath();
      target.moveTo(0, -len);
      target.lineTo(-half, 0);
      target.lineTo(0, 0);
      target.closePath();
      target.fill();
      target.restore();
    }
    target.font = "700 8px system-ui, sans-serif";
    target.fillStyle = "rgba(226, 200, 151, 0.8)";
    target.textAlign = "center";
    target.textBaseline = "middle";
    target.fillText("С", 0, -24.5);
    target.fillText("Ю", 0, 24.5);
    target.fillText("З", -24.5, 0);
    target.fillText("В", 24.5, 0);
    target.restore();

    target.save();
    target.translate(r.x + r.w / 2, r.y + 8);
    target.strokeStyle = "#fde047";
    target.lineWidth = 1.4;
    target.beginPath();
    target.arc(0, -4, 2, 0, Math.PI * 2);
    target.moveTo(0, -2);
    target.lineTo(0, 5);
    target.moveTo(-3.5, 0);
    target.lineTo(3.5, 0);
    target.moveTo(-4.5, 2.5);
    target.quadraticCurveTo(0, 7, 4.5, 2.5);
    target.stroke();
    target.restore();

    drawSignPlate(target, r.x + r.w / 2, r.y + 18, "МОРЕХОДНЫЙ КОЛЛЕДЖ МАРИНЕСКО", "#1e3a5f", "#e2c897", "#f8fafc", 10);
    target.restore();
  }

  function drawBroccoli(target, r) {
    target.save();
    const glow = target.createRadialGradient(r.x + r.w / 2, r.y + r.h + 10, 10, r.x + r.w / 2, r.y + r.h + 30, 150);
    glow.addColorStop(0, "rgba(134, 239, 172, 0.24)");
    glow.addColorStop(1, "rgba(134, 239, 172, 0)");
    target.fillStyle = glow;
    target.fillRect(r.x - 30, r.y + r.h, r.w + 60, 96);

    target.fillStyle = "rgba(2, 6, 23, 0.48)";
    target.fillRect(r.x + 7, r.y + r.h, r.w, 12);
    target.fillStyle = "#2d3b32";
    target.fillRect(r.x, r.y, r.w, r.h);
    target.fillStyle = "#f1f5f9";
    target.fillRect(r.x, r.y + 14, r.w, 36);

    for (let x = r.x; x < r.x + r.w; x += 16) {
      const idx = Math.floor((x - r.x) / 16);
      target.fillStyle = idx % 2 === 0 ? "#16a34a" : "#ecfdf5";
      target.fillRect(x, r.y + 48, Math.min(16, r.x + r.w - x), 18);
    }

    target.fillStyle = "#fde68a";
    target.globalAlpha = 0.62;
    target.fillRect(r.x + 16, r.y + 68, 74, 18);
    target.fillRect(r.x + 160, r.y + 68, 74, 18);
    target.globalAlpha = 1;
    target.fillStyle = "#14532d";
    target.fillRect(r.x + 106, r.y + 68, 38, 24);

    for (const cr of [
      { x: r.x + 18, c: "#22c55e" },
      { x: r.x + 42, c: "#84cc16" },
      { x: r.x + 66, c: "#f97316" },
      { x: r.x + 166, c: "#ef4444" },
      { x: r.x + 190, c: "#22c55e" },
      { x: r.x + 214, c: "#eab308" }
    ]) {
      target.fillStyle = "#784623";
      target.fillRect(cr.x, r.y + r.h - 14, 18, 12);
      target.fillStyle = cr.c;
      target.beginPath();
      target.arc(cr.x + 6, r.y + r.h - 8, 4, 0, Math.PI * 2);
      target.arc(cr.x + 12, r.y + r.h - 7, 3.8, 0, Math.PI * 2);
      target.fill();
    }

    drawSignPlate(target, r.x + r.w / 2, r.y + 20, "БРОККОЛИ", "#14532d", "#86efac", "#f0fdf4", 12);
    target.restore();
  }

  function drawKomuna(target, r) {
    target.save();
    const glow = target.createRadialGradient(r.x + r.w / 2, r.y + r.h + 12, 14, r.x + r.w / 2, r.y + r.h + 36, 185);
    glow.addColorStop(0, "rgba(251, 146, 60, 0.3)");
    glow.addColorStop(1, "rgba(251, 146, 60, 0)");
    target.fillStyle = glow;
    target.fillRect(r.x - 40, r.y + r.h, r.w + 80, 110);

    target.fillStyle = "rgba(2, 6, 23, 0.52)";
    target.fillRect(r.x + 8, r.y + r.h, r.w, 12);
    target.fillStyle = "#18181b";
    target.fillRect(r.x, r.y, r.w, r.h);

    for (let x = r.x + 8; x < r.x + r.w - 8; x += 12) {
      target.fillStyle = "#3f2718";
      target.fillRect(x, r.y + 12, 9, 48);
    }

    for (const wx of [r.x + 20, r.x + 114, r.x + 208]) {
      target.fillStyle = "#fb923c";
      target.globalAlpha = 0.72;
      target.fillRect(wx, r.y + 66, 70, 20);
      target.globalAlpha = 1;
    }

    for (const tx of [r.x + 42, r.x + 252]) {
      target.fillStyle = "#92400e";
      target.strokeStyle = "#451a03";
      target.lineWidth = 1.4;
      target.beginPath();
      target.arc(tx, r.y + r.h + 18, 11, 0, Math.PI * 2);
      target.fill();
      target.stroke();
    }

    drawSignPlate(target, r.x + r.w / 2, r.y + 20, "КОМУНА", "#18181b", "#f59e0b", "#fef3c7", 13);
    target.restore();
  }

  function drawHouse(target, r) {
    target.save();
    target.fillStyle = "rgba(2, 6, 23, 0.48)";
    target.fillRect(r.x + 8, r.y + r.h, r.w, 12);
    target.fillStyle = "#8c7258";
    target.fillRect(r.x, r.y, r.w, r.h);
    target.fillStyle = "#6c5540";
    target.fillRect(r.x, r.y, r.w, 16);
    for (let x = r.x + 26; x < r.x + r.w - 30; x += 62) {
      target.fillStyle = "#3f2e1d";
      target.fillRect(x, r.y + 28, 32, 38);
      target.fillStyle = "#f5d08a";
      target.globalAlpha = 0.45;
      target.fillRect(x + 3, r.y + 31, 26, 32);
      target.globalAlpha = 1;
    }
    drawSignPlate(target, r.x + r.w / 2, r.y + 18, "УЛ. КАНАТНАЯ", "#334155", "#cbd5e1", "#f8fafc", 10);
    target.restore();
  }

  function drawCar(target, r) {
    target.save();
    target.fillStyle = "rgba(2, 6, 23, 0.56)";
    target.beginPath();
    target.roundRect(r.x + 6, r.y + 8, r.w, r.h, 12);
    target.fill();
    target.fillStyle = "#0f172a";
    target.beginPath();
    target.roundRect(r.x, r.y, r.w, r.h, 11);
    target.fill();
    const body = target.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    body.addColorStop(0, r.color || "#64748b");
    body.addColorStop(1, "#1e293b");
    target.fillStyle = body;
    target.beginPath();
    target.roundRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 9);
    target.fill();
    target.fillStyle = "#0f172a";
    target.beginPath();
    target.roundRect(r.x + 22, r.y + 6, r.w - 46, r.h - 12, 6);
    target.fill();
    target.fillStyle = "rgba(186, 230, 253, 0.25)";
    target.fillRect(r.x + 24, r.y + 7, 14, r.h - 14);
    target.fillRect(r.x + r.w - 38, r.y + 7, 12, r.h - 14);
    target.fillStyle = "#fef08a";
    target.fillRect(r.x + r.w - 5, r.y + 6, 4, 9);
    target.fillRect(r.x + r.w - 5, r.y + r.h - 15, 4, 9);
    target.fillStyle = "#ef4444";
    target.fillRect(r.x + 1, r.y + 6, 4, 9);
    target.fillRect(r.x + 1, r.y + r.h - 15, 4, 9);
    target.restore();
  }

  function drawAnchorMonument(target, r) {
    target.save();
    target.fillStyle = "rgba(2, 6, 23, 0.52)";
    target.beginPath();
    target.roundRect(r.x + 7, r.y + 9, r.w, r.h, 9);
    target.fill();
    target.fillStyle = "#475569";
    target.strokeStyle = "#0f172a";
    target.lineWidth = 1.6;
    target.beginPath();
    target.roundRect(r.x, r.y, r.w, r.h, 8);
    target.fill();
    target.stroke();
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    target.translate(cx, cy);
    target.strokeStyle = "#0f172a";
    target.lineWidth = 5;
    target.lineCap = "round";
    target.beginPath();
    target.arc(-28, 0, 5, 0, Math.PI * 2);
    target.moveTo(-23, 0);
    target.lineTo(18, 0);
    target.moveTo(-14, -12);
    target.lineTo(-14, 12);
    target.moveTo(6, -14);
    target.quadraticCurveTo(25, 0, 6, 14);
    target.stroke();
    target.strokeStyle = "#94a3b8";
    target.lineWidth = 1.4;
    target.stroke();
    target.restore();
  }

  function drawPlanter(target, r, rand) {
    target.save();
    target.fillStyle = "rgba(2, 6, 23, 0.5)";
    target.beginPath();
    target.roundRect(r.x + 7, r.y + 9, r.w, r.h, 8);
    target.fill();
    target.fillStyle = "#64748b";
    target.beginPath();
    target.roundRect(r.x, r.y, r.w, r.h, 7);
    target.fill();
    target.fillStyle = "#2b1f18";
    target.beginPath();
    target.roundRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10, 5);
    target.fill();
    for (let i = 0; i < 6; i++) {
      const cx = r.x + 16 + rand() * (r.w - 32);
      const cy = r.y + 14 + rand() * (r.h - 28);
      const rad = 11 + rand() * 7;
      target.fillStyle = rand() > 0.45 ? "#166534" : "#14532d";
      target.beginPath();
      target.arc(cx, cy, rad, 0, Math.PI * 2);
      target.fill();
    }
    target.restore();
  }

  function drawBench(target, r) {
    target.save();
    target.fillStyle = "rgba(2, 6, 23, 0.48)";
    target.beginPath();
    target.roundRect(r.x + 6, r.y + 8, r.w, r.h, 6);
    target.fill();
    target.fillStyle = "#1f2937";
    target.beginPath();
    target.roundRect(r.x, r.y, r.w, r.h, 5);
    target.fill();
    for (let i = 0; i < 4; i++) {
      target.fillStyle = i % 2 === 0 ? "#85522d" : "#784623";
      target.fillRect(r.x + 4, r.y + 4 + i * 7, r.w - 8, 5);
    }
    target.restore();
  }

  function build() {
    mapCanvas.width = E.WORLD_W;
    mapCanvas.height = E.WORLD_H;
    const rand = seededNoise(20261223);

    mapCtx.fillStyle = "#383a36";
    mapCtx.fillRect(0, 0, E.WORLD_W, E.WORLD_H);

    drawSidewalk(mapCtx, 0, 340, rand);
    drawSidewalk(mapCtx, 660, 160, rand);
    drawParkGround(mapCtx, rand);
    drawRoad(mapCtx, rand);

    mapCtx.fillStyle = "rgba(180, 150, 100, 0.14)";
    mapCtx.fillRect(E.COURTYARD_RECT.x, E.COURTYARD_RECT.y, E.COURTYARD_RECT.w, E.COURTYARD_RECT.h);
    drawSignPlate(mapCtx, 182, 206, "ОДЕССКИЙ ДВОРИК", "#334155", "#e2c897", "#f8fafc", 9);

    for (const p of E.PUDDLES) {
      mapCtx.save();
      mapCtx.fillStyle = "rgba(56, 189, 248, 0.22)";
      mapCtx.strokeStyle = "rgba(186, 230, 253, 0.32)";
      mapCtx.lineWidth = 1.5;
      mapCtx.beginPath();
      mapCtx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      mapCtx.fill();
      mapCtx.stroke();
      mapCtx.restore();
    }

    for (const h of E.HIDE_ZONES) {
      mapCtx.save();
      mapCtx.fillStyle = "rgba(22, 101, 52, 0.55)";
      mapCtx.strokeStyle = "rgba(52, 211, 153, 0.45)";
      mapCtx.lineWidth = 1.5;
      mapCtx.setLineDash([5, 4]);
      mapCtx.beginPath();
      mapCtx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
      mapCtx.fill();
      mapCtx.stroke();
      mapCtx.setLineDash([]);
      mapCtx.restore();
    }

    for (const lamp of E.LAMPS) {
      const glow = mapCtx.createRadialGradient(lamp.x, lamp.y, 10, lamp.x, lamp.y, 175);
      glow.addColorStop(0, "rgba(251, 191, 36, 0.22)");
      glow.addColorStop(1, "rgba(245, 158, 11, 0)");
      mapCtx.fillStyle = glow;
      mapCtx.beginPath();
      mapCtx.arc(lamp.x, lamp.y, 175, 0, Math.PI * 2);
      mapCtx.fill();
    }

    for (const r of E.OBSTACLES) {
      if (r.type === "wall") drawWall(mapCtx, r);
      else if (r.type === "college") drawCollege(mapCtx, r, rand);
      else if (r.type === "broccoli") drawBroccoli(mapCtx, r);
      else if (r.type === "komuna") drawKomuna(mapCtx, r);
      else if (r.type === "house") drawHouse(mapCtx, r);
      else if (r.type === "car") drawCar(mapCtx, r);
      else if (r.type === "anchor") drawAnchorMonument(mapCtx, r);
      else if (r.type === "planter") drawPlanter(mapCtx, r, rand);
      else if (r.type === "bench") drawBench(mapCtx, r);
    }

    mapCtx.strokeStyle = "rgba(15, 23, 42, 0.65)";
    mapCtx.lineWidth = 8;
    mapCtx.strokeRect(4, 4, E.WORLD_W - 8, E.WORLD_H - 8);
  }

  function drawWorld(ctx, camX, camY, pulsePhase) {
    ctx.drawImage(mapCanvas, -camX, -camY);

    for (const fx of [496, 584]) {
      const fy = 198;
      const sx = fx - camX;
      const sy = fy - camY;
      const wave = Math.sin(pulsePhase * 1.4 + fx * 0.05) * 3.5;
      ctx.save();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 10, sy - 3 + wave, sx + 20, sy + 1 - wave * 0.6);
      ctx.lineTo(sx + 20, sy + 11 - wave * 0.6);
      ctx.quadraticCurveTo(sx + 10, sy + 7 + wave, sx, sy + 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#1d4ed8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + 1, sy + 1);
      ctx.lineTo(sx + 19, sy + 10 - wave * 0.5);
      ctx.moveTo(sx + 1, sy + 9);
      ctx.lineTo(sx + 19, sy + 2 - wave * 0.5);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of E.PORTALS) {
      const sx = p.x - camX;
      const sy = p.y - camY;
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, 14 + Math.sin(pulsePhase * 1.6) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "600 10px system-ui, sans-serif";
      ctx.fillStyle = "#bae6fd";
      ctx.textAlign = "center";
      ctx.fillText("[F] Дверь", sx, sy + 24);
      ctx.restore();
    }
  }

  function drawAtmosphere(ctx, camX, camY, playerScreenX, playerScreenY, dayPhase, weather, rainDrops, leaves, lightningFlash) {
    for (const lamp of E.LAMPS) {
      const sx = lamp.x - camX;
      const sy = lamp.y - camY;
      if (sx < -40 || sx > E.VIEW_W + 40 || sy < -40 || sy > E.VIEW_H + 40) continue;
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      const halo = ctx.createRadialGradient(sx, sy, 2, sx, sy, 24);
      halo.addColorStop(0, "rgba(254, 243, 199, 0.9)");
      halo.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sy, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    const cycle = dayPhase % 1;
    let tint = "rgba(15, 23, 42, 0.14)";
    if (cycle < 0.25) tint = "rgba(234, 88, 12, 0.12)";
    else if (cycle < 0.5) tint = "rgba(15, 23, 42, 0.18)";
    else if (cycle < 0.75) tint = "rgba(2, 6, 23, 0.36)";
    else tint = "rgba(56, 189, 248, 0.08)";
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, E.VIEW_W, E.VIEW_H);

    if (weather === "rain") {
      ctx.strokeStyle = "rgba(186, 230, 253, 0.38)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (const r of rainDrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 4, r.y + 12);
      }
      ctx.stroke();
      if (lightningFlash > 0) {
        ctx.fillStyle = `rgba(241, 245, 249, ${(lightningFlash * 0.45).toFixed(3)})`;
        ctx.fillRect(0, 0, E.VIEW_W, E.VIEW_H);
      }
    } else if (weather === "wind") {
      for (const l of leaves) {
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.rot);
        ctx.fillStyle = l.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (weather === "fog") {
      const fog = ctx.createRadialGradient(playerScreenX, playerScreenY, 85, playerScreenX, playerScreenY, 270);
      fog.addColorStop(0, "rgba(148, 163, 184, 0)");
      fog.addColorStop(0.65, "rgba(15, 23, 42, 0.72)");
      fog.addColorStop(1, "rgba(15, 23, 42, 0.94)");
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, E.VIEW_W, E.VIEW_H);
    }
  }

  window.EFA.map = {
    build,
    drawWorld,
    drawAtmosphere
  };
})();
