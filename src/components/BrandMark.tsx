interface BrandMarkProps {
  /** Variante de contraste según el fondo donde se muestre el logotipo. */
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Logotipo oficial WattCHome conservando los 3 tonos diferenciados:
 * Watt (tinta pino-grafito) · C (bermellón diferencial) · Home (cobalto plano técnico).
 */
export function BrandMark({
  variant = "light",
  className = "text-[17px]",
}: BrandMarkProps) {
  const wattColor = variant === "dark" ? "text-[#F3F6F1]" : "text-[#0E1C16]";
  const cColor = variant === "dark" ? "text-[#FF6B5B]" : "text-[#C93B2B]";
  const homeColor = variant === "dark" ? "text-[#7BB4FF]" : "text-[#1E56A0]";

  return (
    <span
      className={`font-display font-semibold leading-none tracking-[-0.03em] ${className}`}
    >
      <span className={wattColor}>Watt</span>
      <span className={cColor}>C</span>
      <span className={homeColor}>Home</span>
    </span>
  );
}

/**
 * Glifo técnico de vivienda-contador con filamento ámbar cobre integrado.
 */
export function BrandGlyph({
  variant = "light",
  className = "h-5 w-5",
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  const strokeColor = variant === "dark" ? "#F3F6F1" : "#0E1C16";
  const boltColor = variant === "dark" ? "#F4B63D" : "#C87A08";

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.5 11 12 4l8.5 7"
        stroke={strokeColor}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 10.5V19a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-8.5"
        stroke={strokeColor}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.4 9.6 10.2 13.4h2.5l-1.2 3.4 3.3-4.4h-2.4l1.2-2.8Z"
        fill={boltColor}
      />
    </svg>
  );
}
