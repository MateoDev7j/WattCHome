"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { BrandMark } from "@/components/BrandMark";

gsap.registerPlugin(useGSAP);

interface HeroInteractiveProps {
  applianceCount: number;
}

interface GalaxyStar {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
  phase: number;
  tint: string;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface PixelBoltArc {
  points: Array<{ x: number; y: number }>;
  life: number;
  maxLife: number;
  pixelSize: number;
}

export function HeroInteractive({ applianceCount }: HeroInteractiveProps) {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctaRef = useRef<HTMLAnchorElement | null>(null);

  const countAppliancesRef = useRef<HTMLSpanElement | null>(null);
  const countCostRef = useRef<HTMLSpanElement | null>(null);
  const countIndependentRef = useRef<HTMLSpanElement | null>(null);

  // 1. GSAP: entrada del Hero, count-up en métricas clave y botón magnético sutil
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.from(".hero-stagger", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          clearProps: "transform",
        });

        // Conteo progresivo (count-up) en métricas clave: 30, 0 €, 100 %
        const appliancesCounter = { value: 0 };
        const costCounter = { value: 24 };
        const independentCounter = { value: 0 };

        gsap.to(appliancesCounter, {
          value: applianceCount,
          duration: 1.15,
          delay: 0.25,
          ease: "power2.out",
          onUpdate: () => {
            if (countAppliancesRef.current) {
              countAppliancesRef.current.textContent = String(
                Math.round(appliancesCounter.value)
              );
            }
          },
        });

        gsap.to(costCounter, {
          value: 0,
          duration: 1.05,
          delay: 0.32,
          ease: "power3.out",
          onUpdate: () => {
            if (countCostRef.current) {
              countCostRef.current.textContent = `${Math.round(costCounter.value)} €`;
            }
          },
        });

