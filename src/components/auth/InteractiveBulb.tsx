"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EASE_OUT_QUINT } from "@/lib/motion";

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
    blocks: [[4, 6, "#C93B2B"], [3, 5, "#F4B63D"], [5, 5, "#0E1C16"]],
    dx: -3,
    dy: -3,
    delay: 0,
  },
  {
    id: "sp2",
    blocks: [[23, 6, "#C93B2B"], [24, 5, "#F4B63D"], [22, 5, "#0E1C16"]],
    dx: 3,
    dy: -3,
    delay: 0.04,
  },
  {
    id: "sp3",
    blocks: [[25, 13, "#C87A08"], [26, 14, "#C93B2B"], [24, 14, "#FDE047"]],
    dx: 3,
    dy: 1,
    delay: 0.08,
  },
  {
    id: "sp4",
    blocks: [[2, 13, "#C87A08"], [1, 14, "#C93B2B"], [3, 14, "#FDE047"]],
    dx: -3,
    dy: 1,
    delay: 0.06,
  },
  {
    id: "sp5",
    blocks: [[13, 2, "#C93B2B"], [14, 1, "#F4B63D"], [15, 2, "#C87A08"]],
    dx: 0,
    dy: -3,
    delay: 0.1,
  },
];

/** Desplazamientos verticales suaves para la cinta infinita de rayos pixelados detrás de la bombilla. */
const LIGHTNING_STRIP_OFFSETS = [
  "-translate-y-4",
  "translate-y-3",
  "-translate-y-2",
  "translate-y-4",
  "-translate-y-3",
  "translate-y-2",
  "-translate-y-4",
  "translate-y-3",
] as const;

