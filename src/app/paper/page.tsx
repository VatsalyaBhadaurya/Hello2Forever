import type { Metadata } from "next";
import { PaperGate } from "@/components/paper/paper-gate";

export const metadata: Metadata = {
  title: "Paper",
  alternates: { canonical: "/paper" },
  description:
    "Read From Hello to Forever in a protected, watermarked reader.",
};

export default function PaperPage() {
  return (
    <section className="mx-auto w-full max-w-4xl px-5 py-14">
      <div className="mb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-paper-line bg-paper-soft px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-soft">
          Protected reader
        </span>
        <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-ink">
          From Hello to Forever
        </h1>
        <p className="mt-2 text-ink-soft">
          A Stochastic Hazard Model of Conversation-to-Relationship Transition ·
          Vatsalya Bhadaurya
        </p>
      </div>

      <PaperGate />
    </section>
  );
}
