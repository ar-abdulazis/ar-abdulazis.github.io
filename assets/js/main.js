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
      toggleBtn.setAttribute("title", valid === "dark" ? "Ubah ke tema terang" : "Ubah ke tema gelap");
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
      navToggle.setAttribute("aria-label", "Buka menu");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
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
     6. REVEAL FALLBACK + LOG ACTIVE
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

  const logItems = document.querySelectorAll(".log-item");
  if (logItems.length && "IntersectionObserver" in window) {
    const logObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible", "is-active");
        }
      });
    }, { threshold: 0.4, rootMargin: "0px 0px -20% 0px" });
    logItems.forEach((el) => logObs.observe(el));
  }

  /* ==========================================================
     7. LATAR ANGKASA — BINTANG + GALAKSI + ASTEROID + KOMET
     ========================================================== */
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.matchMedia("(max-width: 720px)").matches;

  // 7a. Bintang dengan parallax
  const starfield = document.getElementById("starfield");
  const stars = [];

  if (starfield && !reducedMotion) {
    const count = isMobile ? 50 : 110;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "star";
      s.style.top = (Math.random() * 100).toFixed(2) + "%";
      s.style.left = (Math.random() * 100).toFixed(2) + "%";
      const size = (Math.random() * 2 + 1).toFixed(1);
      s.style.width = size + "px";
      s.style.height = size + "px";
      s.style.animationDelay = (-Math.random() * 4).toFixed(2) + "s";
      s.style.animationDuration = (3 + Math.random() * 4).toFixed(2) + "s";
      s.dataset.depth = (0.15 + Math.random() * 0.6).toFixed(2);
      frag.appendChild(s);
      stars.push(s);
    }
    starfield.appendChild(frag);
  }

  // 7b. Galaksi spiral
  const galaxies = document.getElementById("galaxies");
  if (galaxies && !reducedMotion) {
    for (let i = 0; i < 2; i++) {
      const g = document.createElement("div");
      g.className = "galaxy galaxy-" + (i + 1);
      galaxies.appendChild(g);
    }
  }

  // 7c. Asteroid melayang
  const asteroids = document.getElementById("asteroids");
  if (asteroids && !reducedMotion) {
    const count = isMobile ? 6 : 12;
    for (let i = 0; i < count; i++) {
      const a = document.createElement("span");
      a.className = "asteroid";
      a.style.top = (Math.random() * 100).toFixed(2) + "%";
      a.style.left = (Math.random() * 100).toFixed(2) + "%";
      const size = (4 + Math.random() * 8).toFixed(1);
      a.style.width = size + "px";
      a.style.height = size + "px";
      const dx = (Math.random() - 0.5) * 300;
      const dy = (Math.random() - 0.5) * 300;
      a.style.setProperty("--dx", dx.toFixed(0) + "px");
      a.style.setProperty("--dy", dy.toFixed(0) + "px");
      a.style.animationDuration = (30 + Math.random() * 50).toFixed(1) + "s";
      a.style.animationDelay = (-Math.random() * 30).toFixed(1) + "s";
      asteroids.appendChild(a);
    }
  }

  // 7d. Komet jatuh
  const comets = document.getElementById("comets");
  if (comets && !reducedMotion) {
    const count = isMobile ? 2 : 4;
    for (let i = 0; i < count; i++) {
      const c = document.createElement("span");
      c.className = "comet";
      c.style.top = (Math.random() * 40).toFixed(2) + "%";
      c.style.left = (Math.random() * 30).toFixed(2) + "%";
      c.style.animationDuration = (8 + Math.random() * 8).toFixed(1) + "s";
      c.style.animationDelay = (-Math.random() * 12).toFixed(1) + "s";
      comets.appendChild(c);
    }
  }

  // 7e. Parallax scroll untuk bintang
  if (stars.length && !reducedMotion) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          for (let i = 0; i < stars.length; i++) {
            const depth = parseFloat(stars[i].dataset.depth) || 0.3;
            stars[i].style.transform = `translateY(${y * depth * 0.3}px)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ==========================================================
     8. HORIZONTAL TIMELINE
     ========================================================== */
  const htl = document.getElementById("htimeline");
  const htlPrev = document.getElementById("htl-prev");
  const htlNext = document.getElementById("htl-next");
  const htlProgress = document.getElementById("htl-progress");

  if (htl) {
    const scrollStep = () => {
      const item = htl.querySelector(".htimeline-item");
      if (!item) return 280;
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
     9. LUBANG HITAM — Canvas 2D (FOKUS LOGO, REDUP)
     ========================================================== */
  const canvas = document.getElementById("blackhole-canvas");

  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      let width = 0, height = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
      let particles = [];
      const mouse = { x: null, y: null };
      let animId = null;
      let blackHole = { x: 0, y: 0, radius: 0 };

      const PARTICLE_COUNT_BASE = 80;

      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.parentElement.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        blackHole.x = width > 900 ? width * 0.72 : width * 0.5;
        blackHole.y = height * 0.5;
        blackHole.radius = Math.min(width, height) * 0.15;

        // Sinkronkan posisi logo dengan canvas
        const core = document.querySelector(".hero-blackhole-core");
        if (core) {
          core.style.left = blackHole.x + "px";
          core.style.top = blackHole.y + "px";
        }

        initParticles();
      }

      function initParticles() {
        const count = isMobile
          ? Math.floor(PARTICLE_COUNT_BASE * 0.6)
          : PARTICLE_COUNT_BASE;

        particles = [];
        for (let i = 0; i < count; i++) {
          const r = blackHole.radius * (1.3 + Math.random() * 2.5);
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.002 + Math.random() * 0.004;
          particles.push({
            r,
            angle,
            speed,
            size: 0.6 + Math.random() * 1.4,
            opacity: 0.3 + Math.random() * 0.6,
            hue: 15 + Math.random() * 30,
            baseR: blackHole.radius * (1.3 + (i / count) * 2.5),
          });
        }
      }

      function draw() {
        ctx.clearRect(0, 0, width, height);

        const cx = blackHole.x;
        const cy = blackHole.y;
        const coreR = blackHole.radius;

        // Glow oranye di sekitar horizon
        const glowGrad = ctx.createRadialGradient(cx, cy, coreR * 0.8, cx, cy, coreR * 3.5);
        glowGrad.addColorStop(0, "rgba(255, 144, 11, 0.3)");
        glowGrad.addColorStop(0.4, "rgba(255, 100, 0, 0.1)");
        glowGrad.addColorStop(1, "rgba(255, 80, 0, 0)");
        ctx.fillStyle = glowGrad;
        ctx.fillRect(0, 0, width, height);

        // Partikel cakram aksisi
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.angle += p.speed;

          if (mouse.x !== null && mouse.y !== null) {
            const px = cx + Math.cos(p.angle) * p.r;
            const py = cy + Math.sin(p.angle) * p.r * 0.35;
            const dx = mouse.x - px;
            const dy = mouse.y - py;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 120 && dist > 1) {
              p.r += (120 - dist) * 0.008;
            }
          }

          p.r += (p.baseR - p.r) * 0.02;
          if (p.r < coreR * 1.05) p.r = coreR * 1.05;

          const x = cx + Math.cos(p.angle) * p.r;
          const y = cy + Math.sin(p.angle) * p.r * 0.35;

          const proximity = Math.max(0, 1 - (p.r - coreR) / (coreR * 2.5));
          const alpha = p.opacity * (0.3 + proximity * 0.7);

          ctx.beginPath();
          ctx.arc(x, y, p.size * (0.7 + proximity * 0.6), 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue}, 100%, ${50 + proximity * 25}%, ${alpha})`;
          ctx.fill();
        }

        // Horizon peristiwa
        ctx.beginPath();
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
        ctx.fillStyle = "#000";
        ctx.fill();

        // Foton ring
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 1.02, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 200, 100, 0.6)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        animId = requestAnimationFrame(draw);
      }

      window.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      }, { passive: true });

      window.addEventListener("mouseleave", () => { mouse.x = null; mouse.y = null; });

      let rt = null;
      window.addEventListener("resize", () => {
        clearTimeout(rt);
        rt = setTimeout(resize, 150);
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          if (animId) cancelAnimationFrame(animId);
          animId = null;
        } else if (!animId) {
          draw();
        }
      });

      resize();
      draw();
    }
  }

  /* ==========================================================
     10. MODE LUBANG HITAM — mouse diam menarik teks
     ========================================================== */
  if (!reducedMotion && !isMobile) {
    let idleTimer = null;
    let lastX = 0, lastY = 0;
    const IDLE_DELAY = 1200;
    const PULL_RADIUS = 420;
    const PULL_STRENGTH = 22;

    // Semua elemen yang bisa "tertarik"
    const pullTargets = Array.from(document.querySelectorAll(
      ".hero-title, .hero-desc, .hero-cta, .hero-meta, .project-card, .skill-item, .log-item"
    ));

    function activateBlackHole(x, y) {
      document.body.classList.add("is-blackhole");

      pullTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < PULL_RADIUS && dist > 1) {
          const force = (1 - dist / PULL_RADIUS) * PULL_STRENGTH;
          const tx = (dx / dist) * force;
          const ty = (dy / dist) * force;
          // Rotasi ringan mengikuti sudut
          const rot = (dx / PULL_RADIUS) * 2;

          el.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
          el.style.filter = `blur(${(1 - dist / PULL_RADIUS).toFixed(2)}px)`;
        } else {
          el.style.transform = "";
          el.style.filter = "";
        }
      });
    }

    function deactivateBlackHole() {
      document.body.classList.remove("is-blackhole");
      pullTargets.forEach((el) => {
        el.style.transform = "";
        el.style.filter = "";
      });
    }

    function resetIdle() {
      clearTimeout(idleTimer);
      deactivateBlackHole();
      idleTimer = setTimeout(() => {
        if (lastX && lastY) activateBlackHole(lastX, lastY);
      }, IDLE_DELAY);
    }

    window.addEventListener("mousemove", (e) => {
      const dx = Math.abs(e.clientX - lastX);
      const dy = Math.abs(e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;

      // Hanya reset kalau mouse benar-benar bergerak
      if (dx > 4 || dy > 4) {
        resetIdle();
      }
    }, { passive: true });

    window.addEventListener("mouseleave", () => {
      clearTimeout(idleTimer);
      deactivateBlackHole();
    });

    // Mulai timer idle saat halaman load
    resetIdle();
  }
})();