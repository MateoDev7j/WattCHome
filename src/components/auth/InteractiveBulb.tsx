"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

interface InteractiveBulbProps {
  /** Intensidad de encendido entre 0 (apagada) y 1 (máxima iluminación). */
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
    blocks: [[4, 6, "#CE2C24"], [3, 5, "#F59E0B"], [5, 5, "#14181F"]],
    dx: -3,
    dy: -3,
    delay: 0,
  },
  {
    id: "sp2",
    blocks: [[23, 6, "#CE2C24"], [24, 5, "#F59E0B"], [22, 5, "#14181F"]],
    dx: 3,
    dy: -3,
    delay: 0.04,
  },
  {
    id: "sp3",
    blocks: [[25, 13, "#E08E0B"], [26, 14, "#CE2C24"], [24, 14, "#FDE047"]],
    dx: 3,
    dy: 1,
    delay: 0.08,
  },
  {
    id: "sp4",
    blocks: [[2, 13, "#E08E0B"], [1, 14, "#CE2C24"], [3, 14, "#FDE047"]],
    dx: -3,
    dy: 1,
    delay: 0.06,
  },
  {
    id: "sp5",
    blocks: [[13, 2, "#CE2C24"], [14, 1, "#F59E0B"], [15, 2, "#E08E0B"]],
    dx: 0,
    dy: -3,
    delay: 0.1,
  },
];

