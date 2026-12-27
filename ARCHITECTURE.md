# ARQUITECTURA DE WATTCHOME

## 1. Sistema de Diseño y Paleta Final (`unslop`)
Rediseño integral basado en el carácter **exacto, sereno y doméstico** (inspirado en el contador eléctrico de casa y el recibo de la luz con luz natural):

- **Paleta cromática verificada (WCAG AA >= 4,5:1):**
  - **Superficies neutras cálidas:** Lienzo `#F7F6F2` (piedra caliza clara), tarjetas `#FFFFFF`, superficies inset/controles `#F0EEE8`, bordes *hairline* `rgba(20, 24, 31, 0.08)`.
  - **Visor de contador (superficie oscura puntual):** `#14181F` mate (Hero y KPI protagonista en Simulador y Mi Hogar, sin degradados galaxia ni blobs).
  - **Roles de texto:** Primario `#14181F`, secundario `#4E5563`, atenuado e iconos `#636A78`.
  - **Acento único de cromo:** Cobalto instrumento `#1D4ED8` (`hover: #1E40AF`) para CTA principal, selección activa, sliders y cifras destacadas.
  - **Identidad y semántica:** Bermellón de marca `#CE2C24` (`C` de **WattCHome**, errores y etiqueta real *Alto consumo*); ámbar filamento `#E08E0B` / `#B45309` (bombilla pixel-art, proyección 30 días, stand-by y marcas de escala); verde ahorro `#15803D` (*¿Y si...?*, desviaciones favorables y confirmaciones).
- **Logotipo obligatorio (`BrandMark` + `BrandGlyph`):** Conserva el nombre **WattCHome** en 3 tonos diferenciados (`Watt` `#14181F`, `C` `#CE2C24`, `Home` `#1D4ED8`; variante oscura `#F7F6F2` / `#EF4444` / `#93C5FD`) con glifo plano monocromo de casa-medidor sin auras ni chispas.
- **Tipografía y formato numérico:** `Instrument Sans` (`400`, `500`, `600`, *sentence case* en toda la interfaz, sin pesos `700`–`900`) combinada con `JetBrains Mono` (`400`, `500`, `tabular-nums`) para vatios, kWh, euros y fechas en formato español unificado (`0,15 €/kWh`, `2.000 W`, `24,50 €/mes`).
- **Iconografía:** Set único `lucide-react` (`16–18px`, trazo `1.5`, heredando color de rol), sin emojis ni SVGs heterogéneos.
- **Radios y movimiento:** Rejilla estricta de 4px, radios anidados (`rounded-2xl` en tarjetas/secciones, `rounded-xl` / `rounded-lg` en elementos internos y controles), curva única `cubic-bezier(0.22, 1, 0.36, 1)` y transición compartida nativa **View Transitions API** (`650ms`) de Catálogo a Simulador.

---

## 2. Estructura Actual de Archivos

### Configuración y sistema base
- `package.json`: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, `firebase`, `motion`, `lucide-react` y `gsap`.
- `next.config.ts`, `postcss.config.mjs`, `tsconfig.json`: Configuración de Next.js (dominios Unsplash), Tailwind v4 y alias `@/*` hacia `src/*`.
- `src/app/globals.css`: Tokens `@theme inline` del sistema `unslop`, sombras neutras (`--shadow-card`, `--shadow-float`), anillo de foco cobalto (`animate-cobalt-focus-ring`) y reglas nativas de **View Transitions API** (`simulate-to-trial` y `reduced-fade`).
- `src/app/layout.tsx`: Carga de `Instrument Sans` y `JetBrains Mono` (Google Fonts), lienzo `#F7F6F2`, `<AuthProvider>` y `<AppShell>`.
- `src/components/AppShell.tsx`: Envoltorio con `AnimatePresence` (`motion/react`) que gestiona la pantalla de comprobación de sesión, `<AuthScreen />` para visitantes sin sesión y el shell completo (`SimulateTransitionProvider`, `Header`, `main`, `Footer`, `GuestPromptModal`).
- `src/components/BrandMark.tsx`: Logotipo **WattCHome** en 3 tonos y glifo plano `<BrandGlyph />`.
- `src/components/Header.tsx`: Cabecera fija (`64px`), navegación desktop desde `lg:` (evitando saltos en tablet `768px`), enlaces cortos (`Inicio`, `Catálogo`, `Simulador`, `Mi Hogar`), accesos móviles compactos para `390px` sin desbordamiento y cierre/inicio de sesión contextual.
- `src/components/Footer.tsx`: Pie global minimalista (`© 2026 WattCHome`, Mateo Ortuño y enlace `mailto:`).

