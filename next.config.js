/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:5000/api/:path*",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/api/:path*",
        // 👑 Force the forwarded header to look for your active port 3000 tenant slot
        headers: [{ key: "x-forwarded-host", value: "localhost:3000" }],
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "://unsplash.com" },
      { protocol: "https", hostname: "**.paypal.com" },
    ],
  },
};

module.exports = nextConfig;
