# ARQUITECTURA DE WATTCHOME

## Configuración base, fondo global e identidad de marca (Tarea 1.1 + Bloque 1)
- `package.json`: Dependencias de Next.js (App Router), React, TypeScript, Tailwind CSS v4, Firebase (`firebase`), Motion (`motion`) y GSAP (`gsap`, `@gsap/react`).
- `next.config.ts`: Configuración base de Next.js con `reactStrictMode` y `images.remotePatterns` para Unsplash (`images.unsplash.com`, `plus.unsplash.com`).
- `postcss.config.mjs`: Integración de `@tailwindcss/postcss`.
- `tsconfig.json`: Configuración estricta de TypeScript con alias `@/*` hacia `src/*`.
- `src/app/globals.css`: Tokens de paleta oficial (`#FFFAF0`, `#0000CD`, `#ADD8E6`, `#FFD700`, `#FF2D20`, `#0A192F`), tipografía `Plus Jakarta Sans`, sombras Apple, `@keyframes` GPU para carriles infinitos/rayos pixel-art y reglas nativas de **View Transitions API** (`simulate-bubble` y onda circular `clip-path`, respetando `prefers-reduced-motion`).
- `src/app/layout.tsx`: Layout raíz con fuente `Plus Jakarta Sans` (Google Fonts `<link>` con `preconnect`), `<InteractiveBackground />`, `<AuthProvider>` y `<AppShell>`.
- `src/components/InteractiveBackground.tsx`: Fondo global en `<canvas>` fijo (`pointer-events-none`, `z-0`) con estética sutil de constelación/espacio profundo y partículas estelares interactivas (ratón y táctil) optimizadas a 60fps sin comprometer la legibilidad de las secciones claras.
- `src/components/BrandMark.tsx`: Logotipo tipográfico oficial **WattCHome** con la letra **C** central destacada en `#FF2D20`.
- `src/components/Header.tsx`: Cabecera minimalista *mobile-first* sobre fondo `#FFFAF0` con animación SVG de borde dorado (`stroke-dashoffset`, ~0.8s) y chispa dorada al 100 % en el logo, navegación de 4 vistas independientes con estado **superfocus**, destino dinámico `view-transition-name: simulate-bubble` en **"Haz tu primera prueba"** y botón discreto de **Cerrar sesión**.
- `src/components/Footer.tsx`: Pie de página global presente en todas las vistas (`© 2025 WattCHome`, autor Mateo Ortuño y enlace directo `mailto:mateoortuno11@gmail.com`).

## Catálogo de electrodomésticos e imágenes (Tarea 1.2 + Bloque 1)
- `src/data/appliances.ts`: Catálogo tipado con 30 electrodomésticos comunes en hogares de España (categoría, fotografía real de Unsplash verificada, `imageAlt`, vatios medios, stand-by, horas diarias recomendadas y consejo de ahorro).
- `src/components/AppliancePhoto.tsx`: Componente de fotografía de producto estilo Apple (`rounded-2xl`, fondo `#F5F5F7`, `object-cover`, micro-zoom suave) con fallback elegante a `ApplianceIcon` si falla la carga.
- `src/components/ApplianceIcon.tsx`: Sistema uniforme de 30 ilustraciones SVG vectoriales usadas como respaldo visual (*fallback*).

## Arquitectura de 4 Vistas Independientes (Tareas 1.3–3 + Bloque 1)
- **Vista 1 · Inicio (`/`)**:
  - `src/app/page.tsx`: Layout asimétrico que integra `<HeroInteractive />`, `<UsefulProfilesAside />` y `<WhySection />`.
  - `src/components/home/GalaxySparksCanvas.tsx`: `<canvas>` compartido de alta resolución (`devicePixelRatio`, 60fps) con estrellas galaxia y rayos rectos/afilados dorados (`#FFD700`) con contorno oscuro sutil siguiendo ratón o dedo.
  - `src/components/home/HeroInteractive.tsx`: Hero galaxia con `<GalaxySparksCanvas />`, animaciones de entrada GSAP, conteo progresivo (*count-up*) en métricas clave (`30`, `0 €`, `100 %`) y efecto magnético sutil en el CTA dorado.
  - `src/components/home/UsefulProfilesAside.tsx`: Barra lateral fija (`sticky top-24`) **"¿A quién le es útil esto?"** cuyas 3 tarjetas ejecutan un efecto Glitch eléctrico corto con sombra negra pixelada, destello amarillo `#FFD700` y chispas en el borde al hacer hover o tap.
  - `src/components/home/WhySection.tsx`: Sección **"¿Por qué hacemos esto?"** con la misma estética galaxia y `<GalaxySparksCanvas />` del Hero, manteniendo su animación de entrada suave (`IntersectionObserver`).
- **Vista 2 · Catálogo (`/catalogo`)**:
  - `src/app/catalogo/page.tsx` y `src/components/catalog/CatalogView.tsx`: Buscador inteligente, filtros, ordenación y **4 carriles horizontales infinitos** (*Cocina*, *Climatización y agua*, *Lavado y limpieza*, *Ocio, tecnología e iluminación*) con pausa suave en hover/tap, máxima prioridad visual (`z-30`, escala y brillo solar) en la tarjeta enfocada, botón **"Simular"** conectado a **View Transitions** y guardado en Cloud Firestore.
  - `src/components/catalog/SunRaysEffect.tsx`: Efecto SVG + `motion/react` de **rayos del sol radiales** rectos y desuniformes (dorado `#FFD700` y ámbar cálido con borde sutil) que emergen desde detrás del perímetro de la tarjeta enfocada.
