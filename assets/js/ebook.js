(() => {
  "use strict";

  const gridEl = document.getElementById("ebook-grid");
  const searchEl = document.getElementById("ebook-search");
  const filtersEl = document.getElementById("ebook-filters");
  const countEl = document.getElementById("ebook-count");
  const updatedEl = document.getElementById("ebook-updated");

  if (!gridEl) return;

  let allEbooks = [];
  let filteredEbooks = [];
  let currentFilter = "all";
  let currentSearch = "";

  const MONTHS = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];

  function formatDate(dateStr) {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  function escapeHtml(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  async function loadEbooks() {
    try {
      const res = await fetch("ebooks.json", { cache: "no-cache" });
      if (!res.ok) throw new Error("gagal memuat ebooks.json");
      const data = await res.json();
      allEbooks = Array.isArray(data.ebooks) ? data.ebooks : [];
      filteredEbooks = [...allEbooks];
      buildFilters();
      renderAll();
      if (updatedEl && data.last_updated) {
        updatedEl.textContent = formatDate(data.last_updated);
      }
    } catch (err) {
      console.error(err);
      gridEl.innerHTML = `
        <div class="ebook-empty">
          <span class="empty-icon" aria-hidden="true">⚠</span>
          <p class="empty-text">gagal memuat ebook. coba refresh.</p>
        </div>
      `;
    }
  }

  function buildFilters() {
    if (!filtersEl) return;
    const categories = [...new Set(allEbooks.map((e) => e.category).filter(Boolean))];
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
    filteredEbooks = allEbooks.filter((e) => {
      const matchFilter = currentFilter === "all" || e.category === currentFilter;
      const matchSearch =
        currentSearch === "" ||
        (e.title && e.title.toLowerCase().includes(currentSearch)) ||
        (e.excerpt && e.excerpt.toLowerCase().includes(currentSearch));
      return matchFilter && matchSearch;
    });
    renderAll();
  }

  function renderAll() {
    if (filteredEbooks.length === 0) {
      gridEl.innerHTML = `
        <div class="ebook-empty">
          <span class="empty-icon" aria-hidden="true">∅</span>
          <p class="empty-text">tidak ada ebook yang cocok.</p>
        </div>
      `;
      if (countEl) countEl.textContent = "0 ebook";
      return;
    }

    const html = filteredEbooks.map((ebook) => {
      const isPremium = ebook.type === "premium";
      const hasThumb = ebook.thumbnail && ebook.thumbnail.trim() !== "";

      const thumbHtml = hasThumb
        ? `<div class="ebook-card-thumb"><img src="${escapeHtml(ebook.thumbnail)}" alt="" loading="lazy" /></div>`
        : `<div class="ebook-card-thumb ebook-card-thumb--placeholder">
             <span class="thumb-icon" aria-hidden="true">${isPremium ? "🔒" : "📘"}</span>
           </div>`;

      const badgeHtml = isPremium
        ? `<span class="ebook-badge ebook-badge--premium">PREMIUM</span>`
        : `<span class="ebook-badge ebook-badge--free">GRATIS</span>`;

      // Rating & sold (khusus premium)
      let ratingHtml = "";
      if (isPremium && (ebook.rating || ebook.soldCount)) {
        const ratingPart = ebook.rating
          ? `<span class="rating-star">★</span> <span class="rating-value">${ebook.rating}</span>${ebook.ratingCount ? ` <span class="rating-count">(${ebook.ratingCount})</span>` : ""}`
          : "";
        const soldPart = ebook.soldCount ? `<span class="sold-count">${ebook.soldCount} terjual</span>` : "";
        if (ratingPart || soldPart) {
          ratingHtml = `<div class="ebook-card-rating">${ratingPart}${ratingPart && soldPart ? '<span class="rating-sep">·</span>' : ""}${soldPart}</div>`;
        }
      }

      // Meta: halaman + readTime
      const metaHtml = `
        <div class="ebook-card-meta">
          <span class="meta-item">📄 ${ebook.pages} halaman</span>
          ${ebook.readTime ? `<span class="meta-item">⏱ ${escapeHtml(ebook.readTime)}</span>` : ""}
        </div>
      `;

      // Highlights
      let highlightsHtml = "";
      if (ebook.highlights && ebook.highlights.length > 0) {
        highlightsHtml = `
          <div class="ebook-card-highlights">
            <span class="highlights-title">Yang akan Anda pelajari:</span>
            <ul class="highlights-list">
              ${ebook.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join("")}
            </ul>
          </div>
        `;
      }

      // Testimonial
      let testimonialHtml = "";
      if (ebook.testimonial && ebook.testimonial.text) {
        testimonialHtml = `
          <blockquote class="ebook-card-testimonial">
            <p>"${escapeHtml(ebook.testimonial.text)}"</p>
            ${ebook.testimonial.author ? `<cite>— ${escapeHtml(ebook.testimonial.author)}</cite>` : ""}
          </blockquote>
        `;
      }

      // Guarantee
      let guaranteeHtml = "";
      if (ebook.guarantee) {
        guaranteeHtml = `<div class="ebook-card-guarantee">✅ ${escapeHtml(ebook.guarantee)}</div>`;
      }

      // Actions
      let actionsHtml;
      if (isPremium) {
        actionsHtml = `
          <div class="ebook-card-actions">
            <a href="viewer.html?file=${encodeURIComponent(ebook.file)}&id=${encodeURIComponent(ebook.id)}"
               class="ebook-btn ebook-btn--ghost">
              baca sample
            </a>
            <a href="${escapeHtml(ebook.buyUrl)}" target="_blank" rel="noopener noreferrer"
               class="ebook-btn ebook-btn--primary">
              beli ${escapeHtml(ebook.price || "")} ↗
            </a>
          </div>
        `;
      } else {
        actionsHtml = `
          <div class="ebook-card-actions">
            <a href="viewer.html?file=${encodeURIComponent(ebook.file)}&id=${encodeURIComponent(ebook.id)}"
               class="ebook-btn ebook-btn--primary">
              baca
            </a>
            <a href="${escapeHtml(ebook.file)}" download class="ebook-btn ebook-btn--ghost">
              unduh
            </a>
          </div>
        `;
      }

      return `
        <article class="ebook-card${isPremium ? " ebook-card--premium" : ""}">
          ${thumbHtml}
          <div class="ebook-card-body">
            <div class="ebook-card-top">
              ${badgeHtml}
              <span class="ebook-card-cat">${escapeHtml(ebook.category)}</span>
            </div>
            <h2 class="ebook-card-title">${escapeHtml(ebook.title)}</h2>
            ${ratingHtml}
            <p class="ebook-card-excerpt">${escapeHtml(ebook.excerpt)}</p>
            ${metaHtml}
            ${highlightsHtml}
            ${testimonialHtml}
            ${guaranteeHtml}
            ${actionsHtml}
          </div>
        </article>
      `;
    }).join("");

    gridEl.innerHTML = html;
    if (countEl) countEl.textContent = `${filteredEbooks.length} ebook`;
  }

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

  loadEbooks();
})();