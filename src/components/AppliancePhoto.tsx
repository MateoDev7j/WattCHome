"use client";

import { useState } from "react";
import { ApplianceIcon } from "@/components/ApplianceIcon";
import type { ApplianceIconId } from "@/data/appliances";

interface AppliancePhotoProps {
  id: ApplianceIconId;
  imageUrl: string;
  alt: string;
  /** Tamaño de la variante visual: tarjeta principal, miniatura de autocompletado o resumen. */
  variant?: "card" | "thumb" | "preview";
  className?: string;
}

/**
 * Fotografía real de producto estilo tienda Apple sobre fondo neutro #F5F5F7,
 * con micro-zoom suave y fallback elegante al icono SVG si falla la carga.
 */
export function AppliancePhoto({
  id,
  imageUrl,
  alt,
  variant = "card",
  className = "",
}: AppliancePhotoProps) {
  const [hasError, setHasError] = useState(false);

  const containerSize =
    variant === "thumb"
      ? "h-10 w-10 rounded-xl"
      : variant === "preview"
        ? "h-16 w-16 rounded-2xl"
        : "aspect-[4/3] w-full rounded-2xl";

  const fallbackIconSize =
    variant === "thumb"
      ? "h-7 w-7"
      : variant === "preview"
        ? "h-10 w-10"
        : "h-16 w-16";

  return (
    <div
      className={`relative overflow-hidden bg-[#F5F5F7] ring-1 ring-[#0A192F]/6 ${containerSize} ${className}`}
    >
      {hasError ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#F5F5F7] to-[#ADD8E6]/20 p-3">
          <ApplianceIcon id={id} className={fallbackIconSize} />
          {variant === "card" && (
            <span className="text-[11px] font-medium text-[#475569]">
              Vista ilustrativa
            </span>
          )}
        </div>
      ) : (
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      )}
    </div>
  );
}
