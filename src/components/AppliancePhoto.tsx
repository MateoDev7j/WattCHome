"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
 * Fotografía de producto con gradación uniforme (-15 % saturación + tono cálido
 * + velo duotono azul al 15 %), tratamiento pixel-art en assets dither,
 * placeholder dither y fundido de entrada sin cajas vacías.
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
  const imgRef = useRef<HTMLImageElement | null>(null);

  const trimmedUrl = imageUrl.trim();
  const isPixelAsset = trimmedUrl.includes("-pixel.");
  const showFallback = !trimmedUrl || hasError;

  const setImgNode = useCallback((node: HTMLImageElement | null) => {
    imgRef.current = node;
    if (node && node.complete && node.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    setHasError(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [trimmedUrl]);

  const containerSize =
    variant === "thumb"
      ? "h-10 w-10 rounded-[8px]"
      : variant === "preview"
        ? "h-14 w-14 rounded-[10px]"
        : "aspect-[16/10] w-full rounded-t-[13px]";

  const fallbackIconSize =
    variant === "thumb"
      ? "h-6 w-6"
      : variant === "preview"
        ? "h-9 w-9"
        : "h-20 w-20";

  return (
    <div
      className={`relative overflow-hidden bg-[#EAE4D7] ${
        variant !== "card" ? "border border-[#12201A]/16" : ""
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
          {/* Placeholder con patrón dither e icono guía para no mostrar nunca cajas vacías */}
          <div
            aria-hidden="true"
            className={`dither-placeholder pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
              loaded ? "opacity-0" : "opacity-100"
            }`}
          >
            <ApplianceIcon
              id={id}
              className={`${fallbackIconSize} opacity-35`}
            />
          </div>

          <img
            ref={setImgNode}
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
            className={`catalog-photo-grade h-full w-full object-cover object-center transition-[opacity,transform] duration-500 ease-[var(--ease-out-quint)] group-hover:scale-[1.03] ${
              isPixelAsset ? "pixel-art" : ""
            } ${loaded ? "opacity-100" : "opacity-0"}`}
          />

          {/* Velo duotono azul al 15 % + matiz cálido sutil compartido en todo el catálogo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#0B2A5B]/[0.15] mix-blend-multiply"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#E6C89B]/[0.06] mix-blend-soft-light"
          />
        </>
      )}
    </div>
  );
}
