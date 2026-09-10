/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    // Defaults to local backend; override with API_INTERNAL_URL env var in production
    const api = process.env.API_INTERNAL_URL || "http://localhost:5000";
    return [
      {
        source: "/api/:path*",
        destination: `${api}/api/:path*`,
      },
      // Serve uploaded car images saved by the NestJS backend
      {
        source: "/uploads/:path*",
        destination: `${api}/uploads/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "unsplash.com" },
      { protocol: "https", hostname: "**.paypal.com" },
      { protocol: "http", hostname: "localhost" },
      // Allow next/image to load uploads served by the Heroku backend
      { protocol: "https", hostname: "**.herokuapp.com" },
    ],
  },
};

module.exports = nextConfig;
