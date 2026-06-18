/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Audio files can be large; allow bigger server action / route bodies handled per-route.
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
