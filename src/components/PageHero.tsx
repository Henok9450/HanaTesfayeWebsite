export function PageHero({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="border-b editorial-border bg-ivory-soft">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-4xl font-serif text-4xl font-medium tracking-tight text-forest sm:text-5xl lg:text-6xl leading-[1.12]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-charcoal/80">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
