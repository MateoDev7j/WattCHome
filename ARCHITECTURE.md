# ARQUITECTURA DE WATTCHOME

## 1. Sistema de Diseño y Movimiento Vigente (Impeccable + `animate` Emil Kowalski)
Rediseño integral bajo la dirección **Cuadro Eléctrico & Libro Técnico Ibérico** (documentado normativamente en `DESIGN.md` y `PRODUCT.md`), erradicando cualquier patrón genérico de plantilla SaaS e incorporando físicas naturales de producto real:

- **Paleta cromática verificada (WCAG AA/AAA):**
  - **Superficies crema cálido e instrumentos:** Lienzo `#F3EFE6`, tarjetas `#FFFDF8`, carriles `#EAE4D7`, borde `1px` visible `rgba(18, 32, 26, 0.16)` y sombras cortas y suaves. Radios calibrados: tarjetas `14px`, inputs/selects `10px`, `rounded-full` reservado a botones principales y chips.
  - **Secciones azul oscuro y transición suave:** El Hero de Inicio y la banda *¿Por qué hacemos esto?* usan azul contador `#071324` a ancho completo y se funden con degradado continuo hacia `#F3EFE6`, sin cortes duros.
  - **Identidad visual dither/pixel (`public/images/`, `image-rendering: pixelated`):**
    - `hero-meter-pixel.jpg`: primer plano del contador eléctrico y cuadro de diferenciales en el panel derecho del Hero de Inicio (`next/image` con `priority`), con paleta azul oscuro, verde y dígitos amarillos.
    - `stage-descubre-pixel.jpg`, `stage-compara-pixel.jpg`, `stage-ahorra-pixel.jpg`: cabeceras duotono (`21:9`) en las tarjetas *Descubre*, *Compara* y *Ahorra*.
    - `catalog/` (`induccion-pixel.jpg`, `lavavajillas-pixel.jpg`, `microondas-pixel.jpg`, `termo-electrico-pixel.jpg`, `deshumidificador-pixel.jpg`): ilustraciones dither/pixel locales integradas en el catálogo junto a una gradación común (`.catalog-photo-grade`: saturación `-15 %` + tono cálido sutil) y placeholder dither con fundido de entrada (`.dither-placeholder`).
    - `empty-bills-pixel.jpg`: ilustración pixel del rayo dormido desenchufado en el estado vacío de facturas.
    - `textures/blue-flames-pixel.png`: `.flames-panel` intacta en Login; `.flames-panel-framed` en Inicio, Simulador y Mi Hogar manteniendo la textura solo en los bordes con capa central azul oscuro al `80 %` (`bg-[#07142E]/80`) tras las cifras.
    - `textures/pool-water-pixel.png` (`.pool-water-bg`) y `textures/lightning-pixel.png` (`.lightning-marquee-track`): intactos en Login/Registro detrás de la bombilla pixel-art interactiva.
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
- `src/app/globals.css`: Tokens `@theme inline` del sistema crema cálido (`#F3EFE6` / `#FFFDF8`) + radios (`14px` / `10px`), sombras cortas, utilidades pixel-art (`.pixel-art`, `.flames-panel`, `.flames-panel-framed`, `.catalog-photo-grade`, `.dither-placeholder`, `.dither-placeholder-dark`, `.pool-water-bg`, `.lightning-marquee-track`, `.lightning-marquee-mask`), `.watt-range`, `.press-tactile` y **View Transitions API**.
- `public/images/`: Assets locales dither/pixel (`hero-meter-pixel.jpg`, `stage-descubre-pixel.jpg`, `stage-compara-pixel.jpg`, `stage-ahorra-pixel.jpg`, `empty-bills-pixel.jpg`, `catalog/*.jpg` y `textures/*.png`).
- `src/app/layout.tsx`: Carga de `Bricolage Grotesque`, `Manrope` y `Azeret Mono` (Google Fonts), lienzo `#F3EFE6`, `<AuthProvider>` y `<AppShell>`.
- `src/lib/motion.ts`: Constantes compartidas de curvas (`EASE_OUT_QUINT`, `EASE_EXIT`), física de resortes (`SPRING_SNAPPY`, `SPRING_SMOOTH`) y variantes direccionales de pestañas (`DIRECTIONAL_TAB_VARIANTS` / `REDUCED_TAB_VARIANTS`).
- `src/components/motion/MotionPrimitives.tsx`: Primitivas reutilizables `AnimatedHeight` (medición `ResizeObserver`), `AnimatedNumber` (`useSpring` sobre texto DOM directo) y `TactileSwitch` (`role="switch"` táctil `>= 44px`).
- `src/components/ui/CustomSelect.tsx`: Selector desplegable accesible de `44px` con popover animado (`AnimatePresence`), chevron giratorio y cierre por `Escape` / clic exterior.
- `src/components/AppShell.tsx`: Envoltorio raíz con `<MotionConfig reducedMotion="user">` y `AnimatePresence`, pantalla de comprobación de sesión con barra indeterminada, `<AuthScreen />` y shell autenticado.
- `src/components/BrandMark.tsx`: Logotipo oficial **WattCHome** en 3 tonos (`Bricolage Grotesque`) + `<BrandGlyph />`.
- `src/components/Header.tsx`: Cabecera fija (`64px`), navegación desktop con píldora compartida `layoutId="header-nav-pill"`, accesos móviles legibles (`390px`) y panel desplegable animado con `AnimatedHeight`.
- `src/components/Footer.tsx`: Pie global minimalista (`© 2026 WattCHome`, Mateo Ortuño y enlace `mailto:`).

