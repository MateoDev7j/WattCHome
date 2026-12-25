# ARQUITECTURA DE WATTCHOME

## Configuración base, fondo global e identidad de marca (Tarea 1.1)
- `package.json`: Dependencias de Next.js (App Router), React, TypeScript, Tailwind CSS v4, Firebase (`firebase`), Motion (`motion`) y GSAP (`gsap`, `@gsap/react`).
- `next.config.ts`: Configuración base de Next.js con `reactStrictMode` y `images.remotePatterns` para Unsplash (`images.unsplash.com`, `plus.unsplash.com`).
- `postcss.config.mjs`: Integración de `@tailwindcss/postcss`.
- `tsconfig.json`: Configuración estricta de TypeScript con alias `@/*` hacia `src/*`.
- `src/app/globals.css`: Tokens de paleta oficial (`#FFFAF0`, `#0000CD`, `#ADD8E6`, `#FFD700`, `#FF2D20`, `#0A192F`), tipografía `Plus Jakarta Sans` y sombras suaves estilo Apple.
- `src/app/layout.tsx`: Layout raíz con fuente `Plus Jakarta Sans` (`next/font/google`), `<InteractiveBackground />`, `<AuthProvider>` y `<AppShell>`.
- `src/components/InteractiveBackground.tsx`: Fondo global en `<canvas>` fijo (`pointer-events-none`, `z-0`) con estética sutil de constelación/espacio profundo y partículas estelares interactivas (ratón y táctil) optimizadas a 60fps sin comprometer la legibilidad de las secciones claras.
- `src/components/BrandMark.tsx`: Logotipo tipográfico oficial **WattCHome** con la letra **C** central destacada en `#FF2D20`.
- `src/components/Header.tsx`: Cabecera minimalista *mobile-first* sobre fondo `#FFFAF0` con animación SVG de borde dorado (`stroke-dashoffset`, ~0.8s) y chispa dorada al 100 % en el logo, navegación de 4 vistas independientes con estado **superfocus** y botón discreto de **Cerrar sesión**.

## Catálogo de electrodomésticos e imágenes (Tarea 1.2)
- `src/data/appliances.ts`: Catálogo tipado con 30 electrodomésticos comunes en hogares de España (categoría, fotografía real de Unsplash verificada, `imageAlt`, vatios medios, stand-by, horas diarias recomendadas y consejo de ahorro).
- `src/components/AppliancePhoto.tsx`: Componente de fotografía de producto estilo Apple (`rounded-2xl`, fondo `#F5F5F7`, `object-cover`, micro-zoom suave) con fallback elegante a `ApplianceIcon` si falla la carga.
- `src/components/ApplianceIcon.tsx`: Sistema uniforme de 30 ilustraciones SVG vectoriales usadas como respaldo visual (*fallback*).

## Arquitectura de 4 Vistas Independientes (Tarea 1.3 + Reestructuración)
- **Vista 1 · Inicio (`/`)**:
  - `src/app/page.tsx`: Layout asimétrico que integra `<HeroInteractive />`, `<UsefulProfilesAside />` y `<WhySection />`.
  - `src/components/home/HeroInteractive.tsx`: Hero de estética espacio/galaxia con `<canvas>` a 60fps (estrellas, chispas doradas `#FFD700` y rayos pixelados al mover ratón o dedo), animaciones de entrada GSAP, conteo progresivo (*count-up*) en métricas clave (`30`, `0 €`, `100 %`) y efecto magnético sutil en el CTA dorado.
  - `src/components/home/UsefulProfilesAside.tsx`: Barra lateral fija (`sticky top-24`) **"¿A quién le es útil esto?"** cuyas 3 tarjetas ejecutan un parpadeo de encendido y calibración eléctrica con GSAP (`#FFD700` / `#0000CD`) al pasar el ratón o tocar en móvil, respetando `prefers-reduced-motion`.
  - `src/components/home/WhySection.tsx`: Sección **"¿Por qué hacemos esto?"** con entrada deslizante suave (`IntersectionObserver`) en contenedor oscuro de alto contraste (`#09090B`), explicando el problema, la solución **WattCHome** y los 3 niveles de obtención de datos.
- **Vista 2 · Catálogo (`/catalogo`)**:
  - `src/app/catalogo/page.tsx` y `src/components/catalog/CatalogView.tsx`: Buscador inteligente, filtros, ordenación, rejilla de 30 electrodomésticos con fotos reales, micro-zoom (`hover:scale-[1.03]`) y guardado directo en **Mi Hogar** sincronizado en Cloud Firestore.
- **Vista 3 · Haz tu primera prueba (`/primera-prueba`)**:
  - `src/app/primera-prueba/page.tsx` y `src/components/trial/FirstTrialView.tsx`: Simulador interactivo multi-aparato con tarifa sincronizada y botón para guardar todo el lote en **Mi Hogar** (Cloud Firestore).
- **Vista 4 · Perfil / Mi Hogar (`/mi-hogar`)**:
  - `src/app/mi-hogar/page.tsx` y `src/components/profile/MiHogarView.tsx`: Ficha de perfil y tarifa (`Vivienda familiar` / `Pequeña oficina`, precio €/kWh, fecha de inicio), botón de cierre de sesión, selector **Diario / Semanal / Mensual** con insignia de proyección (`#ADD8E6`), tarjetas de gasto/consumo + Top 3 consumidores, edición completa de electrodomésticos guardados (unidades, horas/minutos, días/semana, stand-by), alta de aparatos personalizados y exportación a `.json`.

## Motor de Cálculo, Firebase y Animaciones (Fases 2 y 2.5)
- `src/lib/firebase.ts`: Inicialización segura de Firebase para Next.js App Router (sin doble instancia en SSR), exportando `auth`, `googleProvider` y `db` (Firestore).
- `src/context/AuthContext.tsx`: Proveedor de sesión Firebase (Correo/Contraseña, registro, Google Sign-In y `logout`) y suscripción en tiempo real a `users/{uid}` en Cloud Firestore.
- `src/components/AppShell.tsx`: Envoltorio protegido con `AnimatePresence` (`motion/react`) que muestra exclusivamente `<AuthScreen />` si no hay sesión y realiza una transición fluida hacia el panel principal tras autenticar.
- `src/components/auth/AuthScreen.tsx`: Vista de Login y Registro coherente con **WattCHome**, validación de credenciales, errores en español y acceso con Google.
- `src/components/auth/InteractiveBulb.tsx`: Ilustración SVG interactiva con encendido progresivo dorado (`#FFD700`) al escribir, apagado suave en reposo y animación de cortocircuito (chispas SVG, parpadeo rápido, sacudida y destello `#FF2D20`) ante errores.
- `src/components/auth/PixelLightningMarquee.tsx`: Bandas superior e inferior con bucle infinito de rayos SVG pixel-art (`#FFD700` con borde `#000000`) en direcciones opuestas (`ltr` arriba y `rtl` abajo).
- `src/lib/calculator.ts`: Funciones puras en TypeScript para consumo (`kWh`), coste (`€`), stand-by, días de uso semanales, Top 3 consumidores y lógica de proyección inteligente según `fechaInicioRegistro` (<7 días semanal o <30 días mensual).
- `src/lib/storage.ts`: Capa de sincronización y mapeo hacia Cloud Firestore (`users/{uid}` con `nombre`, `tipoEspacio`, `tarifaKwh`, `fechaInicioRegistro` y `electrodomesticosGuardados`), creación de aparatos personalizados y exportación a `.json`.
