/**
 * Inject JSON-LD structured data (for search engines and AI answer engines).
 * Server component: renders a single <script type="application/ld+json">.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe to inline here (no user input).
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
