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

/**
 * Bombilla pixel-art nítida (crispEdges) para el logotipo del menú de navegación y pie.
 */
export function PixelBulbGlyph({
  className = "h-6 w-6",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Contorno azul marino */}
      <rect x="5" y="1" width="6" height="1" fill="#07142E" />
      <rect x="4" y="2" width="1" height="1" fill="#07142E" />
      <rect x="11" y="2" width="1" height="1" fill="#07142E" />
      <rect x="3" y="3" width="1" height="5" fill="#07142E" />
      <rect x="12" y="3" width="1" height="5" fill="#07142E" />
      <rect x="4" y="8" width="1" height="2" fill="#07142E" />
      <rect x="11" y="8" width="1" height="2" fill="#07142E" />
      <rect x="5" y="10" width="1" height="4" fill="#07142E" />
      <rect x="10" y="10" width="1" height="4" fill="#07142E" />
      <rect x="6" y="14" width="4" height="1" fill="#07142E" />

      {/* Ampolla amarilla pixelada */}
      <rect x="5" y="2" width="6" height="1" fill="#FEF08A" />
      <rect x="4" y="3" width="8" height="5" fill="#FDE047" />
      <rect x="5" y="8" width="6" height="2" fill="#F59E0B" />
      {/* Brillo superior izquierdo */}
      <rect x="5" y="3" width="2" height="2" fill="#FFFDF8" />
      {/* Filamento central */}
      <rect x="7" y="5" width="2" height="3" fill="#C87A08" />
      {/* Casquillo metálico */}
      <rect x="6" y="10" width="4" height="1" fill="#94A3B8" />
      <rect x="6" y="11" width="4" height="1" fill="#64748B" />
      <rect x="6" y="12" width="4" height="1" fill="#94A3B8" />
      <rect x="6" y="13" width="4" height="1" fill="#475569" />
    </svg>
  );
}

/**
 * Rayo pixel-art de marca (⚡) para epígrafes, sellos, estados vacíos y micro-chispas.
 */
export function PixelBoltGlyph({
  className = "h-4 w-4",
  fill = "#FDE047",
  outline = "#07142E",
}: {
  className?: string;
  fill?: string;
  outline?: string;
}) {
  return (
    <svg
      viewBox="0 0 12 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Sombra/contorno pixel */}
      <path
        d="M5 1h4v1h-1v2h-1v2h3v2h-1v1h-1v2h-1v2h-1v2H4v-2h1v-3H2V7h1V5h1V3h1V1Z"
        fill={outline}
        transform="translate(0.5 0.5)"
      />
      {/* Rayo amarillo */}
      <rect x="5" y="1" width="4" height="1" fill={fill} />
      <rect x="4" y="2" width="4" height="2" fill={fill} />
      <rect x="3" y="4" width="4" height="2" fill={fill} />
      <rect x="2" y="6" width="8" height="2" fill={fill} />
      <rect x="5" y="8" width="4" height="2" fill={fill} />
      <rect x="4" y="10" width="4" height="2" fill={fill} />
      <rect x="3" y="12" width="3" height="2" fill={fill} />
      <rect x="3" y="14" width="2" height="1" fill={fill} />
    </svg>
  );
}
