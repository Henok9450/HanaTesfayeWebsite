import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Variant = "primary" | "secondary" | "ivory" | "ghost";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-forest text-ivory border border-forest hover:bg-forest-deep hover:border-gold focus-visible:ring-forest",
  secondary:
    "bg-transparent text-forest border border-forest/30 hover:border-forest hover:bg-forest/5 focus-visible:ring-forest",
  ivory:
    "bg-ivory text-forest border border-ivory hover:bg-gold hover:text-ivory hover:border-gold focus-visible:ring-ivory",
  ghost:
    "bg-transparent text-forest hover:text-gold border border-transparent px-0 focus-visible:ring-forest",
};

export function EditorialLink({
  href,
  children,
  variant = "primary",
  withArrow = true,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  withArrow?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-medium tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${variantClasses[variant]} ${className}`}
    >
      <span>{children}</span>
      {withArrow && (
        <ArrowRight
          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
          aria-hidden="true"
        />
      )}
    </Link>
  );
}
