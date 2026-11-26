/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // Tells browsers to use HTTPS only for 6 months. Delete this line if you want to wait.
  { key: 'Strict-Transport-Security', value: 'max-age=15552000' },
];

const nextConfig = {
  devIndicators: false,

  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },

  images: {
    // "unoptimized: true" was removed: Next.js now resizes and compresses images
    // while serving them. Your original files stay untouched.
    formats: ['image/webp'],
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000',
        pathname: '/media/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/media/**',
      },
      {
        protocol: 'https',
        hostname: 'vdgfashion.in',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: 'vdgfashion.in',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.vdgfashion.in',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;