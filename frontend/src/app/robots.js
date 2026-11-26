// Put this file at: frontend/src/app/robots.js
// Next.js serves it automatically at /robots.txt

const SITE_URL = 'https://www.vdgfashion.in';

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/',
          '/account',
          '/cart',
          '/checkout',
          '/orders',
          '/wishlist',
          '/order-success',
          '/payment-success',
          '/payment-failure',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}