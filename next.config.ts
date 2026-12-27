import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  serverExternalPackages: ['node:sqlite'],
  outputFileTracingIncludes: {
    '/api/sinif-taslak': ['./lib/class-templates/assets/**/*'],
    '/api/kitap-formu': ['./lib/class-templates/assets/**/*'],
    '/api/*': ['./desktop/local-data/**/*'],
  },
};

export default nextConfig;
