"use client";

import { useEffect, useState } from "react";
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
 * con micro-zoom suave y fallback limpio uniforme al icono SVG si falta o falla la carga.
 */
export function AppliancePhoto({
  id,
  imageUrl,
  alt,
  variant = "card",
  className = "",
}: AppliancePhotoProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [imageUrl]);

  const trimmedUrl = imageUrl.trim();
  const showFallback = !trimmedUrl || hasError;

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
      {showFallback ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F8FAFC] via-[#F5F5F7] to-[#ADD8E6]/25 p-3">
          <ApplianceIcon id={id} className={fallbackIconSize} />
          {variant === "card" && (
            <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#475569] ring-1 ring-[#0A192F]/6">
              Ilustración WattCHome
            </span>
          )}
        </div>
      ) : (
        <img
          src={trimmedUrl}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setHasError(true)}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth === 0) {
              setHasError(true);
            }
          }}
          className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      )}
    </div>
  );
}
