(() => {
  "use strict";

  const gridEl = document.getElementById("video-grid");
  const searchEl = document.getElementById("video-search");
  const filtersEl = document.getElementById("video-filters");
  const countEl = document.getElementById("video-count");
  const updatedEl = document.getElementById("video-updated");
  const modalEl = document.getElementById("video-modal");
  const modalBackdrop = document.getElementById("video-modal-backdrop");
  const modalClose = document.getElementById("video-modal-close");
  const modalIframe = document.getElementById("video-modal-iframe");
  const modalTitle = document.getElementById("video-modal-title");
  const modalMeta = document.getElementById("video-modal-meta");

  if (!gridEl) return;

  let allVideos = [];
  let filteredVideos = [];
  let currentFilter = "all";
  let currentSearch = "";

  const MONTHS = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];

  function formatDate(dateStr) {
    if (!dateStr) return "-";
    const d = new Date(dateStr + "T00:00:00");
    if (isNaN(d.getTime())) return dateStr;
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatViews(n) {
    if (!n || n < 1) return "0";
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(".0", "") + "M";
    if (n >= 1000) return (n / 1000).toFixed(1).replace(".0", "") + "K";
    return String(n);
  }

  function escapeHtml(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  async function loadVideos() {
    try {
      const res = await fetch("videos.json", { cache: "no-cache" });
      if (!res.ok) throw new Error("gagal memuat videos.json");
      const data = await res.json();
      allVideos = Array.isArray(data.videos) ? data.videos : [];
      filteredVideos = [...allVideos];
      buildFilters();
      renderAll();
      if (updatedEl && data.last_updated) {
        updatedEl.textContent = formatDate(data.last_updated);
      }
    } catch (err) {
      console.error(err);
      gridEl.innerHTML = `
        <div class="video-empty">
          <span class="empty-icon" aria-hidden="true">⚠</span>
          <p class="empty-text">gagal memuat video. coba refresh.</p>
        </div>
      `;
    }
  }

  function buildFilters() {
    if (!filtersEl) return;
    const categories = [...new Set(allVideos.map((v) => v.category).filter(Boolean))];
    categories.sort();
    const buttons = categories.map((cat) => `
      <button type="button" class="filter-btn" data-filter="${cat}">${cat}</button>
    `).join("");
    filtersEl.innerHTML = `
      <button type="button" class="filter-btn is-active" data-filter="all">semua</button>
      ${buttons}
    `;
  }

  function applyFilter() {
    filteredVideos = allVideos.filter((v) => {
      const matchFilter = currentFilter === "all" || v.category === currentFilter;
      const matchSearch =
        currentSearch === "" ||
        (v.title && v.title.toLowerCase().includes(currentSearch)) ||
        (v.description && v.description.toLowerCase().includes(currentSearch));
      return matchFilter && matchSearch;
    });
    renderAll();
  }

  function renderAll() {
    if (filteredVideos.length === 0) {
      gridEl.innerHTML = `
        <div class="video-empty">
          <span class="empty-icon" aria-hidden="true">∅</span>
          <p class="empty-text">tidak ada video yang cocok.</p>
        </div>
      `;
      if (countEl) countEl.textContent = "0 video";
      return;
    }

    const html = filteredVideos.map((video) => `
      <button type="button" class="video-card" data-video-id="${escapeHtml(video.id)}"
        data-title="${escapeHtml(video.title)}"
        data-meta="${escapeHtml(formatDate(video.date))}${video.duration ? ' · ' + escapeHtml(video.duration) : ''}${video.views ? ' · ' + formatViews(video.views) + ' views' : ''}"
        aria-label="Putar video: ${escapeHtml(video.title)}">
        <div class="video-thumb">
          <img src="${escapeHtml(video.thumbnail)}" alt="" loading="lazy" decoding="async" />
          <span class="video-play" aria-hidden="true">▶</span>
          ${video.duration ? `<span class="video-duration">${escapeHtml(video.duration)}</span>` : ""}
        </div>
        <div class="video-info">
          <h2 class="video-title">${escapeHtml(video.title)}</h2>
          <div class="video-meta">
            <span class="video-date">${formatDate(video.date)}</span>
            ${video.views ? `<span class="video-sep">·</span><span class="video-views">${formatViews(video.views)} views</span>` : ""}
          </div>
          <span class="video-cat">${escapeHtml(video.category)}</span>
        </div>
      </button>
    `).join("");

    gridEl.innerHTML = html;
    if (countEl) countEl.textContent = `${filteredVideos.length} video`;

    // Attach click listener
    gridEl.querySelectorAll(".video-card").forEach((card) => {
      card.addEventListener("click", () => {
        const videoId = card.getAttribute("data-video-id");
        const title = card.getAttribute("data-title");
        const meta = card.getAttribute("data-meta");
        openVideoModal(videoId, title, meta);
      });
    });
  }

  function openVideoModal(videoId, title, meta) {
    if (!modalEl || !modalIframe) return;
    modalIframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    if (modalTitle) modalTitle.textContent = title;
    if (modalMeta) modalMeta.textContent = meta;
    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeVideoModal() {
    if (!modalEl || !modalIframe) return;
    modalIframe.src = "";
    modalEl.hidden = true;
    document.body.style.overflow = "";
  }

  if (modalClose) modalClose.addEventListener("click", closeVideoModal);
  if (modalBackdrop) modalBackdrop.addEventListener("click", closeVideoModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalEl && !modalEl.hidden) {
      closeVideoModal();
    }
  });

  if (filtersEl) {
    filtersEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn[data-filter]");
      if (!btn) return;
      filtersEl.querySelectorAll(".filter-btn").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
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

  loadVideos();
})();