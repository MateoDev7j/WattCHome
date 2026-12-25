"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface ProfileCardData {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
}

const USEFUL_PROFILES: ReadonlyArray<ProfileCardData> = [
  {
    id: "gestor-hogar",
    title: "El gestor del hogar",
    description:
      "Control claro del presupuesto mensual, detección de subidas inusuales y cero sobresaltos al recibir la factura.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <path
          d="M3.5 10.8 12 4l8.5 6.8"
          stroke="#0000CD"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 10.5V19a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-8.5"
          stroke="#0A192F"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10 20.5V15h4v5.5"
          stroke="#0000CD"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "oficina",
    title: "El administrador de pequeña oficina",
    description:
      "Historial centralizado de suministros para controlar la rentabilidad, comparar periodos de actividad y optimizar tarifas.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="3"
          stroke="#0A192F"
          strokeWidth="2"
        />
        <path
          d="M8.5 15v-3.5M12 15V9M15.5 15v-2"
          stroke="#0000CD"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: "eco",
    title: "El usuario con conciencia ecológica",
    description:
      "Herramienta sencilla para medir la evolución real hacia un consumo más sostenible y evitar derroches invisibles.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <path
          d="M19.5 4.5C12.5 4.5 6.5 8 5 15.5c-.3 1.5.7 3 2.2 3.2 7.5 1 12.3-4.2 12.3-14.2Z"
          fill="#ADD8E6"
          fillOpacity="0.45"
          stroke="#0A192F"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 18.5c3-3 6.5-5.5 11-8"
          stroke="#0000CD"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export function UsefulProfilesAside() {
  const asideRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Array<HTMLLIElement | null>>([]);
  const activeTimelines = useRef<Map<number, gsap.core.Timeline>>(new Map());
  const reducedMotionRef = useRef(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        reducedMotionRef.current = true;
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        reducedMotionRef.current = false;
      });

      const timelines = activeTimelines.current;
      return () => {
        timelines.forEach((tl) => tl.kill());
        timelines.clear();
        mm.revert();
      };
    },
    { scope: asideRef }
  );

  function energizeCard(index: number, autoRelease = false) {
    const card = cardRefs.current[index];
    if (!card) return;

    const scanline = card.querySelector<HTMLElement>(".calib-scanline");
    const iconBox = card.querySelector<HTMLElement>(".calib-icon");
    const statusDot = card.querySelector<HTMLElement>(".calib-dot");

    activeTimelines.current.get(index)?.kill();

    if (reducedMotionRef.current) {
      gsap.set(card, {
        borderColor: "#0000CD",
        boxShadow: "0 0 0 1px rgba(0, 0, 205, 0.35), 0 8px 20px -10px rgba(0, 0, 205, 0.25)",
      });
      if (statusDot) gsap.set(statusDot, { opacity: 1, backgroundColor: "#FFD700" });
      if (autoRelease) {
        window.setTimeout(() => releaseCard(index), 1100);
      }
      return;
    }

    const tl = gsap.timeline();

    // Fase 1: Parpadeo breve de encendido y calibración eléctrica (#FFD700 / #0000CD)
    tl.to(card, {
      borderColor: "#FFD700",
      boxShadow:
        "0 0 0 2px rgba(255, 215, 0, 0.65), 0 0 20px rgba(255, 215, 0, 0.35)",
      duration: 0.06,
      ease: "none",
    })
      .to(card, {
        borderColor: "rgba(10, 25, 47, 0.14)",
        boxShadow: "0 0 0 0px rgba(255, 215, 0, 0)",
        duration: 0.045,
        ease: "none",
      })
      .to(card, {
        borderColor: "#0000CD",
        boxShadow:
          "0 0 0 2px rgba(0, 0, 205, 0.45), 0 0 18px rgba(0, 0, 205, 0.28)",
        duration: 0.055,
        ease: "none",
      })
      .to(card, {
        borderColor: "#FFD700",
        boxShadow:
          "0 0 0 2px rgba(255, 215, 0, 0.72), 0 0 22px rgba(255, 215, 0, 0.38)",
        duration: 0.05,
        ease: "none",
      })
      // Fase 2: Estabilización nítida estilo panel tecnológico energizado
      .to(card, {
        borderColor: "#0000CD",
        backgroundColor: "#FFFFFF",
        y: -2,
        boxShadow:
          "0 0 0 1.5px rgba(255, 215, 0, 0.75), 0 12px 26px -12px rgba(0, 0, 205, 0.32)",
        duration: 0.22,
        ease: "power2.out",
      });

    if (scanline) {
      tl.fromTo(
        scanline,
        { xPercent: -110, opacity: 0.9 },
        { xPercent: 120, opacity: 0, duration: 0.44, ease: "power2.inOut" },
        0.04
      );
    }

    if (iconBox) {
      tl.to(
        iconBox,
        {
          scale: 1.07,
          boxShadow: "0 0 12px rgba(255, 215, 0, 0.55)",
          duration: 0.22,
          ease: "power2.out",
        },
        0.08
      );
    }

    if (statusDot) {
      tl.to(
        statusDot,
        {
          opacity: 1,
          scale: 1,
          backgroundColor: "#FFD700",
          boxShadow: "0 0 8px #FFD700",
          duration: 0.18,
        },
        0.06
      );
    }

    if (autoRelease) {
      tl.to({}, { duration: 1.1 }).add(() => releaseCard(index));
    }

    activeTimelines.current.set(index, tl);
  }

  function releaseCard(index: number) {
    const card = cardRefs.current[index];
    if (!card) return;

    const iconBox = card.querySelector<HTMLElement>(".calib-icon");
    const statusDot = card.querySelector<HTMLElement>(".calib-dot");

    activeTimelines.current.get(index)?.kill();

    const tl = gsap.timeline();
    tl.to(card, {
      borderColor: "rgba(10, 25, 47, 0.08)",
      backgroundColor: "#FFFAF0",
      y: 0,
      boxShadow: "0 0 0 0px rgba(0, 0, 205, 0)",
      duration: 0.25,
      ease: "power2.out",
    });

    if (iconBox) {
      tl.to(
        iconBox,
        { scale: 1, boxShadow: "none", duration: 0.22, ease: "power2.out" },
        0
      );
    }

    if (statusDot) {
      tl.to(statusDot, { opacity: 0.35, scale: 0.8, boxShadow: "none", duration: 0.2 }, 0);
    }

    activeTimelines.current.set(index, tl);
  }

  return (
    <aside
      ref={asideRef}
      aria-labelledby="useful-heading"
      className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4"
    >
      <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/55 px-3 py-1 text-xs font-bold text-[#0A192F]">
        Pensado para tu día a día
      </span>
      <h2
        id="useful-heading"
        className="mt-3 text-xl font-extrabold tracking-tight text-[#0A192F]"
      >
        ¿A quién le es útil esto?
      </h2>

      <ul className="mt-5 space-y-4">
        {USEFUL_PROFILES.map((profile, idx) => (
          <li
            key={profile.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            onMouseEnter={() => energizeCard(idx, false)}
            onMouseLeave={() => releaseCard(idx)}
            onTouchStart={() => energizeCard(idx, true)}
            className="relative flex cursor-pointer items-start gap-3.5 overflow-hidden rounded-2xl border border-[#0A192F]/8 bg-[#FFFAF0] p-3.5 transition-colors"
          >
            {/* Haz luminoso horizontal de calibración eléctrica */}
            <span
              aria-hidden="true"
              className="calib-scanline pointer-events-none absolute inset-y-0 left-0 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFD700]/35 to-transparent opacity-0"
            />

            <span className="calib-icon relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-2xs ring-1 ring-[#0A192F]/8">
              {profile.icon}
            </span>

            <div className="relative z-10 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#0A192F]">
                  {profile.title}
                </h3>
                <span
                  aria-hidden="true"
                  className="calib-dot h-2 w-2 shrink-0 rounded-full bg-[#0000CD] opacity-35"
                />
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                {profile.description}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-5 border-t border-[#0A192F]/8 pt-4">
        <a
          href="#por-que"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0000CD] hover:underline underline-offset-4"
        >
          <span>Descubre por qué construimos WattCHome</span>
          <span aria-hidden="true">↓</span>
        </a>
      </div>
    </aside>
  );
}
