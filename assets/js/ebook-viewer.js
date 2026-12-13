(() => {
  "use strict";

  const titleEl = document.getElementById("viewer-title");
  const excerptEl = document.getElementById("viewer-excerpt");
  const badgeEl = document.getElementById("viewer-badge");
  const metaEl = document.getElementById("viewer-meta");
  const highlightsEl = document.getElementById("viewer-highlights");
  const testimonialEl = document.getElementById("viewer-testimonial");
  const guaranteeEl = document.getElementById("viewer-guarantee");
  const actionsEl = document.getElementById("viewer-actions");
  const frameEl = document.getElementById("viewer-frame");
  const filenameEl = document.getElementById("viewer-filename");
  const downloadEl = document.getElementById("viewer-download");

  if (!frameEl) return;

  function escapeHtml(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  async function init() {
    const file = getParam("file");
    const id = getParam("id");

    if (!file) {
      if (titleEl) titleEl.textContent = "File tidak ditemukan";
      if (excerptEl) excerptEl.textContent = "Parameter file tidak ada di URL.";
      return;
    }

    // Set PDF
    frameEl.src = file;
    if (filenameEl) filenameEl.textContent = file.split("/").pop();

    // Load metadata ebook
    if (id) {
      try {
        const res = await fetch("ebooks.json", { cache: "no-cache" });
        if (res.ok) {
          const data = await res.json();
          const ebook = (data.ebooks || []).find((e) => e.id === id);
          if (ebook) renderInfo(ebook);
        }
      } catch (_) {}
    } else {
      // Fallback: cari berdasarkan nama file
      try {
        const res = await fetch("ebooks.json", { cache: "no-cache" });
        if (res.ok) {
          const data = await res.json();
          const ebook = (data.ebooks || []).find((e) => e.file === file);
          if (ebook) renderInfo(ebook);
        }
      } catch (_) {}
    }

    // Tombol download
    if (downloadEl) {
      downloadEl.href = file;
      downloadEl.hidden = false;
    }
  }

  function renderInfo(ebook) {
    const isPremium = ebook.type === "premium";

    if (titleEl) titleEl.textContent = ebook.title;
    if (excerptEl) excerptEl.textContent = ebook.excerpt || "";

    if (badgeEl) {
      badgeEl.textContent = isPremium ? "PREMIUM" : "GRATIS";
      badgeEl.className = "viewer-badge " + (isPremium ? "viewer-badge--premium" : "viewer-badge--free");
    }

    // Meta
    if (metaEl) {
      const items = [];
      if (ebook.pages) items.push(`📄 ${ebook.pages} halaman`);
      if (ebook.readTime) items.push(`⏱ ${ebook.readTime}`);
      if (isPremium && ebook.rating) {
        items.push(`⭐ ${ebook.rating}${ebook.ratingCount ? ` (${ebook.ratingCount})` : ""}`);
      }
      if (isPremium && ebook.soldCount) items.push(`🔥 ${ebook.soldCount} terjual`);
      metaEl.innerHTML = items.map(i => `<span class="viewer-meta-item">${escapeHtml(i)}</span>`).join("");
    }

    // Highlights
    if (highlightsEl && ebook.highlights && ebook.highlights.length) {
      highlightsEl.innerHTML = `
        <div class="viewer-highlights-title">Yang akan Anda pelajari:</div>
        <ul class="viewer-highlights-list">
          ${ebook.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join("")}
        </ul>
      `;
    }

    // Testimonial
    if (testimonialEl && ebook.testimonial && ebook.testimonial.text) {
      testimonialEl.hidden = false;
      testimonialEl.innerHTML = `
        <p>"${escapeHtml(ebook.testimonial.text)}"</p>
        ${ebook.testimonial.author ? `<cite>— ${escapeHtml(ebook.testimonial.author)}</cite>` : ""}
      `;
    }

    // Guarantee
    if (guaranteeEl && ebook.guarantee) {
      guaranteeEl.hidden = false;
      guaranteeEl.textContent = "✅ " + ebook.guarantee;
    }

    // Actions
    if (actionsEl) {
      if (isPremium) {
        actionsEl.innerHTML = `
          <a href="${escapeHtml(ebook.buyUrl)}" target="_blank" rel="noopener noreferrer"
             class="ebook-btn ebook-btn--primary ebook-btn--large">
            beli ${escapeHtml(ebook.price || "")} ↗
          </a>
          <p class="viewer-note">Ini halaman sample. Beli versi lengkap untuk akses semua bab.</p>
        `;
      } else {
        actionsEl.innerHTML = `
          <a href="${escapeHtml(ebook.file)}" download
             class="ebook-btn ebook-btn--primary ebook-btn--large">
            unduh ebook
          </a>
        `;
      }
    }
  }

  init();
})();