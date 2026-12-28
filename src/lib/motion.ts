/**
 * Sistema unificado de curvas y físicas de movimiento (Emil Kowalski · Animations on the Web).
 * Regla de oro: salidas ~25 % más rápidas que entradas; solo transform y opacity en GPU;
 * springs interrumpibles para controles táctiles y transiciones layoutId.
 */

export const EASE_OUT_QUINT = [0.23, 1, 0.32, 1] as const;
export const EASE_OUT_CUBIC = [0.33, 1, 0.68, 1] as const;
export const EASE_IN_OUT_CUBIC = [0.645, 0.045, 0.355, 1] as const;
export const EASE_EXIT = [0.32, 0, 0.67, 0] as const;

/** Spring rápido e interrumpible para indicadores de pestaña (layoutId), switches y steppers. */
export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.8,
};

/** Spring controlado sin rebote excesivo para expansión de paneles, tarjetas y modales. */
export const SPRING_SMOOTH = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
  mass: 1,
};

/** Transición rápida de entrada para elementos en pantalla (220ms ease-out-quint). */
export const TRANSITION_ENTER = {
  duration: 0.24,
  ease: EASE_OUT_QUINT,
};

/** Transición de salida más rápida (~75 % de la entrada). */
export const TRANSITION_EXIT = {
  duration: 0.16,
  ease: EASE_EXIT,
};

/** Variantes para cambio direccional entre pestañas (multi-step flow). */
export const DIRECTIONAL_TAB_VARIANTS = {
  initial: (direction: number) => ({
    opacity: 0,
    x: direction === 0 ? 0 : direction > 0 ? 18 : -18,
  }),
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.26,
      ease: EASE_OUT_QUINT,
    },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction === 0 ? 0 : direction > 0 ? -14 : 14,
    transition: {
      duration: 0.16,
      ease: EASE_EXIT,
    },
  }),
};

export const REDUCED_TAB_VARIANTS = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.14 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};
