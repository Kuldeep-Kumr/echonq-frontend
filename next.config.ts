import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@echonq/shared-types"],
};

export default nextConfig;