/**
 * Bombilla Pixel-Art nítida (crispEdges) sobre flujo continuo de rayos pixelados:
 * encendido ámbar progresivo con sus 5 rayos superiores al escribir y cortocircuito en errores.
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
      className="relative mx-auto flex h-[108px] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#1E56A0]/18 bg-gradient-to-b from-[#EAF3FF] via-[#F4F8FF] to-[#E2EEFC] px-5 py-3 select-none"
      aria-hidden="true"
    >
      {/* Bucle infinito continuo de lightning-pixel.png desplazándose de izquierda a derecha detrás de la bombilla */}
      <div className="lightning-marquee-mask pointer-events-none absolute inset-0 z-0 flex items-center overflow-hidden">
        <div className="lightning-marquee-track items-center opacity-50">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              className="flex shrink-0 items-center gap-7 pr-7"
            >
              {LIGHTNING_STRIP_OFFSETS.map((offsetClass, idx) => (
                <img
                  key={`${dupIndex}-${idx}`}
                  src="/images/textures/lightning-pixel.png"
                  alt=""
                  width={28}
                  height={28}
                  draggable={false}
                  className={`pixel-art h-7 w-7 shrink-0 object-contain ${offsetClass}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Respaldo suave central para que la bombilla destaque nítidamente sobre los rayos en movimiento */}
      <div className="pointer-events-none absolute z-[5] h-24 w-24 rounded-full bg-[#F4F8FF]/78 blur-md" />

      <div className="relative z-10 flex h-20 w-20 items-center justify-center sm:h-[88px] sm:w-[88px]">
        {/* Halo cálido acotado al filamento */}
        <motion.div
          className="pointer-events-none absolute inset-1 rounded-full"
          animate={
            isShorting
              ? {
                  opacity: [0, 0.24, 0.04, 0.2, 0],
                  backgroundColor: "#C93B2B",
                }
              : {
                  opacity: effectiveGlow > 0.05 ? effectiveGlow * 0.24 : 0,
                  backgroundColor: "#F4B63D",
                }
          }
          transition={
            isShorting
              ? { duration: 0.65, ease: "linear" }
              : { duration: 0.24, ease: EASE_OUT_QUINT }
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
          transition={{ duration: 0.48, ease: "linear" }}
          className="relative z-10 h-full w-full"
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
                opacity: isShorting
                  ? 0
                  : effectiveGlow > 0.08
                    ? effectiveGlow
                    : 0,
                scale: 0.92 + effectiveGlow * 0.08,
              }}
              transition={{ duration: 0.24, ease: EASE_OUT_QUINT }}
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
                        fill="#0E1C16"
                        opacity="0.2"
                      />
                      <rect
                        x={x}
                        y={y}
                        width="1.05"
                        height="1.05"
                        fill={idx === 0 ? "#C87A08" : "#F4B63D"}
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
                        duration: 0.48,
                        delay: spark.delay,
                        ease: EASE_OUT_QUINT,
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
              fill="#0E1C16"
              d="M10 6h8v1h2v1h1v2h1v5h-1v2h-1v1h-1v3h-1v1h1v1h-1v1h1v1h-1v2h-1v1h-6v-1h-1v-2H9v-1h1v-1H9v-1h1v-1H9v-3H8v-1H7v-2H6v-5h1V8h1V7h2V6Z"
            />

            {/* Cristal base apagado (vidrio mineral frío) */}
            <path
              fill="#E3E8DF"
              d="M10 7h8v1h2v2h1v5h-1v2h-1v1h-1v3h-8v-3H9v-1H8v-2H7v-5h1V8h2V7Z"
            />
            <path
              fill="#CBD4C6"
              d="M17 8h1v1h1v1h1v5h-1v2h-1v1h-1v2h-2v-2h1v-1h1v-2h1v-5h-1V8Z"
            />

            {/* Capa encendida progresiva: ámbar filamento cálido */}
            <motion.g
              animate={{ opacity: isShorting ? 0 : effectiveGlow }}
              transition={{ duration: 0.24, ease: EASE_OUT_QUINT }}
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
                fill="#C87A08"
                d="M17 8h2v2h1v5h-1v2h-1v1h-1v2h-2v-1h1v-2h1v-1h1v-5h-1V9h-1V8h1Z"
              />
              <rect x="19" y="10" width="1" height="5" fill="#9A5B04" />
            </motion.g>

            {/* Capa de cortocircuito: parpadeo bermellón/ámbar pixelado */}
            <motion.g
              animate={
                isShorting
                  ? { opacity: [0, 1, 0.12, 1, 0.1, 0.85, 0] }
                  : { opacity: 0 }
              }
              transition={{ duration: 0.62, ease: "linear" }}
            >
              <path
                fill="#C93B2B"
                d="M10 7h8v1h2v2h1v5h-1v2h-1v1h-1v3h-8v-3H9v-1H8v-2H7v-5h1V8h2V7Z"
              />
              <path fill="#F4B63D" d="M10 9h5v4h-5V9Zm5 3h3v4h-3v-4Z" />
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
              fill={
                isShorting
                  ? "#FFFFFF"
                  : effectiveGlow > 0.25
                    ? "#FFFFFF"
                    : "#5A6D64"
              }
            />
            <rect
              x="15"
              y="14"
              width="1"
              height="6"
              fill={
                isShorting
                  ? "#FFFFFF"
                  : effectiveGlow > 0.25
                    ? "#FFFFFF"
                    : "#5A6D64"
              }
            />
            <rect
              x="13"
              y="13"
              width="2"
              height="1"
              fill={
                isShorting
                  ? "#FDE047"
                  : effectiveGlow > 0.15
                    ? "#FEF9C3"
                    : "#5A6D64"
              }
            />
            <rect
              x="11"
              y="13"
              width="1"
              height="1"
              fill={
                isShorting
                  ? "#FDE047"
                  : effectiveGlow > 0.15
                    ? "#FEF9C3"
                    : "#5A6D64"
              }
            />
            <rect
              x="16"
              y="13"
              width="1"
              height="1"
              fill={
                isShorting
                  ? "#FDE047"
                  : effectiveGlow > 0.15
                    ? "#FEF9C3"
                    : "#5A6D64"
              }
            />

            {/* Rosca metálica pixelada inferior */}
            <rect x="10" y="21" width="8" height="1" fill="#0E1C16" />
            <rect x="10" y="22" width="6" height="1" fill="#CBD5E1" />
            <rect x="16" y="22" width="2" height="1" fill="#5A6D64" />
            <rect x="11" y="23" width="6" height="1" fill="#3F5249" />
            <rect x="10" y="24" width="6" height="1" fill="#CBD5E1" />
            <rect x="16" y="24" width="2" height="1" fill="#5A6D64" />
            <rect x="11" y="25" width="6" height="1" fill="#3F5249" />
            <rect x="11" y="26" width="5" height="1" fill="#94A3B8" />
            <rect x="16" y="26" width="1" height="1" fill="#3F5249" />
            <rect x="12" y="27" width="4" height="1" fill="#0E1C16" />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
