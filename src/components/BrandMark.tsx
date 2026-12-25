interface BrandMarkProps {
  /** Variante de contraste según el fondo donde se muestre el logotipo. */
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Marca oficial WattCHome (Watt Calc Home) con la letra C central en rojo brillante (#FF2D20).
 */
export function BrandMark({
  variant = "light",
  className = "text-lg sm:text-xl",
}: BrandMarkProps) {
  const wattColor = variant === "dark" ? "text-white" : "text-[#0A192F]";
  const homeColor = variant === "dark" ? "text-[#ADD8E6]" : "text-[#0000CD]";

  return (
    <span className={`font-extrabold tracking-tight ${className}`}>
      <span className={wattColor}>Watt</span>
      <span className="text-[#FF2D20]">C</span>
      <span className={homeColor}>Home</span>
    </span>
  );
}
