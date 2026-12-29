"use client";

import { Building2, Home, Leaf, type LucideIcon } from "lucide-react";
import { PixelBoltGlyph } from "@/components/BrandMark";

interface ProfileItem {
  id: string;
  title: string;
  metric: string;
  description: string;
  Icon: LucideIcon;
}

const USEFUL_PROFILES: ReadonlyArray<ProfileItem> = [
  {
    id: "gestor-hogar",
    title: "El gestor del hogar",
    metric: "Control mensual",
    description:
      "Control claro del presupuesto mensual, detección de subidas inusuales y cero sobresaltos al recibir la factura.",
    Icon: Home,
  },
  {
    id: "oficina",
    title: "El administrador de pequeña oficina",
    metric: "Gasto por equipo",
    description:
      "Historial centralizado de suministros para controlar la rentabilidad, comparar periodos y ajustar tarifas.",
    Icon: Building2,
  },
  {
    id: "eco",
    title: "El usuario con conciencia ecológica",
    metric: "Stand-by cero",
    description:
      "Herramienta directa para medir la evolución real hacia un consumo más sostenible y eliminar derroches invisibles.",
    Icon: Leaf,
  },
];

/**
 * Índice editorial directo sobre el lienzo (sin tarjetas anidadas ni rejilla genérica de 3 cajas).
 */
export function UsefulProfilesAside() {
  return (
    <section
      aria-labelledby="useful-heading"
      className="bg-[#F3EFE6] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-t border-[#12201A]/14 pt-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0B6E5B]">
              <PixelBoltGlyph className="h-3.5 w-3 shrink-0" />
              <span>Casos de uso</span>
            </p>
            <h2
              id="useful-heading"
              className="font-display text-2xl font-semibold tracking-[-0.025em] text-[#0E1C16] sm:text-[30px]"
            >
              ¿A quién le es útil esto?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#3F5249]">
              Pensado para el día a día de cualquier vivienda o pequeño espacio
              de trabajo en España.
            </p>
            <a
              href="#por-que"
              className="mt-5 inline-flex min-h-[44px] items-center text-sm font-semibold text-[#0B6E5B] underline-offset-4 transition-colors duration-150 hover:text-[#085747] hover:underline"
            >
              Ver cómo funciona →
            </a>
          </div>

          <ul className="divide-y divide-[#12201A]/12 border-t border-[#12201A]/12 lg:col-span-8 lg:border-t-0">
            {USEFUL_PROFILES.map(({ id, title, metric, description, Icon }) => (
              <li
                key={id}
                className="group grid grid-cols-1 gap-3 py-5 first:pt-5 sm:grid-cols-12 sm:items-start sm:gap-4 lg:first:pt-0"
              >
                <div className="flex items-center gap-3 sm:col-span-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#12201A]/16 bg-[#FFFDF8] text-[#0B6E5B] shadow-[var(--shadow-card)] transition-colors duration-150 group-hover:border-[#0B6E5B] group-hover:bg-[#0B6E5B] group-hover:text-white">
                    <Icon
                      className="h-[18px] w-[18px]"
                      strokeWidth={1.65}
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <h3 className="font-display text-[16px] font-semibold leading-snug text-[#0E1C16]">
                      {title}
                    </h3>
                    <span className="mt-0.5 block font-mono text-[11px] text-[#5A6D64]">
                      {metric}
                    </span>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[#3F5249] sm:col-span-7 sm:pt-0.5">
                  {description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
