import type { NextConfig } from 'next';

// Speed (Item 1): public files were served with `max-age=0`, so every image, brand logo, film and script was re-checked
// with the server each time it was needed (the same picture was requested two to five times in one visit, and every return
// visit re-validated everything). Content-hashed files never change, so they are immutable; the others are cached for a day
// and refreshed in the background, so an update still reaches visitors within a day without blocking the page.
const DAY = 'public, max-age=86400, stale-while-revalidate=604800';
const nextConfig: NextConfig = {
  // The design's logic classes start timers/animations in componentDidMount and were written for
  // a single mount (the design runtime did not use StrictMode), so keep dev behaviour identical.
  reactStrictMode: false,
  experimental: { agentUpgrade: 'security' },
  async headers() {
    return [
      { source: '/assets/noise/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: DAY }] },
      { source: '/:file(se-[a-z0-9-]+\\.js)', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }] },
    ];
  },
};

export default nextConfig;
