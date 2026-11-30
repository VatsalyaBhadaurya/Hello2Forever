"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AuthButton } from "./auth-button";
import { GITHUB_IMPLEMENTATION } from "@/lib/links";

const NAV = [
  { href: "/model", label: "The Model" },
  { href: "/paper", label: "Paper" },
  { href: "/test", label: "Test your forever" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-paper-line/70 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="group flex items-baseline gap-2"
        >
          <span className="font-serif text-xl font-bold tracking-tight text-vblue">
            Hello
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-ink-soft transition-colors group-hover:text-vblue">
            to Forever
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm transition-colors hover:text-vblue ${
                isActive(item.href)
                  ? "font-medium text-vblue"
                  : "text-ink-soft"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={GITHUB_IMPLEMENTATION}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View the implementation on GitHub"
            className="hidden h-9 w-9 place-items-center rounded-full border border-paper-line text-ink-soft transition-colors hover:border-vblue/40 hover:text-vblue sm:grid"
          >
            <GitHubGlyph />
          </a>
          <AuthButton />
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="grid h-9 w-9 place-items-center rounded-full border border-paper-line text-ink-soft md:hidden"
          >
            <Burger open={open} />
          </button>
        </div>
      </div>

      {/* mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-paper-line/70 bg-paper md:hidden"
          >
            <div className="mx-auto flex w-full max-w-6xl flex-col px-5 py-2">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-3 py-3 text-sm transition-colors ${
                    isActive(item.href)
                      ? "bg-vblue-wash font-medium text-vblue"
                      : "text-ink hover:bg-paper-soft"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <a
                href={GITHUB_IMPLEMENTATION}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm text-ink hover:bg-paper-soft"
              >
                <GitHubGlyph /> Implementation on GitHub
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function GitHubGlyph() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.46-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.02 10.02 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

function Burger({ open }: { open: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <line
        x1="2"
        x2="16"
        y1={open ? "9" : "5"}
        y2={open ? "9" : "5"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        transform={open ? "rotate(45 9 9)" : undefined}
      />
      <line
        x1="2"
        x2="16"
        y1="9"
        y2="9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity={open ? 0 : 1}
      />
      <line
        x1="2"
        x2="16"
        y1={open ? "9" : "13"}
        y2={open ? "9" : "13"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        transform={open ? "rotate(-45 9 9)" : undefined}
      />
    </svg>
  );
}
