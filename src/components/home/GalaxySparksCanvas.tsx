"use client";

import { useEffect, useRef, type RefObject } from "react";

interface GalaxySparksCanvasProps {
  /** Contenedor padre que escucha pointermove y touchmove. */
  containerRef: RefObject<HTMLElement | null>;
}

interface GalaxyStar {
  x: number;
  y: number;
  size: number;
  alpha: number;
  speed: number;
  phase: number;
  tint: string;
}

interface PixelSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface CrispBolt {
  points: Array<{ x: number; y: number }>;
  life: number;
  maxLife: number;
}

/**
 * Canvas 60fps de alta resolución (devicePixelRatio) con estética galaxia
 * y rayos rectos/afilados dorados (#FFD700) con bordeado oscuro sutil estilo pixel-art.
 */
export function GalaxySparksCanvas({ containerRef }: GalaxySparksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let rafId = 0;
    let lastSpawn = 0;

    let stars: GalaxyStar[] = [];
    const sparks: PixelSpark[] = [];
    const bolts: CrispBolt[] = [];

    function initStars() {
      const count = Math.min(92, Math.max(40, Math.floor((width * height) / 4600)));
      const tints = ["#FFFFFF", "#ADD8E6", "#FFD700", "#E2E8F0"];
      stars = Array.from({ length: count }, (_, idx) => ({
        x: Math.round(Math.random() * width),
        y: Math.round(Math.random() * height),
        size: idx % 8 === 0 ? 2 : 1.5,
        alpha: 0.28 + Math.random() * 0.65,
        speed: 0.015 + Math.random() * 0.028,
        phase: Math.random() * Math.PI * 2,
        tint: tints[idx % tints.length],
      }));
    }

    function resize() {
      if (!container || !canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      initStars();
    }

    function spawnElectricity(rawX: number, rawY: number) {
      if (prefersReducedMotion) return;
      const now = performance.now();
      if (now - lastSpawn < 22) return;
      lastSpawn = now;

      const x = Math.round(rawX);
      const y = Math.round(rawY);

      // Chispas cuadradas nítidas pixel-art en dorado (#FFD700)
      for (let i = 0; i < 4; i += 1) {
        if (sparks.length > 95) sparks.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.0 + Math.random() * 2.6;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() > 0.4 ? 3 : 2,
          life: 1,
          maxLife: 16 + Math.random() * 14,
          color: i % 3 === 0 ? "#FFF7AE" : "#FFD700",
        });
      }

      // Rayo recto en zigzag con quiebres angulares nítidos
      if (Math.random() < 0.78) {
        if (bolts.length > 22) bolts.shift();
        const segments = 4 + Math.floor(Math.random() * 3);
        const baseAngle = Math.random() * Math.PI * 2;
        const points: Array<{ x: number; y: number }> = [{ x, y }];
        let cx = x;
        let cy = y;

        for (let s = 0; s < segments; s += 1) {
          // Alterna el ángulo para generar un zigzag afilado y recto
          const side = s % 2 === 0 ? 1 : -1;
          const sharpAngle = baseAngle + side * (0.45 + Math.random() * 0.45);
          const step = 8 + Math.random() * 10;
          cx = Math.round(cx + Math.cos(sharpAngle) * step);
          cy = Math.round(cy + Math.sin(sharpAngle) * step);
          points.push({ x: cx, y: cy });
        }

        bolts.push({
          points,
          life: 1,
          maxLife: 12 + Math.random() * 6,
        });
      }
    }

    function strokeCrispBolt(bolt: CrispBolt) {
      if (!ctx || bolt.points.length < 2) return;
      const alpha = Math.max(0, bolt.life);

      const tracePath = () => {
        ctx.beginPath();
        ctx.moveTo(bolt.points[0].x + 0.5, bolt.points[0].y + 0.5);
        for (let i = 1; i < bolt.points.length; i += 1) {
          ctx.lineTo(bolt.points[i].x + 0.5, bolt.points[i].y + 0.5);
        }
      };

      ctx.lineJoin = "miter";
      ctx.lineCap = "square";
      ctx.miterLimit = 4;

      // 1. Contorno oscuro sutil estilo pixel-art limpio
      tracePath();
      ctx.strokeStyle = `rgba(0, 0, 0, ${alpha * 0.85})`;
      ctx.lineWidth = 4.2;
      ctx.stroke();

      // 2. Trazo principal dorado intenso (#FFD700)
      tracePath();
      ctx.strokeStyle = `rgba(255, 215, 0, ${alpha})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // 3. Núcleo recto amarillo-blanco de máxima nitidez
      tracePath();
      ctx.strokeStyle = `rgba(255, 251, 224, ${alpha * 0.95})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function render() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Estrellas pixeladas de la galaxia
      for (let i = 0; i < stars.length; i += 1) {
        const star = stars[i];
        if (!prefersReducedMotion) {
          star.phase += star.speed;
        }
        const twinkle = prefersReducedMotion
          ? 0.85
          : 0.45 + 0.55 * Math.sin(star.phase);
        ctx.globalAlpha = star.alpha * twinkle;
        ctx.fillStyle = star.tint;
        ctx.fillRect(star.x, star.y, star.size, star.size);
      }
      ctx.globalAlpha = 1;

      // Rayos rectos de alta nitidez
      for (let i = bolts.length - 1; i >= 0; i -= 1) {
        const bolt = bolts[i];
        bolt.life -= 1 / bolt.maxLife;
        if (bolt.life <= 0) {
          bolts.splice(i, 1);
          continue;
        }
        strokeCrispBolt(bolt);
      }

      // Chispas pixeladas con borde negro de 1px
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.93;
        sp.vy *= 0.93;
        sp.life -= 1 / sp.maxLife;

        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        const rx = Math.round(sp.x);
        const ry = Math.round(sp.y);
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = "#000000";
        ctx.fillRect(rx - 1, ry - 1, sp.size + 2, sp.size + 2);
        ctx.fillStyle = sp.color;
        ctx.fillRect(rx, ry, sp.size, sp.size);
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    }

    function handlePointerMove(event: PointerEvent) {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      spawnElectricity(event.clientX - rect.left, event.clientY - rect.top);
    }

    function handleTouchMove(event: TouchEvent) {
      if (!container) return;
      const touch = event.touches[0];
      if (!touch) return;
      const rect = container.getBoundingClientRect();
      spawnElectricity(touch.clientX - rect.left, touch.clientY - rect.top);
    }

    resize();
    render();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    container.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    container.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("touchmove", handleTouchMove);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
}
