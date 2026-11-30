import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-paper-line/70 bg-paper-soft/40">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
        <p className="font-serif">
          <span className="text-vblue">From Hello to Forever</span> · a research
          companion by Vatsalya Bhadaurya
        </p>
        <div className="flex items-center gap-5">
          <Link href="/paper" className="hover:text-vblue">
            Paper
          </Link>
          <Link href="/test" className="hover:text-vblue">
            Test your forever
          </Link>
          <span className="text-ink-soft/60">© 2026</span>
        </div>
      </div>
    </footer>
  );
}
