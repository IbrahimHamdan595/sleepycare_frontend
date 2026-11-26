/** @type {import('next').NextConfig} */

// Product and category images are served from Cloudflare R2. Only these hosts
// may go through Next's image optimizer, so it can't be used to fetch and
// resize images from anywhere on the internet (at our cost).
// NEXT_PUBLIC_IMAGE_HOST adds one more host, e.g. a custom R2 domain.
const extraHost = process.env.NEXT_PUBLIC_IMAGE_HOST;

// Sent with every page. The CSP only covers what can't break the shop: no
// framing by other sites (clickjacking), no plugins, no <base> rewrites.
// A script/style policy needs nonces for Next's inline scripts and the
// Instagram embeds, so it is left for later.
const securityHeaders = [
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.r2.dev' },
      { protocol: 'https', hostname: '**.r2.cloudflarestorage.com' },
      ...(extraHost ? [{ protocol: 'https', hostname: extraHost }] : []),
    ],
  },
};

export default nextConfig;
