(() => {
  "use strict";

  /* ==========================================================
     ARTICLE — Navigasi prev/next
     ========================================================== */

  const navEl = document.getElementById("article-nav");
  if (!navEl) return;

  const POSTS_JSON_URL = "../posts.json";

  async function loadNav() {
    try {
      const res = await fetch(POSTS_JSON_URL, { cache: "no-cache" });
      if (!res.ok) return;
      const data = await res.json();
      const posts = Array.isArray(data.posts) ? data.posts : [];
      posts.sort((a, b) => (a.date < b.date ? 1 : -1));

      // Cari slug artikel ini dari URL
      const currentFile = window.location.pathname.split("/").pop();
      const currentIdx = posts.findIndex((p) =>
        p.file.endsWith(currentFile)
      );

      if (currentIdx === -1) return;

      const prev = posts[currentIdx - 1]; // lebih baru
      const next = posts[currentIdx + 1]; // lebih lama

      const links = [];

      if (next) {
        links.push(`
          <a href="../${next.file}" class="article-nav-link article-nav-link--prev">
            <span class="nav-dir">← sebelumnya</span>
            <span class="nav-title">${escapeHtml(next.title)}</span>
          </a>
        `);
      }

      if (prev) {
        links.push(`
          <a href="../${prev.file}" class="article-nav-link article-nav-link--next">
            <span class="nav-dir">berikutnya →</span>
            <span class="nav-title">${escapeHtml(prev.title)}</span>
          </a>
        `);
      }

      if (links.length === 0) {
        navEl.hidden = true;
      } else {
        navEl.innerHTML = links.join("");
      }
    } catch (_) {
      // diam saja
    }
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  loadNav();
})();