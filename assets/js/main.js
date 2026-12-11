(() => {
  "use strict";

  /* ==========================================================
     1. TEMA TERANG / GELAP
     ========================================================== */
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const STORAGE_KEY = "preferred-theme";

  function applyTheme(theme) {
    const validTheme = theme === "light" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", validTheme);
    const isDark = validTheme === "dark";

    if (toggleBtn) {
      toggleBtn.textContent = isDark ? "☀️" : "🌙";
      toggleBtn.setAttribute("aria-label", isDark ? "Aktifkan tema terang" : "Aktifkan tema gelap");
      toggleBtn.setAttribute("title", isDark ? "Ubah ke tema terang" : "Ubah ke tema gelap");
    }
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(STORAGE_KEY);
  } catch (_) {
    savedTheme = null;
  }

  const initialTheme =
    savedTheme === "dark" || savedTheme === "light"
      ? savedTheme
      : htmlEl.getAttribute("data-theme") || "dark";

  applyTheme(initialTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const currentTheme = htmlEl.getAttribute("data-theme");
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem(STORAGE_KEY, nextTheme);
      } catch (_) {}
    });
  }

  /* ==========================================================
     2. FILTER KATEGORI PROYEK
     ========================================================== */
  const filterBar = document.querySelector(".filter-bar");
  const projectCards = Array.from(
    document.querySelectorAll("#proyek .card[data-category]")
  );

  if (filterBar && projectCards.length > 0) {
    const filterButtons = Array.from(
      filterBar.querySelectorAll(".filter-btn[data-filter]")
    );

    filterBar.addEventListener("click", (event) => {
      const clickedBtn = event.target.closest(".filter-btn[data-filter]");
      if (!clickedBtn) return;

      const selectedFilter = clickedBtn.getAttribute("data-filter");

      filterButtons.forEach((btn) => {
        const isSelected = btn === clickedBtn;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      });

      projectCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const shouldShow =
          selectedFilter === "all" || category === selectedFilter;
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  }

  /* ==========================================================
     3. BACK TO TOP
     ========================================================== */
  const backToTopBtn = document.getElementById("back-to-top");
  const SCROLL_THRESHOLD = 200;

  if (backToTopBtn) {
    const toggleBackToTop = () => {
      const shouldShow = window.scrollY > SCROLL_THRESHOLD;
      backToTopBtn.classList.toggle("is-visible", shouldShow);
    };

    window.addEventListener("scroll", toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ==========================================================
     4. REVEAL ON SCROLL (Intersection Observer)
     ========================================================== */
  const revealEls = document.querySelectorAll(".reveal");

  if (revealEls.length > 0 && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback: tampilkan semua jika IntersectionObserver tidak tersedia
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ==========================================================
     5. BACKGROUND ANIMASI INTERAKTIF (Canvas)
     - Partikel ringan yang terhubung ketika berdekatan
     - Bereaksi terhadap kursor
     - Menyesuaikan warna dengan tema
     ========================================================== */
  const canvas = document.getElementById("bg-canvas");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      let width = 0;
      let height = 0;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      let particles = [];
      const mouse = { x: null, y: null, radius: 140 };
      let animationId = null;

      const PARTICLE_DENSITY = 14000; // makin besar = makin sedikit partikel
      const MAX_PARTICLES = 90;
      const MIN_PARTICLES = 24;
      const LINK_DISTANCE = 130;

      function getAccentColor() {
        // Ambil warna accent dari CSS variable agar sinkron tema
        const styles = getComputedStyle(document.documentElement);
        const accent = styles.getPropertyValue("--accent").trim();
        return accent || "#38bdf8";
      }

      function hexToRgb(hex) {
        const h = hex.replace("#", "").trim();
        if (h.length === 3) {
          return {
            r: parseInt(h[0] + h[0], 16),
            g: parseInt(h[1] + h[1], 16),
            b: parseInt(h[2] + h[2], 16),
          };
        }
        return {
          r: parseInt(h.substring(0, 2), 16),
          g: parseInt(h.substring(2, 4), 16),
          b: parseInt(h.substring(4, 6), 16),
        };
      }

      function rgba(hex, alpha) {
        const { r, g, b } = hexToRgb(hex);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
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
        initParticles();
      }

      function initParticles() {
        const area = width * height;
        const target = Math.max(
          MIN_PARTICLES,
          Math.min(MAX_PARTICLES, Math.floor(area / PARTICLE_DENSITY))
        );

        particles = [];
        for (let i = 0; i < target; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            r: 1 + Math.random() * 1.8,
          });
        }
      }

      function draw() {
        ctx.clearRect(0, 0, width, height);

        const accent = getAccentColor();
        const dotColor = rgba(accent, 0.55);
        const linkColorBase = accent;

        // Gambar garis penghubung
        for (let i = 0; i < particles.length; i++) {
          const p1 = particles[i];

          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < LINK_DISTANCE) {
              const alpha = (1 - dist / LINK_DISTANCE) * 0.28;
              ctx.strokeStyle = rgba(linkColorBase, alpha);
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }

        // Gambar partikel + efek interaksi kursor
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Interaksi dengan mouse
          if (mouse.x !== null && mouse.y !== null) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < mouse.radius && dist > 0.1) {
              const force = (mouse.radius - dist) / mouse.radius;
              p.x += (dx / dist) * force * 1.2;
              p.y += (dy / dist) * force * 1.2;
            }
          }

          // Pergerakan
          p.x += p.vx;
          p.y += p.vy;

          // Pantulan tepi
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          // Jaga dalam batas
          p.x = Math.max(0, Math.min(width, p.x));
          p.y = Math.max(0, Math.min(height, p.y));

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = dotColor;
          ctx.fill();
        }

        animationId = requestAnimationFrame(draw);
      }

      /* --- Event Listeners --- */
      let resizeTimer = null;
      window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
      });

      window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }, { passive: true });

      window.addEventListener("mouseleave", () => {
        mouse.x = null;
        mouse.y = null;
      });

      // Jeda animasi saat tab tidak aktif (hemat resource)
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          if (animationId) cancelAnimationFrame(animationId);
          animationId = null;
        } else if (!animationId) {
          draw();
        }
      });

      // Mulai
      resize();
      draw();
    }
    }

      /* ==========================================================
     6. TIMELINE HORIZONTAL — KONTROL & PROGRESS
     ========================================================== */
  const htl = document.getElementById("htimeline");
  const htlPrev = document.getElementById("htl-prev");
  const htlNext = document.getElementById("htl-next");
  const htlProgress = document.getElementById("htl-progress");

  if (htl) {
    const scrollStep = () => {
      // Geser sebesar lebar satu item + gap
      const item = htl.querySelector(".htimeline-item");
      if (!item) return 280;
      const styles = getComputedStyle(htl);
      const gap = parseFloat(styles.columnGap || styles.gap) || 20;
      return item.getBoundingClientRect().width + gap;
    };

    const updateButtons = () => {
      const maxScroll = htl.scrollWidth - htl.clientWidth;
      const atStart = htl.scrollLeft <= 2;
      const atEnd = htl.scrollLeft >= maxScroll - 2;

      if (htlPrev) htlPrev.disabled = atStart;
      if (htlNext) htlNext.disabled = atEnd;

      // Update progress bar
      if (htlProgress) {
        const total = htl.scrollWidth - htl.clientWidth;
        const ratio = total > 0 ? htl.scrollLeft / total : 0;
        // Progress bar merepresentasikan posisi; lebar tetap 20%
        htlProgress.style.transform = `translateX(${ratio * 400}%)`;
      }
    };

    if (htlPrev) {
      htlPrev.addEventListener("click", () => {
        htl.scrollBy({ left: -scrollStep(), behavior: "smooth" });
      });
    }

    if (htlNext) {
      htlNext.addEventListener("click", () => {
        htl.scrollBy({ left: scrollStep(), behavior: "smooth" });
      });
    }

    htl.addEventListener("scroll", updateButtons, { passive: true });

    // Dukungan keyboard: panah kiri/kanan
    htl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        htl.scrollBy({ left: scrollStep(), behavior: "smooth" });
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        htl.scrollBy({ left: -scrollStep(), behavior: "smooth" });
      }
    });

    // Dukungan drag-to-scroll dengan mouse (desktop)
    let isDown = false;
    let startX = 0;
    let startScroll = 0;

    htl.addEventListener("mousedown", (e) => {
      isDown = true;
      htl.classList.add("is-dragging");
      startX = e.pageX - htl.offsetLeft;
      startScroll = htl.scrollLeft;
    });

    window.addEventListener("mouseup", () => {
      isDown = false;
      htl.classList.remove("is-dragging");
    });

    htl.addEventListener("mouseleave", () => {
      isDown = false;
      htl.classList.remove("is-dragging");
    });

    htl.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - htl.offsetLeft;
      const walk = (x - startX) * 1.5;
      htl.scrollLeft = startScroll - walk;
    });

    // Init state tombol & progress
    // Delay sedikit agar layout sudah terhitung
    requestAnimationFrame(updateButtons);
    window.addEventListener("resize", updateButtons);
  }

})();