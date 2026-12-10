(() => {
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const STORAGE_KEY = "preferred-theme";

  function applyTheme(theme) {
    const validTheme = theme === "light" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", validTheme);
    const isDark = validTheme === "dark";

    if (toggleBtn) {
      toggleBtn.textContent = isDark ? "☀️" : "🌙";
      toggleBtn.setAttribute(
        "aria-label",
        isDark ? "Aktifkan tema terang" : "Aktifkan tema gelap"
      );
      toggleBtn.setAttribute(
        "title",
        isDark ? "Ubah ke tema terang" : "Ubah ke tema gelap"
      );
    }
  }

  // Inisialisasi tema (aman meskipun dibuka via file:// atau tanpa localStorage)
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
      } catch (_) {
        // Abaikan jika browser membatasi akses localStorage
      }
    });
  }

  // Filter kategori proyek (hanya aktif jika elemen filter ada di halaman)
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

  // Tombol kembali ke atas (berdiri sendiri, tidak bergantung pada .filter-bar)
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
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  }
})();