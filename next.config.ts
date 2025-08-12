import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    esmExternals: false,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
