"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

interface InteractiveBulbProps {
  /** Intensidad de encendido entre 0 (apagada) y 1 (máximo resplandor). */
  intensity: number;
  /** Incrementa este contador para disparar la animación de cortocircuito. */
  shortCircuitKey: number;
}

/** 5 rayos pixel-art superiores alrededor de la bombilla al encenderse. */
const PIXEL_RAYS: ReadonlyArray<{
  id: string;
  pixels: ReadonlyArray<[number, number]>;
}> = [
  { id: "far-left", pixels: [[2, 7], [3, 8], [4, 9]] },
  { id: "top-left", pixels: [[6, 3], [7, 4], [8, 5]] },
  { id: "center", pixels: [[13, 1], [13, 2], [13, 3], [14, 1], [14, 2], [14, 3]] },
  { id: "top-right", pixels: [[21, 3], [20, 4], [19, 5]] },
  { id: "far-right", pixels: [[25, 7], [24, 8], [23, 9]] },
];

/** Chispas pixel-art para el cortocircuito en errores. */
const PIXEL_SHORT_SPARKS: ReadonlyArray<{
  id: string;
  blocks: ReadonlyArray<[number, number, string]>;
  dx: number;
  dy: number;
  delay: number;
}> = [
  {
    id: "sp1",
    blocks: [[4, 6, "#FF2D20"], [3, 5, "#FFD700"], [5, 5, "#000000"]],
    dx: -3,
    dy: -3,
    delay: 0,
  },
  {
    id: "sp2",
    blocks: [[23, 6, "#FF2D20"], [24, 5, "#FFD700"], [22, 5, "#000000"]],
    dx: 3,
    dy: -3,
    delay: 0.04,
  },
  {
    id: "sp3",
    blocks: [[25, 13, "#FF9F1C"], [26, 14, "#FF2D20"], [24, 14, "#FFD700"]],
    dx: 3,
    dy: 1,
    delay: 0.08,
  },
  {
    id: "sp4",
    blocks: [[2, 13, "#FF9F1C"], [1, 14, "#FF2D20"], [3, 14, "#FFD700"]],
    dx: -3,
    dy: 1,
    delay: 0.06,
  },
  {
    id: "sp5",
    blocks: [[13, 2, "#FF2D20"], [14, 1, "#FFD700"], [15, 2, "#FF9F1C"]],
    dx: 0,
    dy: -3,
    delay: 0.1,
  },
];

/**
 * Bombilla Pixel-Art nítida (crispEdges): contorno negro grueso, rosca gris pixelada,
 * cristal amarillo brillante con sombreado naranja derecho y 5 rayos superiores.
 */
