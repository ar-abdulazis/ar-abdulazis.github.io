(() => {
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const STORAGE_KEY = "preferred-theme";

  if (!toggleBtn) return;

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    toggleBtn.textContent = isDark ? "☀️" : "🌙";
    toggleBtn.setAttribute(
      "aria-label",
      isDark ? "Aktifkan tema terang" : "Aktifkan tema gelap",
    );
    toggleBtn.setAttribute(
      "title",
      isDark ? "Ubah ke tema terang" : "Ubah ke tema gelap",
    );
  }

  // Prioritas: 1) pilihan tersimpan pengguna, 2) atribut awal di HTML
  const savedTheme = localStorage.getItem(STORAGE_KEY);
  const initialTheme =
    savedTheme === "dark" || savedTheme === "light"
      ? savedTheme
      : htmlEl.getAttribute("data-theme") || "dark";

  applyTheme(initialTheme);

  toggleBtn.addEventListener("click", () => {
    const currentTheme = htmlEl.getAttribute("data-theme");
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    localStorage.setItem(STORAGE_KEY, nextTheme);
  });
})();

(() => {
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const STORAGE_KEY = "preferred-theme";

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    const isDark = theme === "dark";

    if (toggleBtn) {
      toggleBtn.textContent = isDark ? "☀️" : "🌙";
      toggleBtn.setAttribute(
        "aria-label",
        isDark ? "Aktifkan tema terang" : "Aktifkan tema gelap",
      );
      toggleBtn.setAttribute(
        "title",
        isDark ? "Ubah ke tema terang" : "Ubah ke tema gelap",
      );
    }
  }

  if (toggleBtn) {
    const savedTheme = localStorage.getItem(STORAGE_KEY);
    const initialTheme =
      savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : htmlEl.getAttribute("data-theme") || "dark";

    applyTheme(initialTheme);

    toggleBtn.addEventListener("click", () => {
      const currentTheme = htmlEl.getAttribute("data-theme");
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      localStorage.setItem(STORAGE_KEY, nextTheme);
    });
  }

  // Filter kategori proyek
  const filterBar = document.querySelector(".filter-bar");
  const projectCards = Array.from(
    document.querySelectorAll("#proyek .card[data-category]"),
  );

  if (filterBar && projectCards.length > 0) {
    const filterButtons = Array.from(
      filterBar.querySelectorAll(".filter-btn[data-filter]"),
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
})();
