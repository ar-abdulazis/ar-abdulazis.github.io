(() => {
  "use strict";

  /* ==========================================================
     1. TEMA
     ========================================================== */
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const STORAGE_KEY = "preferred-theme";

  function applyTheme(theme) {
    const valid = theme === "light" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", valid);
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-label", valid === "dark" ? "Aktifkan tema terang" : "Aktifkan tema gelap");
    }
  }

  let savedTheme = null;
  try { savedTheme = localStorage.getItem(STORAGE_KEY); } catch (_) {}
  const initialTheme = savedTheme === "dark" || savedTheme === "light"
    ? savedTheme
    : htmlEl.getAttribute("data-theme") || "dark";
  applyTheme(initialTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
    });
  }

  /* ==========================================================
     2. PATH INFO
     ========================================================== */
  const pathEl = document.getElementById("error-path");
  if (pathEl) {
    const path = window.location.pathname || "/unknown";
    pathEl.textContent = path.length > 40 ? path.slice(0, 40) + "…" : path;
  }

  /* ==========================================================
     3. BACKGROUND FX — Binary Reveal + ASCII Shimmer + Pixel Dissolve
     (sama persis dengan index.html)
     ========================================================== */
  /* ==========================================================
  const fxCanvas = document.getElementById("fx-canvas");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (fxCanvas && !reducedMotion) {
    const fx = fxCanvas.getContext("2d");
    if (fx) {
      let fw = 0, fh = 0, fdpr = 1;
      let stars = [];
      let asciiChars = [];
      let pixels = [];
      let fxAnimId = null;
      let fxLastTime = 0;

      const FX_FPS = 45;
      const FX_FRAME_INTERVAL = 1000 / FX_FPS;

      const BINARY_CHARS = ["0", "1"];
      const ASCII_CHARS = "!@#$%^&*()_+-=[]{}|;:,.<>?/~`".split("");

      function getStyle(name, fallback) {
        const styles = getComputedStyle(document.documentElement);
        return styles.getPropertyValue(name).trim() || fallback;
      }

      function getColors() {
        return {
          color: getStyle("--fx-color", "#3fb950"),
          bright: getStyle("--fx-bright", "#7ee787"),
          ascii: getStyle("--fx-ascii", "#58a6ff"),
          pixel: getStyle("--fx-pixel", "#3fb950"),
          opacity: parseFloat(getStyle("--fx-opacity", "0.45")) || 0.45,
          opacityBright: parseFloat(getStyle("--fx-opacity-bright", "0.95")) || 0.95,
          glow: getStyle("--fx-glow", "rgba(63,185,80,0.7)"),
        };
      }

      function fxResize() {
        fdpr = Math.min(window.devicePixelRatio || 1, 2);
        fw = window.innerWidth;
        fh = window.innerHeight;
        fxCanvas.width = Math.floor(fw * fdpr);
        fxCanvas.height = Math.floor(fh * fdpr);
        fxCanvas.style.width = fw + "px";
        fxCanvas.style.height = fh + "px";
        fx.setTransform(fdpr, 0, 0, fdpr, 0, 0);

        const area = fw * fh;
        const isMobile = fw < 720;

        // Binary Reveal
        const binaryCount = Math.min(
          isMobile ? 80 : 140,
          Math.max(40, Math.floor(area / 14000))
        );
        stars = [];
        for (let i = 0; i < binaryCount; i++) {
          stars.push(createBinaryStar());
        }

        // ASCII Shimmer
        const asciiCount = Math.min(
          isMobile ? 50 : 100,
          Math.max(25, Math.floor(area / 20000))
        );
        asciiChars = [];
        for (let i = 0; i < asciiCount; i++) {
          asciiChars.push(createAsciiChar());
        }

        // Pixel Dissolve
        const pixelCount = Math.min(
          isMobile ? 100 : 180,
          Math.max(50, Math.floor(area / 11000))
        );
        pixels = [];
        for (let i = 0; i < pixelCount; i++) {
          pixels.push(createPixel());
        }
        initPixelBase();
      }

      // BINARY REVEAL
      function createBinaryStar() {
        return {
          x: Math.random() * fw,
          y: Math.random() * fh,
          char: BINARY_CHARS[Math.floor(Math.random() * 2)],
          size: 10 + Math.random() * 6,
          phase: Math.random(),
          cycleSpeed: 1.2 + Math.random() * 1.8,
          isBright: Math.random() < 0.25,
          scale: 0,
          opacity: 0,
          nextCharChange: Math.random() * 4 + 2,
        };
      }

      function updateBinaryStar(s, dt) {
        s.phase += s.cycleSpeed * dt;
        if (s.phase > 1) {
          s.phase -= 1;
          s.char = BINARY_CHARS[Math.floor(Math.random() * 2)];
        }

        const p = s.phase;
        let baseOpacity, baseScale;

        if (p < 0.25) {
          const t = p / 0.25;
          baseOpacity = t;
          baseScale = 0.3 + t * 0.7;
        } else if (p < 0.65) {
          baseOpacity = 1;
          baseScale = 1;
        } else {
          const t = (p - 0.65) / 0.35;
          baseOpacity = 1 - t;
          baseScale = 1 - t * 0.5;
        }

        s.opacity = baseOpacity;
        s.scale = baseScale;

        s.nextCharChange -= dt;
        if (s.nextCharChange <= 0) {
          s.char = BINARY_CHARS[Math.floor(Math.random() * 2)];
          s.nextCharChange = Math.random() * 4 + 2;
        }
      }

      // ASCII SHIMMER
      function createAsciiChar() {
        return {
          x: Math.random() * fw,
          y: Math.random() * fh,
          char: ASCII_CHARS[Math.floor(Math.random() * ASCII_CHARS.length)],
          size: 12 + Math.random() * 6,
          waveOffset: Math.random() * Math.PI * 2,
          charChangeInterval: 0.4 + Math.random() * 1.2,
          charTimer: Math.random() * 2,
          baseOpacity: 0.15 + Math.random() * 0.35,
          shimmerX: Math.random(),
          shimmerY: Math.random(),
        };
      }

      function updateAsciiChar(a, dt, time) {
        a.charTimer -= dt;
        if (a.charTimer <= 0) {
          a.char = ASCII_CHARS[Math.floor(Math.random() * ASCII_CHARS.length)];
          a.charTimer = a.charChangeInterval;
        }

        const wave = Math.sin(
          time * 1.8 + a.shimmerX * 6 + a.shimmerY * 4 + a.waveOffset
        );
        a.opacity = 0.2 + (wave + 1) * 0.4 * a.baseOpacity * 2;
        a.opacity = Math.max(0.05, Math.min(1, a.opacity));
      }

      // PIXEL DISSOLVE
      function createPixel() {
        return {
          x: Math.floor(Math.random() * (fw / 4)) * 4,
          y: Math.floor(Math.random() * (fh / 4)) * 4,
          size: 2 + Math.random() * 3,
          phase: Math.random(),
          cycleSpeed: 0.3 + Math.random() * 0.8,
          isBright: Math.random() < 0.3,
          driftX: (Math.random() - 0.5) * 8,
          driftY: (Math.random() - 0.5) * 8,
          baseX: 0,
          baseY: 0,
          opacity: 0,
        };
      }

      function initPixelBase() {
        pixels.forEach((p) => {
          p.baseX = p.x;
          p.baseY = p.y;
        });
      }

      function updatePixel(p, dt, time) {
        p.phase += p.cycleSpeed * dt;
        if (p.phase > 1) {
          p.phase -= 1;
          p.x = Math.floor(Math.random() * (fw / 4)) * 4;
          p.y = Math.floor(Math.random() * (fh / 4)) * 4;
          p.baseX = p.x;
          p.baseY = p.y;
        }

        const phase = p.phase;
        if (phase < 0.15) {
          p.opacity = phase / 0.15;
        } else if (phase < 0.5) {
          p.opacity = 1;
        } else {
          p.opacity = 1 - (phase - 0.5) / 0.5;
        }

        p.x = p.baseX + Math.sin(time * 0.5 + p.phase * 3) * Math.abs(p.driftX);
        p.y = p.baseY + Math.cos(time * 0.5 + p.phase * 3) * Math.abs(p.driftY);
      }

      function fxDraw(timestamp) {
        if (!fxLastTime) fxLastTime = timestamp;
        const delta = timestamp - fxLastTime;

        if (delta >= FX_FRAME_INTERVAL) {
          const dt = Math.min(delta / 1000, 0.1);
          fxLastTime = timestamp;
          const time = timestamp / 1000;

          fx.clearRect(0, 0, fw, fh);

          const colors = getColors();

          // LAYER 1: PIXEL DISSOLVE
          for (let i = 0; i < pixels.length; i++) {
            const p = pixels[i];
            updatePixel(p, dt, time);
            if (p.opacity < 0.02) continue;

            const finalOpacity = p.opacity * colors.opacity;

            if (p.isBright) {
              fx.shadowColor = colors.glow;
              fx.shadowBlur = 6;
              fx.fillStyle = colors.bright;
            } else {
              fx.shadowBlur = 0;
              fx.fillStyle = colors.pixel;
            }

            fx.globalAlpha = Math.min(1, finalOpacity);
            fx.fillRect(p.x, p.y, p.size, p.size);
          }

          fx.shadowBlur = 0;
          fx.shadowColor = "transparent";
          fx.globalAlpha = 1;

          // LAYER 2: ASCII SHIMMER
          for (let i = 0; i < asciiChars.length; i++) {
            const a = asciiChars[i];
            updateAsciiChar(a, dt, time);
            if (a.opacity < 0.02) continue;

            const finalOpacity = a.opacity * colors.opacity;

            fx.font = `500 ${a.size}px "JetBrains Mono", monospace`;
            fx.textAlign = "center";
            fx.textBaseline = "middle";

            fx.shadowColor = colors.glow;
            fx.shadowBlur = 4 + a.opacity * 6;
            fx.fillStyle = colors.ascii;

            fx.globalAlpha = Math.min(1, finalOpacity);
            fx.fillText(a.char, a.x, a.y);
          }

          fx.shadowBlur = 0;
          fx.shadowColor = "transparent";
          fx.globalAlpha = 1;

          // LAYER 3: BINARY REVEAL
          for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            updateBinaryStar(s, dt);
            if (s.opacity < 0.02) continue;

            const finalOpacity = s.opacity * colors.opacity;

            fx.font = `${s.isBright ? 700 : 500} ${s.size}px "JetBrains Mono", monospace`;
            fx.textAlign = "center";
            fx.textBaseline = "middle";

            if (s.isBright) {
              fx.shadowColor = colors.glow;
              fx.shadowBlur = 14 * s.opacity;
              fx.fillStyle = colors.bright;
              fx.globalAlpha = Math.min(1, finalOpacity * colors.opacityBright * 1.5);
            } else {
              fx.shadowColor = colors.glow;
              fx.shadowBlur = 4;
              fx.fillStyle = colors.color;
              fx.globalAlpha = Math.min(1, finalOpacity);
            }

            const scale = s.scale;
            if (scale < 0.95) {
              fx.save();
              fx.translate(s.x, s.y);
              fx.scale(scale, scale);
              fx.fillText(s.char, 0, 0);
              fx.restore();
            } else {
              fx.fillText(s.char, s.x, s.y);
            }
          }

          fx.shadowBlur = 0;
          fx.shadowColor = "transparent";
          fx.globalAlpha = 1;
        }

        fxAnimId = requestAnimationFrame(fxDraw);
      }

      // Parallax scroll
      let fxScrollTicking = false;
      window.addEventListener("scroll", () => {
        if (!fxScrollTicking) {
          requestAnimationFrame(() => {
            const y = window.scrollY;
            fxCanvas.style.transform = `translateY(${y * 0.06}px)`;
            fxScrollTicking = false;
          });
          fxScrollTicking = true;
        }
      }, { passive: true });

      let fxResizeT = null;
      window.addEventListener("resize", () => {
        clearTimeout(fxResizeT);
        fxResizeT = setTimeout(fxResize, 200);
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          if (fxAnimId) cancelAnimationFrame(fxAnimId);
          fxAnimId = null;
        } else if (!fxAnimId) {
          fxLastTime = 0;
          fxAnimId = requestAnimationFrame(fxDraw);
        }
      });

      fxResize();
      fxAnimId = requestAnimationFrame(fxDraw);
    }
  }
       ========================================================== */

  /* ==========================================================
     4. GAME BINARY RUNNER
     ========================================================== */
  const stage = document.getElementById("game-stage");
  const gameCanvas = document.getElementById("game-canvas");
  const overlayStart = document.getElementById("game-overlay");
  const overlayOver = document.getElementById("game-overlay-over");
  const scoreCurrentEl = document.getElementById("score-current");
  const scoreHighEl = document.getElementById("score-high");
  const gameOverScoreEl = document.getElementById("game-over-score");
  const resetBtn = document.getElementById("game-reset");

  if (stage && gameCanvas) {
    const gctx = gameCanvas.getContext("2d");
    if (gctx) {
      const STORAGE_HIGH = "binary-runner-high";
      const GROUND_RATIO = 0.78;
      const GRAVITY = 2400;
      const JUMP_VELOCITY = -820;
      const BASE_SPEED = 320;
      const SPEED_INCREMENT = 8;
      const MAX_SPEED = 720;

      let GW = 0, GH = 0, gdpr = 1;
      let groundY = 0;
      let player = { x: 0, y: 0, w: 0, h: 0, vy: 0, onGround: true };
      let obstacles = [];
      let particles = [];
      let trail = [];
      let state = "idle";
      let score = 0;
      let highScore = 0;
      let speed = BASE_SPEED;
      let gLastTime = 0;
      let spawnTimer = 0;
      let nextSpawnGap = 1.2;
      let screenShake = 0;
      let gAnimId = null;

      try {
        const saved = parseInt(localStorage.getItem(STORAGE_HIGH), 10);
        if (!isNaN(saved)) highScore = saved;
      } catch (_) {}
      updateScoreUI();

      function updateScoreUI() {
        if (scoreCurrentEl) scoreCurrentEl.textContent = pad(score, 5);
        if (scoreHighEl) scoreHighEl.textContent = pad(highScore, 5);
      }

      function pad(n, len) {
        return String(Math.floor(n)).padStart(len, "0");
      }

      function getGameColors() {
        const s = getComputedStyle(document.documentElement);
        return {
          bg: s.getPropertyValue("--game-bg").trim() || "#161b22",
          ground: s.getPropertyValue("--game-ground").trim() || "#3fb950",
          player: s.getPropertyValue("--game-player").trim() || "#58a6ff",
          obstacle: s.getPropertyValue("--game-obstacle").trim() || "#f85149",
          trail: s.getPropertyValue("--game-trail").trim() || "rgba(88,166,255,0.4)",
          text: s.getPropertyValue("--text").trim() || "#e6edf3",
        };
      }

      function gameResize() {
        if (!gameCanvas.parentElement) return;
        const rect = gameCanvas.parentElement.getBoundingClientRect();
        GW = rect.width;
        GH = rect.height;
        gdpr = Math.min(window.devicePixelRatio || 1, 2);
        gameCanvas.width = Math.floor(GW * gdpr);
        gameCanvas.height = Math.floor(GH * gdpr);
        gameCanvas.style.width = GW + "px";
        gameCanvas.style.height = GH + "px";
        gctx.setTransform(gdpr, 0, 0, gdpr, 0, 0);

        groundY = GH * GROUND_RATIO;

        const playerSize = Math.max(28, Math.min(48, GH * 0.14));
        player.w = playerSize;
        player.h = playerSize;
        player.x = GW * 0.12;
        player.y = groundY - player.h;
        player.vy = 0;
        player.onGround = true;
      }

      function resetGame() {
        obstacles = [];
        particles = [];
        trail = [];
        score = 0;
        speed = BASE_SPEED;
        spawnTimer = 0;
        nextSpawnGap = 1.2;
        screenShake = 0;
        player.y = groundY - player.h;
        player.vy = 0;
        player.onGround = true;
        state = "playing";
        updateScoreUI();
      }

      function jump() {
        if (state === "idle") {
          resetGame();
          hideOverlays();
          player.vy = JUMP_VELOCITY;
          player.onGround = false;
          return;
        }
        if (state === "over") {
          resetGame();
          hideOverlays();
          return;
        }
        if (state === "playing" && player.onGround) {
          player.vy = JUMP_VELOCITY;
          player.onGround = false;
        }
      }

      function hideOverlays() {
        if (overlayStart) overlayStart.hidden = true;
        if (overlayOver) overlayOver.hidden = true;
      }

      function showStartOverlay() {
        if (overlayStart) overlayStart.hidden = false;
        if (overlayOver) overlayOver.hidden = true;
      }

      function showGameOver() {
        state = "over";
        screenShake = 12;
        if (overlayOver) overlayOver.hidden = false;
        if (overlayStart) overlayStart.hidden = true;
        if (score > highScore) {
          highScore = score;
          try { localStorage.setItem(STORAGE_HIGH, String(highScore)); } catch (_) {}
        }
        if (gameOverScoreEl) gameOverScoreEl.textContent = "skor: " + pad(score, 5);
        updateScoreUI();
      }

      function spawnObstacle() {
        const size = Math.max(20, Math.min(36, GH * 0.1));
        const count = Math.random() < 0.25 && speed > 420 ? 2 : 1;
        const char = Math.random() > 0.5 ? "0" : "1";
        for (let i = 0; i < count; i++) {
          obstacles.push({
            x: GW + i * (size + 6),
            y: groundY - size,
            w: size,
            h: size,
            char,
          });
        }
      }

      function burstParticles(x, y, color) {
        for (let i = 0; i < 12; i++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = 80 + Math.random() * 200;
          particles.push({
            x, y,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            life: 0.6 + Math.random() * 0.4,
            maxLife: 1,
            color,
            size: 2 + Math.random() * 3,
          });
        }
      }

      function gameUpdate(dt) {
        if (state !== "playing") return;

        speed = Math.min(MAX_SPEED, BASE_SPEED + Math.floor(score / 100) * SPEED_INCREMENT);

        score += dt * 60;
        updateScoreUI();

        player.vy += GRAVITY * dt;
        player.y += player.vy * dt;
        if (player.y + player.h >= groundY) {
          player.y = groundY - player.h;
          player.vy = 0;
          player.onGround = true;
        }

        if (player.onGround || player.vy < 0) {
          trail.push({ x: player.x, y: player.y, life: 0.4 });
          if (trail.length > 12) trail.shift();
        }
        trail.forEach((t) => (t.life -= dt));
        trail = trail.filter((t) => t.life > 0);

        spawnTimer += dt;
        if (spawnTimer >= nextSpawnGap) {
          spawnObstacle();
          spawnTimer = 0;
          nextSpawnGap = Math.max(0.55, 1.4 - speed / 1500) + Math.random() * 0.4;
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
          const o = obstacles[i];
          o.x -= speed * dt;

          const playerBox = {
            x: player.x + 4, y: player.y + 4,
            w: player.w - 8, h: player.h - 8,
          };
          const obsBox = { x: o.x + 3, y: o.y + 3, w: o.w - 6, h: o.h - 6 };

          if (
            playerBox.x < obsBox.x + obsBox.w &&
            playerBox.x + playerBox.w > obsBox.x &&
            playerBox.y < obsBox.y + obsBox.h &&
            playerBox.y + playerBox.h > obsBox.y
          ) {
            const c = getGameColors();
            burstParticles(o.x + o.w / 2, o.y + o.h / 2, c.obstacle);
            showGameOver();
            return;
          }

          if (o.x + o.w < -10) obstacles.splice(i, 1);
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 600 * dt;
          p.life -= dt;
          if (p.life <= 0) particles.splice(i, 1);
        }

        if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 40);
      }

      function gameDraw() {
        const c = getGameColors();
        gctx.clearRect(0, 0, GW, GH);

        if (screenShake > 0) {
          const sx = (Math.random() - 0.5) * screenShake;
          const sy = (Math.random() - 0.5) * screenShake;
          gctx.save();
          gctx.translate(sx, sy);
        }

        // Ground line
        gctx.strokeStyle = c.ground;
        gctx.globalAlpha = 0.4;
        gctx.lineWidth = 1;
        gctx.beginPath();
        gctx.moveTo(0, groundY);
        gctx.lineTo(GW, groundY);
        gctx.stroke();
        gctx.globalAlpha = 1;

        // Ground pattern
        gctx.strokeStyle = c.ground;
        gctx.globalAlpha = 0.15;
        const dashOffset = (performance.now() / 30) % 20;
        gctx.setLineDash([4, 16]);
        gctx.lineDashOffset = -dashOffset;
        gctx.beginPath();
        gctx.moveTo(0, groundY + 6);
        gctx.lineTo(GW, groundY + 6);
        gctx.stroke();
        gctx.setLineDash([]);
        gctx.globalAlpha = 1;

        // Trail
        for (let i = 0; i < trail.length; i++) {
          const t = trail[i];
          const alpha = (t.life / 0.4) * 0.4;
          gctx.globalAlpha = alpha;
          gctx.fillStyle = c.trail;
          gctx.fillRect(t.x + player.w / 2 - 2, t.y + player.h / 2 - 2, 4, 4);
        }
        gctx.globalAlpha = 1;

        // Obstacles
        for (let i = 0; i < obstacles.length; i++) {
          const o = obstacles[i];
          gctx.fillStyle = c.obstacle;
          gctx.font = `700 ${o.h}px "JetBrains Mono", monospace`;
          gctx.textAlign = "center";
          gctx.textBaseline = "middle";
          gctx.fillText(o.char, o.x + o.w / 2, o.y + o.h / 2 + 2);
        }

        // Player
        const cx = player.x + player.w / 2;
        const cy = player.y + player.h / 2;

        gctx.shadowColor = c.player;
        gctx.shadowBlur = 12;
        gctx.fillStyle = c.player;
        gctx.font = `800 ${player.h}px "JetBrains Mono", monospace`;
        gctx.textAlign = "center";
        gctx.textBaseline = "middle";
        gctx.fillText(">", cx, cy + 2);
        gctx.shadowBlur = 0;

        // Particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          gctx.globalAlpha = p.life / p.maxLife;
          gctx.fillStyle = p.color;
          gctx.fillRect(p.x, p.y, p.size, p.size);
        }
        gctx.globalAlpha = 1;

        if (screenShake > 0) gctx.restore();
      }

      function gameLoop(timestamp) {
        if (!gLastTime) gLastTime = timestamp;
        const delta = (timestamp - gLastTime) / 1000;
        gLastTime = timestamp;
        const dt = Math.min(delta, 0.05);

        gameUpdate(dt);
        gameDraw();

        gAnimId = requestAnimationFrame(gameLoop);
      }

      /* Event handlers */
      function onJumpInput(e) {
        if (e.type === "keydown") {
          if (e.code !== "Space" && e.code !== "ArrowUp" && e.key !== " ") return;
          e.preventDefault();
        }
        jump();
      }

      document.addEventListener("keydown", onJumpInput);
      stage.addEventListener("click", () => jump());
      stage.addEventListener("touchstart", (e) => {
        e.preventDefault();
        jump();
      }, { passive: false });

      if (resetBtn) {
        resetBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          highScore = 0;
          try { localStorage.removeItem(STORAGE_HIGH); } catch (_) {}
          updateScoreUI();
        });
      }

      let gResizeT = null;
      window.addEventListener("resize", () => {
        clearTimeout(gResizeT);
        gResizeT = setTimeout(gameResize, 200);
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          if (gAnimId) cancelAnimationFrame(gAnimId);
          gAnimId = null;
        } else if (!gAnimId) {
          gLastTime = 0;
          gAnimId = requestAnimationFrame(gameLoop);
        }
      });

      // Start
      gameResize();
      showStartOverlay();
      gAnimId = requestAnimationFrame(gameLoop);
    }
  }
})();