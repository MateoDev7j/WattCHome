"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { PixelBoltGlyph } from "@/components/BrandMark";
import {
  RetroSparksCanvas,
  type RetroSparksHandle,
} from "@/components/home/RetroSparksCanvas";

type PlayerMode = "loop" | "story";
type CenterOsdKind = "play" | "pause";

interface NavigatorWithConnection extends Navigator {
  connection?: {
    saveData?: boolean;
  };
}

interface WebkitVideoElement extends HTMLVideoElement {
  webkitEnterFullscreen?: () => void;
}

const LOADING_SEGMENTS = 16;
const EQ_BARS = 7;

function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function computeRealLoadPct(video: HTMLVideoElement | null): number {
  if (!video) return 8;
  const dur = video.duration;
  if (Number.isFinite(dur) && dur > 0 && video.buffered.length > 0) {
    let maxEnd = 0;
    for (let i = 0; i < video.buffered.length; i++) {
      maxEnd = Math.max(maxEnd, video.buffered.end(i));
    }
    const ratio = Math.min(1, maxEnd / dur);
    if (ratio > 0) return Math.round(ratio * 100);
  }
  if (video.readyState >= 4) return 100;
  if (video.readyState === 3) return 75;
  if (video.readyState === 2) return 45;
  if (video.readyState === 1) return 20;
  return 8;
}

function PixelPlayIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="1" width="2" height="10" fill="currentColor" />
      <rect x="4" y="2" width="2" height="8" fill="currentColor" />
      <rect x="6" y="3" width="2" height="6" fill="currentColor" />
      <rect x="8" y="4" width="2" height="4" fill="currentColor" />
      <rect x="10" y="5" width="1" height="2" fill="currentColor" />
    </svg>
  );
}

function PixelPauseIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="1" width="3" height="10" fill="currentColor" />
      <rect x="7" y="1" width="3" height="10" fill="currentColor" />
    </svg>
  );
}

function PixelStopIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="8" height="8" fill="currentColor" />
    </svg>
  );
}

function PixelRewindIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 14 12"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="1" y="5" width="1" height="2" fill="currentColor" />
      <rect x="2" y="4" width="1" height="4" fill="currentColor" />
      <rect x="3" y="3" width="2" height="6" fill="currentColor" />
      <rect x="5" y="2" width="2" height="8" fill="currentColor" />
      <rect x="7" y="5" width="1" height="2" fill="currentColor" />
      <rect x="8" y="4" width="1" height="4" fill="currentColor" />
      <rect x="9" y="3" width="2" height="6" fill="currentColor" />
      <rect x="11" y="2" width="2" height="8" fill="currentColor" />
    </svg>
  );
}

function PixelForwardIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 14 12"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="1" y="2" width="2" height="8" fill="currentColor" />
      <rect x="3" y="3" width="2" height="6" fill="currentColor" />
      <rect x="5" y="4" width="1" height="4" fill="currentColor" />
      <rect x="6" y="5" width="1" height="2" fill="currentColor" />
      <rect x="7" y="2" width="2" height="8" fill="currentColor" />
      <rect x="9" y="3" width="2" height="6" fill="currentColor" />
      <rect x="11" y="4" width="1" height="4" fill="currentColor" />
      <rect x="12" y="5" width="1" height="2" fill="currentColor" />
    </svg>
  );
}

function PixelStoryIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 12"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Libro abierto pixel-art */}
      <rect x="1" y="2" width="6" height="8" fill="#F7F3E8" />
      <rect x="9" y="2" width="6" height="8" fill="#F7F3E8" />
      <rect x="7" y="3" width="2" height="7" fill="#D4C7A1" />
      <rect x="0" y="1" width="7" height="1" fill="#F6D54A" />
      <rect x="9" y="1" width="7" height="1" fill="#F6D54A" />
      <rect x="0" y="2" width="1" height="8" fill="#F6D54A" />
      <rect x="15" y="2" width="1" height="8" fill="#F6D54A" />
      <rect x="0" y="10" width="16" height="1" fill="#F6D54A" />
      {/* Mini triángulo play en página derecha */}
      <rect x="10" y="4" width="1" height="4" fill="#102344" />
      <rect x="11" y="5" width="2" height="2" fill="#102344" />
      {/* Líneas texto en página izquierda */}
      <rect x="2" y="4" width="4" height="1" fill="#102344" />
      <rect x="2" y="6" width="3" height="1" fill="#102344" />
      <rect x="2" y="8" width="4" height="1" fill="#102344" />
    </svg>
  );
}

