(() => {
  "use strict";

  /* ==========================================================
     BLOG KURATOR — Hybrid (auto + override)
     ========================================================== */

  const listEl = document.getElementById("blog-list");
  const paginationEl = document.getElementById("blog-pagination");
  const searchEl = document.getElementById("blog-search");
  const filtersEl = document.getElementById("blog-filters");
  const countEl = document.getElementById("blog-count");
  const updatedEl = document.getElementById("blog-updated");

  if (!listEl) return;

  const POSTS_PER_PAGE = 10;

  let allPosts = [];
  let filteredPosts = [];
  let currentPage = 1;
  let currentFilter = "all";
  let currentSearch = "";

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

  function formatDate(dateStr) {
    if (!dateStr) return "-";
    const d = new Date(dateStr + "T00:00:00");
    if (isNaN(d.getTime())) return dateStr;
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  function escapeHtml(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // ==========================================================
  // LOAD: gabung posts-auto.json + posts-override.json
  // ==========================================================
  async function loadPosts() {
    try {
      // Fetch kedua file paralel
      const [autoRes, overrideRes] = await Promise.allSettled([
        fetch("posts-auto.json", { cache: "no-cache" }),
        fetch("posts-override.json", { cache: "no-cache" }),
      ]);

      let autoData = { posts: [], last_updated: null };
      let overrideData = { hidden: [], override: {} };

      if (autoRes.status === "fulfilled" && autoRes.value.ok) {
        autoData = await autoRes.value.json();
      }

      if (overrideRes.status === "fulfilled" && overrideRes.value.ok) {
        overrideData = await overrideRes.value.json();
      }

      let posts = Array.isArray(autoData.posts) ? autoData.posts : [];

      // Terapkan override
      const hiddenSet = new Set(overrideData.hidden || []);
      const overrideMap = overrideData.override || {};

      posts = posts
        .filter((p) => !hiddenSet.has(p.id))
        .map((p) => {
          const ov = overrideMap[p.id] || {};
          return { ...p, ...ov }; // override menimpa field yang ada
        });

      // Sort: terbaru dulu
      posts.sort((a, b) => (a.date < b.date ? 1 : -1));

      allPosts = posts;
      filteredPosts = [...posts];

      buildFilters();
      renderAll();

      // Update info
      if (updatedEl && autoData.last_updated) {
        const d = new Date(autoData.last_updated);
        updatedEl.textContent = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
      }
    } catch (err) {
      console.error("Load error:", err);
      listEl.innerHTML = `
        <div class="blog-empty">
          <span class="empty-icon" aria-hidden="true">⚠</span>
          <p class="empty-text">gagal memuat artikel. coba refresh.</p>
        </div>
      `;
    }
  }

  // ==========================================================
  // BUILD FILTERS — ambil kategori unik dari posts
  // ==========================================================
  function buildFilters() {
    if (!filtersEl) return;

    const categories = [...new Set(allPosts.map((p) => p.category).filter(Boolean))];

    // Urutan kategori: dasar, menengah, lanjut, lalu alfabetis
    const ORDER = ["dasar", "menengah", "lanjut"];
    categories.sort((a, b) => {
      const ia = ORDER.indexOf(a);
      const ib = ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });

    const buttons = categories.map((cat) => `
      <button type="button" class="filter-btn" data-filter="${cat}">${cat}</button>
    `).join("");

    filtersEl.innerHTML = `
      <button type="button" class="filter-btn is-active" data-filter="all">semua</button>
      ${buttons}
    `;
  }

  // ==========================================================
  // APPLY FILTER + SEARCH
  // ==========================================================
  function applyFilter() {
    filteredPosts = allPosts.filter((p) => {
      const matchFilter = currentFilter === "all" || p.category === currentFilter;
      const matchSearch =
        currentSearch === "" ||
        (p.title && p.title.toLowerCase().includes(currentSearch)) ||
        (p.excerpt && p.excerpt.toLowerCase().includes(currentSearch)) ||
        (p.tags && p.tags.some((t) => t.toLowerCase().includes(currentSearch)));
      return matchFilter && matchSearch;
    });
    currentPage = 1;
    renderAll();
  }

  // ==========================================================
  // RENDER
  // ==========================================================
  function renderAll() {
    renderList();
    renderPagination();
    if (countEl) {
      countEl.textContent = `${filteredPosts.length} artikel`;
    }
  }

  function renderList() {
    if (filteredPosts.length === 0) {
      listEl.innerHTML = `
        <div class="blog-empty">
          <span class="empty-icon" aria-hidden="true">∅</span>
          <p class="empty-text">tidak ada artikel yang cocok.</p>
        </div>
      `;
      return;
    }

    const start = (currentPage - 1) * POSTS_PER_PAGE;
    const pageItems = filteredPosts.slice(start, start + POSTS_PER_PAGE);

    const html = pageItems.map((post) => {
      const hasThumb = post.thumbnail && post.thumbnail.trim() !== "";
      const thumbHtml = hasThumb
        ? `<div class="blog-card-thumb">
             <img src="${escapeHtml(post.thumbnail)}" alt="" loading="lazy" decoding="async" />
           </div>`
        : `<div class="blog-card-thumb blog-card-thumb--placeholder">
             <span class="thumb-icon" aria-hidden="true">📄</span>
           </div>`;

      const tagsHtml = (post.tags || []).slice(0, 3).map((t) =>
        `<span class="blog-card-tag">${escapeHtml(t)}</span>`
      ).join("");

      return `
        <a href="${escapeHtml(post.url)}" class="blog-card"
           target="_blank" rel="noopener noreferrer"
           aria-label="${escapeHtml(post.title)} — baca di blogspot">
          ${thumbHtml}
          <div class="blog-card-body">
            <div class="blog-card-meta">
              <time class="blog-card-date" datetime="${escapeHtml(post.date)}">${formatDate(post.date)}</time>
              <span class="blog-card-sep">·</span>
              <span class="blog-card-cat">${escapeHtml(post.category)}</span>
              <span class="blog-card-sep">·</span>
              <span class="blog-card-readtime">${post.readTime || 1} menit</span>
            </div>
            <h2 class="blog-card-title">${escapeHtml(post.title)}</h2>
            <p class="blog-card-excerpt">${escapeHtml(post.excerpt)}</p>
            <div class="blog-card-foot">
              <div class="blog-card-tags">${tagsHtml}</div>
              <span class="blog-card-cta">baca di blogspot <span aria-hidden="true">↗</span></span>
            </div>
          </div>
        </a>
      `;
    }).join("");

    listEl.innerHTML = html;
  }

  function renderPagination() {
    if (!paginationEl) return;

    const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE);

    if (totalPages <= 1) {
      paginationEl.hidden = true;
      paginationEl.innerHTML = "";
      return;
    }

    paginationEl.hidden = false;

    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(`
        <button type="button" class="page-btn${i === currentPage ? " is-active" : ""}"
          data-page="${i}" aria-label="Halaman ${i}"
          ${i === currentPage ? 'aria-current="page"' : ""}>${i}</button>
      `);
    }

    paginationEl.innerHTML = `
      <button type="button" class="page-btn page-btn--nav" data-page="${currentPage - 1}"
        aria-label="Sebelumnya" ${currentPage === 1 ? "disabled" : ""}>←</button>
      ${pages.join("")}
      <button type="button" class="page-btn page-btn--nav" data-page="${currentPage + 1}"
        aria-label="Berikutnya" ${currentPage === totalPages ? "disabled" : ""}>→</button>
    `;
  }

  // ==========================================================
  // EVENTS
  // ==========================================================
  if (filtersEl) {
    filtersEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn[data-filter]");
      if (!btn) return;

      filtersEl.querySelectorAll(".filter-btn").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });

      currentFilter = btn.getAttribute("data-filter");
      applyFilter();
    });
  }

  let searchTimer = null;
  if (searchEl) {
    searchEl.addEventListener("input", (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        currentSearch = e.target.value.toLowerCase().trim();
        applyFilter();
      }, 200);
    });
  }

  if (paginationEl) {
    paginationEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".page-btn[data-page]");
      if (!btn || btn.disabled) return;

      const page = parseInt(btn.getAttribute("data-page"), 10);
      if (isNaN(page)) return;

      currentPage = page;
      renderList();
      renderPagination();
      listEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // ==========================================================
  // INIT
  // ==========================================================
  loadPosts();
})();