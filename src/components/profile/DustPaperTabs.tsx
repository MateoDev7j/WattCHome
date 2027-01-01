"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

export interface DustTabItem<T extends string> {
  id: T;
  shortLabel: string;
  label: string;
  badgeCount?: number | null;
}

interface DustPaperTabsProps<T extends string> {
  tabs: ReadonlyArray<DustTabItem<T>>;
  activeTab: T;
  onSelect: (id: T) => void;
  ariaLabel?: string;
}

type AnimMode = "enter" | "exit";

interface DustParticle {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  size: number;
  delay: number;
  color: string;
}

const ENTER_DURATION_MS = 700;
const EXIT_DURATION_MS = 640;
const CANVAS_BLEED = 10;
const PAPER_COLORS = ["#F7F3E8", "#F4EFE1", "#EFE8D6", "#FFFDF8"] as const;

function isInsideSteppedRect(
  x: number,
  y: number,
  w: number,
  h: number
): boolean {
  const step = 4;
  const inLeft = x < step;
  const inRight = x >= w - step;
  const inTop = y < step;
  const inBottom = y >= h - step;
  if ((inLeft || inRight) && (inTop || inBottom)) return false;
  return true;
}

function TabDustCanvas({
  mode,
  runKey,
  onThreshold,
  onComplete,
}: {
  mode: AnimMode;
  runKey: number;
  onThreshold?: () => void;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onThresholdRef = useRef(onThreshold);
  const onCompleteRef = useRef(onComplete);
  onThresholdRef.current = onThreshold;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    const w = Math.max(40, Math.round(rect.width));
    const h = Math.max(32, Math.round(rect.height));
    const cw = w + CANVAS_BLEED * 2;
    const ch = h + CANVAS_BLEED * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onThresholdRef.current?.();
      onCompleteRef.current();
      return;
    }

    // Rejilla ligera de motas pixel que reconstruyen o disuelven la hoja crema
    const cell = Math.max(4, Math.min(6, Math.round(w / 34)));
    const cx = w / 2;
    const cy = h / 2;
    const maxDist = Math.hypot(cx, cy) || 1;
    const particles: DustParticle[] = [];

    for (let y = 0; y < h; y += cell) {
      for (let x = 0; x < w; x += cell) {
        if (!isInsideSteppedRect(x + cell / 2, y + cell / 2, w, h)) continue;
        const dx = x + cell / 2 - cx;
        const dy = y + cell / 2 - cy;
        const distNorm = Math.hypot(dx, dy) / maxDist;
        const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.1;
        const spread = 8 + Math.random() * 18 + distNorm * 10;

        const tx = x + CANVAS_BLEED;
        const ty = y + CANVAS_BLEED;
        const sx = tx + Math.cos(angle) * spread;
        const sy = ty + Math.sin(angle) * spread - (Math.random() * 6 - 2);

        // En entrada, el centro (bajo la etiqueta) cierra primero para respaldar el cambio de tinta
        const delay =
          mode === "enter"
            ? distNorm * 0.14 + Math.random() * 0.2
            : distNorm * 0.16 + Math.random() * 0.24;

        particles.push({
          tx,
          ty,
          sx,
          sy,
          size: cell + 0.4,
          delay,
          color: PAPER_COLORS[(x + y) % PAPER_COLORS.length],
        });
      }
    }

    const duration = mode === "enter" ? ENTER_DURATION_MS : EXIT_DURATION_MS;
    const thresholdT = mode === "enter" ? 0.62 : 0.16;
    const startTime = performance.now();
    let thresholdFired = false;
    let rafId = 0;

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / duration);

      if (!thresholdFired && rawT >= thresholdT) {
        thresholdFired = true;
        onThresholdRef.current?.();
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const localSpan = 1 - p.delay;
        const localT =
          localSpan > 0
            ? Math.max(0, Math.min(1, (rawT - p.delay) / localSpan))
            : 1;

        if (mode === "enter") {
          // Polvo invertido: las partículas se agrupan con ease-out-quart hasta cerrar la hoja
          const eased = 1 - Math.pow(1 - localT, 4);
          const x = p.sx + (p.tx - p.sx) * eased;
          const y = p.sy + (p.ty - p.sy) * eased;
          const alpha = Math.min(1, localT * 2.2);
          const scale = 0.55 + 0.45 * eased;
          const drawSize = p.size * scale;

          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(
            Math.round(x + (p.size - drawSize) * 0.5),
            Math.round(y + (p.size - drawSize) * 0.5),
            Math.ceil(drawSize),
            Math.ceil(drawSize)
          );
        } else {
          // Desvanecimiento inverso a polvo
          const eased = Math.pow(localT, 2.2);
          const x = p.tx + (p.sx - p.tx) * eased;
          const y = p.ty + (p.sy - p.ty) * eased;
          const alpha = Math.max(0, 1 - localT * 1.15);
          if (alpha <= 0.01) continue;
          const scale = Math.max(0.35, 1 - eased * 0.65);
          const drawSize = p.size * scale;

          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(
            Math.round(x + (p.size - drawSize) * 0.5),
            Math.round(y + (p.size - drawSize) * 0.5),
            Math.ceil(drawSize),
            Math.ceil(drawSize)
          );
        }
      }

      if (rawT < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, cw, ch);
        onCompleteRef.current();
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [mode, runKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        left: -CANVAS_BLEED,
        top: -CANVAS_BLEED,
      }}
      className="pointer-events-none absolute z-0"
    />
  );
}

