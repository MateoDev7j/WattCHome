# ARQUITECTURA DE WATTCHOME

## 1. Sistema de Diseño y Movimiento Vigente (Impeccable + `animate` Emil Kowalski)
Rediseño integral bajo la dirección **Cuadro Eléctrico & Libro Técnico Ibérico** (documentado normativamente en `DESIGN.md` y `PRODUCT.md`), erradicando cualquier patrón genérico de plantilla SaaS e incorporando físicas naturales de producto real:

- **Identidad y reglas anti-IA (en `AGENTS.md` y `CLAUDE.md`):**
  - Cero puntos de color decorativos ni etiquetas ficticias («EN VIVO», «Ejemplo real», «Estimado con IA»); el glifo de marca `<PixelBoltGlyph />` (⚡) encabeza secciones, sellos y estados vacíos, y `<PixelBulbGlyph />` (bombilla pixel-art) acompaña a `BrandMark` en navegación y pie.
  - Mes de cálculo uniforme de **30 días** en toda la web y ejemplos.
  - **Superficies crema cálido e instrumentos:** Lienzo `#F3EFE6`, tarjetas `#FFFDF8`, carriles `#EAE4D7`, borde `1px` visible `rgba(18, 32, 26, 0.16)` y sombras cortas. Radios: tarjetas `14px`, inputs/selects `10px`, `rounded-full` solo en botones principales y chips.
  - **Bandas de cabecera azul marino con dither:** Inicio (`HeroInteractive` + `WhySection`) y las vistas interiores (`InteriorHeaderBand` en Catálogo, Simulador, Mi Hogar y páginas legales) usan azul marino `#071324` difuminado en dither (`.dither-navy-fade`) hacia `#F3EFE6`.
  - **Identidad visual dither/pixel (`public/images/`, `image-rendering: pixelated`):**
    - `hero-meter-pixel.jpg`: contador eléctrico en panel derecho del Hero (`next/image` `priority`).
    - `stage-descubre-pixel.jpg`, `stage-compara-pixel.jpg`, `stage-ahorra-pixel.jpg`: cabeceras duotono (`21:9`) en *Descubre*, *Compara* y *Ahorra*.
    - `catalog/` (`induccion-pixel.jpg`, `lavavajillas-pixel.jpg`, `microondas-pixel.jpg`, `termo-electrico-pixel.jpg`, `deshumidificador-pixel.jpg`): assets locales del catálogo con gradación uniforme (`.catalog-photo-grade`: saturación `-15 %` + tono cálido + velo duotono azul al `15 %`), placeholder dither y fundido de entrada sin cajas vacías.
    - `empty-bills-pixel.jpg`: ilustración pixel del rayo dormido desenchufado en estado vacío de facturas (tarjeta sólida).
    - `creator-avatar.png`: avatar pixel-art Dev7J (`w-8 h-8 rounded-lg border`) junto al crédito de autor en `Footer`.
    - `textures/blue-flames-pixel.png`: `.flames-panel-framed` con textura solo en bordes y capa central azul marino `80 %` (`bg-[#07142E]/80`) tras las cifras en Inicio, Simulador y Mi Hogar.
    - `textures/pool-water-pixel.png` y `textures/lightning-pixel.png`: precargadas en `layout.tsx` (`<link rel="preload" as="image">`) e intactas en Login/Registro.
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
- `src/components/ui/InteriorHeaderBand.tsx` y `src/components/ui/SparkEffect.tsx`: Banda de cabecera azul marino difuminada en dither para vistas interiores y chispa ⚡ breve al pulsar botones principales (`prefers-reduced-motion`).
- `src/components/AppShell.tsx`: Envoltorio raíz con `<MotionConfig reducedMotion="user">`, rutas legales públicas (`/privacidad`, `/terminos`), pantalla de comprobación de sesión, `<AuthScreen />` y shell autenticado a ancho completo.
- `src/components/BrandMark.tsx`: Logotipo **WattCHome** en 3 tonos, `<BrandGlyph />`, `<PixelBulbGlyph />` (bombilla pixel-art en menú/pie) y `<PixelBoltGlyph />` (rayo ⚡ del sistema).
- `src/components/Header.tsx`: Cabecera fija (`64px`) con bombilla pixel-art, píldora `layoutId="header-nav-pill"` y menú móvil sin puntos decorativos.
- `src/components/Footer.tsx`: Pie global con bombilla pixel-art, enlaces legales (`/privacidad`, `/terminos`), avatar pixel-art Dev7J (`creator-avatar.png`) y contacto de Mateo Ortuño.

### Acceso protegido (Login / Registro) y páginas legales
- `src/components/auth/AuthScreen.tsx`: Fondo `.pool-water-bg`, rayos infinitos e interactividad del foco intactos; la caja de ejemplo es ahora un recibo de papel crema (`#FFFDF8`, `-rotate-1`, borde inferior punteado, sello ⚡) con *El horno de casa* (`media hora al día → 4,50 €/mes`, `2.000 W · 30 kWh/mes · a 0,15 €/kWh · 54,00 € al año`) y conmutador discreto `punta / valle` (`3,00 €/mes`), más enlaces discretos a Términos y Privacidad.
- `src/app/privacidad/page.tsx` y `src/app/terminos/page.tsx`: Páginas legales mínimas accesibles con y sin sesión.
- `src/components/auth/InteractiveBulb.tsx`: Bombilla **Pixel-Art** nítida (`crispEdges`) centrada sobre flujo infinito de `lightning-pixel.png` desplazándose suavemente de izquierda a derecha detrás de la bombilla, sin textos superiores de estado (`REPOSO` / `0 W`), preservando encendido progresivo con 5 rayos pixelados y cortocircuito en errores.
- `src/components/auth/GuestPromptModal.tsx`: Modal accesible con entrada `220ms` y salida rápida `150ms`.

