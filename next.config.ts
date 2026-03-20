import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "inventory.nyc3.cdn.digitaloceanspaces.com",
      },
      {
        protocol: "https",
        hostname: "www.igi.org",
      },
      {
        protocol: "https",
        hostname: "friendlydiamonds.com",
      },
    ],
  },
};

export default nextConfig;
