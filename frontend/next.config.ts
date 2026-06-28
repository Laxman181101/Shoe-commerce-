import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // @ts-ignore - Next.js config accepts this but types might be outdated
  allowedDevOrigins: ['192.168.29.65', '10.231.111.174'],
};

export default nextConfig;
