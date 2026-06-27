/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["firebasestorage.googleapis.com", "www.boat-lifestyle.com"],
  },
    eslint: {
    ignoreDuringBuilds: true,
  },

  webpack: true,
};

export default nextConfig;