function PixelFullscreenIcon({
  exit = false,
  className = "h-4 w-4",
}: {
  exit?: boolean;
  className?: string;
}) {
  if (exit) {
    return (
      <svg
        viewBox="0 0 12 12"
        fill="none"
        shapeRendering="crispEdges"
        className={className}
        aria-hidden="true"
      >
        <rect x="3" y="1" width="2" height="4" fill="currentColor" />
        <rect x="1" y="3" width="4" height="2" fill="currentColor" />
        <rect x="7" y="1" width="2" height="4" fill="currentColor" />
        <rect x="7" y="3" width="4" height="2" fill="currentColor" />
        <rect x="1" y="7" width="4" height="2" fill="currentColor" />
        <rect x="3" y="7" width="2" height="4" fill="currentColor" />
        <rect x="7" y="7" width="4" height="2" fill="currentColor" />
        <rect x="7" y="7" width="2" height="4" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="1" y="1" width="4" height="2" fill="currentColor" />
      <rect x="1" y="1" width="2" height="4" fill="currentColor" />
      <rect x="7" y="1" width="4" height="2" fill="currentColor" />
      <rect x="9" y="1" width="2" height="4" fill="currentColor" />
      <rect x="1" y="9" width="4" height="2" fill="currentColor" />
      <rect x="1" y="7" width="2" height="4" fill="currentColor" />
      <rect x="7" y="9" width="4" height="2" fill="currentColor" />
      <rect x="9" y="7" width="2" height="4" fill="currentColor" />
    </svg>
  );
}

function PixelCenterOsd({ kind }: { kind: CenterOsdKind }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      shapeRendering="crispEdges"
      className="h-16 w-16 sm:h-20 sm:w-20"
      aria-hidden="true"
    >
      {kind === "pause" ? (
        <>
          <rect x="4" y="3" width="6" height="18" fill="#050B16" opacity="0.65" />
          <rect x="14" y="3" width="6" height="18" fill="#050B16" opacity="0.65" />
          <rect x="5" y="4" width="4" height="16" fill="#F7F3E8" opacity="0.82" />
          <rect x="15" y="4" width="4" height="16" fill="#F7F3E8" opacity="0.82" />
          <rect x="5" y="4" width="4" height="2" fill="#FDE047" opacity="0.9" />
          <rect x="15" y="4" width="4" height="2" fill="#FDE047" opacity="0.9" />
        </>
      ) : (
        <>
          <rect x="5" y="3" width="4" height="18" fill="#050B16" opacity="0.65" />
          <rect x="9" y="5" width="4" height="14" fill="#050B16" opacity="0.65" />
          <rect x="13" y="7" width="4" height="10" fill="#050B16" opacity="0.65" />
          <rect x="17" y="9" width="3" height="6" fill="#050B16" opacity="0.65" />
          <rect x="6" y="4" width="3" height="16" fill="#F7F3E8" opacity="0.86" />
          <rect x="9" y="6" width="3" height="12" fill="#F7F3E8" opacity="0.86" />
          <rect x="12" y="8" width="3" height="8" fill="#FDE047" opacity="0.9" />
          <rect x="15" y="10" width="3" height="4" fill="#FDE047" opacity="0.9" />
        </>
      )}
    </svg>
  );
}