### Acceso protegido (Login / Registro)
- `src/components/auth/AuthScreen.tsx`: Pantalla partida sobre `#F7F6F2` sin blobs ni degradados: propuesta de valor + tarjeta real del *Horno eléctrico* (`9,00 €/mes`) + acceso **Modo Invitado** a la izquierda; formulario con tabs serenos, recuperación inline y Google Sign-In a la derecha.
- `src/components/auth/InteractiveBulb.tsx`: Bombilla **Pixel-Art** nítida (`crispEdges`) conservada como pieza icónica, con encendido ámbar progresivo al escribir y cortocircuito limpio al fallar, sin halo borroso `blur-2xl`.
- `src/components/auth/GuestPromptModal.tsx`: Modal accesible mostrado al intentar guardar datos en Modo Invitado.

### Las 4 vistas de la aplicación
- **Vista 1 · Inicio (`/`)**:
  - `src/app/page.tsx`: Composición vertical limpia con `HeroInteractive`, `UsefulProfilesAside` y `WhySection`.
  - `src/components/home/HeroInteractive.tsx`: Hero asimétrico 6+6 con titular sereno, 2 acciones claras y **visor interactivo de contador doméstico (`#14181F`)** con interruptor en vivo para simular el apagado de stand-by (`−4,20 €/mes` / `50,40 €/año`).
  - `src/components/home/UsefulProfilesAside.tsx`: Rejilla limpia de 3 columnas (*Gestor del hogar*, *Pequeña oficina*, *Conciencia ecológica*) con iconos `lucide-react`.
  - `src/components/home/WhySection.tsx`: Bloque claro en 3 pasos (`01 Descubre`, `02 Compara`, `03 Ahorra`) con entrada sutil `whileInView` única.
- **Vista 2 · Catálogo (`/catalogo`)**:
  - `src/app/catalogo/page.tsx` y `src/components/catalog/CatalogView.tsx`: Buscador, ordenación por coste, filtros de categoría y rejilla responsive de 30 electrodomésticos (`src/data/appliances.ts`), con un único badge de potencia (`W`) sobre la foto, categoría y *Alto consumo* separados en el cuerpo (cero solapes) y botones simétricos `Añadir` / `Simular` en una línea.
  - `src/components/AppliancePhoto.tsx` y `src/components/ApplianceIcon.tsx`: Fotografía de producto sobre `#F0EEE8` y respaldo vectorial SVG limpio armonizado con la nueva paleta (sin píldora *"Ilustración WattCHome"*).
- **Vista 3 · Simulador / Haz tu primera prueba (`/primera-prueba`)**:
  - `src/app/primera-prueba/page.tsx` y `src/components/trial/FirstTrialView.tsx`: Simulador multi-aparato con tarifa editable inline, packs rápidos en una fila, unidades por ciclos semanales o horas diarias, precios en `whitespace-nowrap`, visor lateral `#14181F`, barras de reparto y guardado anti-duplicados con alto contraste en estado deshabilitado.
