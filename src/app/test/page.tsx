import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Test your forever" };

export default function TestPage() {
  return (
    <ComingSoon
      tag="Test your forever"
      title="A reflection, not a verdict"
      description="Explore how responsiveness, balance and time shape the odds — by hand with sliders, or (with consent) from a chat export. Reflection-first, with an opt-in playful forecast. Your data is processed with consent and never kept."
      milestone="arriving in milestone M4 (the interactive tool)"
    />
  );
}
