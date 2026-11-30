import type { Metadata } from "next";
import { Inter, Tinos } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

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
  metadataBase: new URL("https://hello2forever.vatsalyaaa.me"),
  title: {
    default: "From Hello to Forever",
    template: "%s · From Hello to Forever",
  },
  description:
    "A stochastic hazard model of conversation-to-relationship transition. 7.1% of conversations become forever — here is the math.",
  keywords: [
    "relationship formation",
    "survival analysis",
    "competing risks",
    "VATS model",
    "computational social science",
  ],
  authors: [{ name: "Vatsalya Bhadaurya" }],
  openGraph: {
    title: "From Hello to Forever",
    description:
      "7.1% of conversations become forever. A stochastic hazard model of how a hello becomes a two-year relationship.",
    url: "https://hello2forever.vatsalyaaa.me",
    siteName: "From Hello to Forever",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "From Hello to Forever",
    description:
      "7.1% of conversations become forever. A stochastic hazard model of how a hello becomes a two-year relationship.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${tinos.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <AuthProvider>
          <SiteHeader />
          <main className="flex flex-1 flex-col">{children}</main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
