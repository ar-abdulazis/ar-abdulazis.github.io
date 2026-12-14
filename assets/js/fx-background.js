/**
 * fx-background.js
 * Background: Wave Binary + ASCII + Pixel dengan efek scramble
 * - Objek muncul/hilang mengikuti gelombang dari kiri ke kanan
 * - Selama muncul, karakter berganti-ganti (scramble)
 *
 * Cara pakai:
 *   <canvas id="fx-canvas" aria-hidden="true"></canvas>
 *   <script src="/assets/js/fx-background.js"></script>
 */

(() => {
  "use strict";

  const canvas = document.getElementById("fx-canvas");
  if (!canvas) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let animId = null;
  let lastTime = 0;

  const FPS = 40;
  const FRAME_INTERVAL = 1000 / FPS;

  // ============================================================
  // KONFIGURASI WAVE
  // ============================================================
  const WAVE_SPEED = 0.7;
  const WAVE_FREQUENCY = 0.012;
  const WAVE_WIDTH = 0.55;
  const COLUMN_OFFSET = 0.08;
  const PARALLAX_FACTOR = 0.4;

  // Kecepatan scramble (ganti karakter per detik)
  const SCRAMBLE_RATE = 8; // 8x per detik

  // Karakter set
  const BINARY_CHARS = ["0", "1"];
  const ASCII_CHARS = "!@#$%^&*()_+-=[]{}|;:,.<>?/~`".split("");

  // ============================================================
  // LAYER
  // ============================================================
  const LAYERS = [
    {
      name: "pixel",
      gridSize: 28,
      baseSize: 2.5,
      isPixel: true,
      waveSpeed: WAVE_SPEED * 0.7,
      waveFreq: WAVE_FREQUENCY * 1.2,
      baseOpacity: 0.8,
      brightChance: 0.2,
    },
    {
      name: "ascii",
      gridSize: 36,
      baseSize: 14,
      chars: ASCII_CHARS,
      isPixel: false,
      waveSpeed: WAVE_SPEED * 0.9,
      waveFreq: WAVE_FREQUENCY,
      baseOpacity: 0.7,
      brightChance: 0.15,
    },
    {
      name: "binary",
      gridSize: 32,
      baseSize: 13,
      chars: BINARY_CHARS,
      isPixel: false,
      waveSpeed: WAVE_SPEED * 1.1,
      waveFreq: WAVE_FREQUENCY * 0.9,
      baseOpacity: 0.9,
      brightChance: 0.25,
    },
  ];

  // ============================================================
  // WARNA
  // ============================================================
  function getStyle(name, fallback) {
    const styles = getComputedStyle(document.documentElement);
    return styles.getPropertyValue(name).trim() || fallback;
  }

  function getColors() {
    return {
      main: getStyle("--fx-color", "#3fb950"),
      bright: getStyle("--fx-bright", "#7ee787"),
      accent: getStyle("--fx-ascii", "#58a6ff"),
      opacity: parseFloat(getStyle("--fx-opacity", "0.45")) || 0.45,
      opacityBright: parseFloat(getStyle("--fx-opacity-bright", "0.95")) || 0.95,
      glow: getStyle("--fx-glow", "rgba(63,185,80,0.7)"),
    };
  }

  // ============================================================
  // INISIALISASI
  // ============================================================
  let layers = [];

  function initLayers() {
    layers = [];
    const isMobile = width < 720;

    LAYERS.forEach((cfg) => {
      const items = [];
      const cols = Math.ceil(width / cfg.gridSize);
      const rows = Math.ceil(height / cfg.gridSize);

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          if (isMobile && Math.random() < 0.4) continue;

          const x = col * cfg.gridSize + cfg.gridSize / 2;
          const y = row * cfg.gridSize + cfg.gridSize / 2;
          const phase = col * cfg.waveFreq + row * COLUMN_OFFSET * PARALLAX_FACTOR;

          // Karakter awal
          let char = null;
          if (!cfg.isPixel && cfg.chars) {
            char = cfg.chars[Math.floor(Math.random() * cfg.chars.length)];
          }

          items.push({
            x,
            y,
            phase,
            char,
            isBright: Math.random() < cfg.brightChance,
            useAccent: Math.random() < 0.15,
            sizeOffset: (Math.random() - 0.5) * 1.5,
            // Timer scramble — kapan ganti karakter berikutnya
            scrambleTimer: Math.random() * (1 / SCRAMBLE_RATE),
          });
        }
      }

      layers.push({ config: cfg, items });
    });
  }

  // ============================================================
  // SCRAMBLE — ganti karakter secara acak
  // ============================================================
  function scrambleChar(item, cfg, dt) {
    if (cfg.isPixel) return; // pixel tidak punya karakter

    item.scrambleTimer -= dt;
    if (item.scrambleTimer <= 0) {
      item.char = cfg.chars[Math.floor(Math.random() * cfg.chars.length)];
      item.scrambleTimer = 1 / SCRAMBLE_RATE;
    }
  }

  // ============================================================
  // RENDER
  // ============================================================
  function draw(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const delta = timestamp - lastTime;

    if (delta >= FRAME_INTERVAL) {
      const dt = Math.min(delta / 1000, 0.1);
      lastTime = timestamp;
      const time = timestamp / 1000;

      ctx.clearRect(0, 0, width, height);

      const colors = getColors();

      for (let li = 0; li < layers.length; li++) {
        const layer = layers[li];
        const cfg = layer.config;
        const items = layer.items;
        const globalWave = time * cfg.waveSpeed;

        for (let i = 0; i < items.length; i++) {
          const item = items[i];

          // Gelombang
          const waveValue = Math.sin(item.phase + globalWave);
          const normalized = (waveValue - (1 - WAVE_WIDTH * 2)) / (WAVE_WIDTH * 2);
          const intensity = Math.max(0, Math.min(1, normalized));

          if (intensity < 0.05) continue;

          // Scramble karakter
          scrambleChar(item, cfg, dt);

          // Opacity
          let opacity;
          if (item.isBright) {
            opacity = intensity * colors.opacity * colors.opacityBright * 1.3;
          } else {
            opacity = intensity * colors.opacity * cfg.baseOpacity;
          }
          opacity = Math.min(1, opacity);

          // Warna
          let color;
          if (item.useAccent) color = colors.accent;
          else if (item.isBright) color = colors.bright;
          else color = colors.main;

          // Render
          if (cfg.isPixel) {
            const size = cfg.baseSize + item.sizeOffset;
            if (item.isBright) {
              ctx.shadowColor = colors.glow;
              ctx.shadowBlur = 4 * intensity;
            } else {
              ctx.shadowBlur = 0;
            }
            ctx.fillStyle = color;
            ctx.globalAlpha = opacity;
            ctx.fillRect(item.x - size / 2, item.y - size / 2, size, size);
          } else {
            const fontSize = cfg.baseSize + item.sizeOffset;
            ctx.font = `${item.isBright ? 700 : 500} ${fontSize}px "JetBrains Mono", monospace`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            if (item.isBright) {
              ctx.shadowColor = colors.glow;
              ctx.shadowBlur = 8 * intensity;
            } else {
              ctx.shadowBlur = 0;
            }

            ctx.fillStyle = color;
            ctx.globalAlpha = opacity;
            ctx.fillText(item.char, item.x, item.y);
          }
        }
      }

      ctx.shadowBlur = 0;
      ctx.shadowColor = "transparent";
      ctx.globalAlpha = 1;
    }

    animId = requestAnimationFrame(draw);
  }

  // ============================================================
  // RESIZE
  // ============================================================
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initLayers();
  }

  // ============================================================
  // PARALLAX
  // ============================================================
  let scrollTicking = false;
  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        canvas.style.transform = `translateY(${y * 0.05}px)`;
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });

  let rt = null;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(resize, 200);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (animId) cancelAnimationFrame(animId);
      animId = null;
    } else if (!animId) {
      lastTime = 0;
      animId = requestAnimationFrame(draw);
    }
  });

  resize();
  animId = requestAnimationFrame(draw);
})();