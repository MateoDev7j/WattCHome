"use client";

import { useEffect, useState } from "react";
import { ApplianceIcon } from "@/components/ApplianceIcon";
import type { ApplianceIconId } from "@/data/appliances";

interface AppliancePhotoProps {
  id: ApplianceIconId;
  imageUrl: string;
  alt: string;
  /** Tamaño de la variante visual: tarjeta principal, miniatura de búsqueda o vista previa. */
  variant?: "card" | "thumb" | "preview";
  /** Precarga inmediata para las primeras tarjetas visibles sobre el pliegue. */
  priority?: boolean;
  className?: string;
}

/**
 * Fotografía de producto sobre soporte mineral #E3E8DF con carga progresiva limpia
 * y placa vectorial técnica (plate-grid-bg) para aparatos sin foto o fallo de red.
 */
export function AppliancePhoto({
  id,
  imageUrl,
  alt,
  variant = "card",
  priority = false,
  className = "",
}: AppliancePhotoProps) {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setHasError(false);
    setLoaded(false);
  }, [imageUrl]);

  const trimmedUrl = imageUrl.trim();
  const showFallback = !trimmedUrl || hasError;

  const containerSize =
    variant === "thumb"
      ? "h-10 w-10 rounded-lg"
      : variant === "preview"
        ? "h-14 w-14 rounded-xl"
        : "aspect-[16/10] w-full rounded-t-2xl";

  const fallbackIconSize =
    variant === "thumb"
      ? "h-6 w-6"
      : variant === "preview"
        ? "h-9 w-9"
        : "h-20 w-20";

  return (
    <div
      className={`relative overflow-hidden bg-[#E3E8DF] ${
        variant !== "card" ? "ring-1 ring-[#0E1C16]/10" : ""
      } ${showFallback ? "plate-grid-bg" : ""} ${containerSize} ${className}`}
    >
      {showFallback ? (
        <div className="flex h-full w-full items-center justify-center p-3">
          <ApplianceIcon
            id={id}
            className={`${fallbackIconSize} transition-transform duration-300 ease-[var(--ease-out-quint)] group-hover:scale-[1.06]`}
          />
        </div>
      ) : (
        <>
          {!loaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#E3E8DF]"
            />
          )}
          <img
            src={trimmedUrl}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onError={() => setHasError(true)}
            onLoad={(e) => {
              if (e.currentTarget.naturalWidth === 0) {
                setHasError(true);
              } else {
                setLoaded(true);
              }
            }}
            className={`h-full w-full object-cover object-center transition-[opacity,transform] duration-300 ease-[var(--ease-out-quint)] group-hover:scale-[1.03] ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </>
      )}
    </div>
  );
}
