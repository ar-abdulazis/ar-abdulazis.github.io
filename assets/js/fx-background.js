/* ============================================================
   fx-background.js — Aquascape Terminal
   Karakter: Binary Reveal + ASCII Shimmer + Pixel Dissolve
   Mode: dark / light / system (ikut data-theme + CSS vars)
   Isi:
   - Ikan: pixel dissolve + spesies ASCII <o)))>< (kepala kiri, ekor kanan)
   - Rumput biner + shimmer ASCII (~ / \ |)
   - Batu: pixel dissolve
   - Karang: cabang biner + pixel dissolve
   - Pohon lapuk: binary reveal (0/1)
   - Gelembung: ring + glyph biner
   - Riak air: ASCII shimmer (~ ≈ - _)
   - Pakan:
       • Klik kanan → langsung keluar, tanpa jeda
       • Mouse diam 3 menit → otomatis keluar di posisi kursor terakhir
       • Gerak mouse & klik kiri → tidak mengeluarkan pakan
   ============================================================ */

(function () {
  "use strict";

  const canvas = document.getElementById("fx-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // ---------- Dimensi & DPR ----------
  let W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildScene();
  }

  // ---------- Palet dari CSS variables ----------
  function readVar(name, fallback) {
    const v = getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim();
    return v || fallback;
  }

  let palette = {};
  let isLight = false;

  function refreshPalette() {
    const theme = document.documentElement.getAttribute("data-theme") || "dark";
    if (theme === "system") {
      isLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    } else {
      isLight = theme === "light";
    }

    palette = {
      bg: readVar("--bg", "#0d1117"),
      accent: readVar("--accent", "#58a6ff"),
      accent2: readVar("--accent-2", "#3fb950"),
      text: readVar("--text", "#e6edf3"),
      muted: readVar("--text-muted", "#8d96a0"),
      fx: readVar("--fx-color", "#3fb950"),
      fxBright: readVar("--fx-bright", "#7ee787"),
      fxAscii: readVar("--fx-ascii", "#58a6ff"),
      fxPixel: readVar("--fx-pixel", "#3fb950"),
    };
  }

  // ---------- Utilitas ----------
  const rand = (min, max) => min + Math.random() * (max - min);
  const randInt = (min, max) => Math.floor(rand(min, max + 1));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

  function hexToRgba(color, alpha) {
    if (!color) return `rgba(255,255,255,${alpha})`;
    if (color.startsWith("rgb")) {
      const parts = color.match(/[\d.]+/g) || [];
      return `rgba(${parts[0] || 0},${parts[1] || 0},${parts[2] || 0},${alpha})`;
    }
    if (color.startsWith("#")) {
      let c = color.slice(1);
      if (c.length === 3) c = c.split("").map((x) => x + x).join("");
      const r = parseInt(c.slice(0, 2), 16);
      const g = parseInt(c.slice(2, 4), 16);
      const b = parseInt(c.slice(4, 6), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    }
    return `rgba(255,255,255,${alpha})`;
  }

  // ---------- Data scene ----------
  let fish = [];
  let bubbles = [];
  let grass = [];
  let rocks = [];
  let corals = [];
  let logs = [];
  let pellets = [];
  let ripples = [];
  let sparks = [];
  let shimmer = [];

  let lastPointer = { x: 0, y: 0, t: 0, has: false };
  let pointerActive = false;

  const FISH_BASE = 20;
  const BUBBLE_MAX = 36;
  const GRASS_COUNT = 28;
  const ROCK_COUNT = 9;
  const CORAL_COUNT = 7;
  const LOG_COUNT = 3;
  const PELLET_MAX = 60;   // dinaikkan agar klik kanan berulang tidak langsung mentok
  const SPARK_MAX = 80;
  const RIPPLE_COUNT = 10;
  const SHIMMER_COUNT = 70;

  // Interval pakan otomatis saat mouse diam (3 menit)
  const IDLE_FEED_INTERVAL = 3 * 60 * 1000; // 180000 ms

  const fishColors = [
    "#58a6ff",
    "#3fb950",
    "#79c0ff",
    "#a5d6ff",
    "#f0883e",
    "#d2a8ff",
    "#7ee787",
    "#ffa657",
    "#56d4dd",
    "#f778ba",
  ];

  function k() {
    return isLight ? 1.55 : 1.0;
  }

  // ---------- Factory ----------
  function makeFish() {
    const depth = Math.random();
    const size = rand(12, 24) * (1 - depth * 0.5);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const kind = Math.random() < 0.22 ? 3 : randInt(0, 2);

    return {
      x: rand(0, W),
      y: rand(H * 0.18, H * 0.86),
      vx: dir * rand(22, 48) * (1 - depth * 0.35),
      vy: rand(-6, 6),
      size,
      dir,
      kind,
      color: fishColors[randInt(0, fishColors.length - 1)],
      phase: rand(0, Math.PI * 2),
      tailSpeed: rand(5, 9),
      depth,
      target: null,
      eatCooldown: 0,
      wobble: rand(0, Math.PI * 2),
      pxPhase: rand(0, Math.PI * 2),
      asciiBlink: rand(0, 2),
    };
  }

  function makeBubble(x, y) {
    return {
      x: x ?? rand(0, W),
      y: y ?? H + rand(0, 40),
      r: rand(1.6, 4.6),
      vy: rand(12, 36),
      drift: rand(-8, 8),
      phase: rand(0, Math.PI * 2),
      glyph: Math.random() < 0.5 ? "0" : "1",
      alpha: rand(0.3, 0.7),
    };
  }

  function makeGrassRibbon() {
    const baseX = rand(0, W);
    const blades = randInt(1, 2);
    const out = [];
    for (let i = 0; i < blades; i++) {
      const cells = randInt(6, 13);
      out.push({
        x: baseX + rand(-8, 8),
        cells,
        cellSize: rand(7, 12),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.7, 1.5),
        lean: rand(-0.18, 0.18),
        shimmerPhase: rand(0, Math.PI * 2),
        hasShimmer: Math.random() < 0.55,
      });
    }
    return out;
  }

  function makeRock() {
    const cell = rand(8, 14);
    const cols = randInt(3, 7);
    const rows = randInt(2, 4);
    const mask = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const edge = r === 0 ? Math.random() < 0.45 : Math.random() < 0.85;
        if (edge) mask.push({ r, c });
      }
    }
    return {
      baseX: rand(0, W),
      baseY: H - rand(0, 4),
      cell,
      mask,
      cols,
      rows,
      phase: rand(0, Math.PI * 2),
      dissolvePhase: rand(0, Math.PI * 2),
    };
  }

  function makeCoral() {
    const branches = randInt(3, 6);
    const out = [];
    for (let i = 0; i < branches; i++) {
      out.push({
        angle: rand(-Math.PI * 0.85, -Math.PI * 0.15),
        len: rand(24, 68),
        width: rand(2.5, 5),
        phase: rand(0, Math.PI * 2),
        color: Math.random() < 0.5 ? palette.accent : palette.accent2,
        bitPhase: rand(0, Math.PI * 2),
      });
    }
    return {
      x: rand(0, W),
      baseY: H - rand(0, 4),
      branches: out,
    };
  }

  function makeLog() {
    const len = rand(90, 200);
    const angle = rand(-0.55, 0.55);
    const bits = [];
    const n = Math.ceil(len / 12);
    for (let i = 0; i < n; i++) {
      bits.push({
        t: i / n,
        bit: Math.random() < 0.5 ? "0" : "1",
        phase: rand(0, Math.PI * 2),
      });
    }
    const branches = randInt(1, 3);
    const br = [];
    for (let i = 0; i < branches; i++) {
      br.push({
        at: rand(0.25, 0.8),
        angle: rand(-Math.PI * 0.9, -Math.PI * 0.3),
        len: rand(20, 55),
        phase: rand(0, Math.PI * 2),
      });
    }
    return {
      x: rand(0, W * 0.85),
      baseY: H - rand(0, 4),
      len,
      angle,
      bits,
      branches: br,
      dissolvePhase: rand(0, Math.PI * 2),
    };
  }

  function makeRipple() {
    return {
      x: rand(0, W),
      y: rand(0, H * 0.32),
      len: rand(40, 110),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.5, 1.2),
      alpha: rand(0.06, 0.12),
    };
  }

  function makeShimmer() {
    return {
      x: rand(0, W),
      y: rand(H * 0.08, H * 0.9),
      char: ["0", "1", "|", "/", "\\", "~", "≈", "<", ">"][randInt(0, 8)],
      phase: rand(0, Math.PI * 2),
      speed: rand(0.8, 2.4),
      size: rand(9, 13),
      alpha: rand(0.16, 0.45),
    };
  }

  function buildScene() {
    refreshPalette();

    fish = [];
    const count = clamp(
      Math.round(FISH_BASE * (W / 1280)),
      10,
      FISH_BASE
    );
    for (let i = 0; i < count; i++) fish.push(makeFish());

    bubbles = [];
    for (let i = 0; i < BUBBLE_MAX; i++) bubbles.push(makeBubble());

    grass = [];
    for (let i = 0; i < GRASS_COUNT; i++) grass.push(...makeGrassRibbon());

    rocks = [];
    for (let i = 0; i < ROCK_COUNT; i++) rocks.push(makeRock());

    corals = [];
    for (let i = 0; i < CORAL_COUNT; i++) corals.push(makeCoral());

    logs = [];
    for (let i = 0; i < LOG_COUNT; i++) logs.push(makeLog());

    pellets = [];
    sparks = [];

    ripples = [];
    for (let i = 0; i < RIPPLE_COUNT; i++) ripples.push(makeRipple());

    shimmer = [];
    for (let i = 0; i < SHIMMER_COUNT; i++) shimmer.push(makeShimmer());
  }

  // ---------- Pakan ----------
  function spawnPellets(x, y, countBoost) {
    if (pellets.length >= PELLET_MAX) return;
    const n = countBoost ?? randInt(3, 6);
    for (let i = 0; i < n; i++) {
      if (pellets.length >= PELLET_MAX) break;
      pellets.push({
        x: x + rand(-18, 18),
        y: y + rand(-14, 14),
        vx: rand(-10, 10),
        vy: rand(8, 22),
        r: rand(1.6, 2.8),
        glyph: Math.random() < 0.5 ? "0" : "1",
        life: rand(6, 10),
        alpha: 1,
      });
    }
  }

  function spawnSpark(x, y, color) {
    if (sparks.length >= SPARK_MAX) return;
    const n = randInt(5, 10);
    for (let i = 0; i < n; i++) {
      sparks.push({
        x,
        y,
        vx: rand(-45, 45),
        vy: rand(-45, 45),
        life: rand(0.4, 0.95),
        glyph: Math.random() < 0.5 ? "0" : "1",
        color,
      });
    }
  }

  // ---------- Interaksi ----------
  // 1) Gerak mouse: hanya mencatat posisi & waktu, TIDAK spawn pakan.
  function onPointerMove(e) {
    pointerActive = true;
    lastPointer.x = e.clientX;
    lastPointer.y = e.clientY;
    lastPointer.t = performance.now();
    lastPointer.has = true;
  }

  // 2) Klik kanan: langsung spawn pakan, tanpa jeda.
  function onContextMenu(e) {
    e.preventDefault(); // cegah menu konteks browser
    pointerActive = true;
    lastPointer.x = e.clientX;
    lastPointer.y = e.clientY;
    lastPointer.t = performance.now();
    lastPointer.has = true;

    spawnPellets(e.clientX, e.clientY, randInt(4, 8));
  }

  // 3) Klik kiri & sentuhan: tidak spawn pakan (hanya catat posisi).
  function onPointerDown(e) {
    pointerActive = true;
    lastPointer.x = e.clientX;
    lastPointer.y = e.clientY;
    lastPointer.t = performance.now();
    lastPointer.has = true;
  }

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("contextmenu", onContextMenu, { passive: false });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("touchstart", onPointerDown, { passive: true });

  // ---------- Gambar: latar air ----------
  function drawWater() {
    const top = hexToRgba(palette.accent, isLight ? 0.10 : 0.06);
    const mid = hexToRgba(palette.accent2, isLight ? 0.06 : 0.03);
    const bot = hexToRgba(palette.accent, isLight ? 0.08 : 0.05);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, top);
    g.addColorStop(0.5, mid);
    g.addColorStop(1, bot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // ---------- Gambar: riak air ASCII shimmer ----------
  function drawRipples(t) {
    ctx.save();
    ctx.textBaseline = "middle";
    ctx.font = "600 11px ui-monospace, Menlo, Consolas, monospace";
    ctx.globalAlpha = isLight ? 0.55 : 0.45;
    for (const r of ripples) {
      const x = r.x + Math.sin(t * r.speed + r.phase) * 14;
      const y = r.y + Math.cos(t * r.speed * 0.7 + r.phase) * 4;
      const glyph = Math.sin(t * r.speed * 1.3 + r.phase) > 0 ? "~" : "≈";
      const repeat = Math.max(2, Math.floor(r.len / 10));
      ctx.fillStyle = hexToRgba(palette.fxAscii, r.alpha * k());
      ctx.fillText(glyph.repeat(repeat), x, y);
    }
    ctx.restore();
  }

  // ---------- Gambar: ASCII shimmer ambient ----------
  function drawShimmer(t) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const s of shimmer) {
      const flick = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      if (flick < 0.45) continue;
      const alpha = clamp(s.alpha * flick * k(), 0, 0.6);
      ctx.font = `700 ${Math.round(s.size)}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.fillStyle = hexToRgba(palette.fxAscii, alpha);
      ctx.fillText(s.char, s.x, s.y);
    }
    ctx.restore();
  }

  // ---------- Gambar: rumput biner + shimmer ----------
  function drawGrass(t) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const g of grass) {
      const cell = g.cellSize;
      for (let i = 0; i < g.cells; i++) {
        const sway =
          Math.sin(t * g.speed + g.phase + i * 0.35) * 0.6 +
          g.lean * i * 0.8;
        const x = g.x + sway * cell * i * 0.5;
        const y = H - cell * (i + 0.6);
        const shimmerT = 0.5 + 0.5 * Math.sin(t * 2 + g.shimmerPhase + i * 0.7);
        const glyph =
          (i + Math.floor(t * 1.5 + g.phase)) % 2 === 0 ? "0" : "1";
        ctx.font = `700 ${cell * 1.2}px ui-monospace, Menlo, Consolas, monospace`;
        ctx.fillStyle = hexToRgba(
          shimmerT > 0.72 ? palette.fxBright : palette.accent2,
          (0.4 + shimmerT * 0.45) * k()
        );
        ctx.fillText(glyph, x, y);
      }
      if (g.hasShimmer) {
        const topIdx = g.cells - 1;
        const sway =
          Math.sin(t * g.speed + g.phase + topIdx * 0.35) * 0.6 +
          g.lean * topIdx * 0.8;
        const sx = g.x + sway * cell * topIdx * 0.5;
        const sy = H - cell * (topIdx + 1.4);
        const flick = 0.5 + 0.5 * Math.sin(t * 3 + g.shimmerPhase);
        if (flick > 0.55) {
          const ch = sway > 0 ? "/" : "\\";
          ctx.font = `700 ${Math.round(cell * 1.1)}px ui-monospace, Menlo, monospace`;
          ctx.fillStyle = hexToRgba(
            palette.fxAscii,
            (0.5 + flick * 0.4) * k()
          );
          ctx.fillText(ch, sx, sy);
        }
      }
    }
    ctx.restore();
  }

  // ---------- Gambar: batu pixel dissolve ----------
  function drawRocks(t) {
    for (const r of rocks) {
      const dissolveT = t * 0.9 + r.dissolvePhase;
      for (const cell of r.mask) {
        const jitter = Math.sin(dissolveT + cell.r * 0.8 + cell.c * 0.6);
        const visible = jitter > -0.85;
        if (!visible) continue;
        const x = r.baseX + (cell.c - r.cols / 2) * r.cell;
        const y = r.baseY - (cell.r + 1) * r.cell;
        const size = r.cell - 1.5;
        const shade = 0.32 + 0.24 * Math.sin(t * 1.4 + cell.r + cell.c);
        ctx.fillStyle = hexToRgba(
          isLight ? palette.accent : palette.fx,
          shade * k()
        );
        ctx.fillRect(x, y, size, size);
        if (cell.r === 0) {
          ctx.fillStyle = hexToRgba(palette.fxBright, 0.55 * k());
          ctx.fillRect(x + 2, y + 1, size - 4, 1.5);
        }
      }
    }
  }

  // ---------- Gambar: karang cabang + biner + dissolve ----------
  function drawCorals(t) {
    ctx.save();
    ctx.lineCap = "round";
    for (const c of corals) {
      for (const b of c.branches) {
        const sway =
          Math.sin(t * 0.9 + b.phase) * 0.05 +
          Math.sin(t * 0.5 + b.phase * 2) * 0.03;
        const a = b.angle + sway;
        const ex = c.x + Math.cos(a) * b.len;
        const ey = c.baseY + Math.sin(a) * b.len;

        const dissolve = 0.65 + 0.35 * Math.sin(t * 1.3 + b.bitPhase);
        if (dissolve < 0.3) continue;

        ctx.beginPath();
        ctx.moveTo(c.x, c.baseY);
        ctx.quadraticCurveTo(
          c.x + Math.cos(a) * b.len * 0.5,
          c.baseY + Math.sin(a) * b.len * 0.55,
          ex,
          ey
        );
        ctx.strokeStyle = hexToRgba(b.color, 0.55 * dissolve * k());
        ctx.lineWidth = b.width;
        ctx.stroke();

        const flick = 0.5 + 0.5 * Math.sin(t * 1.8 + b.bitPhase);
        if (flick > 0.5) {
          ctx.font = `700 10px ui-monospace, Menlo, Consolas, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = hexToRgba(
            palette.fxBright,
            clamp(0.7 * flick * k(), 0, 0.9)
          );
          ctx.fillText(
            (Math.floor(t * 2 + b.bitPhase) % 2) === 0 ? "1" : "0",
            ex,
            ey - 2
          );
        }
      }
    }
    ctx.restore();
  }

  // ---------- Gambar: pohon lapuk (binary reveal) ----------
  function drawLogs(t) {
    ctx.save();
    ctx.lineCap = "round";
    for (const log of logs) {
      const x1 = log.x;
      const y1 = log.baseY;
      const x2 = log.x + Math.cos(log.angle) * log.len;
      const y2 = log.baseY - Math.abs(Math.sin(log.angle)) * log.len * 0.35;

      const dissolve = 0.65 + 0.35 * Math.sin(t * 1.1 + log.dissolvePhase);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = hexToRgba(palette.muted, 0.55 * dissolve * k());
      ctx.lineWidth = 6;
      ctx.stroke();

      for (const br of log.branches) {
        const bx = x1 + (x2 - x1) * br.at;
        const by = y1 + (y2 - y1) * br.at;
        const ex = bx + Math.cos(br.angle) * br.len;
        const ey = by + Math.sin(br.angle) * br.len;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = hexToRgba(palette.muted, 0.45 * dissolve * k());
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      ctx.font = `700 11px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const b of log.bits) {
        const bx = x1 + (x2 - x1) * b.t;
        const by = y1 + (y2 - y1) * b.t - 6;
        const flick = 0.5 + 0.5 * Math.sin(t * 1.3 + b.phase);
        if (flick < 0.45) continue;
        ctx.fillStyle = hexToRgba(
          palette.fxAscii,
          clamp(0.6 * flick * k(), 0, 0.85)
        );
        ctx.fillText(b.bit, bx, by);
      }
    }
    ctx.restore();
  }

  // ---------- Gambar: gelembung biner ----------
  function drawBubbles(t, dt) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const b of bubbles) {
      if (!reducedMotion) {
        b.y -= b.vy * dt;
        b.x += Math.sin(t * 1.2 + b.phase) * b.drift * dt;
        if (b.y < -10) {
          b.x = rand(0, W);
          b.y = H + rand(0, 40);
          b.r = rand(1.6, 4.6);
          b.vy = rand(12, 36);
          b.glyph = Math.random() < 0.5 ? "0" : "1";
        }
      }

      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(palette.fxAscii, b.alpha * k());
      ctx.lineWidth = 1;
      ctx.stroke();

      if (b.r > 2.4) {
        ctx.font = `700 ${Math.round(b.r * 2.4)}px ui-monospace, Menlo, monospace`;
        ctx.fillStyle = hexToRgba(
          palette.fxBright,
          (b.alpha + 0.15) * k()
        );
        ctx.fillText(b.glyph, b.x + b.r + 4, b.y);
      }
    }
    ctx.restore();
  }

  // ---------- Gambar: pakan & spark ----------
  function drawPellets(t, dt) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = pellets.length - 1; i >= 0; i--) {
      const p = pellets[i];
      if (!reducedMotion) {
        p.vy += 6 * dt;
        p.vx *= 0.98;
        p.vy *= 0.98;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
      }
      if (p.life <= 0 || p.y > H + 10) {
        pellets.splice(i, 1);
        continue;
      }
      ctx.font = `700 ${Math.round(p.r * 3.2)}px ui-monospace, Menlo, monospace`;
      ctx.fillStyle = hexToRgba("#f0883e", Math.min(1, p.alpha) * k());
      ctx.fillText(p.glyph, p.x, p.y);
    }
    ctx.restore();
  }

  function drawSparks(t, dt) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      if (!reducedMotion) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.life -= dt;
      }
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.font = "700 10px ui-monospace, Menlo, monospace";
      ctx.fillStyle = hexToRgba(s.color, clamp(s.life * 1.2, 0, 1) * k());
      ctx.fillText(s.glyph, s.x, s.y);
    }
    ctx.restore();
  }

  // ---------- Gambar: ikan pixel + ASCII <o)))>< ----------
  function drawFish(t, dt) {
    for (const f of fish) {
      let nearest = null;
      let nearestD = 280;
      for (const p of pellets) {
        const d = dist(f.x, f.y, p.x, p.y);
        if (d < nearestD) {
          nearestD = d;
          nearest = p;
        }
      }

      if (nearest && !reducedMotion) {
        f.target = nearest;
        const dx = nearest.x - f.x;
        const dy = nearest.y - f.y;
        const len = Math.hypot(dx, dy) || 1;
        const speed = 95;
        f.vx = (dx / len) * speed;
        f.vy = (dy / len) * speed;
        f.dir = dx >= 0 ? 1 : -1;

        if (dist(f.x, f.y, nearest.x, nearest.y) < f.size * 0.8) {
          const idx = pellets.indexOf(nearest);
          if (idx >= 0) pellets.splice(idx, 1);
          f.eatCooldown = 0.6;
          f.target = null;
          spawnSpark(nearest.x, nearest.y, f.color);
        }
      } else if (!reducedMotion) {
        if (f.eatCooldown > 0) {
          f.eatCooldown -= dt;
        } else {
          f.vx += rand(-6, 6) * dt;
          f.vy += rand(-6, 6) * dt;
          const maxSpeed = 46;
          const sp = Math.hypot(f.vx, f.vy);
          if (sp > maxSpeed) {
            f.vx = (f.vx / sp) * maxSpeed;
            f.vy = (f.vy / sp) * maxSpeed;
          }
          if (Math.abs(f.vx) < 12) {
            f.vx = (f.vx >= 0 ? 1 : -1) * 20;
          }
          f.dir = f.vx >= 0 ? 1 : -1;
        }
      }

      if (!reducedMotion) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.wobble += dt;
      }

      if (f.x < -f.size) {
        f.x = -f.size;
        f.vx = Math.abs(f.vx);
        f.dir = 1;
      }
      if (f.x > W + f.size) {
        f.x = W + f.size;
        f.vx = -Math.abs(f.vx);
        f.dir = -1;
      }
      if (f.y < H * 0.12) {
        f.y = H * 0.12;
        f.vy = Math.abs(f.vy);
      }
      if (f.y > H * 0.92) {
        f.y = H * 0.92;
        f.vy = -Math.abs(f.vy);
      }

      drawOneFish(f, t);
    }
  }

  function drawOneFish(f, t) {
    const s = f.size;
    const dir = f.dir;
    const alpha = (0.4 + (1 - f.depth) * 0.45) * k();

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.globalAlpha = clamp(alpha, 0, 1);

    if (f.kind === 3) {
      // Ikan ASCII <o)))><
      // Kepala kiri (<o), ekor kanan (><) pada teks asli.
      // Gerak ke kanan (dir=1) → cermin → kepala di kanan.
      // Gerak ke kiri (dir=-1) → tetap → kepala di kiri.
      ctx.scale(-dir, 1);

      const wave = Math.sin(t * f.tailSpeed + f.phase);
      const tailCount = 2 + Math.round((wave * 0.5 + 0.5) * 2); // 2..4
      const text = "<o" + ")".repeat(tailCount) + "><";

      ctx.font = `700 ${Math.round(s * 1.15)}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const flick = 0.78 + 0.22 * Math.sin(t * 3 + f.asciiBlink);
      ctx.fillStyle = hexToRgba(f.color, flick);

      const bob = Math.sin(t * f.tailSpeed * 0.8 + f.phase) * s * 0.08;
      ctx.fillText(text, 0, bob);

      if (Math.sin(t * 2 + f.phase) > 0.85) {
        ctx.font = `600 ${Math.round(s * 0.45)}px ui-monospace, Menlo, monospace`;
        ctx.fillStyle = hexToRgba(palette.fxAscii, 0.6 * k());
        ctx.fillText("o", s * 1.35, -s * 0.35);
      }

      ctx.restore();
      return;
    }

    // Ikan pixel dissolve
    ctx.scale(dir, 1);

    const cell = Math.max(2, s * 0.16);
    const cols = Math.ceil((s * 1.15) / cell);
    const rows = Math.ceil((s * 0.7) / cell);
    const cx = cols / 2;
    const cy = rows / 2;
    const dissolveT = t * 2.2 + f.pxPhase;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const nx = (c - cx) / cx;
        const ny = (r - cy) / cy;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        const jitter = Math.sin(dissolveT + c * 0.9 + r * 0.7);
        if (jitter < -0.86) continue;

        const px = (c - cx) * cell;
        const py = (r - cy) * cell;
        ctx.fillStyle = hexToRgba(
          f.color,
          0.55 + 0.25 * Math.sin(t * 1.6 + c + r)
        );
        ctx.fillRect(px, py, cell - 0.6, cell - 0.6);
      }
    }

    const tailWave = Math.sin(t * f.tailSpeed + f.phase) * 0.4;
    ctx.font = `700 ${Math.round(s * 0.7)}px ui-monospace, Menlo, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tailX = -s * 0.95;
    const tailY = tailWave * s * 0.4;
    ctx.fillStyle = hexToRgba(f.color, 0.75 * k());
    ctx.fillText("0", tailX, tailY - s * 0.25);
    ctx.fillText("1", tailX - s * 0.35, tailY + s * 0.1);
    ctx.fillText("0", tailX, tailY + s * 0.4);

    ctx.font = `700 ${Math.round(s * 0.5)}px ui-monospace, Menlo, monospace`;
    ctx.fillStyle = hexToRgba(palette.fxBright, 0.5 * k());
    ctx.fillText("1", s * 0.05, -s * 0.5);

    ctx.fillStyle = hexToRgba(palette.bg, 0.9);
    ctx.fillRect(s * 0.45, -s * 0.1, 2.4, 2.4);
    ctx.fillStyle = hexToRgba(palette.text, 0.95);
    ctx.fillRect(s * 0.52, -s * 0.05, 1.4, 1.4);

    ctx.restore();
  }

  // ---------- Loop ----------
  let lastT = performance.now();
  let rafId = null;
  let lastAutoFeed = performance.now(); // acuan untuk auto-feed saat diam

  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const t = now / 1000;

    ctx.clearRect(0, 0, W, H);

    drawWater();

    if (!reducedMotion) {
      drawShimmer(t);
      drawRipples(t);
      drawLogs(t);
      drawRocks(t);
      drawCorals(t);
      drawGrass(t);
      drawBubbles(t, dt);
      drawPellets(t, dt);
      drawFish(t, dt);
      drawSparks(t, dt);
    } else {
      drawShimmer(0);
      drawRipples(0);
      drawLogs(0);
      drawRocks(0);
      drawCorals(0);
      drawGrass(0);
      drawBubbles(0, 0);
      drawPellets(0, 0);
      drawFish(0, 0);
      drawSparks(0, 0);
    }

    // Pakan otomatis saat mouse DIAM selama 3 menit
    if (!reducedMotion && pointerActive && lastPointer.has) {
      const idleFor = now - lastPointer.t;
      const sinceLastFeed = now - lastAutoFeed;
      if (idleFor >= IDLE_FEED_INTERVAL && sinceLastFeed >= IDLE_FEED_INTERVAL) {
        lastAutoFeed = now;
        // Spawn di posisi kursor terakhir; kalau belum pernah ada, tengah layar
        const fx = lastPointer.has ? lastPointer.x : W / 2;
        const fy = lastPointer.has ? lastPointer.y : H / 2;
        spawnPellets(fx, fy, randInt(4, 7));
      }
    }

    rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (rafId) cancelAnimationFrame(rafId);
    lastT = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  // ---------- Init ----------
  let resizeTimer = null;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }

  window.addEventListener("resize", onResize, { passive: true });

  const observer = new MutationObserver(() => {
    refreshPalette();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  const mq = window.matchMedia("(prefers-color-scheme: light)");
  if (mq.addEventListener) {
    mq.addEventListener("change", () => {
      refreshPalette();
    });
  } else if (mq.addListener) {
    mq.addListener(() => {
      refreshPalette();
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    } else {
      start();
    }
  });

  // Bootstrap
  resize();
  start();
})();