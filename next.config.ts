import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  // La guía de uso (docs/guia/*.md) se lee en el servidor en tiempo de ejecución.
  outputFileTracingIncludes: {
    "/[workspace]/**": ["./docs/guia/**/*.md"],
  },
};

export default nextConfig;
