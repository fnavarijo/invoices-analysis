import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // exceljs and fast-xml-parser use Node.js built-ins; keep them server-side only
  serverExternalPackages: ['exceljs'],
};

export default nextConfig;
