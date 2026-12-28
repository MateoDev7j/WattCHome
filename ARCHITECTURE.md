# ARQUITECTURA DE WATTCHOME

## 1. Sistema de Diseño y Movimiento Vigente (Impeccable + `animate` Emil Kowalski)
Rediseño integral bajo la dirección **Cuadro Eléctrico & Libro Técnico Ibérico** (documentado normativamente en `DESIGN.md` y `PRODUCT.md`), erradicando cualquier patrón genérico de plantilla SaaS e incorporando físicas naturales de producto real:

- **Paleta cromática verificada (WCAG AA/AAA):**
  - **Superficies porcelana-mineral:** Lienzo `#EFF2EC`, esmalte `#FCFDFB`, carriles fresados `#E3E8DF`, líneas *hairline* `rgba(14, 28, 22, 0.10)`.
  - **Identidad visual pixel-art (`public/images/textures/`, `image-rendering: pixelated`):**
    - `sky-pixel.png` (`.sky-hero-bg`): cielo azul con nubes pixeladas a sangre en el Hero principal de Inicio con contenedor translúcido (`backdrop-blur-md`) de alto contraste.
    - `blue-flames-pixel.png` (`.flames-panel`): textura de llamas azules con velo zafiro translúcido calibrado y tipografía de alto contraste (`#FFFFFF`, `#CFE6FF`, `#6EE7B7`, `#FDE047`), sustituyendo todas las cajas negras lisas y barras de carga genéricas (Inicio, Login, Simulador, barra móvil flotante y Mi Hogar).
    - `pool-water-pixel.png` (`.pool-water-bg`): fondo pixelado de agua de piscina a pantalla completa en mosaico continuo para Login/Registro.
    - `lightning-pixel.png` (`.lightning-marquee-track`): cinta continua en bucle infinito de izquierda a derecha exclusivamente detrás de la bombilla pixel-art interactiva (sin indicadores superiores `REPOSO` / `0 W`).
  - **Roles de texto:** Primario `#0E1C16`, secundario `#3F5249`, atenuado `#5A6D64` (`>= 4,6:1` sobre lienzo y tarjetas).
  - **Acento único de operación:** Verde Circuito `#0B6E5B` (`hover: #085747`) para acciones primarias, foco, barras líderes y sliders `.watt-range`.
  - **Identidad y semántica eléctrica:** Bermellón diferencial `#C93B2B` (`C` de **WattCHome**, errores y *Alto consumo*), cobalto técnico `#1E56A0` (`Home`), ámbar cobre `#C87A08` / `#9A5B04` (bombilla, proyección 30 d y stand-by) y verde ahorro `#117A4B`.
- **Logotipo obligatorio (`BrandMark` + `BrandGlyph`):** Conserva los 3 tonos diferenciados (`Watt` `#0E1C16`, `C` `#C93B2B`, `Home` `#1E56A0`; variante oscura `#F3F6F1` / `#FF6B5B` / `#7BB4FF`) en `Bricolage Grotesque`.
- **Tipografía y formato numérico:** `Bricolage Grotesque` (`500–700`, titulares), `Manrope` (`400–700`, interfaz y lectura) y `Azeret Mono` (`400–600`, `tabular-nums`) para `W`, `kWh`, `€` y fechas en español (`0,15 €/kWh`, `2.000 W`, `24,50 €`).
- **Sistema de movimiento (`src/lib/motion.ts` + `MotionPrimitives.tsx`):**
  - `<MotionConfig reducedMotion="user">` global en `AppShell.tsx`.
  - Curvas Emil Kowalski: `--ease-out-quint` (`[0.23, 1, 0.32, 1]`) para entradas, `--ease-in-cubic` (`[0.32, 0, 0.67, 0]`) ~25 % más rápida para salidas, `SPRING_SNAPPY` (`stiffness: 420, damping: 34`) para `layoutId` e interruptores, y `SPRING_SMOOTH` (`stiffness: 300, damping: 30`) para listas dinámicas.
  - Transiciones compartidas `layoutId` (`Header`, `AuthScreen` modo/tarifa, `CatalogView` categorías, `MiHogarView` pestañas/periodo/espacio), despliegue fluido `AnimatedHeight` (`ResizeObserver`), contadores `AnimatedNumber` (`useSpring`), interruptor físico `TactileSwitch`, cambio direccional de pestañas y transición nativa **View Transitions API** (`Catálogo → Simulador`).

---

## 2. Estructura Actual de Archivos

