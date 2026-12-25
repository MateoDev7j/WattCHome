"use client";

import { useEffect, useRef } from "react";

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
}

/**
 * Fondo interactivo global estilo constelación/espacio sutil sobre #FFFAF0:
 * partículas estelares en tonos índigo, azul eléctrico y destellos dorados suaves,
 * manteniendo 100 % la legibilidad de las secciones claras a 60fps.
 */
export function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const pointer = { x: -9999, y: -9999, active: false };
    let particles: StarParticle[] = [];

    function createParticles() {
      const area = width * height;
      const count = Math.min(115, Math.max(46, Math.floor(area / 14000)));
      const palette = ["#0A192F", "#0000CD", "#7EC8E3", "#ADD8E6", "#D9A400"];

      particles = Array.from({ length: count }, (_, idx) => {
        const isGoldStar = idx % 9 === 0;
        const isDeepSpace = idx % 4 === 0;
        const color = isGoldStar
          ? "#D9A400"
          : isDeepSpace
            ? "#0A192F"
            : palette[idx % 4];
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.26,
          vy: (Math.random() - 0.5) * 0.26,
          radius: isGoldStar
            ? 1.8 + Math.random() * 1.1
            : 1.5 + Math.random() * 1.6,
          color,
          baseAlpha: isGoldStar ? 0.48 : isDeepSpace ? 0.26 : 0.42,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.015 + Math.random() * 0.025,
        };
      });
    }

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    }

    const linkRadius = 110;
    const linkRadiusSq = linkRadius * linkRadius;
    const influenceRadius = 155;
    const influenceRadiusSq = influenceRadius * influenceRadius;

    function drawFrame() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Nebulosas sutiles en esquinas para estética galaxia sin oscurecer el contenido claro
      const topGlow = ctx.createRadialGradient(
        width * 0.14,
        height * 0.12,
        10,
        width * 0.14,
        height * 0.12,
        Math.max(width, height) * 0.38
      );
      topGlow.addColorStop(0, "rgba(0, 0, 205, 0.055)");
      topGlow.addColorStop(0.55, "rgba(173, 216, 230, 0.045)");
      topGlow.addColorStop(1, "rgba(255, 250, 240, 0)");
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, width, height);

      const bottomGlow = ctx.createRadialGradient(
        width * 0.86,
        height * 0.85,
        10,
        width * 0.86,
        height * 0.85,
        Math.max(width, height) * 0.34
      );
      bottomGlow.addColorStop(0, "rgba(255, 215, 0, 0.06)");
      bottomGlow.addColorStop(0.6, "rgba(10, 25, 47, 0.03)");
      bottomGlow.addColorStop(1, "rgba(255, 250, 240, 0)");
      ctx.fillStyle = bottomGlow;
      ctx.fillRect(0, 0, width, height);

      const total = particles.length;

      for (let i = 0; i < total; i += 1) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.twinklePhase += p.twinkleSpeed;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0.25 && distSq < influenceRadiusSq) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / influenceRadius) * 0.095;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx *= 0.986;
          p.vy *= 0.986;

          const speedSq = p.vx * p.vx + p.vy * p.vy;
          if (speedSq < 0.01) {
            p.vx += (Math.random() - 0.5) * 0.025;
            p.vy += (Math.random() - 0.5) * 0.025;
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -14) p.x = width + 14;
          else if (p.x > width + 14) p.x = -14;
          if (p.y < -14) p.y = height + 14;
          else if (p.y > height + 14) p.y = -14;
        }

        for (let j = i + 1; j < total; j += 1) {
          const other = particles[j];
          const dx = p.x - other.x;
          const dy = p.y - other.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkRadiusSq) {
            const ratio = 1 - Math.sqrt(distSq) / linkRadius;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle =
              i % 3 === 0
                ? `rgba(10, 25, 47, ${ratio * 0.13})`
                : `rgba(0, 0, 205, ${ratio * 0.14})`;
            ctx.lineWidth = 0.95;
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < total; i += 1) {
        const p = particles[i];
        const twinkle = prefersReducedMotion
          ? 1
          : 0.72 + 0.28 * Math.sin(p.twinklePhase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.baseAlpha * twinkle;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    }

    function handlePointerMove(event: PointerEvent) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    }

    function handleTouchMove(event: TouchEvent) {
      const touch = event.touches[0];
      if (!touch) return;
      pointer.x = touch.clientX;
      pointer.y = touch.clientY;
      pointer.active = true;
    }

    function handlePointerLeave() {
      pointer.active = false;
    }

    resize();
    drawFrame();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("touchend", handlePointerLeave, { passive: true });

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("touchend", handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
