const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://ar-abdulazis.github.io';
const TODAY = new Date().toISOString().split('T')[0];

// Halaman statis
const staticPages = [
  { url: '/',                       priority: 1.0, changefreq: 'weekly'  },
  { url: '/dokumentasi/',           priority: 0.9, changefreq: 'weekly'  },
  { url: '/dokumentasi/blog/',      priority: 0.8, changefreq: 'weekly'  },
  { url: '/dokumentasi/ebook/',     priority: 0.8, changefreq: 'monthly' },
  { url: '/dokumentasi/video/',     priority: 0.8, changefreq: 'weekly'  },
];

// Cari semua file .html di folder posts (blog)
function findBlogPosts(dir) {
  const postsDir = path.join(__dirname, '..', 'dokumentasi', 'blog', 'posts');
  if (!fs.existsSync(postsDir)) return [];

  const files = fs.readdirSync(postsDir);
  return files
    .filter((f) => f.endsWith('.html'))
    .map((f) => ({
      url: `/dokumentasi/blog/posts/${f}`,
      priority: 0.7,
      changefreq: 'monthly',
    }));
}

async function main() {
  const blogPosts = findBlogPosts();
  const allUrls = [...staticPages, ...blogPosts];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (p) => `  <url>
    <loc>${BASE_URL}${p.url}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  fs.writeFileSync(path.join(__dirname, '..', 'sitemap.xml'), xml);
  console.log(`✅ sitemap.xml generated with ${allUrls.length} URLs`);
}

main();