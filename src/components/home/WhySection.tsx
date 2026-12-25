"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/BrandMark";

const DATA_LEVELS = [
  {
    level: "Nivel 1",
    badge: "Disponible hoy",
    badgeStyle: "bg-[#FFD700] text-[#0A192F]",
    title: "Datos manuales de factura o contador",
    description:
      "Introduce tus electrodomésticos o lecturas directamente para empezar gratis hoy mismo, sin instalaciones ni esperas.",
  },
  {
    level: "Nivel 2",
    badge: "Mejora futura",
    badgeStyle: "bg-[#ADD8E6]/20 text-[#ADD8E6] ring-1 ring-[#ADD8E6]/40",
    title: "Importación de archivos de distribuidoras",
    description:
      "Carga automática de ficheros horarios oficiales (CSV/Datadis) para enriquecer tu historial en cuestión de segundos.",
  },
  {
    level: "Nivel 3",
    badge: "Fuera del alcance inicial",
    badgeStyle: "bg-white/10 text-white/75 ring-1 ring-white/15",
    title: "Sensores en tiempo real",
    description:
      "Descartado en esta etapa para evitar costes de equipamiento, enchufes inteligentes obligatorios o barreras técnicas.",
  },
];

export function WhySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -60px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="por-que"
      aria-labelledby="why-heading"
      className="flex min-h-[72vh] items-center py-14 sm:py-20"
    >
      <div
        className={`w-full rounded-3xl border border-white/12 bg-[#09090B] p-7 text-white shadow-[var(--shadow-apple-lg)] transition-all duration-700 ease-out sm:p-10 lg:p-14 ${
          isVisible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-12 scale-[0.98] opacity-0"
        }`}
      >
        {/* Cabecera de alto contraste */}
        <div className="flex flex-col gap-4 border-b border-white/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#ADD8E6]">
              <span className="h-2 w-2 rounded-full bg-[#FFD700]" />
              Manifiesto del proyecto
            </span>
            <h2
              id="why-heading"
              className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
            >
              ¿Por qué hacemos esto?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/75">
              Creemos que entender lo que consumes en casa o en tu negocio no
              debería requerir leer facturas indescifrables ni comprar aparatos
              caros.
            </p>
          </div>

          <Link
            href="/primera-prueba"
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-2xl bg-[#FFD700] px-5 py-3 text-sm font-extrabold text-[#0A192F] transition-transform duration-300 hover:scale-[1.02] hover:brightness-95 lg:self-auto"
          >
            <span>Probar el simulador</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* El problema vs. La solución */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <span className="inline-flex rounded-xl bg-white/10 px-3 py-1 text-xs font-bold text-[#FFD700]">
              El problema
            </span>
            <h3 className="mt-4 text-xl font-extrabold tracking-tight text-white">
              Información tardía, dispersa y difícil de interpretar
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75">
              Los datos de consumo llegan tarde y fragmentados en facturas
              separadas de luz y agua que cuesta entender. Sin un historial
              unificado resulta casi imposible detectar picos de gasto a tiempo
              o saber qué aparato está disparando el recibo.
            </p>
          </article>

          <article className="rounded-2xl border border-[#ADD8E6]/25 bg-gradient-to-br from-[#0000CD]/25 to-white/[0.03] p-6">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#ADD8E6]/20 px-3 py-1 text-xs font-bold text-[#ADD8E6]">
              La solución <BrandMark variant="dark" className="text-xs" />
            </span>
            <h3 className="mt-4 text-xl font-extrabold tracking-tight text-white">
              Control independiente, multiplataforma y sin hardware caro
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-white/80">
              Una web abierta y clara que centraliza tus suministros y
              electrodomésticos en un único lugar, sin depender de una sola
              comercializadora ni obligarte a invertir en medidores costosos.
            </p>
          </article>
        </div>

        {/* Cómo obtenemos los datos (3 niveles) */}
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
              Cómo obtenemos los datos (3 niveles)
            </h3>
            <span className="text-xs font-semibold text-[#ADD8E6]">
              Enfoque progresivo pensado para ahorrar desde el minuto 1
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {DATA_LEVELS.map((item) => (
              <article
                key={item.level}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:border-[#ADD8E6]/35"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-white/60">
                      {item.level}
                    </span>
                    <span
                      className={`rounded-xl px-2.5 py-1 text-[11px] font-bold ${item.badgeStyle}`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <h4 className="mt-3.5 text-base font-bold text-white">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
