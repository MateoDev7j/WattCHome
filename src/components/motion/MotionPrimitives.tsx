"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { EASE_OUT_QUINT, SPRING_SNAPPY } from "@/lib/motion";

interface AnimatedHeightProps {
  isOpen: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Despliegue fluido de altura basado en ResizeObserver (patrón Emil Kowalski `animate-height`).
 * Mantiene el contenido accesible y fluido sin cortes bruscos y respeta prefers-reduced-motion.
 */
export function AnimatedHeight({
  isOpen,
  children,
  className = "",
}: AnimatedHeightProps) {
  const prefersReducedMotion = useReducedMotion();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const update = () => {
      setMeasuredHeight(el.scrollHeight);
    };

    update();
    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      update();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isOpen, children]);

  return (
    <motion.div
      initial={false}
      animate={{
        height: isOpen ? measuredHeight : 0,
        opacity: isOpen ? 1 : 0,
      }}
      transition={
        prefersReducedMotion
          ? { duration: 0.12 }
          : {
              height: { duration: isOpen ? 0.28 : 0.2, ease: EASE_OUT_QUINT },
              opacity: { duration: isOpen ? 0.22 : 0.14, ease: EASE_OUT_QUINT },
            }
      }
      aria-hidden={!isOpen}
      className={`overflow-hidden ${className}`}
    >
      <div ref={contentRef}>{children}</div>
    </motion.div>
  );
}

interface AnimatedNumberProps {
  value: number;
  formatter: (val: number) => string;
  className?: string;
}

/**
 * Cifra tabular animada con física de resorte (useSpring) para visores de contador y KPIs.
 * Evita re-renders innecesarios actualizando directamente el nodo de texto en cada frame.
 */
export function AnimatedNumber({
  value,
  formatter,
  className = "",
}: AnimatedNumberProps) {
  const prefersReducedMotion = useReducedMotion();
  const safeValue = Number.isFinite(value) ? value : 0;
  const motionVal = useMotionValue(safeValue);
  const springVal = useSpring(motionVal, {
    stiffness: 260,
    damping: 30,
    mass: 0.85,
  });
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const formatterRef = useRef(formatter);
  formatterRef.current = formatter;

  useEffect(() => {
    if (prefersReducedMotion) {
      motionVal.jump(safeValue);
      if (spanRef.current) {
        spanRef.current.textContent = formatterRef.current(safeValue);
      }
      return;
    }
    motionVal.set(safeValue);
  }, [safeValue, prefersReducedMotion, motionVal]);

  useEffect(() => {
    const unsubscribe = springVal.on("change", (latest) => {
      if (spanRef.current) {
        spanRef.current.textContent = formatterRef.current(latest);
      }
    });
    return unsubscribe;
  }, [springVal]);

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {formatter(safeValue)}
    </span>
  );
}

interface TactileSwitchProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  tone?: "teal" | "green" | "meter";
}

/**
 * Interruptor táctil con deslizamiento físico por resorte (`layout` + SPRING_SNAPPY)
 * y objetivo táctil cómodo (>= 44px en móvil mediante hit-area envolvente).
 */
export function TactileSwitch({
  checked,
  onChange,
  ariaLabel,
  tone = "teal",
}: TactileSwitchProps) {
  const trackColor = checked
    ? tone === "green"
      ? "bg-[#117A4B]"
      : tone === "meter"
        ? "bg-[#34D399]"
        : "bg-[#0B6E5B]"
    : tone === "meter"
      ? "bg-[#7DD3FC]/28"
      : "bg-[#0E1C16]/18";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className="inline-flex min-h-[44px] min-w-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B] focus-visible:ring-offset-2 active:scale-[0.96]"
    >
      <span
        className={`flex h-6 w-11 items-center rounded-full p-1 transition-colors duration-200 ${trackColor} ${
          checked ? "justify-end" : "justify-start"
        }`}
      >
        <motion.span
          layout
          transition={SPRING_SNAPPY}
          className="h-4 w-4 rounded-full bg-white shadow-[0_1px_3px_rgba(11,26,21,0.3)]"
        />
      </span>
    </button>
  );
}
