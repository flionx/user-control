import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/shared"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css"
      }
    }
  },
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    agentFeedback: false
  }
};

export default nextConfig;
