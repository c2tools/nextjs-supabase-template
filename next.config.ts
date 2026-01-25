import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use standalone output for Lambda deployment
  output: "standalone",
};

export default nextConfig;