/**
 * Barra de pestañas de Mi Hogar con hoja de papel crema pixelada para la pestaña
 * seleccionada y reconstrucción/disolución en polvo (640-700 ms, sin bucles).
 */
export function DustPaperTabs<T extends string>({
  tabs,
  activeTab,
  onSelect,
  ariaLabel = "Secciones de Mi Hogar",
}: DustPaperTabsProps<T>) {
  const prefersReducedMotion = useReducedMotion();
  const [animState, setAnimState] = useState<{
    entering: T | null;
    enteringPaperReady: boolean;
    exiting: T | null;
    exitingPaperSolid: boolean;
    runKey: number;
  }>({
    entering: null,
    enteringPaperReady: false,
    exiting: null,
    exitingPaperSolid: false,
    runKey: 0,
  });

  const prevTabRef = useRef<T>(activeTab);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const prev = prevTabRef.current;
    if (prev === activeTab) return;
    prevTabRef.current = activeTab;

    if (prefersReducedMotion) {
      setAnimState({
        entering: null,
        enteringPaperReady: false,
        exiting: null,
        exitingPaperSolid: false,
        runKey: 0,
      });
      return;
    }

    setAnimState((cur) => ({
      entering: activeTab,
      enteringPaperReady: false,
      exiting: prev,
      exitingPaperSolid: true,
      runKey: cur.runKey + 1,
    }));
  }, [activeTab, prefersReducedMotion]);

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      onSelect(tabs[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="grid grid-cols-4 gap-1 rounded-[14px] border border-[#7DD3FC]/20 bg-[#08162B]/95 p-1.5 shadow-[inset_0_1px_0_rgba(125,211,252,0.08)]"
    >
      {tabs.map((tab, index) => {
        const isActive = activeTab === tab.id;
        const isEntering =
          !prefersReducedMotion && animState.entering === tab.id;
        const isExiting = !prefersReducedMotion && animState.exiting === tab.id;
        const showSolidPaper = isActive && !isEntering;

        // La tinta oscura + negrita solo aparece cuando el papel crema ya cubre la zona del texto
        const hasCreamUnderLabel = prefersReducedMotion
          ? isActive
          : isEntering
            ? animState.enteringPaperReady
            : isExiting
              ? animState.exitingPaperSolid
              : isActive;

        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onSelect(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`relative flex min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded-[10px] px-1.5 text-xs transition-colors duration-150 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4ADE80] sm:gap-1.5 sm:px-3 sm:text-sm ${
              hasCreamUnderLabel
                ? "font-bold text-[#0E1C16]"
                : isActive
                  ? "bg-transparent font-medium text-[#F7F3E8]"
                  : "bg-transparent font-medium text-[#C5D8EC] hover:text-[#F7F3E8]"
            }`}
          >
            {/* Hoja sólida de papel crema pixelada una vez reconstruida (o instantánea en reduced-motion) */}
            {showSolidPaper && (
              <span
                aria-hidden="true"
                className="dust-tab-paper pointer-events-none absolute inset-0 z-0"
              />
            )}

            {/* Capa de polvo animado únicamente durante la transición (una vez por clic) */}
            {isEntering && (
              <TabDustCanvas
                key={`enter-${tab.id}-${animState.runKey}`}
                mode="enter"
                runKey={animState.runKey}
                onThreshold={() =>
                  setAnimState((cur) =>
                    cur.entering === tab.id
                      ? { ...cur, enteringPaperReady: true }
                      : cur
                  )
                }
                onComplete={() =>
                  setAnimState((cur) =>
                    cur.entering === tab.id
                      ? { ...cur, entering: null, enteringPaperReady: false }
                      : cur
                  )
                }
              />
            )}

            {isExiting && (
              <TabDustCanvas
                key={`exit-${tab.id}-${animState.runKey}`}
                mode="exit"
                runKey={animState.runKey}
                onThreshold={() =>
                  setAnimState((cur) =>
                    cur.exiting === tab.id
                      ? { ...cur, exitingPaperSolid: false }
                      : cur
                  )
                }
                onComplete={() =>
                  setAnimState((cur) =>
                    cur.exiting === tab.id
                      ? { ...cur, exiting: null, exitingPaperSolid: false }
                      : cur
                  )
                }
              />
            )}

            <span className="relative z-10 truncate md:hidden">
              {tab.shortLabel}
            </span>
            <span className="relative z-10 hidden truncate md:inline">
              {tab.label}
            </span>
            {tab.badgeCount !== null && tab.badgeCount !== undefined && (
              <span
                className={`relative z-10 shrink-0 font-mono text-[11px] tabular-nums ${
                  hasCreamUnderLabel
                    ? "font-semibold text-[#465950]"
                    : isActive
                      ? "text-[#BAE6FD]"
                      : "text-[#8CA8C8]"
                }`}
              >
                {tab.badgeCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
