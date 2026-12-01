import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // 90 is used for the hero's main image.
    qualities: [75, 90],
  },
  turbopack: {
    rules: {
      "*.css": {
        // CSS Modules (*.module.css) must be left out: re-emitting them as
        // plain "*.css" strips their scoping and every `styles.x` becomes "".
        condition: { not: { path: /\.module\.css$/ } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
