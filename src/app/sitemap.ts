import type { MetadataRoute } from "next";

const BASE = "https://hello2forever.vatsalyaaa.me";
// Fixed date avoids a non-deterministic value during static prerendering.
const LAST_MODIFIED = "2026-12-01";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE}/`, lastModified: LAST_MODIFIED, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE}/model`, lastModified: LAST_MODIFIED, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/test`, lastModified: LAST_MODIFIED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/paper`, lastModified: LAST_MODIFIED, changeFrequency: "yearly", priority: 0.7 },
  ];
}
