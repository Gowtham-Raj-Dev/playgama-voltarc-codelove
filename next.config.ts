import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
  allowedDevOrigins: ["192.168.*.*"],
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
