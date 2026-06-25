import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep these as runtime requires from node_modules instead of bundling them.
  // pdfkit reads its built-in font metrics (.afm) from its package directory at
  // runtime, which only works when it is left external.
  serverExternalPackages: ["pdfkit"],
};

export default nextConfig;
