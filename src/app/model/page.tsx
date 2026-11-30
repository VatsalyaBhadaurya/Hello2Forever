import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "The Model" };

export default function ModelPage() {
  return (
    <ComingSoon
      tag="The VATS model"
      title="How a hello becomes forever"
      description="An interactive walk through the five-stage survival chain — Contact, Rapport, Dating, Committed, Long-term — and the four signals that drive it: Velocity, Attunement, Time and Symmetry."
      milestone="arriving in milestone M3 (model storytelling)"
    />
  );
}
