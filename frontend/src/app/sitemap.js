// Put this file at: frontend/src/app/sitemap.js
// Next.js serves it automatically at /sitemap.xml
// It lists your main pages and every product link (/collections/all/<slug>).

const SITE_URL = 'https://www.vdgfashion.in';
const API_URL = (process.env.NEXT_PUBLIC_API_URL || SITE_URL).replace(/\/$/, '');

// Rebuild the product list in the sitemap at most once an hour
export const revalidate = 3600;

const STATIC_PAGES = [
  { path: '/', priority: 1.0, changeFrequency: 'daily' },
  { path: '/collections', priority: 0.9, changeFrequency: 'daily' },
  { path: '/categories', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/new-arrivals', priority: 0.8, changeFrequency: 'daily' },
  { path: '/best-sellers', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/offers', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/brands', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/privacy-policy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/return-refund-policy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/shipping-policy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms-conditions', priority: 0.3, changeFrequency: 'yearly' },
];

async function getProducts() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    const res = await fetch(`${API_URL}/api/products/`, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    // If the API is slow or down, still publish the main pages
    return [];
  }
}

export default async function sitemap() {
  const now = new Date();

  const pages = STATIC_PAGES.map((p) => ({
    url: p.path === '/' ? SITE_URL : `${SITE_URL}${p.path}`,
    lastModified: now,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  const seen = new Set();
  const products = [];
  for (const p of await getProducts()) {
    if (!p.slug || seen.has(p.slug)) continue;
    seen.add(p.slug);
    products.push({
      url: `${SITE_URL}/collections/all/${encodeURIComponent(p.slug)}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  return [...pages, ...products];
}