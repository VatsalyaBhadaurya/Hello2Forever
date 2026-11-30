import type { Metadata, Viewport } from "next";
import { Inter, Tinos } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JsonLd } from "@/components/json-ld";

const SITE_URL = "https://hello2forever.vatsalyaaa.me";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const tinos = Tinos({
  variable: "--font-tinos",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "From Hello to Forever",
    template: "%s · From Hello to Forever",
  },
  description:
    "A stochastic hazard model of conversation-to-relationship transition. 7.1% of conversations become forever. Here is the math.",
  applicationName: "From Hello to Forever",
  category: "science",
  keywords: [
    "relationship formation",
    "survival analysis",
    "competing risks",
    "hazard model",
    "Markov chain",
    "VATS model",
    "computational social science",
    "online dating",
    "chemistry ceiling",
  ],
  authors: [{ name: "Vatsalya Bhadaurya" }],
  creator: "Vatsalya Bhadaurya",
  publisher: "Vatsalya Bhadaurya",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    title: "From Hello to Forever",
    description:
      "7.1% of conversations become forever. A stochastic hazard model of how a hello becomes a two-year relationship.",
    url: SITE_URL,
    siteName: "From Hello to Forever",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "From Hello to Forever",
    description:
      "7.1% of conversations become forever. A stochastic hazard model of how a hello becomes a two-year relationship.",
  },
};

export const viewport: Viewport = {
  themeColor: "#1f4e9c",
  colorScheme: "light",
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "From Hello to Forever",
  url: SITE_URL,
  description:
    "A stochastic hazard model of how a conversation becomes a two-year relationship.",
  inLanguage: "en",
  author: { "@type": "Person", name: "Vatsalya Bhadaurya" },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Vatsalya Bhadaurya",
  url: SITE_URL,
  jobTitle: "Researcher",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${tinos.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <JsonLd data={websiteSchema} />
        <JsonLd data={personSchema} />
        <AuthProvider>
          <SiteHeader />
          <main className="flex flex-1 flex-col">{children}</main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
