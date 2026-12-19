(() => {
  "use strict";

   /* ==========================================================
     1. TEMA — Light / Dark / System
     ========================================================== */
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const STORAGE_KEY = "preferred-theme";

  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)");
  const systemPrefersLight = window.matchMedia("(prefers-color-scheme: light)");

  function applyTheme(mode) {
    const valid = mode === "light" || mode === "dark" || mode === "system"
      ? mode
      : "system";

    htmlEl.setAttribute("data-theme", valid);

    const labelEl = document.getElementById("theme-label");
    if (labelEl) {
      const labels = { light: "Light", dark: "Dark", system: "System" };
      labelEl.textContent = labels[valid];
    }

    if (toggleBtn) {
      const labels = {
        light: "Mode terang — klik untuk mode gelap",
        dark: "Mode gelap — klik untuk mode sistem",
        system: "Mode sistem — klik untuk mode terang",
      };
      toggleBtn.setAttribute("aria-label", labels[valid]);
      toggleBtn.setAttribute("title", labels[valid]);
    }
  }

  let savedTheme = null;
  try { savedTheme = localStorage.getItem(STORAGE_KEY); } catch (_) {}

  const initialMode = (savedTheme === "dark" || savedTheme === "light" || savedTheme === "system")
    ? savedTheme
    : "system";

  applyTheme(initialMode);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current = htmlEl.getAttribute("data-theme");
      let next;
      if (current === "system") next = "light";
      else if (current === "light") next = "dark";
      else next = "system";

      applyTheme(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
    });
  }

  systemPrefersDark.addEventListener("change", () => {
    if (htmlEl.getAttribute("data-theme") === "system") {
      applyTheme("system");
    }
  });

  systemPrefersLight.addEventListener("change", () => {
    if (htmlEl.getAttribute("data-theme") === "system") {
      applyTheme("system");
    }
  });

  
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
     8. TERMINAL TYPING ANIMATION — Hero
     ========================================================== */
  const terminalBody = document.getElementById("terminal-body");

  if (terminalBody && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const TERMINAL_LINES = [
      { type: "comment", text: "# Profil" },
      { type: "blank" },
      { type: "key", key: "nama", value: "Asep Ropi Abdul Azis" },
      { type: "key", key: "peran", value: "Web · Otomasi · Garmen" },
      { type: "key", key: "lokasi", value: "Indonesia" },
      { type: "blank" },
      { type: "key-label", key: "stack" },
      { type: "list-item", value: "HTML/CSS/JS" },
      { type: "list-item", value: "Python" },
      { type: "list-item", value: "Shell / Linux" },
      { type: "list-item", value: "Seamly2D · CLO 3D" },
      { type: "blank" },
      { type: "key", key: "fokus", value: "Solusi praktis & terukur" },
      { type: "loading" },
    ];

    const TYPING_SPEED = 28;
    const LINE_DELAY = 120;
    const LOADING_DURATION = 900;
    const PAUSE_BEFORE_LOOP = 4000;

    let terminalAnimTimeout = null;

    function esc(str) {
      const div = document.createElement("div");
      div.textContent = str;
      return div.innerHTML;
    }

    function createLine(num) {
      const line = document.createElement("div");
      line.className = "terminal-line";
      const numEl = document.createElement("span");
      numEl.className = "line-num";
      numEl.textContent = num;
      const content = document.createElement("span");
      content.className = "line-content";
      line.appendChild(numEl);
      line.appendChild(content);
      terminalBody.appendChild(line);

      // Auto-scroll ke bawah
      if (terminalBody.parentElement) {
        terminalBody.parentElement.scrollTop = terminalBody.parentElement.scrollHeight;
      }

      return { line, content };
    }

    function typeText(el, text, callback) {
      let i = 0;
      el.classList.add("typing-cursor");

      function tick() {
        if (i <= text.length) {
          el.textContent = text.slice(0, i);
          i++;
          terminalAnimTimeout = setTimeout(tick, TYPING_SPEED);
        } else {
          el.classList.remove("typing-cursor");
          if (callback) callback();
        }
      }
      tick();
    }

    function renderLine(entry, lineNum, callback) {
      if (entry.type === "blank") {
        createLine(lineNum);
        terminalAnimTimeout = setTimeout(callback, LINE_DELAY);
        return;
      }

      if (entry.type === "loading") {
        const { line, content } = createLine(lineNum);
        line.classList.add("terminal-line--active");

        const loadingWrap = document.createElement("span");
        loadingWrap.className = "terminal-loading";
        loadingWrap.innerHTML = `
          <span class="loading-prompt">$</span>
          <span class="loading-text">menjalankan profil.sh</span>
          <span class="loading-bar"><span class="loading-bar-fill"></span></span>
          <span class="loading-status">...</span>
        `;
        content.appendChild(loadingWrap);

        const barFill = loadingWrap.querySelector(".loading-bar-fill");
        const statusEl = loadingWrap.querySelector(".loading-status");

        requestAnimationFrame(() => {
          barFill.style.width = "100%";
        });

        terminalAnimTimeout = setTimeout(() => {
          statusEl.textContent = "✓";
          statusEl.classList.add("loading-status--done");
          callback();
        }, LOADING_DURATION);
        return;
      }

      const { content } = createLine(lineNum);
      const temp = document.createElement("span");
      temp.className = "line-render";
      content.appendChild(temp);

      let plainText = "";
      let htmlBuilder = "";

      if (entry.type === "comment") {
        plainText = entry.text;
        htmlBuilder = `<span class="syn-key">${esc(entry.text)}</span>`;
      } else if (entry.type === "key") {
        plainText = `${entry.key}: "${entry.value}"`;
        htmlBuilder = `<span class="syn-key">${esc(entry.key)}</span> <span class="syn-op">:</span> <span class="syn-str">"${esc(entry.value)}"</span>`;
      } else if (entry.type === "key-label") {
        plainText = `${entry.key}:`;
        htmlBuilder = `<span class="syn-key">${esc(entry.key)}</span><span class="syn-op">:</span>`;
      } else if (entry.type === "list-item") {
        plainText = ` - "${entry.value}"`;
        htmlBuilder = ` <span class="syn-op">-</span> <span class="syn-str">"${esc(entry.value)}"</span>`;
      }

      typeText(temp, plainText, () => {
        content.innerHTML = htmlBuilder;
        terminalAnimTimeout = setTimeout(callback, LINE_DELAY);
      });
    }

    function renderAll() {
      // PENTING: clear timeout lama dulu
      if (terminalAnimTimeout) {
        clearTimeout(terminalAnimTimeout);
        terminalAnimTimeout = null;
      }

      // Kosongkan konten
      terminalBody.innerHTML = "";

      // Reset scroll ke atas
      if (terminalBody.parentElement) {
        terminalBody.parentElement.scrollTop = 0;
      }

      let i = 0;

      function next() {
        if (i >= TERMINAL_LINES.length) {
          terminalAnimTimeout = setTimeout(() => {
            renderAll();
          }, PAUSE_BEFORE_LOOP);
          return;
        }
        const entry = TERMINAL_LINES[i];
        const lineNum = i + 1;
        renderLine(entry, lineNum, () => {
          i++;
          next();
        });
      }
      next();
    }

    renderAll();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (terminalAnimTimeout) clearTimeout(terminalAnimTimeout);
      } else {
        renderAll();
      }
    });
  } else if (terminalBody) {
    // Fallback tanpa animasi
    const TERMINAL_LINES = [
      { type: "comment", text: "# Profil" },
      { type: "blank" },
      { type: "key", key: "nama", value: "Asep Ropi Abdul Azis" },
      { type: "key", key: "peran", value: "Web · Otomasi · Garmen" },
      { type: "key", key: "lokasi", value: "Indonesia" },
      { type: "blank" },
      { type: "key-label", key: "stack" },
      { type: "list-item", value: "HTML/CSS/JS" },
      { type: "list-item", value: "Python" },
      { type: "list-item", value: "Shell / Linux" },
      { type: "list-item", value: "Seamly2D · CLO 3D" },
      { type: "blank" },
      { type: "key", key: "fokus", value: "Solusi praktis & terukur" },
      { type: "loading" },
    ];

    function esc(str) {
      const div = document.createElement("div");
      div.textContent = str;
      return div.innerHTML;
    }

    let html = "";
    TERMINAL_LINES.forEach((entry, idx) => {
      const num = idx + 1;
      if (entry.type === "blank") {
        html += `<div class="terminal-line"><span class="line-num">${num}</span><span class="line-content"></span></div>`;
      } else if (entry.type === "comment") {
        html += `<div class="terminal-line"><span class="line-num">${num}</span><span class="line-content"><span class="syn-key">${esc(entry.text)}</span></span></div>`;
      } else if (entry.type === "key") {
        html += `<div class="terminal-line"><span class="line-num">${num}</span><span class="line-content"><span class="syn-key">${esc(entry.key)}</span> <span class="syn-op">:</span> <span class="syn-str">"${esc(entry.value)}"</span></span></div>`;
      } else if (entry.type === "key-label") {
        html += `<div class="terminal-line"><span class="line-num">${num}</span><span class="line-content"><span class="syn-key">${esc(entry.key)}</span><span class="syn-op">:</span></span></div>`;
      } else if (entry.type === "list-item") {
        html += `<div class="terminal-line"><span class="line-num">${num}</span><span class="line-content"> <span class="syn-op">-</span> <span class="syn-str">"${esc(entry.value)}"</span></span></div>`;
      } else if (entry.type === "loading") {
        html += `<div class="terminal-line terminal-line--active"><span class="line-num">${num}</span><span class="line-content"><span class="loading-status loading-status--done">✓</span></span></div>`;
      }
    });
    terminalBody.innerHTML = html;
  }

})();