export function InteractiveBulb({
  intensity,
  shortCircuitKey,
}: InteractiveBulbProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isShorting, setIsShorting] = useState(false);
  const clamped = Math.max(0, Math.min(1, intensity));

  useEffect(() => {
    if (shortCircuitKey === 0) return;
    setIsShorting(true);
    const timer = window.setTimeout(() => {
      setIsShorting(false);
    }, 820);
    return () => window.clearTimeout(timer);
  }, [shortCircuitKey]);

  const effectiveGlow = isShorting ? 0 : clamped;

  return (
    <div
      className="relative mx-auto flex h-28 w-28 items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Halo cálido/eléctrico detrás de la bombilla pixel-art */}
      <motion.div
        className="pointer-events-none absolute inset-1 rounded-full blur-2xl"
        animate={
          isShorting
            ? {
                opacity: [0.1, 0.95, 0.1, 0.9, 0.15, 0.75, 0],
                scale: [0.9, 1.3, 0.85, 1.25, 0.95, 1.15, 0.85],
                backgroundColor: "#FF2D20",
              }
            : {
                opacity: effectiveGlow * 0.75,
                scale: 0.76 + effectiveGlow * 0.44,
                backgroundColor: "#FFD700",
              }
        }
        transition={
          isShorting
            ? { duration: 0.76, ease: "easeInOut" }
            : { duration: 0.35, ease: "easeOut" }
        }
      />

      {/* Contenedor con sacudida horizontal nítida en cortocircuito */}
      <motion.div
        animate={
          isShorting && !prefersReducedMotion
            ? {
                x: [0, -9, 9, -7, 7, -4, 4, -2, 0],
                y: [0, -2, 1, -1, 2, 0],
              }
            : { x: 0, y: 0 }
        }
        transition={{ duration: 0.58, ease: "linear" }}
        className="relative z-10 h-28 w-28"
      >
        <svg
          viewBox="0 0 28 30"
          fill="none"
          shapeRendering="crispEdges"
          className="h-full w-full overflow-visible"
        >
          {/* 5 rayos pixelados superiores al encenderse */}
          <motion.g
            animate={{
              opacity: isShorting ? 0 : effectiveGlow > 0.08 ? effectiveGlow : 0,
              scale: 0.9 + effectiveGlow * 0.14,
            }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            style={{ originX: "14px", originY: "13px" }}
          >
            {PIXEL_RAYS.map((ray) => (
              <g key={ray.id}>
                {ray.pixels.map(([x, y], idx) => (
                  <g key={`${ray.id}-${idx}`}>
                    <rect
                      x={x - 0.35}
                      y={y - 0.35}
                      width="1.7"
                      height="1.7"
                      fill="#000000"
                      opacity="0.35"
                    />
                    <rect
                      x={x}
                      y={y}
                      width="1.1"
                      height="1.1"
                      fill={idx === 0 ? "#FF9F1C" : "#FFD700"}
                    />
                  </g>
                ))}
              </g>
            ))}
          </motion.g>

          {/* Chispas pixel-art en cortocircuito */}
          <AnimatePresence>
            {isShorting && (
              <g>
                {PIXEL_SHORT_SPARKS.map((spark) => (
                  <motion.g
                    key={`${shortCircuitKey}-${spark.id}`}
                    initial={{ opacity: 0, x: 0, y: 0 }}
                    animate={
                      prefersReducedMotion
                        ? { opacity: [0, 1, 0] }
                        : {
                            opacity: [0, 1, 0.25, 1, 0],
                            x: [0, spark.dx * 0.6, spark.dx],
                            y: [0, spark.dy * 0.6, spark.dy],
                          }
                    }
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 0.55,
                      delay: spark.delay,
                      ease: "easeOut",
                    }}
                  >
                    {spark.blocks.map(([bx, by, color], bIdx) => (
                      <rect
                        key={bIdx}
                        x={bx}
                        y={by}
                        width="1.2"
                        height="1.2"
                        fill={color}
                      />
                    ))}
                  </motion.g>
                ))}
              </g>
            )}
          </AnimatePresence>

          {/* Contorno negro grueso pixel-art de toda la bombilla */}
          <path
            fill="#000000"
            d="M10 6h8v1h2v1h1v2h1v5h-1v2h-1v1h-1v3h-1v1h1v1h-1v1h1v1h-1v2h-1v1h-6v-1h-1v-2H9v-1h1v-1H9v-1h1v-1H9v-3H8v-1H7v-2H6v-5h1V8h1V7h2V6Z"
          />

          {/* Cristal base apagado (gris azulado limpio) */}
          <path
            fill="#E2E8F0"
            d="M10 7h8v1h2v2h1v5h-1v2h-1v1h-1v3h-8v-3H9v-1H8v-2H7v-5h1V8h2V7Z"
          />
          {/* Sombra derecha del cristal apagado */}
          <path
            fill="#CBD5E1"
            d="M17 8h1v1h1v1h1v5h-1v2h-1v1h-1v2h-2v-2h1v-1h1v-2h1v-5h-1V8Z"
          />

          {/* Capa encendida progresiva: amarillo brillante (#FFD700) + sombreado naranja derecho */}
          <motion.g
            animate={{ opacity: isShorting ? 0 : effectiveGlow }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {/* Relleno amarillo eléctrico */}
            <path
              fill="#FFD700"
              d="M10 7h8v1h2v2h1v5h-1v2h-1v1h-1v3h-8v-3H9v-1H8v-2H7v-5h1V8h2V7Z"
            />
            {/* Núcleo amarillo muy luminoso */}
            <path
              fill="#FFF380"
              d="M10 8h6v1h1v4h-1v2h-4v-2H9V9h1V8Z"
            />
            {/* Sombreado naranja en el borde derecho */}
            <path
              fill="#F97316"
              d="M17 8h2v2h1v5h-1v2h-1v1h-1v2h-2v-1h1v-2h1v-1h1v-5h-1V9h-1V8h1Z"
            />
            <rect x="19" y="10" width="1" height="5" fill="#EA580C" />
          </motion.g>

          {/* Capa de cortocircuito: parpadeo rojo/ámbar pixelado */}
          <motion.g
            animate={
              isShorting
                ? { opacity: [0, 1, 0.1, 1, 0.08, 0.9, 0] }
                : { opacity: 0 }
            }
            transition={{ duration: 0.72, ease: "linear" }}
          >
            <path
              fill="#FF2D20"
              d="M10 7h8v1h2v2h1v5h-1v2h-1v1h-1v3h-8v-3H9v-1H8v-2H7v-5h1V8h2V7Z"
            />
            <path
              fill="#FF9F1C"
              d="M10 9h5v4h-5V9Zm5 3h3v4h-3v-4Z"
            />
            <rect x="12" y="11" width="3" height="2" fill="#FFFFFF" />
          </motion.g>

          {/* Brillo especular blanco pixelado en esquina superior izquierda */}
          <rect x="9" y="9" width="2" height="1" fill="#FFFFFF" />
          <rect x="8" y="10" width="1" height="3" fill="#FFFFFF" />

          {/* Filamento interior pixelado */}
          <rect
            x="12"
            y="14"
            width="1"
            height="6"
            fill={isShorting ? "#FFFFFF" : effectiveGlow > 0.25 ? "#FFFFFF" : "#64748B"}
          />
          <rect
            x="15"
            y="14"
            width="1"
            height="6"
            fill={isShorting ? "#FFFFFF" : effectiveGlow > 0.25 ? "#FFFFFF" : "#64748B"}
          />
          <rect
            x="13"
            y="13"
            width="2"
            height="1"
            fill={isShorting ? "#FFD700" : effectiveGlow > 0.15 ? "#FFFBE0" : "#64748B"}
          />
          <rect
            x="11"
            y="13"
            width="1"
            height="1"
            fill={isShorting ? "#FFD700" : effectiveGlow > 0.15 ? "#FFFBE0" : "#64748B"}
          />
          <rect
            x="16"
            y="13"
            width="1"
            height="1"
            fill={isShorting ? "#FFD700" : effectiveGlow > 0.15 ? "#FFFBE0" : "#64748B"}
          />

          {/* Rosca gris pixelada inferior */}
          <rect x="10" y="21" width="8" height="1" fill="#000000" />
          <rect x="10" y="22" width="6" height="1" fill="#CBD5E1" />
          <rect x="16" y="22" width="2" height="1" fill="#64748B" />
          <rect x="11" y="23" width="6" height="1" fill="#475569" />
          <rect x="10" y="24" width="6" height="1" fill="#CBD5E1" />
          <rect x="16" y="24" width="2" height="1" fill="#64748B" />
          <rect x="11" y="25" width="6" height="1" fill="#475569" />
          <rect x="11" y="26" width="5" height="1" fill="#94A3B8" />
          <rect x="16" y="26" width="1" height="1" fill="#475569" />
          {/* Contacto base */}
          <rect x="12" y="27" width="4" height="1" fill="#1E293B" />
        </svg>
      </motion.div>
    </div>
  );
}
