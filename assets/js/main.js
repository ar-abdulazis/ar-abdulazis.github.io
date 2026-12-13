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
     2. MOBILE NAV
     ========================================================== */
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");

  if (navToggle && navLinks) {
    const closeNav = () => {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeNav();
    });

    document.addEventListener("click", (e) => {
      if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) closeNav();
    });
  }

  /* ==========================================================
     3. NAV PROGRESS + ACTIVE LINK
     ========================================================== */
  const navProgress = document.getElementById("nav-progress");
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a[data-nav]"));
  const sections = navAnchors
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    if (navProgress) {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      navProgress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    }

    const scrollPos = window.scrollY + 120;
    let current = sections[0];
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) current = sec;
    }
    navAnchors.forEach((a) => {
      a.classList.toggle("is-active", current && a.getAttribute("href") === "#" + current.id);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ==========================================================
     4. FILTER PROYEK
     ========================================================== */
  const filterBar = document.querySelector(".filter-bar");
  const projectCards = Array.from(document.querySelectorAll("#proyek .project-card[data-category]"));

  if (filterBar && projectCards.length) {
    const filterButtons = Array.from(filterBar.querySelectorAll(".filter-btn[data-filter]"));

    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn[data-filter]");
      if (!btn) return;
      const filter = btn.getAttribute("data-filter");

      filterButtons.forEach((b) => {
        const sel = b === btn;
        b.classList.toggle("is-active", sel);
        b.setAttribute("aria-pressed", String(sel));
      });

      projectCards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        card.classList.toggle("is-hidden", !(filter === "all" || cat === filter));
      });
    });
  }

  /* ==========================================================
     5. BACK TO TOP
     ========================================================== */
  const backToTopBtn = document.getElementById("back-to-top");
  if (backToTopBtn) {
    const toggleBTT = () => backToTopBtn.classList.toggle("is-visible", window.scrollY > 300);
    window.addEventListener("scroll", toggleBTT, { passive: true });
    toggleBTT();
    backToTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ==========================================================
     6. REVEAL FALLBACK
     ========================================================== */
  const supportsScrollTimeline = CSS.supports("animation-timeline: view()");

  if (!supportsScrollTimeline) {
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver((entries, o) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            o.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      revealEls.forEach((el) => obs.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ==========================================================
     7. HORIZONTAL TIMELINE
     ========================================================== */
  const htl = document.getElementById("htimeline");
  const htlPrev = document.getElementById("htl-prev");
  const htlNext = document.getElementById("htl-next");
  const htlProgress = document.getElementById("htl-progress");

  if (htl) {
    const scrollStep = () => {
      const item = htl.querySelector(".htimeline-item");
      if (!item) return 250;
      return item.getBoundingClientRect().width;
    };

    const update = () => {
      const max = htl.scrollWidth - htl.clientWidth;
      const ratio = max > 0 ? htl.scrollLeft / max : 0;

      if (htlPrev) htlPrev.disabled = htl.scrollLeft <= 2;
      if (htlNext) htlNext.disabled = htl.scrollLeft >= max - 2;

      if (htlProgress) {
        htlProgress.style.transform = `translateX(${ratio * 300}%)`;
      }
    };

    if (htlPrev) htlPrev.addEventListener("click", () => htl.scrollBy({ left: -scrollStep(), behavior: "smooth" }));
    if (htlNext) htlNext.addEventListener("click", () => htl.scrollBy({ left: scrollStep(), behavior: "smooth" }));

    htl.addEventListener("scroll", update, { passive: true });

    htl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); htl.scrollBy({ left: scrollStep(), behavior: "smooth" }); }
      if (e.key === "ArrowLeft")  { e.preventDefault(); htl.scrollBy({ left: -scrollStep(), behavior: "smooth" }); }
    });

    let isDown = false, startX = 0, startScroll = 0;
    htl.addEventListener("mousedown", (e) => {
      isDown = true;
      htl.classList.add("is-dragging");
      startX = e.pageX - htl.offsetLeft;
      startScroll = htl.scrollLeft;
    });
    window.addEventListener("mouseup", () => { isDown = false; htl.classList.remove("is-dragging"); });
    htl.addEventListener("mouseleave", () => { isDown = false; htl.classList.remove("is-dragging"); });
    htl.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - htl.offsetLeft;
      htl.scrollLeft = startScroll - (x - startX) * 1.5;
    });

    requestAnimationFrame(update);
    window.addEventListener("resize", update);
  }

  /* ==========================================================
     8. BACKGROUND FX — Binary Reveal + ASCII Shimmer + Pixel Dissolve
     ========================================================== */
  const canvas = document.getElementById("fx-canvas");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      let width = 0, height = 0, dpr = 1;
      let stars = [];
      let asciiChars = [];
      let pixels = [];
      let animId = null;
      let lastTime = 0;

      const FPS = 45;
      const FRAME_INTERVAL = 1000 / FPS;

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

      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const area = width * height;
        const isMobile = width < 720;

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
          x: Math.random() * width,
          y: Math.random() * height,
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
          x: Math.random() * width,
          y: Math.random() * height,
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
          x: Math.floor(Math.random() * (width / 4)) * 4,
          y: Math.floor(Math.random() * (height / 4)) * 4,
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
          p.x = Math.floor(Math.random() * (width / 4)) * 4;
          p.y = Math.floor(Math.random() * (height / 4)) * 4;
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

      function draw(timestamp) {
        if (!lastTime) lastTime = timestamp;
        const delta = timestamp - lastTime;

        if (delta >= FRAME_INTERVAL) {
          const dt = Math.min(delta / 1000, 0.1);
          lastTime = timestamp;
          const time = timestamp / 1000;

          ctx.clearRect(0, 0, width, height);

          const colors = getColors();

          // LAYER 1: PIXEL DISSOLVE
          for (let i = 0; i < pixels.length; i++) {
            const p = pixels[i];
            updatePixel(p, dt, time);
            if (p.opacity < 0.02) continue;

            const finalOpacity = p.opacity * colors.opacity;

            if (p.isBright) {
              ctx.shadowColor = colors.glow;
              ctx.shadowBlur = 6;
              ctx.fillStyle = colors.bright;
            } else {
              ctx.shadowBlur = 0;
              ctx.fillStyle = colors.pixel;
            }

            ctx.globalAlpha = Math.min(1, finalOpacity);
            ctx.fillRect(p.x, p.y, p.size, p.size);
          }

          ctx.shadowBlur = 0;
          ctx.shadowColor = "transparent";
          ctx.globalAlpha = 1;

          // LAYER 2: ASCII SHIMMER
          for (let i = 0; i < asciiChars.length; i++) {
            const a = asciiChars[i];
            updateAsciiChar(a, dt, time);
            if (a.opacity < 0.02) continue;

            const finalOpacity = a.opacity * colors.opacity;

            ctx.font = `500 ${a.size}px "JetBrains Mono", monospace`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            ctx.shadowColor = colors.glow;
            ctx.shadowBlur = 4 + a.opacity * 6;
            ctx.fillStyle = colors.ascii;

            ctx.globalAlpha = Math.min(1, finalOpacity);
            ctx.fillText(a.char, a.x, a.y);
          }

          ctx.shadowBlur = 0;
          ctx.shadowColor = "transparent";
          ctx.globalAlpha = 1;

          // LAYER 3: BINARY REVEAL
          for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            updateBinaryStar(s, dt);
            if (s.opacity < 0.02) continue;

            const finalOpacity = s.opacity * colors.opacity;

            ctx.font = `${s.isBright ? 700 : 500} ${s.size}px "JetBrains Mono", monospace`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            if (s.isBright) {
              ctx.shadowColor = colors.glow;
              ctx.shadowBlur = 14 * s.opacity;
              ctx.fillStyle = colors.bright;
              ctx.globalAlpha = Math.min(1, finalOpacity * colors.opacityBright * 1.5);
            } else {
              ctx.shadowColor = colors.glow;
              ctx.shadowBlur = 4;
              ctx.fillStyle = colors.color;
              ctx.globalAlpha = Math.min(1, finalOpacity);
            }

            const scale = s.scale;
            if (scale < 0.95) {
              ctx.save();
              ctx.translate(s.x, s.y);
              ctx.scale(scale, scale);
              ctx.fillText(s.char, 0, 0);
              ctx.restore();
            } else {
              ctx.fillText(s.char, s.x, s.y);
            }
          }

          ctx.shadowBlur = 0;
          ctx.shadowColor = "transparent";
          ctx.globalAlpha = 1;
        }

        animId = requestAnimationFrame(draw);
      }

      // Parallax scroll
      let scrollTicking = false;
      window.addEventListener("scroll", () => {
        if (!scrollTicking) {
          requestAnimationFrame(() => {
            const y = window.scrollY;
            canvas.style.transform = `translateY(${y * 0.06}px)`;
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
    }
  }
})();