### Las 4 vistas de la aplicación
- **Vista 1 · Inicio (`/`)**:
  - `src/app/page.tsx`: Composición a ancho completo sobre `#F3EFE6` con transiciones suaves entre las bandas azul oscuro (`#071324`) y el fondo crema.
  - `src/components/home/HeroInteractive.tsx`: Hero asimétrico sobre fondo azul oscuro fundido a `#F3EFE6`, con panel derecho protagonizado por `hero-meter-pixel.jpg` (`next/image` `priority`, `pixel-art`), seguido de la tarjeta *Lectura de ejemplo · Hogar medio* en `.flames-panel-framed` (textura solo en bordes y capa central azul oscuro al `80 %` detrás de las cifras).
  - `src/components/home/UsefulProfilesAside.tsx`: Índice editorial 4+8 sobre lienzo `#F3EFE6` con cajas de icono `#FFFDF8` y borde `1px` visible.
  - `src/components/home/WhySection.tsx`: Banda azul oscuro con degradado superior e inferior hacia `#F3EFE6`, botón principal `rounded-full` y 3 tarjetas (*Descubre*, *Compara*, *Ahorra*) con cabecera dither duotono (`stage-*-pixel.jpg`).
- **Vista 2 · Catálogo (`/catalogo`)**:
  - `src/app/catalogo/page.tsx` y `src/components/catalog/CatalogView.tsx`: Banda azul marino con dither (`InteriorHeaderBand`), buscador `10px`, `CustomSelect`, chips `rounded-full` (`layoutId`), tarjetas `#FFFDF8` (`14px`, sello ⚡ en hover), consejos `AnimatedHeight` y transición **View Transitions** de la imagen (`700ms cubic-bezier(0.22, 1, 0.36, 1)`) hacia Simulador.
  - `src/components/AppliancePhoto.tsx` y `src/components/ApplianceIcon.tsx`: Gradación común (`-15 %` saturación + tono cálido + velo duotono azul `15 %`), `pixel-art` en los 5 assets locales, placeholder dither y fundido de entrada sin cajas vacías.
- **Vista 3 · Simulador (`/primera-prueba`)**:
  - `src/app/primera-prueba/page.tsx` y `src/components/trial/FirstTrialView.tsx`: Banda azul marino con tarifa inline y packs rápidos, tarjetas `#FFFDF8` (`14px`), anillo verde `900ms` al aterrizar desde Catálogo, panel *Cálculo a 30 días* en `.flames-panel-framed` (`80 %` azul marino central), botón de copiar/compartir resultado y barra flotante móvil.
- **Vista 4 · Mi Hogar (`/mi-hogar`)**:
  - `src/app/mi-hogar/page.tsx` y `src/components/profile/MiHogarView.tsx`: Banda azul marino con las 4 pestañas (`layoutId`) sin puntos decorativos, tarjeta *Gasto proyectado* en `.flames-panel-framed`, resolución de fotos del catálogo y gestión completa de cuenta (exportar JSON, cambiar contraseña con reautenticación y borrado definitivo de cuenta + datos en Firestore).
  - `src/components/profile/HomeAnalyticsCharts.tsx`: Jerarquía **8+4** sobre `#FFFDF8` con trazos de línea en leyenda, curva `pathLength`, inspector por día y barras por categoría (`100 %`).
  - `src/components/profile/WhatIfSimulator.tsx`: Simulador *¿Y si...?* con `TactileSwitch`, sliders `.watt-range` y contadores `AnimatedNumber`.
  - `src/components/profile/BillsHistorySection.tsx`: Registro de facturas sobre `#FFFDF8`, inputs `10px`, botón principal `rounded-full` con chispa ⚡ y estado vacío sólido ilustrado con `empty-bills-pixel.jpg`.

### Motor de cálculo, transiciones e informes
- `src/lib/calculator.ts`: Motor puro de consumo (`kWh`), coste (`€`), stand-by, proyección a 30 días y formateadores `es-ES` (intacto).
- `src/context/SimulateTransitionContext.tsx`: Coordinador **View Transitions API** (`simulate-appliance-photo`, `700ms cubic-bezier(0.22, 1, 0.36, 1)`, `150ms` con `prefers-reduced-motion`) y fallback `motion/react`.
- `src/lib/familyReport.ts`: Generador HTML imprimible/descargable del *Resumen Familiar* (`© 2026 WattCHome`).

---

## 3. Capa de Firebase (Autenticación, Persistencia y Gestión de Cuenta)
- `src/lib/firebase.ts`: Inicialización singleton de Firebase App, `auth`, `googleProvider` y `db`.
- `src/context/AuthContext.tsx`: Correo/Contraseña, recuperación de contraseña, Google Sign-In con fallback `signInWithRedirect`, Modo Invitado, cambio de contraseña (`reauthenticateWithCredential` + `updatePassword`), borrado definitivo de cuenta y sincronización en `users/{uid}`.
- `src/lib/storage.ts`: Persistencia y borrado (`deleteUserHomeDocument`) de `HomeState`, aparatos personalizados y copia `.json`.
- `src/lib/bills.ts`: Suscripción en tiempo real (`subscribeUserBills`), CRUD y borrado completo (`deleteAllUserBills`) en `users/{uid}/facturas`.
