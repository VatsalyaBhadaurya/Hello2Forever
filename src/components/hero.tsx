"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const STATS = [
  { value: "7.1%", label: "of conversations become a two-year relationship" },
  { value: "60%", label: "have ended within four weeks" },
  { value: "14×", label: "more likely when partners turn toward each other" },
  { value: "0.84 → 0.94", label: "AUC gap: the chemistry we can't forecast" },
];

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Hero() {
  return (
    <section className="paper-grain relative overflow-hidden">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:py-28">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <motion.img
          src="/mascot.svg"
          alt="Two friendly chat bubbles falling for each other"
          width={96}
          height={72}
          initial={{ opacity: 0, y: -10, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.1 }}
          className="mb-4 h-16 w-auto sm:h-20"
        />
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-paper-line bg-paper/70 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-soft"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-vred" />
          A stochastic hazard model of falling in love
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.05 }}
          className="font-serif text-5xl font-bold leading-[1.05] tracking-tight text-ink sm:text-7xl"
        >
          From <span className="text-vblue">Hello</span> to{" "}
          <span className="text-vblue">Forever</span>.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.12 }}
          className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl"
        >
          Every forever began as a conversation — but very few conversations
          become forever. This is the math of that gap: a five-stage survival
          model of how a hello turns into a two-year relationship, and what
          moves the odds.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.19 }}
          className="mt-9 flex flex-col gap-3 sm:flex-row"
        >
          <Link
            href="/test"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-vblue px-6 py-3 text-base font-medium text-white shadow-card transition-transform hover:-translate-y-0.5"
          >
            Test your forever ♥
          </Link>
          <Link
            href="/paper"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-paper-line bg-paper px-6 py-3 text-base font-medium text-ink transition-colors hover:border-vblue/40 hover:text-vblue"
          >
            Read the paper
          </Link>
        </motion.div>

        <motion.dl
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08, delayChildren: 0.3 } },
          }}
          className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-paper-line bg-paper-line shadow-card lg:grid-cols-4"
        >
          {STATS.map((s) => (
            <motion.div
              key={s.value}
              variants={{
                hidden: { opacity: 0, y: 10 },
                show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
              }}
              className="bg-paper p-5"
            >
              <dt className="font-serif text-3xl font-bold text-vblue">
                {s.value}
              </dt>
              <dd className="mt-1.5 text-sm leading-snug text-ink-soft">
                {s.label}
              </dd>
            </motion.div>
          ))}
        </motion.dl>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-6 text-xs text-ink-soft/80"
        >
          All figures are properties of a calibrated model, not empirical claims
          about real couples.
        </motion.p>
      </div>
    </section>
  );
}
