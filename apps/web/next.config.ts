import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Consume @flowguard/shared as TypeScript source (no separate build step).
  transpilePackages: ["@flowguard/shared"],
};

export default nextConfig;
