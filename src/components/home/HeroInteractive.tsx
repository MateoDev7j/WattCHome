"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { BrandMark } from "@/components/BrandMark";
import { GalaxySparksCanvas } from "@/components/home/GalaxySparksCanvas";

gsap.registerPlugin(useGSAP);

interface HeroInteractiveProps {
  applianceCount: number;
}

export function HeroInteractive({ applianceCount }: HeroInteractiveProps) {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLAnchorElement | null>(null);

  // GSAP: entrada sutil del texto (sin count-up falso y sin ocultar el CTA dorado) + efecto magnético en puntero fino
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-copy-reveal", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      });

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
    { scope: heroRef }
  );

  return (
    <div
      ref={heroRef}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#040714] via-[#07113A] to-[#0A192F] px-6 py-9 text-white shadow-[var(--shadow-apple-lg)] ring-1 ring-white/10 sm:px-10 sm:py-12 lg:col-span-7 xl:col-span-8"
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

      {/* Canvas galaxia + rayos rectos dorados de alta nitidez (devicePixelRatio) */}
      <GalaxySparksCanvas containerRef={heroRef} />

      <div className="relative z-10">
        <div className="hero-copy-reveal inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#FFFAF0] backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-[#FFD700] shadow-[0_0_8px_#FFD700]" />
          <span>
            <BrandMark variant="dark" className="text-xs" /> · Gratis y sin
            sensores
          </span>
        </div>

        <h1 className="hero-copy-reveal mt-5 text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl">
          Entiende lo que gasta tu hogar, aparato a aparato.
        </h1>

        <p className="hero-copy-reveal mt-4 max-w-xl text-[15px] leading-relaxed text-[#E2E8F0] sm:text-base">
          Simula en segundos el consumo real y el gasto oculto en stand-by de
          tus electrodomésticos en España. Sin hardware adicional, sin letra
          pequeña y pensado para tomar mejores decisiones cada mes.
        </p>

        {/* Botón principal siempre visible y clicable al instante (sin opacidad animada) */}
        <div className="mt-7 flex flex-wrap items-center gap-3.5">
          <Link
            ref={ctaRef}
            href="/primera-prueba"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#FFD700] px-6 py-3.5 text-sm font-extrabold text-[#0A192F] shadow-[0_10px_28px_-8px_rgba(255,215,0,0.65)] transition-colors hover:brightness-95 sm:text-base"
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
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15 sm:text-base"
          >
            Ver catálogo ({applianceCount})
          </Link>
        </div>

        {/* Ejemplo real y tangible (sustituye métricas genéricas de relleno) */}
        <div className="hero-copy-reveal mt-8 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#FFD700]">
              Ejemplo real en un hogar medio
            </span>
            <span className="text-xs font-semibold text-[#CBD5E1]">
              Referencia sin sensores
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#040714]/45 px-4 py-3">
              <div>
                <p className="text-sm font-extrabold text-white">
                  Horno eléctrico
                </p>
                <p className="text-xs font-medium text-[#CBD5E1]">
                  4 usos/sem
                </p>
              </div>
              <span className="shrink-0 text-base font-extrabold text-[#FFD700]">
                ≈ 9,00 €/mes
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#040714]/45 px-4 py-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-extrabold text-white">
                    Termo eléctrico
                  </p>
                  <span className="rounded-lg bg-[#FF2D20] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                    Alto consumo
                  </span>
                </div>
                <p className="text-xs font-medium text-[#CBD5E1]">
                  Uso diario (80 L)
                </p>
              </div>
              <span className="shrink-0 text-base font-extrabold text-[#FFD700]">
                ≈ 24,50 €/mes
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