        gsap.to(independentCounter, {
          value: 100,
          duration: 1.2,
          delay: 0.36,
          ease: "power2.out",
          onUpdate: () => {
            if (countIndependentRef.current) {
              countIndependentRef.current.textContent = `${Math.round(
                independentCounter.value
              )} %`;
            }
          },
        });
      });

      // Efecto magnético sutil en el CTA dorado solo para puntero fino y sin reduced-motion
      mm.add(
        "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
        () => {
          const cta = ctaRef.current;
          if (!cta) return;

          const xTo = gsap.quickTo(cta, "x", {
            duration: 0.32,
            ease: "power3.out",
          });
          const yTo = gsap.quickTo(cta, "y", {
            duration: 0.32,
            ease: "power3.out",
          });

          function handleMove(event: PointerEvent) {
            if (!cta) return;
            const rect = cta.getBoundingClientRect();
            const relX = event.clientX - (rect.left + rect.width / 2);
            const relY = event.clientY - (rect.top + rect.height / 2);
            xTo(gsap.utils.clamp(-10, 10, relX * 0.22));
            yTo(gsap.utils.clamp(-8, 8, relY * 0.26));
          }

          function handleLeave() {
            gsap.to(cta, {
              x: 0,
              y: 0,
              duration: 0.55,
              ease: "elastic.out(1, 0.45)",
            });
          }

          cta.addEventListener("pointermove", handleMove);
          cta.addEventListener("pointerleave", handleLeave);

          return () => {
            cta.removeEventListener("pointermove", handleMove);
            cta.removeEventListener("pointerleave", handleLeave);
          };
        }
      );

      return () => mm.revert();
    },
    { scope: heroRef, dependencies: [applianceCount] }
  );

  // 2. Canvas 60fps: galaxia estelar + chispas doradas (#FFD700) y rayos pixelados al mover ratón/dedo
  useEffect(() => {
    const container = heroRef.current;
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
    const sparks: SparkParticle[] = [];
    const bolts: PixelBoltArc[] = [];

    function initStars() {
      const count = Math.min(82, Math.max(38, Math.floor((width * height) / 4800)));
      const tints = ["#FFFFFF", "#ADD8E6", "#FFD700", "#CBD5E1"];
      stars = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: idx % 7 === 0 ? 1.7 + Math.random() * 0.9 : 0.8 + Math.random() * 1.1,
        alpha: 0.25 + Math.random() * 0.65,
        speed: 0.015 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
        tint: tints[idx % tints.length],
      }));
    }

    function resize() {
      if (!container || !canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
    }

    function spawnElectricity(x: number, y: number) {
      if (prefersReducedMotion) return;
      const now = performance.now();
      if (now - lastSpawn < 24) return;
      lastSpawn = now;

      // Chispas doradas pixeladas (#FFD700)
      const sparkCount = 4;
      for (let i = 0; i < sparkCount; i += 1) {
        if (sparks.length > 90) sparks.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.8 + Math.random() * 2.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() > 0.45 ? 3 : 2,
          life: 1,
          maxLife: 18 + Math.random() * 16,
          color: i % 3 === 0 ? "#FFF7AE" : "#FFD700",
        });
      }

      // Pequeño rayo pixelado fluido en dirección radial
      if (Math.random() < 0.68) {
        if (bolts.length > 18) bolts.shift();
        const segments = 4 + Math.floor(Math.random() * 3);
        const baseAngle = Math.random() * Math.PI * 2;
        const points: Array<{ x: number; y: number }> = [{ x, y }];
        let cx = x;
        let cy = y;

        for (let s = 0; s < segments; s += 1) {
          const jitterAngle = baseAngle + (Math.random() - 0.5) * 1.15;
          const step = 7 + Math.random() * 8;
          cx += Math.cos(jitterAngle) * step;
          cy += Math.sin(jitterAngle) * step;
          points.push({ x: cx, y: cy });
        }

        bolts.push({
          points,
          life: 1,
          maxLife: 11 + Math.random() * 7,
          pixelSize: 2.5,
        });
      }
    }

    function drawPixelLine(
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      pixelSize: number,
      alpha: number
    ) {
      if (!ctx) return;
      const dx = x1 - x0;
      const dy = y1 - y0;
      const steps = Math.max(2, Math.ceil(Math.hypot(dx, dy) / pixelSize));

      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const px = Math.round((x0 + dx * t) / pixelSize) * pixelSize;
        const py = Math.round((y0 + dy * t) / pixelSize) * pixelSize;

        // Halo dorado exterior
        ctx.fillStyle = `rgba(255, 215, 0, ${alpha * 0.45})`;
        ctx.fillRect(px - 1, py - 1, pixelSize + 2, pixelSize + 2);

        // Núcleo brillante pixelado
        ctx.fillStyle = `rgba(255, 247, 174, ${alpha})`;
        ctx.fillRect(px, py, pixelSize, pixelSize);
      }
    }

    function render() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Estrellas de la galaxia
      for (let i = 0; i < stars.length; i += 1) {
        const star = stars[i];
        if (!prefersReducedMotion) {
          star.phase += star.speed;
        }
        const twinkle = prefersReducedMotion
          ? 0.8
          : 0.45 + 0.55 * Math.sin(star.phase);
        ctx.globalAlpha = star.alpha * twinkle;
        ctx.fillStyle = star.tint;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Rayos pixelados activos
      for (let i = bolts.length - 1; i >= 0; i -= 1) {
        const bolt = bolts[i];
        bolt.life -= 1 / bolt.maxLife;
        if (bolt.life <= 0) {
          bolts.splice(i, 1);
          continue;
        }
        for (let p = 0; p < bolt.points.length - 1; p += 1) {
          const a = bolt.points[p];
          const b = bolt.points[p + 1];
          drawPixelLine(a.x, a.y, b.x, b.y, bolt.pixelSize, bolt.life);
        }
      }

      // Chispas doradas pixeladas (#FFD700)
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        sp.life -= 1 / sp.maxLife;

        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.fillRect(
          Math.round(sp.x),
          Math.round(sp.y),
          sp.size,
          sp.size
        );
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
  }, []);

  return (
    <div
      ref={heroRef}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#040714] via-[#07113A] to-[#0A192F] px-6 py-10 text-white shadow-[var(--shadow-apple-lg)] ring-1 ring-white/10 sm:px-10 sm:py-14 lg:col-span-7 xl:col-span-8"
    >
      {/* Nebulosas sutiles de espacio profundo */}
      <div
        className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-[#0000CD]/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[#FFD700]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-10 top-1/3 h-40 w-40 rounded-full bg-[#ADD8E6]/12 blur-3xl"
        aria-hidden="true"
      />

      {/* Canvas galaxia + chispas eléctricas doradas y rayos pixelados */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      />

      <div className="relative z-10">
        <div className="hero-stagger inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#FFFAF0] backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-[#FFD700] shadow-[0_0_8px_#FFD700]" />
          <span>
            <BrandMark variant="dark" className="text-xs" /> · Watt Calc Home
          </span>
        </div>

        <h1 className="hero-stagger mt-6 text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl">
          Entiende lo que gasta tu hogar, aparato a aparato.
        </h1>

        <p className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-[#FFFAF0]/85 sm:text-lg">
          Simula en segundos el consumo real y el gasto oculto en stand-by de
          tus electrodomésticos en España. Sin hardware adicional, sin letra
          pequeña y diseñado para tomar mejores decisiones cada mes.
        </p>

        <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
          <Link
            ref={ctaRef}
            href="/primera-prueba"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#FFD700] px-6 py-3.5 text-sm font-extrabold text-[#0A192F] shadow-[0_10px_28px_-8px_rgba(255,215,0,0.65)] transition-colors hover:brightness-95 sm:text-base"
          >
            <span>Haz tu primera prueba</span>
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                d="M4.5 10h11m0 0-4-4m4 4-4 4"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>

          <Link
            href="/catalogo"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15 sm:text-base"
          >
            Ver catálogo ({applianceCount})
          </Link>
        </div>

        <div className="hero-stagger mt-9 grid grid-cols-3 gap-3 border-t border-white/15 pt-6">
          <div>
            <span
              ref={countAppliancesRef}
              className="block text-xl font-extrabold tabular-nums text-[#FFD700] sm:text-2xl"
            >
              {applianceCount}
            </span>
            <span className="text-xs text-[#ADD8E6]">
              Electrodomésticos base
            </span>
          </div>
          <div>
            <span
              ref={countCostRef}
              className="block text-xl font-extrabold tabular-nums text-white sm:text-2xl"
            >
              0 €
            </span>
            <span className="text-xs text-[#ADD8E6]">
              Sin sensores ni cuotas
            </span>
          </div>
          <div>
            <span
              ref={countIndependentRef}
              className="block text-xl font-extrabold tabular-nums text-white sm:text-2xl"
            >
              100 %
            </span>
            <span className="text-xs text-[#ADD8E6]">Independiente</span>
          </div>
        </div>
      </div>
    </div>
  );
}
