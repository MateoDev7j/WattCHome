"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

export interface RetroSparksHandle {
  /**
   * Dispara un estallido de chispas pixel desde coordenadas locales al contenedor padre.
   * @param clientX Coordenada X en viewport (o centro del botón pulsado)
   * @param clientY Coordenada Y en viewport
   * @param level Nivel del ecualizador (0 a 100)
   */
  burstAtClientPoint: (clientX: number, clientY: number, level: number) => void;
  /** Dispara chispas desde el centro superior de un elemento interactivo. */
  burstFromElement: (el: HTMLElement | null, level: number) => void;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  palette: readonly string[];
  trail: Array<{ x: number; y: number }>;
  isEmber: boolean;
  size: number;
}

const PIXEL_GRID = 3;
const YELLOW_PALETTE = [
  "#FFFBEB",
  "#FDE047",
  "#FACC15",
  "#F59E0B",
  "#D97706",
] as const;
const RED_PALETTE = [
  "#FEF08A",
  "#FF6B5B",
  "#EF4444",
  "#DC2626",
  "#991B1B",
] as const;

function computeSparkCount(level: number): number {
  const clamped = Math.max(0, Math.min(100, level));
  if (clamped === 0) return 1;
  const base =
    clamped <= 50
      ? 1 + (clamped / 50) * 14
      : 15 + ((clamped - 50) / 50) * 21;
  const jitter = Math.floor(Math.random() * 5) - 2;
  return Math.max(1, Math.round(base + jitter));
}

export const RetroSparksCanvas = forwardRef<
  RetroSparksHandle,
  { reducedMotion: boolean }
>(function RetroSparksCanvas({ reducedMotion }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const reducedMotionRef = useRef(reducedMotion);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (reducedMotion) {
      particlesRef.current = [];
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [reducedMotion]);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    return rect;
  }, []);

  const tick = useCallback((now: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || reducedMotionRef.current) {
      rafRef.current = null;
      return;
    }

    const dtMs = lastTimeRef.current
      ? Math.min(40, now - lastTimeRef.current)
      : 16;
    lastTimeRef.current = now;
    const dt = dtMs / 1000;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    const alive: SparkParticle[] = [];
    const gravity = 290;
    const drag = Math.pow(0.92, dtMs / 16.67);

    for (const p of particlesRef.current) {
      p.age += dtMs;
      if (p.age >= p.life) continue;

      p.trail.push({ x: p.x, y: p.y });
      const maxTrail = p.isEmber ? 2 : 6;
      if (p.trail.length > maxTrail) {
        p.trail.shift();
      }

      p.vx *= drag;
      p.vy = p.vy * drag + gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const progress = p.age / p.life;
      const alpha = progress < 0.68 ? 1 : Math.max(0, 1 - (progress - 0.68) / 0.32);

      // Dibuja los trazos pixelados escalonados (cola -> cabeza) sobre rejilla entera
      const totalPts = p.trail.length + 1;
      for (let i = 0; i < totalPts; i++) {
        const pt = i === p.trail.length ? { x: p.x, y: p.y } : p.trail[i];
        const segRatio = i / Math.max(1, totalPts - 1); // 0 cola, 1 cabeza
        const colorIndex = Math.min(
          p.palette.length - 1,
          Math.floor((1 - segRatio * 0.78 + progress * 0.42) * (p.palette.length - 1)),
        );
        const segAlpha = alpha * (0.4 + segRatio * 0.6);
        if (segAlpha <= 0.05) continue;

        const gx = Math.round(pt.x / PIXEL_GRID) * PIXEL_GRID;
        const gy = Math.round(pt.y / PIXEL_GRID) * PIXEL_GRID;
        const block = !p.isEmber && i === totalPts - 1 && progress < 0.45 ? p.size + 1 : p.size;

        ctx.globalAlpha = segAlpha;
        ctx.fillStyle = p.palette[colorIndex];
        ctx.fillRect(gx, gy, block, block);
      }

      alive.push(p);
    }

    ctx.globalAlpha = 1;
    particlesRef.current = alive;

    if (alive.length > 0) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      rafRef.current = null;
      lastTimeRef.current = 0;
    }
  }, []);

  const burstAtClientPoint = useCallback(
    (clientX: number, clientY: number, level: number) => {
      if (reducedMotionRef.current) return;
      const rect = syncCanvasSize();
      if (!rect) return;

      const originX = clientX - rect.left;
      const originY = clientY - rect.top;
      const count = computeSparkCount(level);
      const intensity = Math.max(0, Math.min(1, level / 100));

      // Reparte en abanico ascendente + radial más abierto cuanto mayor sea el nivel
      const spread = level === 0 ? 0.5 : Math.PI * (1.28 + intensity * 0.52);
      const startAngle = -Math.PI / 2 - spread / 2;

      for (let i = 0; i < count; i++) {
        const baseStep = count === 1 ? 0.5 : i / (count - 1);
        const jitterAngle = (Math.random() - 0.5) * (spread / Math.max(3, count));
        const angle = startAngle + baseStep * spread + jitterAngle;

        const speedMin = 105 + intensity * 45;
        const speedMax = 210 + intensity * 165;
        const speed = speedMin + Math.random() * (speedMax - speedMin);

        const isRed = i % 3 === 1 || Math.random() < 0.36;
        const palette = isRed ? RED_PALETTE : YELLOW_PALETTE;
        const life = 520 + Math.random() * 340; // < 0.88 s

        particlesRef.current.push({
          x: originX + (Math.random() - 0.5) * 6,
          y: originY + (Math.random() - 0.5) * 4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (35 + intensity * 42),
          age: 0,
          life,
          palette,
          trail: [],
          isEmber: false,
          size: PIXEL_GRID,
        });

        // Puntos sueltos complementarios (rojo entre amarillo / amarillo entre rojo) como referencia pixel
        if (count >= 10 && i % 4 === 0) {
          const emberAngle = angle + (Math.random() - 0.5) * 0.35;
          const emberSpeed = speed * (0.52 + Math.random() * 0.3);
          particlesRef.current.push({
            x: originX,
            y: originY,
            vx: Math.cos(emberAngle) * emberSpeed,
            vy: Math.sin(emberAngle) * emberSpeed - 15,
            age: 0,
            life: 360 + Math.random() * 240,
            palette: isRed ? YELLOW_PALETTE : RED_PALETTE,
            trail: [],
            isEmber: true,
            size: PIXEL_GRID,
          });
        }
      }

      if (rafRef.current === null) {
        lastTimeRef.current = 0;
        rafRef.current = requestAnimationFrame(tick);
      }
    },
    [syncCanvasSize, tick],
  );

  const burstFromElement = useCallback(
    (el: HTMLElement | null, level: number) => {
      if (!el || reducedMotionRef.current) return;
      const box = el.getBoundingClientRect();
      burstAtClientPoint(box.left + box.width / 2, box.top + box.height * 0.35, level);
    },
    [burstAtClientPoint],
  );

  useImperativeHandle(
    ref,
    () => ({
      burstAtClientPoint,
      burstFromElement,
    }),
    [burstAtClientPoint, burstFromElement],
  );

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pixel-art pointer-events-none absolute inset-x-0 -bottom-6 -top-10 z-30 h-[calc(100%+4rem)] w-full sm:-inset-x-8 sm:-bottom-8 sm:-top-12 sm:h-[calc(100%+5rem)] sm:w-[calc(100%+4rem)]"
    />
  );
});
