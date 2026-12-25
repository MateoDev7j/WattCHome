"use client";

import type { CSSProperties } from "react";

interface PixelLightningMarqueeProps {
  direction: "ltr" | "rtl";
  durationSeconds?: number;
  boltCount?: number;
}

/**
 * Rayo pixel-art recto y afilado: parte superior ancha, punta inferior estrecha,
 * contorno negro grueso (#000000) y brillo interior amarillo (#FFD700) con sombreado naranja (#F97316).
 */
export function SharpPixelBoltIcon({ size = 26 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 16 18"
      width={size}
      height={Math.round((size * 18) / 16)}
      shapeRendering="crispEdges"
      className="shrink-0"
      aria-hidden="true"
    >
      {/* Contorno negro grueso recto y afilado (#000000) */}
      <path
        fill="#000000"
        d="M5 0h9v2h-1v2h-1v2h3v2h-1v1h-1v1h-1v1h-1v1h-1v2H9v2H8v2H5v-2h1v-2h1v-2h1v-2H2V8h1V6h1V4h1V0Z"
      />
      {/* Relleno amarillo eléctrico principal (#FFD700) */}
      <path
        fill="#FFD700"
        d="M6 1h7v1h-1v2h-1v2h-1v1h4v1h-1v1h-1v1h-1v1h-1v1H9v2H8v2H6v-2h1v-2h1v-2h1V9H3V8h1V6h1V4h1V1Z"
      />
      {/* Brillo superior-izquierdo amarillo claro (#FFF7AE) */}
      <rect x="6" y="1" width="3" height="1" fill="#FFF7AE" />
      <rect x="6" y="2" width="1" height="2" fill="#FFF7AE" />
      <rect x="5" y="4" width="1" height="2" fill="#FFF7AE" />
      <rect x="4" y="6" width="1" height="2" fill="#FFF7AE" />
      {/* Sombreado naranja en borde derecho y punta afilada (#F97316) */}
      <rect x="11" y="2" width="1" height="2" fill="#F97316" />
      <rect x="10" y="4" width="1" height="2" fill="#F97316" />
      <rect x="12" y="7" width="2" height="1" fill="#F97316" />
      <rect x="11" y="8" width="1" height="1" fill="#F97316" />
      <rect x="10" y="9" width="1" height="1" fill="#F97316" />
      <rect x="9" y="10" width="1" height="2" fill="#F97316" />
      <rect x="8" y="12" width="1" height="2" fill="#F97316" />
      <rect x="7" y="14" width="1" height="2" fill="#F97316" />
    </svg>
  );
}

export function PixelLightningMarquee({
  direction,
  durationSeconds = 26,
  boltCount = 24,
}: PixelLightningMarqueeProps) {
  const animClass =
    direction === "ltr" ? "animate-pixel-ltr" : "animate-pixel-rtl";

  return (
    <div aria-hidden="true" className="w-full overflow-hidden select-none">
      <div
        className={`flex w-max items-center ${animClass}`}
        style={
          {
            "--marquee-duration": `${durationSeconds}s`,
          } as CSSProperties
        }
      >
        {[0, 1].map((trackIndex) => (
          <div
            key={trackIndex}
            className="flex shrink-0 items-center gap-7 pr-7"
          >
            {Array.from({ length: boltCount }, (_, idx) => (
              <SharpPixelBoltIcon key={`${trackIndex}-${idx}`} size={24} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const BACKDROP_ROWS = Array.from({ length: 17 }, (_, idx) => ({
  id: idx,
  direction: (idx % 2 === 0 ? "ltr" : "rtl") as "ltr" | "rtl",
  duration: 22 + (idx % 5) * 4,
}));

/**
 * Fondo completo del Login/Registro con 17 filas horizontales en bucle infinito
 * alternando izquierda-derecha y derecha-izquierda con fluidez a 60fps.
 */
export function PixelLightningBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 flex flex-col justify-between overflow-hidden bg-[#FFFAF0] py-2"
    >
      {BACKDROP_ROWS.map((row) => (
        <div key={row.id} className="opacity-55 sm:opacity-65">
          <PixelLightningMarquee
            direction={row.direction}
            durationSeconds={row.duration}
            boltCount={26}
          />
        </div>
      ))}
    </div>
  );
}
