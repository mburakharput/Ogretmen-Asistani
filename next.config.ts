import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingIncludes: {'/api/sinif-taslak': ['./lib/class-templates/assets/**/*'], '/api/kitap-formu': ['./lib/class-templates/assets/**/*']},
};

export default nextConfig;
