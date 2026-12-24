import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // o estúdio virou a primeira tela
  redirects: async () => [{ source: "/estudio", destination: "/", permanent: false }],
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};

export default nextConfig;
