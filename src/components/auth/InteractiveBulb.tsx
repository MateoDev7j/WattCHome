"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

interface InteractiveBulbProps {
  /** Intensidad de encendido entre 0 (apagada) y 1 (máximo resplandor). */
  intensity: number;
  /** Incrementa este contador para disparar la animación de cortocircuito. */
  shortCircuitKey: number;
}

const LIGHT_RAYS = [
  { x1: 60, y1: 12, x2: 60, y2: 4 },
  { x1: 93, y1: 24, x2: 100, y2: 17 },
  { x1: 106, y1: 54, x2: 115, y2: 54 },
  { x1: 94, y1: 82, x2: 101, y2: 88 },
  { x1: 27, y1: 24, x2: 20, y2: 17 },
  { x1: 14, y1: 54, x2: 5, y2: 54 },
  { x1: 26, y1: 82, x2: 19, y2: 88 },
];

const SHORT_SPARKS = [
  { id: "s1", path: "M24 30 L13 21 L19 18 L9 10", color: "#FF2D20", delay: 0 },
  { id: "s2", path: "M96 32 L108 23 L102 20 L113 12", color: "#FFD700", delay: 0.05 },
  { id: "s3", path: "M102 62 L114 66 L109 71 L118 76", color: "#FF2D20", delay: 0.1 },
  { id: "s4", path: "M18 62 L7 67 L13 72 L4 78", color: "#FF9F1C", delay: 0.08 },
  { id: "s5", path: "M58 14 L54 4 L62 6 L66 1", color: "#FF2D20", delay: 0.13 },
  { id: "s6", path: "M82 18 L89 9 L85 16 L94 14", color: "#FFD700", delay: 0.16 },
];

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
      {/* Halo eléctrico cálido cuando el usuario escribe */}
      <motion.div
        className="pointer-events-none absolute inset-1 rounded-full blur-2xl"
        animate={
          isShorting
            ? {
                opacity: [0.15, 0.95, 0.1, 0.85, 0.2, 0.7, 0],
                scale: [0.9, 1.28, 0.88, 1.2, 0.95, 1.1, 0.85],
                backgroundColor: "#FF2D20",
              }
            : {
                opacity: effectiveGlow * 0.72,
                scale: 0.78 + effectiveGlow * 0.42,
                backgroundColor: "#FFD700",
              }
        }
        transition={
          isShorting
            ? { duration: 0.76, ease: "easeInOut" }
            : { duration: 0.45, ease: "easeOut" }
        }
      />

      {/* Contenedor principal con shake horizontal en cortocircuito */}
      <motion.div
        animate={
          isShorting && !prefersReducedMotion
            ? {
                x: [0, -10, 10, -8, 8, -5, 4, -2, 0],
                rotate: [0, -7, 7, -5, 5, -3, 2, 0],
              }
            : { x: 0, rotate: 0 }
        }
        transition={{ duration: 0.62, ease: "easeInOut" }}
        className="relative z-10 h-28 w-28"
      >
        <svg viewBox="0 0 120 124" fill="none" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id="wattBulbGlow" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FFFBE0" />
              <stop offset="52%" stopColor="#FFD700" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.25" />
            </radialGradient>
            <radialGradient id="wattBulbError" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FFE5E5" />
              <stop offset="50%" stopColor="#FF2D20" />
              <stop offset="100%" stopColor="#FF9F1C" stopOpacity="0.25" />
            </radialGradient>
          </defs>

          {/* Rayos de luz suaves alrededor de la bombilla encendida */}
          <motion.g
            animate={{
              opacity: isShorting ? 0 : effectiveGlow > 0.12 ? effectiveGlow : 0,
              scale: 0.86 + effectiveGlow * 0.2,
            }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            style={{ originX: "60px", originY: "52px" }}
          >
            {LIGHT_RAYS.map((ray, index) => (
              <line
                key={index}
                x1={ray.x1}
                y1={ray.y1}
                x2={ray.x2}
                y2={ray.y2}
                stroke="#FFD700"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ))}
          </motion.g>

          {/* Chispas SVG en animación de cortocircuito */}
          <AnimatePresence>
            {isShorting && (
              <g>
                {SHORT_SPARKS.map((spark) => (
                  <motion.path
                    key={`${shortCircuitKey}-${spark.id}`}
                    d={spark.path}
                    stroke={spark.color}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={
                      prefersReducedMotion
                        ? { pathLength: 1, opacity: [0, 1, 0] }
                        : {
                            pathLength: [0, 1, 1],
                            opacity: [0, 1, 0.2, 1, 0],
                            scale: [0.85, 1.12, 1],
                          }
                    }
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 0.56,
                      delay: spark.delay,
                      ease: "easeOut",
                    }}
                  />
                ))}
              </g>
            )}
          </AnimatePresence>

          {/* Ampolla de vidrio base (estado apagado limpio) */}
          <path
            d="M60 18C41.2 18 26 33.1 26 51.8c0 12.2 6.5 22.9 16.2 28.8 2.4 1.5 3.8 4 3.8 6.8V90h28v-2.6c0-2.8 1.4-5.3 3.8-6.8C87.5 74.7 94 64 94 51.8 94 33.1 78.8 18 60 18Z"
            fill="#F1F5F9"
            stroke="#0A192F"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Capa luminosa dorada progresiva */}
          <motion.path
            d="M60 19.8C42.2 19.8 27.8 34.1 27.8 51.8c0 11.6 6.2 21.8 15.4 27.4 2.8 1.7 4.4 4.7 4.4 8v1.2h24.8v-1.2c0-3.3 1.6-6.3 4.4-8 9.2-5.6 15.4-15.8 15.4-27.4 0-17.7-14.4-32-32.2-32Z"
            fill="url(#wattBulbGlow)"
            animate={{ opacity: isShorting ? 0 : effectiveGlow * 0.96 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />

          {/* Destello rojo/ámbar parpadeante en cortocircuito */}
          <motion.path
            d="M60 19.8C42.2 19.8 27.8 34.1 27.8 51.8c0 11.6 6.2 21.8 15.4 27.4 2.8 1.7 4.4 4.7 4.4 8v1.2h24.8v-1.2c0-3.3 1.6-6.3 4.4-8 9.2-5.6 15.4-15.8 15.4-27.4 0-17.7-14.4-32-32.2-32Z"
            fill="url(#wattBulbError)"
            animate={
              isShorting
                ? { opacity: [0, 1, 0.12, 0.95, 0.08, 0.85, 0] }
                : { opacity: 0 }
            }
            transition={{ duration: 0.74, ease: "linear" }}
          />

          {/* Reflejo especular estilo Apple */}
          <path
            d="M40 35.5c-4.4 4.5-6.6 10.6-6.3 17.1"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* Soportes internos del filamento */}
          <path
            d="M52 88V64l4-6M68 88V64l-4-6"
            stroke="#475569"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Filamento eléctrico */}
          <motion.path
            d="M52 58 L56 50 L60 58 L64 50 L68 58"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={
              isShorting
                ? {
                    stroke: [
                      "#FF2D20",
                      "#FFFFFF",
                      "#FF2D20",
                      "#FFD700",
                      "#FF2D20",
                      "#64748B",
                    ],
                  }
                : {
                    stroke:
                      effectiveGlow > 0.18
                        ? "#FFFFFF"
                        : effectiveGlow > 0.03
                          ? "#FFD700"
                          : "#64748B",
                  }
            }
            transition={
              isShorting
                ? { duration: 0.7, ease: "linear" }
                : { duration: 0.25 }
            }
            style={{
              filter: isShorting
                ? "drop-shadow(0 0 6px #FF2D20)"
                : effectiveGlow > 0.1
                  ? `drop-shadow(0 0 ${4 + effectiveGlow * 8}px #FFD700)`
                  : "none",
            }}
          />

          {/* Casquillo metálico inferior */}
          <rect
            x="45"
            y="89.5"
            width="30"
            height="7.5"
            rx="3.2"
            fill="#1E293B"
            stroke="#0A192F"
            strokeWidth="2.5"
          />
          <rect
            x="47.5"
            y="98.5"
            width="25"
            height="6.5"
            rx="3"
            fill="#334155"
            stroke="#0A192F"
            strokeWidth="2.5"
          />
          <path
            d="M52 106.5h16c0 4-3.6 7-8 7s-8-3-8-7Z"
            fill="#0A192F"
          />
        </svg>
      </motion.div>
    </div>
  );
}
