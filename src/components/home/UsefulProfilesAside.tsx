"use client";

import { Building2, Home, Leaf, type LucideIcon } from "lucide-react";

interface ProfileItem {
  id: string;
  title: string;
  description: string;
  Icon: LucideIcon;
}

const USEFUL_PROFILES: ReadonlyArray<ProfileItem> = [
  {
    id: "gestor-hogar",
    title: "El gestor del hogar",
    description:
      "Control claro del presupuesto mensual, detección de subidas inusuales y cero sobresaltos al recibir la factura.",
    Icon: Home,
  },
  {
    id: "oficina",
    title: "El administrador de pequeña oficina",
    description:
      "Historial centralizado de suministros para controlar la rentabilidad, comparar periodos y ajustar tarifas.",
    Icon: Building2,
  },
  {
    id: "eco",
    title: "El usuario con conciencia ecológica",
    description:
      "Herramienta directa para medir la evolución real hacia un consumo más sostenible y eliminar derroches invisibles.",
    Icon: Leaf,
  },
];

export function UsefulProfilesAside() {
  return (
    <section
      aria-labelledby="useful-heading"
      className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="useful-heading"
            className="text-2xl font-medium tracking-[-0.02em] text-[#14181F]"
          >
            ¿A quién le es útil esto?
          </h2>
          <p className="mt-1 text-sm text-[#4E5563]">
            Pensado para el día a día de cualquier vivienda o pequeño espacio de
            trabajo
          </p>
        </div>
        <a
          href="#por-que"
          className="text-sm font-medium text-[#1D4ED8] underline-offset-4 transition-colors duration-150 hover:text-[#1E40AF] hover:underline"
        >
          Cómo funciona
        </a>
      </div>

      <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {USEFUL_PROFILES.map(({ id, title, description, Icon }) => (
          <li
            key={id}
            className="flex flex-col rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-5 transition-colors duration-150 hover:border-[#14181F]/16"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#4E5563] ring-1 ring-[#14181F]/8">
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[15px] font-medium text-[#14181F]">
              {title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">
              {description}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
