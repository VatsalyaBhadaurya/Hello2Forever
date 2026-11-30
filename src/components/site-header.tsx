"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AuthButton } from "./auth-button";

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
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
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
