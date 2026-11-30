"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GITHUB_IMPLEMENTATION } from "@/lib/links";

const STATS = [
  { value: "7.1%", label: "of conversations become a two-year relationship" },
  { value: "60%", label: "have ended within four weeks" },
  { value: "14×", label: "more likely when partners turn toward each other" },
  { value: "0.84 → 0.94", label: "AUC gap: the chemistry we can't forecast" },
];

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Hero() {
  return (
    <section className="paper-grain relative flex flex-1 items-center overflow-hidden">
      <div className="mx-auto w-full max-w-6xl -translate-y-[2vh] px-5 py-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <motion.img
          src="/mascot.svg"
          alt="Two friendly chat bubbles falling for each other"
          width={96}
          height={72}
          initial={{ opacity: 0, y: -10, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.1 }}
          className="mb-3 h-12 w-auto sm:h-14"
        />
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="mb-3 inline-flex items-center gap-2 rounded-full border border-paper-line bg-paper/70 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-soft"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-vred" />
          A stochastic hazard model of falling in love
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.05 }}
          className="font-serif text-4xl font-bold leading-[1.04] tracking-tight text-ink sm:text-6xl"
        >
          From <span className="text-vblue">Hello</span> to{" "}
          <span className="text-vblue">Forever</span>.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.12 }}
          className="mt-3 max-w-2xl text-base leading-relaxed text-ink-soft sm:mt-4 sm:text-lg"
        >
          Every forever began as a conversation, but very few conversations
          become forever. This is the math of that gap: a five-stage survival
          model of how a hello turns into a two-year relationship, and what
          moves the odds.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.19 }}
          className="mt-6 flex flex-col gap-3 sm:flex-row"
        >
          <Link
            href="/test"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-vblue px-5 py-2.5 text-sm font-medium text-white shadow-card transition-transform hover:-translate-y-0.5 sm:text-base"
          >
            Test your forever ♥
          </Link>
          <Link
            href="/paper"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-paper-line bg-paper px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-vblue/40 hover:text-vblue sm:text-base"
          >
            Read the paper
          </Link>
          <a
            href={GITHUB_IMPLEMENTATION}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-paper-line bg-paper px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-vblue/40 hover:text-vblue sm:text-base"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.46-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.02 10.02 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" />
            </svg>
            View the code
          </a>
        </motion.div>

        <motion.dl
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08, delayChildren: 0.3 } },
          }}
          className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-paper-line bg-paper-line shadow-card lg:grid-cols-4"
        >
          {STATS.map((s) => (
            <motion.div
              key={s.value}
              variants={{
                hidden: { opacity: 0, y: 10 },
                show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
              }}
              className="bg-paper p-4"
            >
              <dt className="font-serif text-2xl font-bold text-vblue sm:text-3xl">
                {s.value}
              </dt>
              <dd className="mt-1 text-xs leading-snug text-ink-soft sm:text-sm">
                {s.label}
              </dd>
            </motion.div>
          ))}
        </motion.dl>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-4 text-xs text-ink-soft/80"
        >
          All figures are properties of a calibrated model, not empirical claims
          about real couples.
        </motion.p>
      </div>
    </section>
  );
}
