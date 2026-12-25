"use client";

import { useId, useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

interface SunRay {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  strokeWidth: number;
  borderWidth: number;
  delay: number;
  isLong: boolean;
}

const RAY_COUNT = 36;
const CX = 190;
const CY = 250;
const HALF_W = 144;
const HALF_H = 204;

// Patrón desuniforme alternando rayos largos, medios y cortos
const LENGTH_PATTERN = [
  38, 15, 28, 13, 42, 19, 31, 14, 36, 17, 26, 12,
] as const;

const COLOR_PATTERN = [
  "#FFD700", // Dorado oficial WattCHome
  "#F59E0B", // Ámbar cálido
  "#FFE45C", // Oro luminoso
  "#FB923C", // Ámbar solar
] as const;

function buildSunRays(): SunRay[] {
  const rays: SunRay[] = [];

  for (let i = 0; i < RAY_COUNT; i++) {
    // Pequeña variación angular determinista para un efecto solar natural
    const jitter = ((i * 7) % 5 - 2) * 0.012;
    const angle = (i / RAY_COUNT) * Math.PI * 2 + jitter;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // Intersección radial exacta con el perímetro rectangular de la tarjeta
    const tx = Math.abs(cos) > 1e-4 ? HALF_W / Math.abs(cos) : Number.POSITIVE_INFINITY;
    const ty = Math.abs(sin) > 1e-4 ? HALF_H / Math.abs(sin) : Number.POSITIVE_INFINITY;
    const perimeterDist = Math.min(tx, ty);

    // Suavizamos ligeramente en las 4 esquinas para respetar el borde rounded-3xl
    const cornerPull =
      Math.abs(tx - ty) < 38 ? 8 : Math.abs(tx - ty) < 75 ? 4 : 0;

    // El rayo nace detrás del perímetro de la tarjeta y proyecta hacia afuera
    const startDist = Math.max(40, perimeterDist - cornerPull - 10);
    const rayLength = LENGTH_PATTERN[i % LENGTH_PATTERN.length];
    const endDist = perimeterDist - cornerPull + rayLength;

    const isLong = rayLength >= 31;
    const strokeWidth = isLong ? 3.2 : rayLength >= 20 ? 2.4 : 1.9;

    rays.push({
      id: i,
      x1: Number((CX + cos * startDist).toFixed(1)),
      y1: Number((CY + sin * startDist).toFixed(1)),
      x2: Number((CX + cos * endDist).toFixed(1)),
      y2: Number((CY + sin * endDist).toFixed(1)),
      color: COLOR_PATTERN[i % COLOR_PATTERN.length],
      strokeWidth,
      borderWidth: strokeWidth + 1.8,
      delay: (i % 6) * 0.022,
      isLong,
    });
  }

  return rays;
}

/**
 * Rayos del sol radiales desuniformes que emergen desde detrás del perímetro
 * de la tarjeta del Catálogo al hacer hover o pulsarla.
 */
export function SunRaysEffect({ active }: { active: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const gradientId = useId();
  const rays = useMemo(() => buildSunRays(), []);

  return (
    <AnimatePresence>
      {active && (
        <motion.svg
          key="sun-rays-effect"
          viewBox="0 0 380 500"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: [0, 1, 0.94, 1],
                  scale: [0.94, 1.015, 1],
                }
          }
          exit={{ opacity: 0, scale: 0.94 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute -inset-11 z-0 h-[calc(100%+88px)] w-[calc(100%+88px)] overflow-visible"
        >
          <defs>
            <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
              <stop offset="52%" stopColor="#FFD700" stopOpacity="0.38" />
              <stop offset="76%" stopColor="#F59E0B" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#FFD700" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Resplandor solar cálido difuso detrás de la tarjeta */}
          <ellipse cx={CX} cy={CY} rx="184" ry="242" fill={`url(#${gradientId})`} />

          {/* Rayos rectos radiales desuniformes con borde ámbar sutil */}
          {rays.map((ray) => (
            <g key={ray.id}>
              {/* Borde sutil para nitidez sobre fondos claros */}
              <motion.line
                x1={ray.x1}
                y1={ray.y1}
                x2={ray.x2}
                y2={ray.y2}
                stroke="rgba(146, 64, 14, 0.34)"
                strokeWidth={ray.borderWidth}
                strokeLinecap="round"
                initial={
                  prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }
                }
                animate={{ pathLength: 1 }}
                transition={{
                  duration: 0.3,
                  delay: prefersReducedMotion ? 0 : ray.delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />

              {/* Rayo solar principal en dorado / ámbar */}
              <motion.line
                x1={ray.x1}
                y1={ray.y1}
                x2={ray.x2}
                y2={ray.y2}
                stroke={ray.color}
                strokeWidth={ray.strokeWidth}
                strokeLinecap="round"
                initial={
                  prefersReducedMotion
                    ? { pathLength: 1, opacity: 0.95 }
                    : { pathLength: 0, opacity: 0.35 }
                }
                animate={
                  prefersReducedMotion
                    ? { pathLength: 1, opacity: 0.95 }
                    : {
                        pathLength: 1,
                        opacity: ray.isLong ? [0.92, 1, 0.84, 1] : [0.85, 0.98, 0.82, 0.95],
                      }
                }
                transition={{
                  pathLength: {
                    duration: 0.3,
                    delay: prefersReducedMotion ? 0 : ray.delay,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  opacity: prefersReducedMotion
                    ? { duration: 0.2 }
                    : {
                        duration: 2.2,
                        delay: ray.delay + 0.18,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                }}
              />
            </g>
          ))}
        </motion.svg>
      )}
    </AnimatePresence>
  );
}
