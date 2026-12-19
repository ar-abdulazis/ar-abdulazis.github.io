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
     2. NAV PROGRESS
     ========================================================== */
  const navProgress = document.getElementById("nav-progress");

  function onScroll() {
    if (navProgress) {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      navProgress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ==========================================================
     3. REVEAL FALLBACK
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
     4. TANGGAL UPDATE OTOMATIS
     ========================================================== */
  const updatedEl = document.getElementById("docs-updated");
  if (updatedEl) {
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    const now = new Date();
    updatedEl.textContent = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
  }
})();