export function HeroRetroPlayer() {
  const playerShellRef = useRef<HTMLDivElement | null>(null);
  const loopVideoRef = useRef<HTMLVideoElement | null>(null);
  const storyVideoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const sparksRef = useRef<RetroSparksHandle | null>(null);
  const eqAnchorRef = useRef<HTMLDivElement | null>(null);
  const wipeTimerRef = useRef<number | null>(null);
  const osdTimerRef = useRef<number | null>(null);
  const eqAnimTimerRef = useRef<number | null>(null);

  const [mode, setMode] = useState<PlayerMode>("loop");
  const [shouldMountStory, setShouldMountStory] = useState(false);
  const [envEvaluated, setEnvEvaluated] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [saveData, setSaveData] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [hasStartedOnce, setHasStartedOnce] = useState(false);
  const [loopHasFrame, setLoopHasFrame] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Estado real de carga/buffering de la historia
  const [storyBuffering, setStoryBuffering] = useState(false);
  const [storyLoadPct, setStoryLoadPct] = useState(8);

  // Progreso y duración real del vídeo activo
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPct, setBufferedPct] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);

  // Transición pixel entre bucle e historia y OSD central
  const [wipeKey, setWipeKey] = useState(0);
  const [isWiping, setIsWiping] = useState(false);
  const [centerOsd, setCenterOsd] = useState<{
    kind: CenterOsdKind;
    id: number;
  } | null>(null);

  // Pantalla completa
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Easter egg: ecualizador de chispas (0..100, por defecto en el medio = 50)
  const [sparkLevel, setSparkLevel] = useState(50);
  const [eqActive, setEqActive] = useState(false);
  const [eqDanceFrame, setEqDanceFrame] = useState(0);

  const restrictAutoplay = prefersReducedMotion || saveData;

  // Detecta prefers-reduced-motion y ahorro de datos (navigator.connection?.saveData)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setPrefersReducedMotion(mq.matches);
    updateMotion();
    mq.addEventListener("change", updateMotion);

    const nav = navigator as NavigatorWithConnection;
    setSaveData(Boolean(nav.connection?.saveData));
    setEnvEvaluated(true);

    // Si el bucle ya estaba en caché antes de hidratar, actualiza estado inicial
    const loopVid = loopVideoRef.current;
    if (loopVid && loopVid.readyState >= 2) {
      setLoopHasFrame(true);
      if (Number.isFinite(loopVid.duration) && loopVid.duration > 0) {
        setDuration(loopVid.duration);
      }
    }

    return () => mq.removeEventListener("change", updateMotion);
  }, []);

  // IntersectionObserver para pausar el bucle al salir de pantalla y reanudarlo al volver
  useEffect(() => {
    const node = playerShellRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Sincroniza estado de pantalla completa
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === playerShellRef.current);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  // Animación retro de barras del ecualizador al mover el deslizador
  useEffect(() => {
    if (!eqActive || prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setEqDanceFrame((f) => (f + 1) % 8);
    }, 85);
    return () => window.clearInterval(interval);
  }, [eqActive, prefersReducedMotion]);

  // Limpieza de temporizadores
  useEffect(() => {
    return () => {
      if (wipeTimerRef.current) window.clearTimeout(wipeTimerRef.current);
      if (osdTimerRef.current) window.clearTimeout(osdTimerRef.current);
      if (eqAnimTimerRef.current) window.clearTimeout(eqAnimTimerRef.current);
    };
  }, []);

  const getActiveVideo = useCallback((): HTMLVideoElement | null => {
    return mode === "story" ? storyVideoRef.current : loopVideoRef.current;
  }, [mode]);

  const triggerWipe = useCallback(() => {
    if (wipeTimerRef.current) window.clearTimeout(wipeTimerRef.current);
    if (prefersReducedMotion) return;
    setWipeKey((k) => k + 1);
    setIsWiping(true);
    wipeTimerRef.current = window.setTimeout(() => {
      setIsWiping(false);
    }, 340);
  }, [prefersReducedMotion]);

  const showCenterOsd = useCallback((kind: CenterOsdKind) => {
    if (osdTimerRef.current) window.clearTimeout(osdTimerRef.current);
    setCenterOsd({ kind, id: Date.now() });
    osdTimerRef.current = window.setTimeout(
      () => setCenterOsd(null),
      kind === "pause" ? 680 : 460,
    );
  }, []);

  const fireSparks = useCallback(
    (el: HTMLElement | null) => {
      if (prefersReducedMotion) return;
      sparksRef.current?.burstFromElement(el, sparkLevel);
    },
    [prefersReducedMotion, sparkLevel],
  );

  // Control automático del bucle según visibilidad, preferencia de movimiento y pausa manual
  useEffect(() => {
    if (!envEvaluated) return;
    const loopVid = loopVideoRef.current;
    if (!loopVid) return;

    if (mode !== "loop") {
      if (!loopVid.paused) loopVid.pause();
      return;
    }

    if (!isInView) {
      if (!loopVid.paused) loopVid.pause();
      return;
    }

    if (restrictAutoplay && !hasStartedOnce) {
      if (!loopVid.paused) loopVid.pause();
      setIsPlaying(false);
      return;
    }

    if (!userPaused) {
      const p = loopVid.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }, [envEvaluated, mode, isInView, restrictAutoplay, hasStartedOnce, userPaused]);

  // Arranca la historia desde 0 únicamente al entrar en modo "story"
  useEffect(() => {
    if (mode !== "story" || !shouldMountStory) return;
    const storyVid = storyVideoRef.current;
    if (!storyVid) return;

    storyVid.currentTime = 0;
    const ready = storyVid.readyState >= 3;
    setStoryBuffering(!ready);
    setStoryLoadPct(computeRealLoadPct(storyVid));

    const p = storyVid.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        setIsPlaying(false);
      });
    }
  }, [mode, shouldMountStory]);

  // Actualización fluida de barra de progreso y tiempo real mientras reproduce
  useEffect(() => {
    let rafId: number | null = null;

    const syncMetrics = () => {
      const v = getActiveVideo();
      if (v && !isScrubbing) {
        const dur = Number.isFinite(v.duration) ? v.duration : 0;
        setDuration(dur);
        setCurrentTime(v.currentTime || 0);
        if (dur > 0 && v.buffered.length > 0) {
          let maxEnd = 0;
          for (let i = 0; i < v.buffered.length; i++) {
            maxEnd = Math.max(maxEnd, v.buffered.end(i));
          }
          setBufferedPct(Math.min(100, (maxEnd / dur) * 100));
        } else {
          setBufferedPct(0);
        }
      }
      if (isPlaying) {
        rafId = requestAnimationFrame(syncMetrics);
      }
    };

    syncMetrics();
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [getActiveVideo, isPlaying, isScrubbing, mode]);

  // Precarga perezosa de la historia solo al pasar el puntero sobre el marco
  const handleFramePreloadIntent = useCallback(() => {
    if (!shouldMountStory) {
      setShouldMountStory(true);
    }
  }, [shouldMountStory]);

  // Transición de vuelta al bucle al acabar la historia o pulsar Parar
  const returnToLoop = useCallback(
    (opts: { resetToStart: boolean; pauseAfterReset?: boolean }) => {
      const storyVid = storyVideoRef.current;
      if (storyVid) {
        storyVid.pause();
        storyVid.currentTime = 0;
      }

      const comingFromStory = mode === "story";
      if (comingFromStory) {
        triggerWipe();
      }

      setStoryBuffering(false);
      setMode("loop");

      const loopVid = loopVideoRef.current;
      if (loopVid) {
        if (opts.resetToStart) {
          loopVid.currentTime = 0;
          setCurrentTime(0);
        }
        const shouldPause =
          opts.pauseAfterReset || (restrictAutoplay && !hasStartedOnce);
        if (shouldPause) {
          loopVid.pause();
          setUserPaused(true);
          setIsPlaying(false);
        } else {
          setUserPaused(false);
          const p = loopVid.play();
          if (p && typeof p.catch === "function") {
            p.catch(() => setIsPlaying(false));
          }
        }
      }
    },
    [mode, triggerWipe, restrictAutoplay, hasStartedOnce],
  );

  // Botón Play
  const handlePlay = useCallback(
    (e?: MouseEvent<HTMLButtonElement>) => {
      if (e) fireSparks(e.currentTarget);
      const vid = getActiveVideo();
      if (!vid) return;

      setHasStartedOnce(true);
      setUserPaused(false);
      const wasPaused = vid.paused;
      const p = vid.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => setIsPlaying(false));
      }
      if (wasPaused) {
        showCenterOsd("play");
      }
    },
    [fireSparks, getActiveVideo, showCenterOsd],
  );

  // Botón Pausa
  const handlePause = useCallback(
    (e?: MouseEvent<HTMLButtonElement>) => {
      if (e) fireSparks(e.currentTarget);
      const vid = getActiveVideo();
      if (!vid) return;

      setUserPaused(true);
      if (!vid.paused) {
        vid.pause();
      }
      setIsPlaying(false);
      showCenterOsd("pause");
    },
    [fireSparks, getActiveVideo, showCenterOsd],
  );

  // Clic sobre la ventana del vídeo alterna reproducción/pausa
  const handleViewportToggle = useCallback(() => {
    const vid = getActiveVideo();
    if (!vid) return;
    if (vid.paused) {
      setHasStartedOnce(true);
      setUserPaused(false);
      const p = vid.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => setIsPlaying(false));
      }
      showCenterOsd("play");
    } else {
      setUserPaused(true);
      vid.pause();
      setIsPlaying(false);
      showCenterOsd("pause");
    }
  }, [getActiveVideo, showCenterOsd]);

  // Botón Parar: vuelve al bucle desde currentTime = 0
  const handleStop = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      fireSparks(e.currentTarget);
      if (mode === "story") {
        returnToLoop({
          resetToStart: true,
          pauseAfterReset: restrictAutoplay,
        });
      } else {
        // Ya en el bucle: vuelve al principio (currentTime = 0) y reproduce el bucle si no está restringido
        const loopVid = loopVideoRef.current;
        if (loopVid) {
          loopVid.currentTime = 0;
          setCurrentTime(0);
          if (restrictAutoplay) {
            loopVid.pause();
            setUserPaused(true);
            setIsPlaying(false);
          } else if (loopVid.paused) {
            setUserPaused(false);
            loopVid.play().catch(() => setIsPlaying(false));
          }
        }
      }
    },
    [fireSparks, mode, returnToLoop, restrictAutoplay],
  );

  // Retroceder / Avanzar 5 s (historia: -5s / +5s; bucle: reinicia el bucle)
  const handleSeekStep = useCallback(
    (delta: number, e: MouseEvent<HTMLButtonElement>) => {
      fireSparks(e.currentTarget);
      if (mode === "loop") {
        const loopVid = loopVideoRef.current;
        if (loopVid) {
          loopVid.currentTime = 0;
          setCurrentTime(0);
          if (!loopVid.paused) {
            loopVid.play().catch(() => undefined);
          }
        }
        return;
      }

      const storyVid = storyVideoRef.current;
      if (!storyVid) return;
      const dur = Number.isFinite(storyVid.duration) ? storyVid.duration : 0;
      const nextTime = Math.max(
        0,
        Math.min(dur > 0 ? Math.max(0, dur - 0.15) : 0, storyVid.currentTime + delta),
      );
      storyVid.currentTime = nextTime;
      setCurrentTime(nextTime);
    },
    [fireSparks, mode],
  );

  // Botón «Ver historia»
  const handleWatchStory = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      if (mode === "story") return;
      fireSparks(e.currentTarget);
      setHasStartedOnce(true);
      setUserPaused(false);
      setShouldMountStory(true);
      triggerWipe();

      const storyVid = storyVideoRef.current;
      const ready = Boolean(storyVid && storyVid.readyState >= 3);
      setStoryBuffering(!ready);
      setStoryLoadPct(computeRealLoadPct(storyVid));
      setMode("story");
    },
    [fireSparks, mode, triggerWipe],
  );

  // Botón Pantalla completa
  const handleFullscreen = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      fireSparks(e.currentTarget);
      const shell = playerShellRef.current;
      if (!shell) return;

      if (document.fullscreenElement === shell) {
        document.exitFullscreen?.().catch(() => undefined);
        return;
      }

      if (typeof shell.requestFullscreen === "function") {
        shell.requestFullscreen().catch(() => {
          const v = getActiveVideo() as WebkitVideoElement | null;
          v?.webkitEnterFullscreen?.();
        });
      } else {
        const v = getActiveVideo() as WebkitVideoElement | null;
        v?.webkitEnterFullscreen?.();
      }
    },
    [fireSparks, getActiveVideo],
  );

  // Scrubbing de la barra de progreso (ratón / táctil)
  const seekByClientX = useCallback(
    (clientX: number) => {
      const bar = progressBarRef.current;
      const vid = getActiveVideo();
      if (!bar || !vid) return;
      const dur = Number.isFinite(vid.duration) ? vid.duration : 0;
      if (dur <= 0) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const next = ratio * dur;
      vid.currentTime = next;
      setCurrentTime(next);
    },
    [getActiveVideo],
  );

  const handleProgressPointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsScrubbing(true);
      seekByClientX(e.clientX);
    },
    [seekByClientX],
  );

  const handleProgressPointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!isScrubbing) return;
      seekByClientX(e.clientX);
    },
    [isScrubbing, seekByClientX],
  );

  const handleProgressPointerUp = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!isScrubbing) return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      setIsScrubbing(false);
    },
    [isScrubbing],
  );

  // Teclado sobre la barra de progreso
  const handleProgressKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const vid = getActiveVideo();
      if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
      const step = mode === "story" ? 5 : 0.5;
      let next: number | null = null;

      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        next = Math.min(vid.duration, vid.currentTime + step);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        next = Math.max(0, vid.currentTime - step);
      } else if (e.key === "PageUp") {
        next = Math.min(vid.duration, vid.currentTime + step * 2);
      } else if (e.key === "PageDown") {
        next = Math.max(0, vid.currentTime - step * 2);
      } else if (e.key === "Home") {
        next = 0;
      } else if (e.key === "End") {
        next = Math.max(0, vid.duration - 0.1);
      }

      if (next !== null) {
        e.preventDefault();
        vid.currentTime = next;
        setCurrentTime(next);
      }
    },
    [getActiveVideo, mode],
  );

  // Ecualizador de chispas: baile retro al mover + chispa de prueba al soltar
  const triggerEqActivity = useCallback(() => {
    setEqActive(true);
    if (eqAnimTimerRef.current) window.clearTimeout(eqAnimTimerRef.current);
    eqAnimTimerRef.current = window.setTimeout(() => {
      setEqActive(false);
    }, 360);
  }, []);

  const handleSparkChange = useCallback(
    (nextLevel: number) => {
      setSparkLevel(nextLevel);
      triggerEqActivity();
    },
    [triggerEqActivity],
  );

  const handleSparkCommit = useCallback(
    (levelToBurst: number) => {
      setEqActive(false);
      if (prefersReducedMotion) return;
      sparksRef.current?.burstFromElement(eqAnchorRef.current, levelToBurst);
    },
    [prefersReducedMotion],
  );

  const handleSparkKeyUp = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight" ||
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "Home" ||
        e.key === "End" ||
        e.key === "PageUp" ||
        e.key === "PageDown"
      ) {
        handleSparkCommit(sparkLevel);
      }
    },
    [handleSparkCommit, sparkLevel],
  );

  const progressPct =
    duration > 0 ? Math.max(0, Math.min(100, (currentTime / duration) * 100)) : 0;
  const litLoadSegments = Math.max(
    1,
    Math.min(LOADING_SEGMENTS, Math.round((storyLoadPct / 100) * LOADING_SEGMENTS)),
  );
  const showMeterPoster =
    mode === "loop" &&
    (!loopHasFrame || (restrictAutoplay && !hasStartedOnce && !isPlaying));

  const activeEqBars = Math.round((sparkLevel / 100) * EQ_BARS);

  return (
    <div
      ref={playerShellRef}
      onPointerEnter={handleFramePreloadIntent}
      onMouseEnter={handleFramePreloadIntent}
      className={`relative w-full select-none ${
        isFullscreen
          ? "flex h-screen w-screen flex-col justify-between bg-[#071226] p-3 sm:p-5"
          : ""
      }`}
    >
      {/* Lienzo ligero de chispas pixel (siempre sin bloquear clics ni tapar el vídeo) */}
      <RetroSparksCanvas ref={sparksRef} reducedMotion={prefersReducedMotion} />

      {/* Chasis retro con marco SVG pixel de 9 cortes y sombra dura externa */}
      <div
        className={`retro-player-frame font-retro-mono relative z-10 w-full ${
          isFullscreen ? "flex h-full flex-col justify-between" : ""
        }`}
      >
        <div
          className={`flex flex-col bg-[#102344] ${
            isFullscreen ? "h-full" : ""
          }`}
        >
          {/* Barra superior retro sin botones decorativos */}
          <div className="retro-titlebar flex items-center justify-between gap-2 border-b-2 border-[#050B16] px-2.5 py-1.5 sm:px-3">
            <div className="flex min-w-0 items-center gap-2">
              <PixelBoltGlyph
                className="h-3.5 w-3 shrink-0"
                fill="#F6D54A"
                outline="#050B16"
              />
              <span className="truncate text-[11px] font-semibold tracking-[0.01em] text-[#F7F3E8] sm:text-xs">
                WattCHome — historia
              </span>
            </div>

            <span
              className="shrink-0 text-[11px] font-medium tabular-nums text-[#CFE3FA]"
              aria-label={`Tiempo actual ${formatTimecode(currentTime)} de ${formatTimecode(duration)}`}
            >
              {formatTimecode(currentTime)} / {formatTimecode(duration)}
            </span>
          </div>

          {/* Ventana de vídeo 16:9 con bisel hundido */}
          <div
            className={`p-1.5 pb-1 sm:p-2 sm:pb-1.5 ${
              isFullscreen ? "flex min-h-0 flex-1 items-center justify-center" : ""
            }`}
          >
            <div
              onClick={handleViewportToggle}
              className={`relative aspect-video w-full cursor-pointer overflow-hidden border-2 border-b-[#2E5288] border-l-[#050B16] border-r-[#2E5288] border-t-[#050B16] bg-[#050A14] ${
                isFullscreen ? "max-h-full max-w-[calc((100vh-148px)*16/9)]" : ""
              }`}
            >
              {/* Vídeo 1: bucle ambiental por defecto */}
              <video
                ref={loopVideoRef}
                muted
                loop
                playsInline
                preload={envEvaluated && restrictAutoplay ? "metadata" : "auto"}
                poster="/images/meter-poster.png"
                aria-label="Animación en bucle de WattCHome"
                onLoadedData={() => {
                  setLoopHasFrame(true);
                  if (mode === "loop" && loopVideoRef.current) {
                    setDuration(loopVideoRef.current.duration || 0);
                  }
                }}
                onLoadedMetadata={() => {
                  if (mode === "loop" && loopVideoRef.current) {
                    setDuration(loopVideoRef.current.duration || 0);
                  }
                }}
                onPlay={() => {
                  setLoopHasFrame(true);
                  if (mode === "loop") setIsPlaying(true);
                }}
                onPause={() => {
                  if (mode === "loop") setIsPlaying(false);
                }}
                onTimeUpdate={() => {
                  if (mode === "loop" && !isScrubbing && loopVideoRef.current) {
                    setCurrentTime(loopVideoRef.current.currentTime);
                  }
                }}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
                  mode === "loop"
                    ? "opacity-100"
                    : "pointer-events-none opacity-0"
                }`}
              >
                <source src="/videos/wattchome-bucle.webm" type="video/webm" />
                <source src="/videos/wattchome-bucle.mp4" type="video/mp4" />
              </video>

              {/* Vídeo 2: historia completa (se monta/precarga solo al pasar el ratón o pulsar «Ver historia») */}
              {shouldMountStory && (
                <video
                  ref={storyVideoRef}
                  muted
                  playsInline
                  preload="auto"
                  poster="/images/meter-poster.png"
                  aria-label="Historia completa de WattCHome"
                  onLoadStart={() => {
                    if (mode === "story") {
                      setStoryBuffering(true);
                      setStoryLoadPct(computeRealLoadPct(storyVideoRef.current));
                    }
                  }}
                  onProgress={() => {
                    setStoryLoadPct(computeRealLoadPct(storyVideoRef.current));
                  }}
                  onLoadedMetadata={() => {
                    setStoryLoadPct(computeRealLoadPct(storyVideoRef.current));
                    if (mode === "story" && storyVideoRef.current) {
                      setDuration(storyVideoRef.current.duration || 0);
                    }
                  }}
                  onLoadedData={() => {
                    setStoryLoadPct(computeRealLoadPct(storyVideoRef.current));
                  }}
                  onCanPlay={() => {
                    setStoryLoadPct(computeRealLoadPct(storyVideoRef.current));
                    if (mode === "story") {
                      setStoryBuffering(false);
                    }
                  }}
                  onCanPlayThrough={() => {
                    setStoryLoadPct(100);
                    if (mode === "story") {
                      setStoryBuffering(false);
                    }
                  }}
                  onWaiting={() => {
                    if (mode === "story") {
                      setStoryBuffering(true);
                      setStoryLoadPct(computeRealLoadPct(storyVideoRef.current));
                    }
                  }}
                  onStalled={() => {
                    if (mode === "story") {
                      setStoryBuffering(true);
                      setStoryLoadPct(computeRealLoadPct(storyVideoRef.current));
                    }
                  }}
                  onPlaying={() => {
                    if (mode === "story") {
                      setStoryBuffering(false);
                      setIsPlaying(true);
                    }
                  }}
                  onPlay={() => {
                    if (mode === "story") setIsPlaying(true);
                  }}
                  onPause={() => {
                    if (mode === "story") setIsPlaying(false);
                  }}
                  onTimeUpdate={() => {
                    if (
                      mode === "story" &&
                      !isScrubbing &&
                      storyVideoRef.current
                    ) {
                      setCurrentTime(storyVideoRef.current.currentTime);
                    }
                  }}
                  onEnded={() => {
                    returnToLoop({ resetToStart: false });
                  }}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
                    mode === "story" && !storyBuffering
                      ? "opacity-100"
                      : "pointer-events-none opacity-0"
                  }`}
                >
                  <source
                    src="/videos/wattchome-historia.webm"
                    type="video/webm"
                  />
                  <source
                    src="/videos/wattchome-historia.mp4"
                    type="video/mp4"
                  />
                </video>
              )}

              {/* Póster del contador antes de arrancar el bucle (o con reduced-motion / saveData) */}
              {showMeterPoster && (
                <div className="pointer-events-none absolute inset-0 z-10 bg-[#050A14]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/meter-poster.png"
                    alt="Contador eléctrico pixel-art de WattCHome"
                    className="pixel-art h-full w-full object-cover"
                  />
                  {restrictAutoplay && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#050B16]/25">
                      <span className="inline-flex h-14 w-14 items-center justify-center border-2 border-[#F6D54A] bg-[#0B1C38]/90 text-[#FDE047] shadow-[3px_3px_0_#050B16]">
                        <PixelPlayIcon className="ml-0.5 h-6 w-6" />
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Pantalla de carga REAL de la historia (póster contador + barra verde/amarilla + texto HTML Cargando… / kWh) */}
              {mode === "story" && storyBuffering && (
                <div
                  role="status"
                  aria-live="polite"
                  className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end bg-[#050A14]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/meter-poster.png"
                    alt=""
                    aria-hidden="true"
                    className="pixel-art absolute inset-0 h-full w-full object-cover"
                  />

                  <div className="relative z-10 flex flex-col items-center gap-2.5">
                    {/* Barra de progreso pixel verde → amarillo reflejando carga/buffer real */}
                    <div
                      aria-label={`Cargando vídeo: ${storyLoadPct} por ciento`}
                      className="grid w-[56%] max-w-[260px] grid-cols-[repeat(16,minmax(0,1fr))] gap-[2px] border-2 border-[#2E5288] bg-[#071123]/95 p-[3px] shadow-[2px_2px_0_#050B16]"
                    >
                      {Array.from({ length: LOADING_SEGMENTS }).map((_, idx) => {
                        const isLit = idx < litLoadSegments;
                        const isWarm = idx >= 10;
                        const isTip = idx === litLoadSegments - 1;
                        return (
                          <span
                            key={idx}
                            className={`h-3.5 sm:h-4 ${
                              isLit
                                ? isWarm
                                  ? "bg-[#FACC15] shadow-[inset_0_2px_0_#FEF08A]"
                                  : "bg-[#22C55E] shadow-[inset_0_2px_0_#86EFAC]"
                                : "bg-[#112340]"
                            } ${
                              isTip && !prefersReducedMotion
                                ? "animate-pulse"
                                : ""
                            }`}
                          />
                        );
                      })}
                    </div>

                    {/* Franja inferior HTML: Cargando… a la izquierda y kWh a la derecha */}
                    <div className="flex w-full items-center justify-between border-t-2 border-[#2A4978] bg-[#081326]/95 px-3 py-1.5">
                      <span className="text-[11px] font-semibold tracking-[0.02em] text-[#F7F3E8] sm:text-xs">
                        Cargando…
                      </span>
                      <span className="text-[11px] font-bold tabular-nums text-[#FDE047] sm:text-xs">
                        kWh
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Barrido pixel breve en la transición entre bucle e historia */}
              {isWiping && !prefersReducedMotion && (
                <div
                  key={wipeKey}
                  aria-hidden="true"
                  className="retro-pixel-wipe pointer-events-none absolute inset-0 z-20"
                />
              )}

              {/* Símbolo central pixel semitransparente al pausar o reanudar */}
              {centerOsd && (
                <div
                  key={centerOsd.id}
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center ${
                    prefersReducedMotion
                      ? "retro-osd-reduced"
                      : centerOsd.kind === "pause"
                        ? "retro-osd-pause"
                        : "retro-osd-play"
                  }`}
                >
                  <PixelCenterOsd kind={centerOsd.kind} />
                </div>
              )}
            </div>
          </div>

          {/* Barra de progreso interactiva (scrubbing con puntero y teclado) */}
          <div className="px-2 pb-1.5 pt-1 sm:px-2.5">
            <div
              ref={progressBarRef}
              role="slider"
              tabIndex={0}
              aria-label={
                mode === "story"
                  ? "Progreso de la historia"
                  : "Progreso del bucle"
              }
              aria-valuemin={0}
              aria-valuemax={Math.max(1, Math.round(duration))}
              aria-valuenow={Math.round(currentTime)}
              aria-valuetext={`${formatTimecode(currentTime)} de ${formatTimecode(duration)}`}
              onPointerDown={handleProgressPointerDown}
              onPointerMove={handleProgressPointerMove}
              onPointerUp={handleProgressPointerUp}
              onKeyDown={handleProgressKeyDown}
              className="group relative flex h-6 cursor-pointer touch-none items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE047]"
            >
              {/* Carril hundido */}
              <div className="relative h-2.5 w-full border-2 border-b-[#2B4E82] border-l-[#050B16] border-r-[#2B4E82] border-t-[#050B16] bg-[#071225]">
                {/* Tramo cargado (buffered) */}
                <div
                  className="absolute inset-y-0 left-0 bg-[#1D3964]"
                  style={{ width: `${bufferedPct}%` }}
                />
                {/* Tramo reproducido */}
                <div
                  className="absolute inset-y-0 left-0 bg-[#F6D54A] shadow-[inset_0_2px_0_#FEF08A]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Cabezal rectangular pixelado */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 h-4 w-2.5 -translate-x-1/2 -translate-y-1/2 border border-[#050B16] bg-[#F7F3E8] shadow-[inset_0_2px_0_#FDE047,1px_1px_0_#050B16] group-hover:bg-[#FEF08A]"
                style={{ left: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Fila de controles retro funcionales */}
          <div className="border-t border-[#244270] bg-[#0D1E3A] px-2 py-2 sm:px-2.5 sm:py-2">
            <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap sm:gap-1.5">
              {/* Bloque 1: Play / Pausa / Parar + Retroceder / Avanzar 5 s */}
              <div className="flex flex-1 items-center justify-between gap-1.5 sm:flex-none sm:justify-start sm:gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePlay}
                    aria-label="Reproducir vídeo"
                    aria-pressed={isPlaying}
                    title="Reproducir"
                    className={`retro-btn flex h-11 w-11 items-center justify-center sm:h-8 sm:w-8 ${
                      isPlaying
                        ? "retro-btn-active text-[#FEF08A]"
                        : "text-[#F6D54A]"
                    }`}
                  >
                    <PixelPlayIcon className="ml-0.5 h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handlePause}
                    aria-label="Pausar vídeo"
                    aria-pressed={!isPlaying}
                    title="Pausar"
                    className={`retro-btn flex h-11 w-11 items-center justify-center sm:h-8 sm:w-8 ${
                      !isPlaying
                        ? "retro-btn-active text-[#FEF08A]"
                        : "text-[#F6D54A]"
                    }`}
                  >
                    <PixelPauseIcon className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleStop}
                    aria-label="Parar y volver al inicio del bucle"
                    title="Parar"
                    className="retro-btn flex h-11 w-11 items-center justify-center text-[#F6D54A] sm:h-8 sm:w-8"
                  >
                    <PixelStopIcon className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span
                  aria-hidden="true"
                  className="hidden h-5 w-[2px] bg-[#060E1E] shadow-[1px_0_0_#244270] sm:inline-block"
                />

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleSeekStep(-5, e)}
                    aria-label={
                      mode === "story"
                        ? "Retroceder 5 segundos"
                        : "Reiniciar el bucle"
                    }
                    title={mode === "story" ? "Retroceder 5 s" : "Reiniciar bucle"}
                    className="retro-btn flex h-11 w-11 items-center justify-center text-[#F6D54A] sm:h-8 sm:w-8"
                  >
                    <PixelRewindIcon className="h-3.5 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleSeekStep(5, e)}
                    aria-label={
                      mode === "story"
                        ? "Avanzar 5 segundos"
                        : "Reiniciar el bucle"
                    }
                    title={mode === "story" ? "Avanzar 5 s" : "Reiniciar bucle"}
                    className="retro-btn flex h-11 w-11 items-center justify-center text-[#F6D54A] sm:h-8 sm:w-8"
                  >
                    <PixelForwardIcon className="h-3.5 w-4" />
                  </button>
                </div>

                {/* Pantalla completa en móvil en la primera fila para equilibrar ambas filas */}
                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label={
                    isFullscreen
                      ? "Salir de pantalla completa"
                      : "Ver en pantalla completa"
                  }
                  title={
                    isFullscreen
                      ? "Salir de pantalla completa"
                      : "Pantalla completa"
                  }
                  className="retro-btn flex h-11 w-11 items-center justify-center text-[#F6D54A] sm:hidden"
                >
                  <PixelFullscreenIcon
                    exit={isFullscreen}
                    className="h-3.5 w-3.5"
                  />
                </button>
              </div>

              <span
                aria-hidden="true"
                className="hidden h-5 w-[2px] bg-[#060E1E] shadow-[1px_0_0_#244270] sm:inline-block"
              />

              {/* Bloque 2: Botón destacado «Ver historia» + Ecualizador de chispas + Pantalla completa (escritorio) */}
              <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:flex-1 sm:justify-end sm:gap-1.5">
                <button
                  type="button"
                  onClick={handleWatchStory}
                  disabled={mode === "story"}
                  aria-label={
                    mode === "story"
                      ? "Reproduciendo la historia completa"
                      : "Ver historia completa de WattCHome"
                  }
                  className="retro-btn-story flex h-11 flex-1 items-center justify-center gap-1.5 px-3 text-xs font-semibold text-[#F7F3E8] sm:h-8 sm:flex-none sm:px-2.5 sm:text-[11px]"
                >
                  <PixelStoryIcon className="h-3.5 w-4 shrink-0" />
                  <span className="whitespace-nowrap">Ver historia</span>
                </button>

                <span
                  aria-hidden="true"
                  className="hidden h-5 w-[2px] bg-[#060E1E] shadow-[1px_0_0_#244270] sm:inline-block"
                />

                {/* Easter egg: Ecualizador de chispas (no volumen) */}
                <div
                  ref={eqAnchorRef}
                  className="flex h-11 items-center gap-1.5 border border-[#244270] bg-[#08152C] px-2 sm:h-8 sm:px-1.5"
                >
                  <div className="flex items-center gap-1">
                    <PixelBoltGlyph
                      className="h-3.5 w-3 shrink-0"
                      fill="#FDE047"
                      outline="#050B16"
                    />
                    <span className="text-[10px] font-semibold lowercase tracking-[0.02em] text-[#CFE3FA]">
                      chispa
                    </span>
                  </div>

                  {/* Deslizador accesible con barras de ecualizador pixel animadas */}
                  <div className="relative flex h-6 w-[62px] items-end rounded-[2px] px-0.5 py-0.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#FDE047] sm:h-5 sm:w-[56px]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none flex h-full w-full items-end gap-[2px]"
                    >
                      {Array.from({ length: EQ_BARS }).map((_, idx) => {
                        const basePct = ((idx + 1) / EQ_BARS) * 100;
                        const isLit = idx < activeEqBars || (sparkLevel > 0 && idx === 0);
                        // Baile retro en pasos discretos mientras se ajusta
                        const danceOffset =
                          eqActive && !prefersReducedMotion && isLit
                            ? (((eqDanceFrame + idx * 3) % 4) - 1.5) * 14
                            : 0;
                        const barHeight = Math.max(
                          20,
                          Math.min(100, basePct + danceOffset),
                        );
                        const isHotPeak = idx >= EQ_BARS - 2;
                        return (
                          <span
                            key={idx}
                            className={`flex-1 transition-[height] duration-75 ${
                              isLit
                                ? isHotPeak
                                  ? "bg-[#EF4444] shadow-[inset_0_2px_0_#FDE047]"
                                  : "bg-[#F6D54A] shadow-[inset_0_2px_0_#FEF08A]"
                                : "bg-[#1A3154]"
                            }`}
                            style={{ height: `${barHeight}%` }}
                          />
                        );
                      })}
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={sparkLevel}
                      aria-label="Intensidad de chispas pixel al pulsar botones"
                      aria-valuetext={
                        sparkLevel === 0
                          ? "Mínimo"
                          : sparkLevel >= 90
                            ? "Máximo"
                            : `${sparkLevel} por ciento`
                      }
                      onChange={(e) => handleSparkChange(Number(e.target.value))}
                      onPointerUp={(e) =>
                        handleSparkCommit(Number(e.currentTarget.value))
                      }
                      onKeyUp={handleSparkKeyUp}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </div>
                </div>

                {/* Pantalla completa en escritorio */}
                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label={
                    isFullscreen
                      ? "Salir de pantalla completa"
                      : "Ver en pantalla completa"
                  }
                  title={
                    isFullscreen
                      ? "Salir de pantalla completa"
                      : "Pantalla completa"
                  }
                  className="retro-btn hidden h-8 w-8 shrink-0 items-center justify-center text-[#F6D54A] sm:flex"
                >
                  <PixelFullscreenIcon
                    exit={isFullscreen}
                    className="h-3.5 w-3.5"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
