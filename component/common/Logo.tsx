interface LogoProps {
  /** Height utilities for the row the name sits in. */
  className?: string;
  /** White for the orange header, otherwise the brand orange. */
  tone?: "color" | "white";
}

/** The QuiteUp logo: the name as text, until the drawn logo is ready. */
export function Logo({ className = "h-8", tone = "color" }: LogoProps) {
  return (
    <span
      className={`inline-flex items-center font-(family-name:--font-logo) text-[2rem] leading-none font-semibold whitespace-nowrap ${
        tone === "white" ? "text-white" : "text-(--color-primary)"
      } ${className}`}
    >
      QuiteUp
    </span>
  );
}
