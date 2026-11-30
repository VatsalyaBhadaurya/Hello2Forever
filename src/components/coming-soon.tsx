type Props = {
  tag: string;
  title: string;
  description: string;
  milestone: string;
};

export function ComingSoon({ tag, title, description, milestone }: Props) {
  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-24">
      <span className="inline-flex items-center gap-2 rounded-full border border-paper-line bg-paper-soft px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-soft">
        {tag}
      </span>
      <h1 className="mt-5 font-serif text-4xl font-bold tracking-tight text-ink">
        {title}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{description}</p>
      <div className="mt-8 rounded-xl border border-dashed border-vblue/30 bg-vblue-wash/50 px-5 py-4 text-sm text-vblue">
        Under construction — {milestone}.
      </div>
    </section>
  );
}