### Acceso protegido (Login / Registro)
- `src/components/auth/AuthScreen.tsx`: Diseño visual intacto sobre `.pool-water-bg` (`pool-water-pixel.png`), bloque izquierdo translúcido azul marino, **Modo Invitado**, consola de acceso con `layoutId` y `AnimatedHeight`, y tarjeta de ejemplo calculada directamente desde `src/data/appliances.ts` (`getApplianceById`) para mantener coherencia exacta de kWh y € entre Login, Catálogo y Simulador.
- `src/components/auth/InteractiveBulb.tsx`: Bombilla **Pixel-Art** nítida (`crispEdges`) centrada sobre flujo infinito de `lightning-pixel.png` desplazándose suavemente de izquierda a derecha detrás de la bombilla, sin textos superiores de estado (`REPOSO` / `0 W`), preservando encendido progresivo con 5 rayos pixelados y cortocircuito en errores.
- `src/components/auth/GuestPromptModal.tsx`: Modal accesible con entrada `220ms` y salida rápida `150ms`.

### Las 4 vistas de la aplicación
- **Vista 1 · Inicio (`/`)**:
  - `src/app/page.tsx`: Composición a ancho completo sobre `#F3EFE6` con transiciones suaves entre las bandas azul oscuro (`#071324`) y el fondo crema.
  - `src/components/home/HeroInteractive.tsx`: Hero asimétrico sobre fondo azul oscuro fundido a `#F3EFE6`, con panel derecho protagonizado por `hero-meter-pixel.jpg` (`next/image` `priority`, `pixel-art`), seguido de la tarjeta *Lectura de ejemplo · Hogar medio* en `.flames-panel-framed` (textura solo en bordes y capa central azul oscuro al `80 %` detrás de las cifras).
  - `src/components/home/UsefulProfilesAside.tsx`: Índice editorial 4+8 sobre lienzo `#F3EFE6` con cajas de icono `#FFFDF8` y borde `1px` visible.
  - `src/components/home/WhySection.tsx`: Banda azul oscuro con degradado superior e inferior hacia `#F3EFE6`, botón principal `rounded-full` y 3 tarjetas (*Descubre*, *Compara*, *Ahorra*) con cabecera dither duotono (`stage-*-pixel.jpg`).
- **Vista 2 · Catálogo (`/catalogo`)**:
  - `src/app/catalogo/page.tsx` y `src/components/catalog/CatalogView.tsx`: Cabecera flush sobre `#F3EFE6`, buscador `10px`, `CustomSelect`, chips de categorías `rounded-full` (`layoutId="catalog-category-pill"`), tarjetas `#FFFDF8` (`14px`, borde `1px`), consejos desplegables `AnimatedHeight` y transición **View Transitions** hacia Simulador.
  - `src/components/AppliancePhoto.tsx` y `src/components/ApplianceIcon.tsx`: Gradación común (`.catalog-photo-grade`: saturación `-15 %` + tono cálido), `pixel-art` en assets locales (`induccion`, `lavavajillas`, `microondas`, `termo-electrico`, `deshumidificador`), placeholder dither (`.dither-placeholder`) y fundido de entrada sin cajas vacías.
- **Vista 3 · Simulador (`/primera-prueba`)**:
  - `src/app/primera-prueba/page.tsx` y `src/components/trial/FirstTrialView.tsx`: Cabecera flush sobre `#F3EFE6`, chips de packs rápidos `rounded-full`, inputs `10px`, tarjetas `#FFFDF8` (`14px`), lista `AnimatePresence mode="popLayout"`, panel sticky *Coste mensual estimado* y barra flotante móvil en `.flames-panel-framed` con centro azul oscuro al `80 %`.
- **Vista 4 · Mi Hogar (`/mi-hogar`)**:
  - `src/app/mi-hogar/page.tsx` y `src/components/profile/MiHogarView.tsx`: Cabecera flush + 4 pestañas con `layoutId`, tarjetas `#FFFDF8` (`14px`), inputs `10px`, tarjeta de *Gasto proyectado* en `.flames-panel-framed` (textura en bordes + capa central `80 %` azul oscuro) y resolución actualizada de imágenes de catálogo en aparatos guardados.
  - `src/components/profile/HomeAnalyticsCharts.tsx`: Jerarquía **8+4** sobre `#FFFDF8` — curva SVG con `pathLength`, inspector por día con `.watt-range` + `AnimatedNumber` y barras por categoría (`100 %` exacto).
  - `src/components/profile/WhatIfSimulator.tsx`: Simulador *¿Y si...?* sobre `#FFFDF8` / `#F3EFE6` con `TactileSwitch`, sliders `.watt-range` y contadores `AnimatedNumber`.
  - `src/components/profile/BillsHistorySection.tsx`: Registro de facturas sobre `#FFFDF8`, inputs `10px`, botón principal `rounded-full` y estado vacío ilustrado con `empty-bills-pixel.jpg` (rayo dormido desenchufado).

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
