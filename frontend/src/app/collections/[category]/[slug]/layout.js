// Put this file at:
// frontend/src/app/collections/[category]/[slug]/layout.js
// (in the same folder as the page.js that is already there)
//
// Gives every product link its own title, description, share image, canonical
// address and Product structured data. It runs on the server, so Google and
// WhatsApp can read it. The page itself (page.js) is not changed.

const SITE_URL = 'https://www.vdgfashion.in';
const API_URL = (process.env.NEXT_PUBLIC_API_URL || SITE_URL).replace(/\/$/, '');
const CACHE_MS = 5 * 60 * 1000; // keep the product list in memory for 5 minutes
const RETRY_MS = 30 * 1000;     // if the API fails, wait 30 seconds before trying again

let cache = { at: 0, bySlug: null, byId: null };
let inFlight = null;
let lastFail = 0;

async function loadProducts() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${API_URL}/api/products/`, {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const list = await res.json();
    if (!Array.isArray(list)) return null;

    const bySlug = new Map();
    const byId = new Map();
    for (const p of list) {
      // keep only the fields we need, to save memory
      const slim = {
        id: p.id,
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        price: p.price,
        description: p.description,
        image: p.image,
        stock: p.stock,
        rating: p.rating,
        reviews_count: p.reviews_count,
      };
      if (p.slug && !bySlug.has(p.slug)) bySlug.set(p.slug, slim);
      byId.set(String(p.id), slim);
    }
    return { bySlug, byId };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function getProduct(rawSlug) {
  const now = Date.now();
  const stale = !cache.bySlug || now - cache.at > CACHE_MS;
  const recentlyFailed = now - lastFail < RETRY_MS;

  if (stale && !recentlyFailed) {
    if (!inFlight) {
      inFlight = loadProducts()
        .then((data) => {
          if (data) {
            cache = { at: Date.now(), ...data };
          } else {
            lastFail = Date.now();
          }
          return data;
        })
        .finally(() => {
          inFlight = null;
        });
    }
    await inFlight;
  }

  if (!cache.bySlug) return null;
  let key = String(rawSlug || '');
  try {
    key = decodeURIComponent(key);
  } catch {}
  return cache.bySlug.get(key) || cache.byId.get(key) || null;
}

function cleanText(text) {
  return String(text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function shorten(text, max) {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

function imageUrl(src) {
  if (!src) return `${SITE_URL}/logo.png`;
  let url = String(src);
  if (url.startsWith('/')) url = `${API_URL}${url}`;
  // make sure product photos use https on the live domain
  return url.replace(/^http:\/\/(www\.)?vdgfashion\.in/, 'https://www.vdgfashion.in');
}

function productUrl(product, fallbackSlug) {
  return `${SITE_URL}/collections/all/${encodeURIComponent(product.slug || fallbackSlug)}`;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {}; // fall back to the site-wide title and description

  const url = productUrl(product, slug);
  const title = `${product.name} | VDG Fashion`;
  const description =
    shorten(cleanText(product.description), 155) ||
    `Buy ${product.name} online from VDG Fashion, Virudhunagar.`;
  const image = imageUrl(product.image);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: product.name,
      description,
      url,
      siteName: 'VDG Fashion',
      locale: 'en_IN',
      type: 'website',
      images: [{ url: image, alt: product.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description,
      images: [image],
    },
  };
}

export default async function ProductRouteLayout({ children, params }) {
  const { slug } = await params;
  const product = await getProduct(slug);

  let jsonLd = null;
  if (product) {
    const url = productUrl(product, slug);
    const price = Number(product.price);
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description:
        shorten(cleanText(product.description), 300) ||
        `Buy ${product.name} online from VDG Fashion.`,
      image: [imageUrl(product.image)],
      sku: product.sku || String(product.id),
      url,
      offers: {
        '@type': 'Offer',
        url,
        priceCurrency: 'INR',
        price: Number.isFinite(price) ? price.toFixed(2) : undefined,
        availability:
          Number(product.stock) > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
      },
    };
    // only add ratings when real reviews exist
    if (Number(product.reviews_count) > 0 && Number(product.rating) > 0) {
      jsonLd.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: String(product.rating),
        reviewCount: String(product.reviews_count),
      };
    }
  }

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      )}
      {children}
    </>
  );
}