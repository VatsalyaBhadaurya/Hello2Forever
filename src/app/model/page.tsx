import type { Metadata } from "next";
import Link from "next/link";
import { model, pct, BAND_KEYS } from "@/lib/model-data";
import { GITHUB_IMPLEMENTATION } from "@/lib/links";
import { Reveal, Figure } from "@/components/model/reveal";
import { StageChain } from "@/components/model/stage-chain";
import { FunnelChart } from "@/components/model/funnel-chart";
import { CliffChart } from "@/components/model/cliff-chart";
import { ConditionalChart } from "@/components/model/conditional-chart";
import { SurvivalChart } from "@/components/model/survival-chart";
import { CeilingChart } from "@/components/model/ceiling-chart";
import { HeatmapChart } from "@/components/model/heatmap-chart";

export const metadata: Metadata = {
  title: "The Model",
  alternates: { canonical: "/model" },
  description:
    "An interactive walk through the VATS stage chain: the funnel, the four-week cliff, attunement, and the chemistry ceiling.",
};

const ltr = model.surv_ltr_by_band as Record<string, number>;
const gap = ltr[BAND_KEYS.high] / ltr[BAND_KEYS.low];

export default function ModelPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-14">
      {/* header */}
      <header className="mx-auto max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-paper-line bg-paper-soft px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-soft">
          The VATS model
        </span>
        <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          How a hello becomes forever
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          A relationship is modelled as a chain of five stages observed week by
          week. Each week a couple advances, dissolves, or stays put. Of{" "}
          {pct(model.p_ltr)} of sustained conversations reach a two-year
          relationship, and most of the uncertainty is resolved, usually
          negatively, in the first month. Explore the pieces below.
        </p>
      </header>

      {/* stage chain */}
      <section className="mt-14">
        <Reveal>
          <Figure
            n={1}
            title="The stage chain"
            caption={
              <>
                Each week a dyad in a stage advances with probability{" "}
                <em>a</em>, dissolves with <em>d</em>, or stays. Both Long-term
                and Dissolved are absorbing. Click a stage to see how the
                forecast climbs with each one survived.
              </>
            }
          >
            <StageChain />
          </Figure>
        </Reveal>
      </section>

      {/* funnel */}
      <section className="mt-12">
        <Reveal>
          <div className="mx-auto mb-5 max-w-3xl">
            <h2 className="font-serif text-2xl font-bold text-ink">
              The first gate is the narrow one
            </h2>
            <p className="mt-2 text-ink-soft">
              {((1 - model.funnel_n[1] / model.funnel_n[0]) * 100).toFixed(0)}%
              of contacts never reach Rapport. After that, each stage keeps most
              of the dyads that reach it, and {pct(model.cond_on_stage[3], 0)} of
              committed dyads last two years.
            </p>
          </div>
          <Figure
            n={2}
            title="Dyads reaching each stage"
            caption={`Simulated cohort of ${model.funnel_n[0].toLocaleString()} sustained conversations over a 260-week horizon.`}
          >
            <FunnelChart />
          </Figure>
        </Reveal>
      </section>

      {/* cliff + conditional */}
      <section className="mt-12">
        <Reveal>
          <div className="mx-auto mb-5 max-w-3xl">
            <h2 className="font-serif text-2xl font-bold text-ink">
              The four-week cliff
            </h2>
            <p className="mt-2 text-ink-soft">
              Most endings come early: {pct(model.share_dissolved_by_week4, 0)}{" "}
              of all dyads end within four weeks, with a median ending in week{" "}
              {model.median_dissolve_week.toFixed(0)}. A dyad that survives the
              first month has passed the steepest part of the risk curve, and
              each stage survived raises the forecast.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <Figure
              n={3}
              title="Dissolutions by week"
              caption="Weeks 1–20. Weeks 1–4 highlighted."
            >
              <CliffChart />
            </Figure>
            <Figure
              n={4}
              title="Forecast after surviving a stage"
              caption="P(forever) among dyads that reached each stage; multipliers give the jump from the previous stage."
            >
              <ConditionalChart />
            </Figure>
          </div>
        </Reveal>
      </section>

      {/* survival by attunement */}
      <section className="mt-12">
        <Reveal>
          <div className="mx-auto mb-5 max-w-3xl">
            <h2 className="font-serif text-2xl font-bold text-ink">
              Attunement separates everything
            </h2>
            <p className="mt-2 text-ink-soft">
              Split the cohort by how often partners turn toward each other&apos;s
              bids for connection. The bands match the 33% and 86% turn-toward
              rates that distinguished divorcing from lasting newlyweds. The gap
              opens within weeks and ends as a{" "}
              <strong className="text-vblue">{gap.toFixed(0)}×</strong>{" "}
              difference in long-term outcomes.
            </p>
          </div>
          <Figure
            n={5}
            title="Still together, by attunement band"
            caption="Share of dyads still active or long-term, by week since first contact."
          >
            <SurvivalChart />
          </Figure>
        </Reveal>
      </section>

      {/* chemistry ceiling */}
      <section className="mt-12">
        <Reveal>
          <div className="mx-auto mb-5 max-w-3xl">
            <h2 className="font-serif text-2xl font-bold text-ink">
              The chemistry ceiling
            </h2>
            <p className="mt-2 text-ink-soft">
              A model on observable behaviour predicts forever with an AUC of{" "}
              {model.auc_obs.toFixed(2)}. Hand it the hidden chemistry term and
              it reaches {model.auc_orc.toFixed(2)}. That gap, larger than any
              single observable signal except attunement, is the part of
              attraction that behaviour alone cannot forecast.
            </p>
          </div>
          <Figure
            n={6}
            title="Signal importance & the chemistry ceiling"
            caption="Drop in test AUC when each signal is shuffled, and the hatched gap between behaviour and the chemistry-aware oracle."
          >
            <CeilingChart />
          </Figure>
        </Reveal>
      </section>

      {/* heatmap */}
      <section className="mt-12">
        <Reveal>
          <div className="mx-auto mb-5 max-w-3xl">
            <h2 className="font-serif text-2xl font-bold text-ink">
              Two levers you can feel
            </h2>
            <p className="mt-2 text-ink-soft">
              For an otherwise average dyad, raising attunement moves the
              forecast far more than raising symmetry by the same amount. Hover
              the grid to compare.
            </p>
          </div>
          <Figure
            n={7}
            title="Forecast over attunement × symmetry"
            caption="Other signals held at the population mean; 20,000 simulated dyads per cell."
          >
            <div className="mx-auto max-w-md">
              <HeatmapChart />
            </div>
          </Figure>
        </Reveal>
      </section>

      {/* closing */}
      <section className="mt-16 rounded-2xl border border-paper-line bg-paper-soft/50 p-8 text-center">
        <h2 className="font-serif text-2xl font-bold text-ink">
          Read the full argument, or try it on a conversation
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-ink-soft">
          Every number here comes from the paper&apos;s own simulator. The
          reader shows the full derivation; the tool lets you feel the levers.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/paper"
            className="inline-flex items-center justify-center rounded-full bg-vblue px-6 py-3 text-sm font-medium text-white shadow-card transition-transform hover:-translate-y-0.5"
          >
            Read the paper
          </Link>
          <Link
            href="/test"
            className="inline-flex items-center justify-center rounded-full border border-paper-line bg-paper px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-vblue/40 hover:text-vblue"
          >
            Test your forever ♥
          </Link>
          <a
            href={GITHUB_IMPLEMENTATION}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-paper-line bg-paper px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-vblue/40 hover:text-vblue"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.46-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.02 10.02 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" />
            </svg>
            View the implementation
          </a>
        </div>
      </section>

      <p className="mt-10 text-center text-xs text-ink-soft/80">
        Every figure here comes from the paper&apos;s model, a careful
        calibration, not a claim about real couples.
      </p>
    </div>
  );
}
