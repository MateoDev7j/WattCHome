"use client";

import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

export type PixelButtonVariant = "primary" | "secondary" | "yellow";
export type PixelButtonSize = "lg" | "sm";

interface PixelButtonBaseProps {
  variant?: PixelButtonVariant;
  size?: PixelButtonSize;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
}

type PixelButtonAsLink = PixelButtonBaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> & {
    href: string;
    disabled?: boolean;
  };

type PixelButtonAsButton = PixelButtonBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    href?: undefined;
  };

export type PixelButtonProps = PixelButtonAsLink | PixelButtonAsButton;

/**
 * Sistema reutilizable de botones pixel (primario verde, secundario azul marino, amarillo)
 * en tamaño grande (`lg`) y pequeño (`sm`), con marco SVG de 9 cortes (`border-image`)
 * y sombra dura externa (`drop-shadow`). Sin `clip-path` para no recortar bordes ni foco.
 */
export function PixelButton(props: PixelButtonProps) {
  const {
    variant = "primary",
    size = "lg",
    fullWidth = false,
    className = "",
    children,
  } = props;

  const classes = [
    "pixel-btn",
    size === "sm" ? "pixel-btn-sm" : "pixel-btn-lg",
    variant === "secondary"
      ? "pixel-btn-secondary"
      : variant === "yellow"
        ? "pixel-btn-yellow"
        : "pixel-btn-primary",
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if ("href" in props && typeof props.href === "string") {
    const { href, disabled, onClick, tabIndex, target, rel, id, title } = props;
    const ariaLabel = props["aria-label"];

    return (
      <Link
        href={href}
        id={id}
        title={title}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        aria-disabled={disabled ? "true" : undefined}
        tabIndex={disabled ? -1 : tabIndex}
        onClick={disabled ? (e) => e.preventDefault() : onClick}
        className={classes}
      >
        {children}
      </Link>
    );
  }

  const buttonProps: ButtonHTMLAttributes<HTMLButtonElement> = {
    type: props.type ?? "button",
    disabled: props.disabled,
    onClick: props.onClick,
    id: props.id,
    name: props.name,
    value: props.value,
    title: props.title,
    tabIndex: props.tabIndex,
    "aria-label": props["aria-label"],
    "aria-expanded": props["aria-expanded"],
    "aria-controls": props["aria-controls"],
    "aria-pressed": props["aria-pressed"],
  };

  return (
    <button className={classes} {...buttonProps}>
      {children}
    </button>
  );
}

/**
 * Flecha derecha pixel-art nítida (`crispEdges`) para los botones del sistema.
 */
export function PixelArrowRight({
  className = "h-3.5 w-[18px] shrink-0",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 9 7"
      fill="currentColor"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="0" y="3" width="7" height="1" />
      <rect x="5" y="0" width="1" height="1" />
      <rect x="6" y="1" width="1" height="1" />
      <rect x="7" y="2" width="1" height="1" />
      <rect x="8" y="3" width="1" height="1" />
      <rect x="7" y="4" width="1" height="1" />
      <rect x="6" y="5" width="1" height="1" />
      <rect x="5" y="6" width="1" height="1" />
    </svg>
  );
}

/**
 * Símbolo `+` pixel-art para el botón «+ Añadir» de las tarjetas del Catálogo.
 */
export function PixelPlusIcon({
  className = "h-2.5 w-2.5 shrink-0",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 7 7"
      fill="currentColor"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="0" width="1" height="7" />
      <rect x="0" y="3" width="7" height="1" />
    </svg>
  );
}

/**
 * Marca de verificación pixel-art para el estado «Añadido» de las tarjetas del Catálogo.
 */
export function PixelCheckIcon({
  className = "h-2.5 w-3 shrink-0",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 9 7"
      fill="currentColor"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="0" y="3" width="1" height="1" />
      <rect x="1" y="4" width="1" height="1" />
      <rect x="2" y="5" width="1" height="1" />
      <rect x="3" y="6" width="1" height="1" />
      <rect x="4" y="5" width="1" height="1" />
      <rect x="5" y="4" width="1" height="1" />
      <rect x="6" y="3" width="1" height="1" />
      <rect x="7" y="2" width="1" height="1" />
      <rect x="8" y="1" width="1" height="1" />
    </svg>
  );
}

/**
 * Interruptor táctil en estilo pixel (marco 9 cortes + pomo pixel desplazable)
 * con área pulsable accesible >= 44px y foco de teclado sin recortes.
 */
export function PixelSwitch({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}: {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onChange}
      className="group relative inline-flex min-h-[44px] min-w-[48px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E5B] disabled:cursor-not-allowed disabled:opacity-45"
    >
      <span
        data-checked={checked ? "true" : "false"}
        className="pixel-switch-track group-hover:brightness-110"
      >
        <span className="pixel-switch-thumb" />
      </span>
    </button>
  );
}
