interface BrandMarkProps {
  /** Variante de contraste según el fondo donde se muestre el logotipo. */
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Logotipo oficial WattCHome conservando los 3 tonos diferenciados:
 * Watt (tinta neutra) · C (bermellón de marca) · Home (cobalto instrumento).
 */
export function BrandMark({
  variant = "light",
  className = "text-[17px]",
}: BrandMarkProps) {
  const wattColor = variant === "dark" ? "text-[#F7F6F2]" : "text-[#14181F]";
  const cColor = variant === "dark" ? "text-[#EF4444]" : "text-[#CE2C24]";
  const homeColor = variant === "dark" ? "text-[#93C5FD]" : "text-[#1D4ED8]";

  return (
    <span className={`font-semibold leading-none tracking-[-0.02em] ${className}`}>
      <span className={wattColor}>Watt</span>
      <span className={cColor}>C</span>
      <span className={homeColor}>Home</span>
    </span>
  );
}

/**
 * Glifo plano monocromo de casa-medidor para acompañar al wordmark sin efectos ni auras.
 */
export function BrandGlyph({
  variant = "light",
  className = "h-5 w-5",
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  const strokeColor = variant === "dark" ? "#F7F6F2" : "#14181F";
  const boltColor = variant === "dark" ? "#F59E0B" : "#E08E0B";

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
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 10.5V19a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-8.5"
        stroke={strokeColor}
        strokeWidth="1.75"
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