- **Vista 3 · Haz tu primera prueba (`/primera-prueba`)**:
  - `src/app/primera-prueba/page.tsx` y `src/components/trial/FirstTrialView.tsx`: Simulador interactivo multi-aparato con revelación en onda circular expansiva (`clip-path: circle(...)`), resaltado del aparato precargado, desplegable de autocompletado elevado (`z-50`) sin solapamiento sobre el Paso 2 y guardado de lote en Cloud Firestore.
- **Vista 4 · Perfil / Mi Hogar (`/mi-hogar`)**:
  - `src/app/mi-hogar/page.tsx` y `src/components/profile/MiHogarView.tsx`: Ficha de perfil y tarifa sincronizada en Firestore, accesos rápidos, botón **"Descargar Resumen Familiar"**, botón de cierre de sesión, selector **Diario / Semanal / Mensual**, gráficas visuales, simulador "¿Y si...?", historial de facturas y edición completa de electrodomésticos guardados.
  - `src/components/profile/HomeAnalyticsCharts.tsx`: Gráficas SVG interactivas de distribución por categorías (*Cocina*, *Climatización*, *Lavado*, *Entretenimiento* y *Stand-by*) y curva de proyección mensual (gasto acumulado actual vs. 30 días).
  - `src/components/profile/WhatIfSimulator.tsx`: Simulador interactivo **"¿Y si...?"** con sliders para reducir horas diarias o apagar el stand-by, calculando ahorro mensual y anual en tiempo real sin alterar datos reales.
  - `src/components/profile/BillsHistorySection.tsx`: Historial mensual de facturas reales de **Electricidad (kWh, €)** y **Agua (m³, €)** sincronizado con `users/{uid}/facturas` y comparativa automática frente a la estimación de electrodomésticos.

## Autenticación, Motor de Cálculo, Firestore e Informes (Fases 2, 2.5 y 3)
- `src/lib/firebase.ts`: Inicialización segura de Firebase para Next.js App Router (sin doble instancia en SSR), exportando `auth`, `googleProvider` (con `prompt: "select_account"`) y `db` (Firestore).
- `src/context/AuthContext.tsx`: Proveedor de sesión Firebase (Correo/Contraseña, registro, Google Sign-In con llamada síncrona directa a `signInWithPopup`, diagnóstico detallado por código `err.code` en español y `logout`) y suscripción/creación automática de `users/{uid}` en Cloud Firestore.
- `src/context/SimulateTransitionContext.tsx`: Coordinador de **View Transitions (`document.startViewTransition`)** con actualización síncrona mediante `flushSync` (evitando bloqueos y `TimeoutError` en React 19/Next.js), gestión segura de `.ready`/`.finished` y fallback en `motion/react` para la burbuja dorada **"Simular" → "Haz tu primera prueba"** y onda circular expansiva (`clip-path`).
- `src/components/AppShell.tsx`: Envoltorio protegido con `AnimatePresence` (`motion/react`) que muestra exclusivamente `<AuthScreen />` si no hay sesión y envuelve la app autenticada con `<SimulateTransitionProvider>`, `Header`, contenido y `Footer`.
- `src/components/auth/AuthScreen.tsx`: Vista de Login y Registro sobre fondo completo de 17 filas alternas de rayos pixel-art, con tarjeta limpia `backdrop-blur-md`, visualización del código exacto de error Firebase (`err.code`), reintento limpio si el popup es bloqueado y acceso directo con Google.
- `src/components/auth/InteractiveBulb.tsx`: Bombilla **Pixel-Art** nítida (`shape-rendering="crispEdges"`) con contorno negro grueso, rosca gris pixelada, cristal amarillo con sombreado naranja derecho, 5 rayos superiores progresivos al escribir y animación de cortocircuito pixelada en errores.
- `src/components/auth/PixelLightningMarquee.tsx`: Rayo pixel-art recto/afilado (`SharpPixelBoltIcon`) y fondo completo de 17 filas horizontales alternas en bucle infinito (`PixelLightningBackdrop`).
- `src/lib/calculator.ts`: Funciones puras en TypeScript para consumo (`kWh`), coste (`€`), stand-by, días de uso semanales, Top 3 consumidores y lógica de proyección inteligente según `fechaInicioRegistro`.
- `src/lib/storage.ts`: Capa de sincronización y mapeo hacia Cloud Firestore (`users/{uid}`), creación de aparatos personalizados y exportación a `.json`.
- `src/lib/bills.ts`: Suscripción en tiempo real y operaciones CRUD en Cloud Firestore para `users/{uid}/facturas` (luz y agua).
- `src/lib/familyReport.ts`: Generador del documento imprimible/descargable **"Resumen Familiar"** con desglose completo de consumo, categorías, electrodomésticos, facturas reales y consejos de ahorro.
