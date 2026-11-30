import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "From Hello to Forever",
    short_name: "Hello2Forever",
    description:
      "A stochastic hazard model of how a conversation becomes a two-year relationship.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f3",
    theme_color: "#1f4e9c",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
