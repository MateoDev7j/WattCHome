"use client";

import { useState, type ReactNode } from "react";
import { PixelBoltGlyph } from "@/components/BrandMark";

/**
 * Envuelve un botón o enlace principal para disparar una chispa ⚡ breve y contenida
 * al pulsarlo. Se desactiva automáticamente bajo prefers-reduced-motion.
 */
export function SparkTrigger({
  children,
  className = "inline-flex",
}: {
  children: ReactNode;
  className?: string;
}) {
  const [sparkKey, setSparkKey] = useState(0);

  return (
    <span
      onPointerDown={() => setSparkKey((k) => k + 1)}
      className={`relative ${className}`}
    >
      {children}
      {sparkKey > 0 && (
        <span
          key={sparkKey}
          aria-hidden="true"
          className="spark-pop-anim pointer-events-none absolute -right-1.5 -top-2 z-20"
        >
          <PixelBoltGlyph className="h-4 w-3.5" />
        </span>
      )}
    </span>
  );
}
