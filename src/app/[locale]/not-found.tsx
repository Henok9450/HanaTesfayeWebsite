import Link from "next/link";

export default function LocaleNotFound() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-28 text-center space-y-6">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">404</p>
      <h1 className="font-serif text-4xl font-medium text-forest sm:text-5xl">
        Page Not Found
      </h1>
      <p className="text-base text-charcoal/80">
        The requested page could not be located. Please return to the homepage or explore our practice areas.
      </p>
      <div className="pt-4">
        <Link
          href="/en"
          className="inline-flex items-center bg-forest px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-ivory hover:bg-forest-deep"
        >
          Return Home
        </Link>
      </div>
    </section>
  );
}