/**
 * Bombilla Pixel-Art nítida (crispEdges): contorno oscuro definido, rosca gris pixelada,
 * cristal ámbar-dorado al escribir y cortocircuito limpio en errores.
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
    }, 760);
    return () => window.clearTimeout(timer);
  }, [shortCircuitKey]);

  const effectiveGlow = isShorting ? 0 : clamped;

  return (
    <div
      className="relative mx-auto flex h-24 w-24 items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Luz sutil solo cuando el filamento se enciende o hay cortocircuito */}
      <motion.div
        className="pointer-events-none absolute inset-1 rounded-full"
        animate={
          isShorting
            ? {
                opacity: [0, 0.22, 0.04, 0.18, 0],
                backgroundColor: "#CE2C24",
              }
            : {
                opacity: effectiveGlow > 0.05 ? effectiveGlow * 0.22 : 0,
                backgroundColor: "#F59E0B",
              }
        }
        transition={
          isShorting
            ? { duration: 0.65, ease: "linear" }
            : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }
        }
      />

      {/* Contenedor con sacudida horizontal nítida en cortocircuito */}
      <motion.div
        animate={
          isShorting && !prefersReducedMotion
            ? {
                x: [0, -6, 6, -4, 4, -2, 0],
                y: [0, -1, 1, 0],
              }
            : { x: 0, y: 0 }
        }
        transition={{ duration: 0.5, ease: "linear" }}
        className="relative z-10 h-24 w-24"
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
              scale: 0.92 + effectiveGlow * 0.08,
            }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{ originX: "14px", originY: "13px" }}
          >
            {PIXEL_RAYS.map((ray) => (
              <g key={ray.id}>
                {ray.pixels.map(([x, y], idx) => (
                  <g key={`${ray.id}-${idx}`}>
                    <rect
                      x={x - 0.3}
                      y={y - 0.3}
                      width="1.6"
                      height="1.6"
                      fill="#14181F"
                      opacity="0.22"
                    />
                    <rect
                      x={x}
                      y={y}
                      width="1.05"
                      height="1.05"
                      fill={idx === 0 ? "#D97706" : "#F59E0B"}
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
                      duration: 0.5,
                      delay: spark.delay,
                      ease: [0.22, 1, 0.36, 1],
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

          {/* Contorno oscuro pixel-art de toda la bombilla */}
          <path
            fill="#14181F"
            d="M10 6h8v1h2v1h1v2h1v5h-1v2h-1v1h-1v3h-1v1h1v1h-1v1h1v1h-1v2h-1v1h-6v-1h-1v-2H9v-1h1v-1H9v-1h1v-1H9v-3H8v-1H7v-2H6v-5h1V8h1V7h2V6Z"
          />

          {/* Cristal base apagado (piedra cálida limpia) */}
          <path
            fill="#EAE7DF"
            d="M10 7h8v1h2v2h1v5h-1v2h-1v1h-1v3h-8v-3H9v-1H8v-2H7v-5h1V8h2V7Z"
          />
          {/* Sombra derecha del cristal apagado */}
          <path
            fill="#D6D2C7"
            d="M17 8h1v1h1v1h1v5h-1v2h-1v1h-1v2h-2v-2h1v-1h1v-2h1v-5h-1V8Z"
          />

          {/* Capa encendida progresiva: ámbar filamento cálido */}
          <motion.g
            animate={{ opacity: isShorting ? 0 : effectiveGlow }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <path
              fill="#F59E0B"
              d="M10 7h8v1h2v2h1v5h-1v2h-1v1h-1v3h-8v-3H9v-1H8v-2H7v-5h1V8h2V7Z"
            />
            <path
              fill="#FDE047"
              d="M10 8h6v1h1v4h-1v2h-4v-2H9V9h1V8Z"
            />
            <path
              fill="#D97706"
              d="M17 8h2v2h1v5h-1v2h-1v1h-1v2h-2v-1h1v-2h1v-1h1v-5h-1V9h-1V8h1Z"
            />
            <rect x="19" y="10" width="1" height="5" fill="#B45309" />
          </motion.g>

          {/* Capa de cortocircuito: parpadeo bermellón/ámbar pixelado */}
          <motion.g
            animate={
              isShorting
                ? { opacity: [0, 1, 0.12, 1, 0.1, 0.85, 0] }
                : { opacity: 0 }
            }
            transition={{ duration: 0.65, ease: "linear" }}
          >
            <path
              fill="#CE2C24"
              d="M10 7h8v1h2v2h1v5h-1v2h-1v1h-1v3h-8v-3H9v-1H8v-2H7v-5h1V8h2V7Z"
            />
            <path fill="#F59E0B" d="M10 9h5v4h-5V9Zm5 3h3v4h-3v-4Z" />
            <rect x="12" y="11" width="3" height="2" fill="#FFFFFF" />
          </motion.g>

          {/* Brillo especular blanco pixelado */}
          <rect x="9" y="9" width="2" height="1" fill="#FFFFFF" />
          <rect x="8" y="10" width="1" height="3" fill="#FFFFFF" />

          {/* Filamento interior pixelado */}
          <rect
            x="12"
            y="14"
            width="1"
            height="6"
            fill={isShorting ? "#FFFFFF" : effectiveGlow > 0.25 ? "#FFFFFF" : "#636A78"}
          />
          <rect
            x="15"
            y="14"
            width="1"
            height="6"
            fill={isShorting ? "#FFFFFF" : effectiveGlow > 0.25 ? "#FFFFFF" : "#636A78"}
          />
          <rect
            x="13"
            y="13"
            width="2"
            height="1"
            fill={isShorting ? "#FDE047" : effectiveGlow > 0.15 ? "#FEF9C3" : "#636A78"}
          />
          <rect
            x="11"
            y="13"
            width="1"
            height="1"
            fill={isShorting ? "#FDE047" : effectiveGlow > 0.15 ? "#FEF9C3" : "#636A78"}
          />
          <rect
            x="16"
            y="13"
            width="1"
            height="1"
            fill={isShorting ? "#FDE047" : effectiveGlow > 0.15 ? "#FEF9C3" : "#636A78"}
          />

          {/* Rosca gris pixelada inferior */}
          <rect x="10" y="21" width="8" height="1" fill="#14181F" />
          <rect x="10" y="22" width="6" height="1" fill="#CBD5E1" />
          <rect x="16" y="22" width="2" height="1" fill="#636A78" />
          <rect x="11" y="23" width="6" height="1" fill="#4E5563" />
          <rect x="10" y="24" width="6" height="1" fill="#CBD5E1" />
          <rect x="16" y="24" width="2" height="1" fill="#636A78" />
          <rect x="11" y="25" width="6" height="1" fill="#4E5563" />
          <rect x="11" y="26" width="5" height="1" fill="#94A3B8" />
          <rect x="16" y="26" width="1" height="1" fill="#4E5563" />
          <rect x="12" y="27" width="4" height="1" fill="#14181F" />
        </svg>
      </motion.div>
    </div>
  );
}
