"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { LogOut, Menu, X } from "lucide-react";
import { BrandGlyph, BrandMark } from "@/components/BrandMark";
import { AnimatedHeight } from "@/components/motion/MotionPrimitives";
import { useAuth } from "@/context/AuthContext";
import { useSimulateTransition } from "@/context/SimulateTransitionContext";
import { SPRING_SNAPPY } from "@/lib/motion";

const NAV_VIEWS = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/primera-prueba", label: "Simulador" },
  { href: "/mi-hogar", label: "Mi Hogar" },
] as const;

export function Header() {
  const { isGuest, exitGuestMode, logout } = useAuth();
  const { instantTrialApplianceId, clearInstantTrial } =
    useSimulateTransition();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function isViewActive(href: string) {
    if (instantTrialApplianceId) {
      return href === "/primera-prueba";
    }
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#0E1C16]/10 bg-[#EFF2EC]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        {/* Logotipo WattCHome con 3 tonos oficiales */}
        <Link
          href="/"
          onClick={() => {
            clearInstantTrial();
            setMobileMenuOpen(false);
          }}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B]"
          aria-label="WattCHome Inicio"
        >
          <BrandGlyph className="h-5 w-5 shrink-0" />
          <BrandMark className="text-[17px] sm:text-lg" />
        </Link>

        {/* Navegación principal con indicador compartido layoutId (desktop >= 1024px) */}
        <LayoutGroup id="header-desktop-nav">
          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="Navegación principal"
          >
            <div className="flex items-center gap-0.5 rounded-xl bg-[#E3E8DF]/85 p-1 ring-1 ring-[#0E1C16]/8">
              {NAV_VIEWS.map((item) => {
                const active = isViewActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={clearInstantTrial}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex h-8 items-center whitespace-nowrap rounded-lg px-3.5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B] ${
                      active
                        ? "font-semibold text-[#0E1C16]"
                        : "font-medium text-[#3F5249] hover:text-[#0E1C16]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="header-nav-pill"
                        transition={SPRING_SNAPPY}
                        style={{ borderRadius: 8 }}
                        className="absolute inset-0 bg-[#FCFDFB] shadow-[0_1px_2px_rgba(11,26,21,0.08)] ring-1 ring-[#0E1C16]/8"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <span
              aria-hidden="true"
              className="mx-2.5 h-5 w-px bg-[#0E1C16]/12"
            />

            {isGuest ? (
              <button
                type="button"
                onClick={exitGuestMode}
                className="press-tactile inline-flex h-9 cursor-pointer items-center whitespace-nowrap rounded-lg bg-[#0B6E5B] px-4 text-sm font-semibold text-white hover:bg-[#085747] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFF2EC]"
              >
                Iniciar sesión
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void logout()}
                className="press-tactile inline-flex h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-[#3F5249] hover:bg-[#E3E8DF] hover:text-[#0E1C16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B]"
              >
                <LogOut
                  className="h-4 w-4 text-[#5A6D64]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span>Salir</span>
              </button>
            )}
          </nav>
        </LayoutGroup>

        {/* Accesos rápidos + menú en móvil y tablet (< 1024px) */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:hidden">
          <Link
            href="/primera-prueba"
            onClick={() => {
              clearInstantTrial();
              setMobileMenuOpen(false);
            }}
            aria-current={isViewActive("/primera-prueba") ? "page" : undefined}
            className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg px-2.5 text-xs transition-colors duration-150 sm:px-3 sm:text-sm ${
              isViewActive("/primera-prueba")
                ? "bg-[#FCFDFB] font-semibold text-[#0B6E5B] ring-1 ring-[#0E1C16]/12"
                : "font-medium text-[#0E1C16] hover:bg-[#E3E8DF]"
            }`}
          >
            Simulador
          </Link>

          <Link
            href="/mi-hogar"
            onClick={() => {
              clearInstantTrial();
              setMobileMenuOpen(false);
            }}
            aria-current={isViewActive("/mi-hogar") ? "page" : undefined}
            className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg px-2.5 text-xs transition-colors duration-150 sm:px-3 sm:text-sm ${
              isViewActive("/mi-hogar")
                ? "bg-[#FCFDFB] font-semibold text-[#0B6E5B] ring-1 ring-[#0E1C16]/12"
                : "font-medium text-[#0E1C16] hover:bg-[#E3E8DF]"
            }`}
          >
            Mi Hogar
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="press-tactile inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#0E1C16]/12 bg-[#FCFDFB] text-[#0E1C16] hover:bg-[#E3E8DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B]"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
            ) : (
              <Menu className="h-[18px] w-[18px]" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Panel desplegable móvil con despliegue fluido de altura (AnimatedHeight) */}
      <div className="lg:hidden">
        <AnimatedHeight isOpen={mobileMenuOpen}>
          <div className="border-t border-[#0E1C16]/10 bg-[#EFF2EC] px-4 pb-4 pt-3">
            <nav className="flex flex-col gap-1" aria-label="Navegación móvil">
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
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm transition-colors duration-150 ${
                      active
                        ? "bg-[#FCFDFB] font-semibold text-[#0B6E5B] ring-1 ring-[#0E1C16]/10"
                        : "font-medium text-[#0E1C16] hover:bg-[#E3E8DF]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span
                        className="h-2 w-2 rounded-full bg-[#0B6E5B]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}

              <div className="my-2 h-px bg-[#0E1C16]/10" />

              {isGuest ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    exitGuestMode();
                  }}
                  className="press-tactile flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-[#0B6E5B] px-4 text-sm font-semibold text-white hover:bg-[#085747]"
                >
                  Iniciar sesión o crear cuenta
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void logout();
                  }}
                  className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-3.5 text-sm font-medium text-[#3F5249] transition-colors duration-150 hover:bg-[#E3E8DF] hover:text-[#C93B2B]"
                >
                  <LogOut
                    className="h-4 w-4 text-[#5A6D64]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span>Cerrar sesión</span>
                </button>
              )}
            </nav>
          </div>
        </AnimatedHeight>
      </div>
    </header>
  );
}
