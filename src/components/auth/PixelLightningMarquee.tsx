"use client";

import { motion, useReducedMotion } from "motion/react";

interface PixelLightningMarqueeProps {
  /** Dirección del bucle infinito: izquierda→derecha (superior) o derecha→izquierda (inferior). */
  direction: "ltr" | "rtl";
}

const BOLT_COUNT = 12;

/**
 * Rayo pixel-art en amarillo eléctrico (#FFD700) con bordeado negro grueso (#000000).
 */
function PixelBoltIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="24"
      height="24"
      shapeRendering="crispEdges"
      className="shrink-0"
      aria-hidden="true"
    >
      {/* Contorno negro pixel-art grueso (#000000) */}
      <path
        fill="#000000"
        d="M7 0h6v2h-1v2h-1v2h4v2h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v2H4v-2h1v-2h1v-2H2V8h1V7h1V6h1V5h1V3h1V0Z"
      />
      {/* Relleno amarillo eléctrico (#FFD700) */}
      <path
        fill="#FFD700"
        d="M8 1h4v1h-1v2h-1v2H9v1h5v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H5v-1h1v-2h1v-2h1V9H3V8h1V7h1V6h1V5h1V3h1V1Z"
      />
      {/* Brillo pixel-art sutil */}
      <rect x="8" y="2" width="1" height="2" fill="#FFF7AE" />
      <rect x="6" y="6" width="2" height="1" fill="#FFF7AE" />
    </svg>
  );
}

export function PixelLightningMarquee({
  direction,
}: PixelLightningMarqueeProps) {
  const prefersReducedMotion = useReducedMotion();
  const isLtr = direction === "ltr";

  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden bg-[#FFFAF0]/90 py-2.5 select-none"
    >
      {/* Degradados laterales suaves para integración limpia dentro de la tarjeta */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#FFFAF0] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#FFFAF0] to-transparent" />

      <motion.div
        className="flex w-max items-center"
        initial={{ x: isLtr ? "-50%" : "0%" }}
        animate={
          prefersReducedMotion
            ? { x: "0%" }
            : { x: isLtr ? ["-50%", "0%"] : ["0%", "-50%"] }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : {
                duration: 18,
                ease: "linear",
                repeat: Infinity,
              }
        }
      >
        {[0, 1].map((trackIndex) => (
          <div
            key={trackIndex}
            className="flex shrink-0 items-center gap-6 pr-6"
          >
            {Array.from({ length: BOLT_COUNT }, (_, idx) => (
              <PixelBoltIcon key={`${trackIndex}-${idx}`} />
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
