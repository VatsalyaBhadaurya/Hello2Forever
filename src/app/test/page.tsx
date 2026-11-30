import type { Metadata } from "next";
import { TestExperience } from "@/components/test/test-experience";

export const metadata: Metadata = {
  title: "Test your forever",
  alternates: { canonical: "/test" },
  description:
    "A reflection, not a verdict. Explore how responsiveness, balance and time shape the odds, by hand or from a chat.",
};

export default function TestPage() {
  return (
    <section className="mx-auto w-full max-w-4xl px-5 py-14">
      <header className="mx-auto mb-8 max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-paper-line bg-paper-soft px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-soft">
          Test your forever
        </span>
        <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          A reflection, not a verdict
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          See how small, repeatable habits (turning toward each other, evening
          out who reaches first, investing time) move the model&apos;s odds.
          It&apos;s a toy built on the paper&apos;s calibrated model, and it is
          meant for your own reflection, never to score another person.
        </p>
      </header>

      <TestExperience />

      <p className="mt-10 text-center text-xs text-ink-soft/80">
        Built on the paper&apos;s calibrated model, not fitted to real couples.
        Responsiveness is a lever you control; chemistry is not.
      </p>
    </section>
  );
}