### Configuración, tokens, primitivas de movimiento y UI base
- `package.json`: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, `firebase`, `motion`, `lucide-react` y `gsap`.
- `src/app/globals.css`: Tokens `@theme inline` del sistema **Cuadro Eléctrico Ibérico + Identidad Pixel-Art**, superficies de navegador tematizadas (`::selection`, `caret-color`, scrollbars, `.watt-range`), utilidades pixel-art (`.pixel-art`, `.sky-hero-bg`, `.flames-panel`, `.flames-text-shadow`, `.pool-water-bg`, `.lightning-marquee-track`, `.lightning-marquee-mask`), `.plate-grid-bg`, `.press-tactile`, `.no-scrollbar` y reglas **View Transitions API** con foco Verde Circuito y `prefers-reduced-motion`.
- `public/images/textures/`: Texturas pixel-art oficiales (`sky-pixel.png`, `blue-flames-pixel.png`, `pool-water-pixel.png` y `lightning-pixel.png` con transparencia recortada).
- `src/app/layout.tsx`: Carga de `Bricolage Grotesque`, `Manrope` y `Azeret Mono` (Google Fonts), lienzo `#EFF2EC`, `<AuthProvider>` y `<AppShell>`.
- `src/lib/motion.ts`: Constantes compartidas de curvas (`EASE_OUT_QUINT`, `EASE_EXIT`), física de resortes (`SPRING_SNAPPY`, `SPRING_SMOOTH`) y variantes direccionales de pestañas (`DIRECTIONAL_TAB_VARIANTS` / `REDUCED_TAB_VARIANTS`).
- `src/components/motion/MotionPrimitives.tsx`: Primitivas reutilizables `AnimatedHeight` (medición `ResizeObserver`), `AnimatedNumber` (`useSpring` sobre texto DOM directo) y `TactileSwitch` (`role="switch"` táctil `>= 44px`).
- `src/components/ui/CustomSelect.tsx`: Selector desplegable accesible de `44px` con popover animado (`AnimatePresence`), chevron giratorio y cierre por `Escape` / clic exterior.
- `src/components/AppShell.tsx`: Envoltorio raíz con `<MotionConfig reducedMotion="user">` y `AnimatePresence`, pantalla de comprobación de sesión con barra indeterminada, `<AuthScreen />` y shell autenticado.
- `src/components/BrandMark.tsx`: Logotipo oficial **WattCHome** en 3 tonos (`Bricolage Grotesque`) + `<BrandGlyph />`.
- `src/components/Header.tsx`: Cabecera fija (`64px`), navegación desktop con píldora compartida `layoutId="header-nav-pill"`, accesos móviles legibles (`390px`) y panel desplegable animado con `AnimatedHeight`.
- `src/components/Footer.tsx`: Pie global minimalista (`© 2026 WattCHome`, Mateo Ortuño y enlace `mailto:`).

### Acceso protegido (Login / Registro)
- `src/components/auth/AuthScreen.tsx`: Pantalla partida a viewport completo sobre `.pool-water-bg` (`pool-water-pixel.png`), bloque lateral izquierdo translúcido azul marino de alto contraste con `BrandMark` variante oscura (`3` tonos intactos), beneficios y **Modo Invitado**, tarjeta interactiva del *Horno eléctrico* en `.flames-panel` (`blue-flames-pixel.png` con conmutador `0,15 €/kWh` ↔ `0,10 € valle` y proyección anual), y consola de acceso con `layoutId`, `AnimatedHeight` para registro/recuperación y objetivos táctiles `>= 44px`.
- `src/components/auth/InteractiveBulb.tsx`: Bombilla **Pixel-Art** nítida (`crispEdges`) centrada sobre flujo infinito de `lightning-pixel.png` desplazándose suavemente de izquierda a derecha detrás de la bombilla, sin textos superiores de estado (`REPOSO` / `0 W`), preservando encendido progresivo con 5 rayos pixelados y cortocircuito en errores.
- `src/components/auth/GuestPromptModal.tsx`: Modal accesible con entrada `220ms` y salida rápida `150ms`.

