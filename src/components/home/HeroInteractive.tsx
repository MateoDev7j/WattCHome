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

  const countAppliancesRef = useRef<HTMLSpanElement | null>(null);
  const countCostRef = useRef<HTMLSpanElement | null>(null);
  const countIndependentRef = useRef<HTMLSpanElement | null>(null);

  // GSAP: entrada del Hero, count-up en métricas clave y botón magnético sutil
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
              countCostRef.current.textContent = `${Math.round(
                costCounter.value
              )} €`;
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

      {/* Canvas galaxia + rayos rectos dorados de alta nitidez (devicePixelRatio) */}
      <GalaxySparksCanvas containerRef={heroRef} />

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
