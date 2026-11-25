/** @type {import('next').NextConfig} */

// Product and category images are served from Cloudflare R2. Only these hosts
// may go through Next's image optimizer, so it can't be used to fetch and
// resize images from anywhere on the internet (at our cost).
// NEXT_PUBLIC_IMAGE_HOST adds one more host, e.g. a custom R2 domain.
const extraHost = process.env.NEXT_PUBLIC_IMAGE_HOST;

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.r2.dev' },
      { protocol: 'https', hostname: '**.r2.cloudflarestorage.com' },
      ...(extraHost ? [{ protocol: 'https', hostname: extraHost }] : []),
    ],
  },
};

export default nextConfig;
