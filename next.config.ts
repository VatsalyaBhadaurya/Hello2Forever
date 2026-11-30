import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Keep firebase-admin as a real node_module at runtime (its dynamic requires
  // don't survive bundling, which crashes the serverless function on Vercel).
  serverExternalPackages: ["firebase-admin"],
  // Ensure the gated PDF is bundled into the /api/paper serverless function
  // (it is read at runtime, so the tracer won't include it automatically).
  outputFileTracingIncludes: {
    "/api/paper": ["./paper/From_Hello_to_Forever_Vatsalya_Bhadaurya.pdf"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        // Let Firebase Auth's sign-in popup talk back to the opener.
        source: "/:path*",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
      {
        // Ensure the pdf.js worker is served as a module script.
        source: "/pdf.worker.6.5.438.mjs",
        headers: [
          { key: "Content-Type", value: "text/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
