import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server build for the production Docker image.
  output: "standalone",
  cacheComponents: true,
  async redirects() {
    return [
      // The old v1 finance sheet download now lives on its Free resources page.
      { source: "/downloads/VAforBnB-Short-Let-Finance-Sheet.xlsx", destination: "/free-resources/short-let-finance-sheet", permanent: true },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