- **Vista 4 · Perfil / Mi Hogar (`/mi-hogar`)**:
  - `src/app/mi-hogar/page.tsx` y `src/components/profile/MiHogarView.tsx`: Cabecera compacta + 4 pestañas (*Resumen y Simulador*, *Mis Aparatos*, *Facturas Luz y Agua*, *Perfil y Tarifa*), KPIs con visor de contador, Top 3 sin alertas falsas en vacío, editor de hábitos y dispositivos personalizados.
  - `src/components/profile/HomeAnalyticsCharts.tsx`: Jerarquía gráfica **8+4** — curva principal de proyección mensual acumulada a 30 días (2/3, ejes `JetBrains Mono`, inspector interactivo por día) junto a lista ordenada por categorías con barras finas sumando `100 %` exacto (1/3).
  - `src/components/profile/WhatIfSimulator.tsx`: Simulador interactivo *¿Y si...?* con sliders uniformes en cobalto y bloque de ahorro mensual/anual en verde `#15803D`.
  - `src/components/profile/BillsHistorySection.tsx`: Registro, edición, borrado y comparativa de facturas reales de Luz (`kWh`, `€`) y Agua (`m³`, `€`) con formato español uniforme.

### Motor de cálculo, transiciones e informes
- `src/lib/calculator.ts`: Motor puro de consumo (`kWh`), coste (`€`), stand-by, proyección inteligente y formateadores españoles unificados (`formatEuro`, `formatKwh`, `formatWatts`, `formatPricePerKwh`, `formatDecimalEs`).
- `src/context/SimulateTransitionContext.tsx`: Coordinador de **View Transitions** (`flushSync`, `650ms`) y fallback `motion/react`.
- `src/lib/familyReport.ts`: Generador HTML imprimible/descargable del *Resumen Familiar*, armonizado con la paleta y tipografía final.

---

## 3. Componentes Reemplazados / Retirados del Render Activo
Para eliminar ruido visual, fatiga cromática y animaciones superfluas, los siguientes elementos fueron sustituidos o desconectados del árbol activo:

- **Fondo de constelaciones (`src/components/InteractiveBackground.tsx`):** Retirado de `layout.tsx`; sustituido por lienzo plano `#F7F6F2`.
- **Galaxia y rayos en canvas (`src/components/home/GalaxySparksCanvas.tsx`):** Retirado de Hero y *WhySection*; sustituido por el **visor de contador doméstico interactivo** en `HeroInteractive.tsx` y la tarjeta clara de pasos `01`–`03` en `WhySection.tsx`.
- **Glitch eléctrico y chispas en perfiles:** Eliminados de `UsefulProfilesAside.tsx` (sustituidos por tarjetas limpias con `lucide-react`).
- **Contorno dorado animado + chispa 4-puntas en el logo:** Eliminados de `Header.tsx` (sustituidos por `BrandGlyph` + `BrandMark` planos).
- **Donut multicolor 6+6 en Mi Hogar:** Sustituido en `HomeAnalyticsCharts.tsx` por la jerarquía 8+4 (curva protagonista a 30 días + lista clasificada con barras finas), conservando la función exportada `buildCategoryDistribution` para `familyReport.ts`.
- **Componentes heredados ya sin uso previo:** `src/components/auth/PixelLightningMarquee.tsx` y `src/components/catalog/SunRaysEffect.tsx` permanecen desconectados del flujo activo.

---

## 4. Lógica de Firebase Mantenida Intacta (Sin Modificaciones)
Toda la capa de datos, autenticación y persistencia en la nube se conservó intacta:

- `src/lib/firebase.ts`: Inicialización singleton de Firebase App, `auth`, `googleProvider` (`prompt: "select_account"`) y `db` (Cloud Firestore).
- `src/context/AuthContext.tsx`: Autenticación con Correo/Contraseña (`loginWithEmail`, `registerWithEmail`), recuperación de contraseña (`sendPasswordResetEmail`), Google Sign-In con `signInWithPopup` + fallback automático a `signInWithRedirect`/`getRedirectResult`, Modo Invitado (`isGuest`, `openGuestPrompt`) y sincronización del perfil/aparatos en `users/{uid}`.
- `src/lib/storage.ts`: Lectura, escritura y mapeo de `HomeState` en Cloud Firestore (`users/{uid}`), creación de aparatos personalizados y descarga de copia de seguridad `.json`.
- `src/lib/bills.ts`: Suscripción en tiempo real (`subscribeUserBills`) y operaciones `saveUserBill` / `deleteUserBill` sobre la subcolección `users/{uid}/facturas`.
