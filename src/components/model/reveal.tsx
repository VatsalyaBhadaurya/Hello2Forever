"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Figure({
  n,
  title,
  caption,
  children,
}: {
  n: number;
  title: string;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="rounded-2xl border border-paper-line bg-paper p-5 shadow-card sm:p-7">
      <div className="mb-4 flex items-baseline gap-2">
        <span className="font-serif text-sm font-bold text-vblue">
          Fig. {n}
        </span>
        <h3 className="font-serif text-lg font-bold text-ink">{title}</h3>
      </div>
      {children}
      <figcaption className="mt-4 text-sm leading-relaxed text-ink-soft">
        {caption}
      </figcaption>
    </figure>
  );
}
