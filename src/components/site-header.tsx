import Link from "next/link";
import { AuthButton } from "./auth-button";

const NAV = [
  { href: "/model", label: "The Model" },
  { href: "/paper", label: "Paper" },
  { href: "/test", label: "Test your forever" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-paper-line/70 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5">
        <Link href="/" className="group flex items-baseline gap-2">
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
              className="text-sm text-ink-soft transition-colors hover:text-vblue"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <AuthButton />
      </div>
    </header>
  );
}
