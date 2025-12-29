import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
  serverExternalPackages: ["better-sqlite3", "fluent-ffmpeg"],
  outputFileTracingExcludes: {
    "*": ["storage/**/*"],
  },
};

export default nextConfig;
