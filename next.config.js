/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow any origin to access Next.js dev resources (e.g., HMR). Useful for
  // development environments where the frontend may be served from a different
  // IP or hostname. In production this setting is ignored.
  allowedDevOrigins: ['*'],
  // swcMinify removed — enabled by default and no longer a valid option in Next.js 16
  turbopack: {
    // topLevelAwait is supported natively by Turbopack; no extra config needed.
    // Empty config silences the webpack/turbopack mismatch error.
  },
};
 
export default nextConfig;
