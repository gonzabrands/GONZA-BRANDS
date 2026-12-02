import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.127.13"],
  outputFileTracingIncludes: { "/*": ["./certs/supabase-ca.crt"] },
};

export default nextConfig;
