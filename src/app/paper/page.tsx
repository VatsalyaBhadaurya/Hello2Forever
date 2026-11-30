import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Paper" };

export default function PaperPage() {
  return (
    <ComingSoon
      tag="Protected reader"
      title="Read the paper"
      description="A login-gated, watermarked reader that renders the paper to canvas — readable on screen, resistant to casual copying, and traceable if shared."
      milestone="arriving in milestone M2 (protected reader)"
    />
  );
}
