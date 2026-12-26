"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/context/AuthContext";
import { useSimulateTransition } from "@/context/SimulateTransitionContext";

const NAV_VIEWS = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/primera-prueba", label: "Haz tu primera prueba" },
  { href: "/mi-hogar", label: "Perfil / Mi Hogar" },
] as const;

export function Header() {
  const { isGuest, exitGuestMode, logout } = useAuth();
  const { instantTrialApplianceId, clearInstantTrial } =
    useSimulateTransition();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);
  const [showSparkle, setShowSparkle] = useState(false);
  const sparkleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (sparkleTimerRef.current !== null) {
        window.clearTimeout(sparkleTimerRef.current);
      }
    };
  }, []);

  function handleLogoEnter() {
    setLogoHovered(true);
    setShowSparkle(false);
    if (sparkleTimerRef.current !== null) {
      window.clearTimeout(sparkleTimerRef.current);
    }
    sparkleTimerRef.current = window.setTimeout(() => {
      setShowSparkle(true);
    }, 780);
  }

  function handleLogoLeave() {
    setLogoHovered(false);
    setShowSparkle(false);
    if (sparkleTimerRef.current !== null) {
      window.clearTimeout(sparkleTimerRef.current);
      sparkleTimerRef.current = null;
    }
  }

  function isViewActive(href: string) {
    if (instantTrialApplianceId) {
      return href === "/primera-prueba";
    }
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#0A192F]/8 bg-[#FFFAF0]/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        {/* Logo WattCHome con píldora de carga dorada y chispa al 100 % */}
        <Link
          href="/"
          onClick={clearInstantTrial}
          onMouseEnter={handleLogoEnter}
          onMouseLeave={handleLogoLeave}
          onFocus={handleLogoEnter}
          onBlur={handleLogoLeave}
          className="group relative inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-2.5 transition-colors sm:gap-2.5 sm:py-1.5 sm:pl-1.5 sm:pr-4"
          aria-label="WattCHome Inicio"
        >
          {/* Contorno SVG animado como barra de carga dorada en ~0.8s */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <rect
              x="1.5"
              y="1.5"
              width="calc(100% - 3px)"
              height="calc(100% - 3px)"
              rx="25"
              ry="25"
              fill="none"
              stroke="#FFD700"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset={logoHovered ? 0 : 100}
              style={{
                transition:
                  "stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease",
                opacity: logoHovered ? 1 : 0,
                filter: "drop-shadow(0 0 6px rgba(255, 215, 0, 0.75))",
              }}
            />
          </svg>

          {/* Destello de chispa dorada al completar el 100 % del contorno */}
          {showSparkle && (
            <span
              aria-hidden="true"
              className="animate-gold-sparkle pointer-events-none absolute -right-1.5 -top-1.5 z-20 flex h-5 w-5 items-center justify-center"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 drop-shadow-[0_0_6px_rgba(255,215,0,0.95)]"
              >
                <path
                  d="M12 2.2 14.3 9.7 21.8 12l-7.5 2.3L12 21.8l-2.3-7.5L2.2 12l7.5-2.3L12 2.2Z"
                  fill="#FFD700"
                  stroke="#FFF7CC"
                  strokeWidth="1"
                />
              </svg>
            </span>
          )}

          <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#0000CD] text-white shadow-sm transition-transform duration-300 group-hover:scale-[1.04] sm:h-10 sm:w-10">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                d="M3.5 11.2 12 4l8.5 7.2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M6.5 10.5V19a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-8.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12.6 9.5 10.2 13.4h2.6l-1.4 3.6 3.4-4.6h-2.5l1.3-2.9Z"
                fill="#FFD700"
              />
            </svg>
          </span>
          <BrandMark className="relative z-10 text-base sm:text-xl" />
        </Link>

        {/* Navegación de 4 vistas con superfocus activo (escritorio) */}
        <nav
          className="hidden items-center gap-1.5 md:flex"
          aria-label="Navegación principal"
        >
          {NAV_VIEWS.map((item) => {
            const active = isViewActive(item.href);
            const isProfile = item.href === "/mi-hogar";

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={clearInstantTrial}
                aria-current={active ? "page" : undefined}
                className={`relative inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 py-2 text-sm transition-all duration-200 ${
                  active
                    ? "bg-[#ADD8E6]/75 font-bold text-[#0000CD] ring-2 ring-[#0000CD]/35 shadow-xs"
                    : "font-medium text-[#0A192F]/80 hover:bg-[#ADD8E6]/35 hover:text-[#0A192F]"
                }`}
              >
                {isProfile && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <circle
                      cx="12"
                      cy="8"
                      r="3.5"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M5.5 19.5a6.5 6.5 0 0 1 13 0"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                <span>{item.label}</span>
                {active && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#0000CD]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}

          {isGuest ? (
            <button
              type="button"
              onClick={exitGuestMode}
              title="Crear cuenta o iniciar sesión"
              className="ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-[#FFD700] px-3.5 py-2 text-xs font-extrabold text-[#0A192F] shadow-2xs transition-all hover:brightness-95"
            >
              <span>Iniciar sesión</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void logout()}
              title="Cerrar sesión"
              className="ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[#0A192F]/10 bg-white/80 px-3 py-2 text-xs font-semibold text-[#475569] transition-colors hover:border-[#FF2D20]/30 hover:bg-[#FF2D20]/8 hover:text-[#FF2D20]"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path
                  d="M12.5 5.5v-1A1.5 1.5 0 0 0 11 3H5.5A1.5 1.5 0 0 0 4 4.5v11A1.5 1.5 0 0 0 5.5 17H11a1.5 1.5 0 0 0 1.5-1.5v-1M8.5 10h8m0 0-2.5-2.5M16.5 10 14 12.5"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Salir</span>
            </button>
          )}
        </nav>

        {/* Acceso rápido Simulador/Perfil + menú hamburguesa en móvil (optimizado para 390px, >=44px táctil) */}
        <div className="flex shrink-0 items-center gap-1.5 md:hidden">
          <Link
            href="/primera-prueba"
            onClick={clearInstantTrial}
            aria-current={isViewActive("/primera-prueba") ? "page" : undefined}
            className={`inline-flex min-h-[44px] items-center rounded-2xl px-2.5 text-xs transition-all duration-200 ${
              isViewActive("/primera-prueba")
                ? "bg-[#ADD8E6]/80 font-bold text-[#0000CD] ring-2 ring-[#0000CD]/35"
                : "bg-[#FFD700]/65 font-bold text-[#0A192F]"
            }`}
          >
            <span>Prueba</span>
          </Link>

          <Link
            href="/mi-hogar"
            onClick={clearInstantTrial}
            aria-current={isViewActive("/mi-hogar") ? "page" : undefined}
            className={`inline-flex min-h-[44px] items-center gap-1 rounded-2xl px-2.5 text-xs transition-all duration-200 ${
              isViewActive("/mi-hogar")
                ? "bg-[#ADD8E6]/80 font-bold text-[#0000CD] ring-2 ring-[#0000CD]/35"
                : "bg-[#ADD8E6]/45 font-semibold text-[#0A192F]"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="8"
                r="3.5"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M5.5 19.5a6.5 6.5 0 0 1 13 0"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>Hogar</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#0A192F]/10 bg-white/90 text-[#0A192F] transition-colors hover:bg-[#ADD8E6]/30"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                <path
                  d="M6 6l12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Panel desplegable móvil con superfocus activo */}
      {mobileMenuOpen && (
        <div className="border-t border-[#0A192F]/8 bg-[#FFFAF0]/95 px-4 pb-4 pt-3 backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Navegación móvil">
            {NAV_VIEWS.map((item) => {
              const active = isViewActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    clearInstantTrial();
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm transition-all ${
                    active
                      ? "bg-[#ADD8E6]/75 font-bold text-[#0000CD] ring-2 ring-[#0000CD]/30"
                      : "font-medium text-[#0A192F] hover:bg-white/80"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      className="h-2 w-2 rounded-full bg-[#0000CD]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}

            {isGuest ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  exitGuestMode();
                }}
                className="mt-1 flex cursor-pointer items-center justify-between rounded-2xl bg-[#FFD700] px-4 py-3 text-sm font-extrabold text-[#0A192F]"
              >
                <span>Crear cuenta o iniciar sesión</span>
                <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void logout();
                }}
                className="mt-1 flex cursor-pointer items-center justify-between rounded-2xl border border-[#0A192F]/10 bg-white/85 px-4 py-3 text-sm font-semibold text-[#475569] transition-colors hover:border-[#FF2D20]/30 hover:text-[#FF2D20]"
              >
                <span>Cerrar sesión</span>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    d="M12.5 5.5v-1A1.5 1.5 0 0 0 11 3H5.5A1.5 1.5 0 0 0 4 4.5v11A1.5 1.5 0 0 0 5.5 17H11a1.5 1.5 0 0 0 1.5-1.5v-1M8.5 10h8m0 0-2.5-2.5M16.5 10 14 12.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
