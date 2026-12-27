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
  className?: string;
}

/**
 * Fotografía de producto sobre superficie neutra cálida #F0EEE8,
 * con fallback limpio al icono SVG sin píldoras decorativas.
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
      ? "h-10 w-10 rounded-lg"
      : variant === "preview"
        ? "h-14 w-14 rounded-xl"
        : "aspect-[4/3] w-full rounded-xl";

  const fallbackIconSize =
    variant === "thumb"
      ? "h-6 w-6"
      : variant === "preview"
        ? "h-9 w-9"
        : "h-16 w-16";

  return (
    <div
      className={`relative overflow-hidden bg-[#F0EEE8] ring-1 ring-[#14181F]/8 ${containerSize} ${className}`}
    >
      {showFallback ? (
        <div className="flex h-full w-full items-center justify-center p-3">
          <ApplianceIcon id={id} className={fallbackIconSize} />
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
          className="h-full w-full object-cover object-center"
        />
      )}
    </div>
  );
}