### Las 4 vistas de la aplicación
- **Vista 1 · Inicio (`/`)**:
  - `src/app/page.tsx`: Composición vertical con ritmo claro (`HeroInteractive`, `UsefulProfilesAside`, `WhySection`).
  - `src/components/home/HeroInteractive.tsx`: Hero protagonizado por `sky-pixel.png` (`.sky-hero-bg`) con panel translúcido (`backdrop-blur-md`) de título, subtítulo y CTAs, seguido debajo por la tarjeta horizontal *Lectura de ejemplo · Hogar medio* sobre `.flames-panel` (`blue-flames-pixel.png`), `AnimatedNumber`, píldoras de reparto activo/stand-by y `TactileSwitch` (`−50,40 €/año`).
  - `src/components/home/UsefulProfilesAside.tsx`: Índice editorial 4+8 directo sobre lienzo con divisores *hairline* (sin tarjetas anidadas ni rejilla genérica de 3 cajas).
  - `src/components/home/WhySection.tsx`: Banda de cierre sobre `.flames-panel` (`blue-flames-pixel.png`) con las 3 fases (*Descubre*, *Compara*, *Ahorra*) siempre visibles por defecto y CTA amarillo eléctrico al simulador.
- **Vista 2 · Catálogo (`/catalogo`)**:
  - `src/app/catalogo/page.tsx` y `src/components/catalog/CatalogView.tsx`: Cabecera flush sobre `#EFF2EC`, buscador con botón de limpieza, ordenación con `CustomSelect`, rail horizontal de categorías en móvil (`layoutId="catalog-category-pill"`), tarjetas con fotografía a sangre, consejos desplegables mediante `AnimatedHeight` y transición **View Transitions** hacia Simulador.
  - `src/components/AppliancePhoto.tsx` y `src/components/ApplianceIcon.tsx`: Carga progresiva de fotografía con zoom interno hover (`group-hover:scale-[1.03]`) y placa vectorial milimetrada para aparatos sin foto.
- **Vista 3 · Simulador (`/primera-prueba`)**:
  - `src/app/primera-prueba/page.tsx` y `src/components/trial/FirstTrialView.tsx`: Cabecera flush, tarifa editable inline con `AnimatePresence`, `CustomSelect` de categoría, autocompletado animado, lista dinámica `AnimatePresence mode="popLayout"` sin tarjetas doblemente anidadas, panel sticky *Coste mensual estimado* y **barra flotante móvil (`390px`)** sobre `.flames-panel` (`blue-flames-pixel.png`) con `AnimatedNumber`.
- **Vista 4 · Mi Hogar (`/mi-hogar`)**:
  - `src/app/mi-hogar/page.tsx` y `src/components/profile/MiHogarView.tsx`: Cabecera flush + 4 pestañas con `layoutId` y etiquetas compactas sin truncamiento en `390px`, transiciones direccionales entre pestañas, tarjeta de *Gasto proyectado* sobre `.flames-panel` (`blue-flames-pixel.png`), selector temporal con `layoutId`, formulario personalizado en `AnimatedHeight` con `CustomSelect` y controles sin cajas anidadas.
  - `src/components/profile/HomeAnalyticsCharts.tsx`: Jerarquía **8+4** — curva SVG con trazado animado `pathLength`, inspector por día con `.watt-range` + `AnimatedNumber` y barras animadas por categoría (`100 %` exacto).
  - `src/components/profile/WhatIfSimulator.tsx`: Simulador *¿Y si...?* con `TactileSwitch`, sliders `.watt-range` y contadores `AnimatedNumber` de ahorro mensual/anual.
  - `src/components/profile/BillsHistorySection.tsx`: Registro de facturas con anchura holgada para `Mes`, feedback animado y tabla tabular de historial real.

### Motor de cálculo, transiciones e informes
- `src/lib/calculator.ts`: Motor puro de consumo (`kWh`), coste (`€`), stand-by, proyección inteligente y formateadores `es-ES` (intacto).
- `src/context/SimulateTransitionContext.tsx`: Coordinador **View Transitions API** (`flushSync`) y fallback `motion/react`.
- `src/lib/familyReport.ts`: Generador HTML imprimible/descargable del *Resumen Familiar*, armonizado con la tipografía y paleta final (`© 2026 WattCHome`).

---

## 3. Lógica de Firebase Mantenida Intacta (Sin Modificaciones)
Toda la capa de autenticación y persistencia en la nube permanece 100 % intacta:
- `src/lib/firebase.ts`: Inicialización singleton de Firebase App, `auth`, `googleProvider` y `db`.
- `src/context/AuthContext.tsx`: Correo/Contraseña, recuperación de contraseña, Google Sign-In con fallback `signInWithRedirect`, Modo Invitado y sincronización en `users/{uid}`.
- `src/lib/storage.ts`: Persistencia de `HomeState`, creación de aparatos personalizados y copia `.json`.
- `src/lib/bills.ts`: Suscripción en tiempo real (`subscribeUserBills`) y operaciones CRUD sobre `users/{uid}/facturas`.
