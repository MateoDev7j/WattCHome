# PLAN MAESTRO: WATTCHOME (ESTILO APPLE + DISEÑO PROPIO)

## Identidad Visual y Reglas UI
- **Tipografía:** `Plus Jakarta Sans` (estilo limpio tipo Apple SF Pro).
- **Paleta obligatoria:**
  - Fondo general: `#FFFAF0` (FloralWhite) y tarjetas en `#FFFFFF` con bordes suaves.
  - Color primario (confianza): `#0000CD` (MediumBlue).
  - Color secundario (categorías/badges): `#ADD8E6` (LightBlue) con texto azul oscuro.
  - Botones de acción principal (CTA): `#FFD700` (Gold) con texto oscuro `#0A192F` de alto contraste.
  - Acento marca `C` / alertas: `#FF2D20`.
- **Estética:** Curvas generosas estilo Apple (`rounded-3xl` en secciones, `rounded-2xl` en tarjetas), sombras difusas suaves, estética espacio/galaxia en secciones destacadas, acentos retro pixel-art y diseño 100 % *mobile-first*.

## Arquitectura de Pantallas (4 Vistas Independientes + Acceso Protegido)
0. **Acceso Protegido (`/`, sin sesión):** Pantalla de Login / Registro con `AnimatePresence`, bombilla pixel-art interactiva y fondo completo de 17 filas infinitas de rayos pixel-art.
1. **Header minimalista + Footer global + Fondo interactivo:** Logo **WattCHome** (`C` en `#FF2D20`), navegación de 4 vistas con estado **superfocus**, cierre de sesión y Footer global en toda la app.
2. **Vista 1 · Inicio (`/`):** Hero galaxia interactivo (rayos nítidos a 60fps, contadores y CTA magnético GSAP) + barra lateral fija **"¿A quién le es útil esto?"** (efecto glitch eléctrico amarillo) + sección inferior galaxia **"¿Por qué hacemos esto?"**.
3. **Vista 2 · Catálogo (`/catalogo`):** Buscador inteligente y **4 carriles horizontales infinitos** por categoría con pausa suave al interactuar y chispas eléctricas en zigzag rodeando la tarjeta.
4. **Vista 3 · Haz tu primera prueba (`/primera-prueba`):** Simulador interactivo multi-aparato con autocompletado elevado (`z-50`), cálculo instantáneo y guardado en Firestore.
5. **Vista 4 · Perfil / Mi Hogar (`/mi-hogar`):** Perfil y tarifa sincronizados en Cloud Firestore (`users/{uid}`), cálculo Diario/Semanal/Mensual con proyección inteligente, gráficas visuales, simulador "¿Y si...?", historial real de facturas de luz/agua (`users/{uid}/facturas`) e informe descargable/imprimible.

## Fases de Ejecución
- [x] **Tarea 1.1:** Inicializar Next.js + TypeScript + Tailwind CSS, configurar la paleta (`#FFFAF0`, `#0000CD`, `#ADD8E6`, `#FFD700`), tipografía `Plus Jakarta Sans` y el Header minimalista.
- [x] **Tarea 1.2:** Crear `src/data/appliances.ts` con 30 electrodomésticos comunes, sus vatios medios, stand-by y componentes SVG/fotografía limpios uniformes.
- [x] **Tarea 1.3:** Construir la página principal: Hero curvo estilo Apple + barra lateral fija + sección **"¿Por qué hacemos esto?"**, catálogo visual y simulador **"Haz tu primera prueba"**.
- [x] **Tarea 2.1:** Crear el motor de cálculo y proyección (`src/lib/calculator.ts`) con modos **Diario, Semanal y Mensual**, detectando automáticamente si es dato acumulado o proyección según la media de uso.
- [x] **Tarea 2.2:** Construir el apartado de **Perfil y Mis Electrodomésticos Guardados**, edición de hábitos de uso y creación de dispositivos personalizados.
- [x] **Fase 2.5:** Configurar Firebase Auth (Correo/Contraseña y Google) + migración a Cloud Firestore (`users/{uid}`), flujo protegido con `AnimatePresence` (`motion/react`), pantalla de Login/Registro y efectos GSAP en Inicio.
- [x] **Bloque 1 (Refinamiento Visual, Pixel-Art y Corrección de Bugs):**
  - [x] Bombilla pixel-art nítida (`crispEdges`) + rayos pixel-art rectos/afilados en fondo completo de 17 filas alternas en Login/Registro.
  - [x] Canvas galaxia de alta nitidez (`devicePixelRatio`) compartido entre Hero y sección **"¿Por qué hacemos esto?"**.
  - [x] Tarjetas **"¿A quién le es útil esto?"** con efecto Glitch eléctrico corto + destello amarillo `#FFD700`.
  - [x] Corrección de superposición (`z-50`) en autocompletado de **"Haz tu primera prueba"**.
  - [x] Catálogo en **4 carriles horizontales infinitos** con pausa en hover/tap y chispas en zigzag alrededor de la tarjeta (`motion/react`).
  - [x] Footer global en todas las vistas (`© 2025 WattCHome`, Mateo Ortuño, contacto `mailto:`).
- [x] **Fase 3 (Analítica Visual, Simulador "¿Y si...?" y Facturas Reales en Firestore):**
  - [x] Gráficas interactivas en **Mi Hogar**: distribución por categorías (*Cocina*, *Climatización*, *Lavado*, *Entretenimiento* y *Stand-by*) y curva de proyección mensual (acumulado vs. 30 días).
  - [x] Simulador interactivo **"¿Y si...?"** con sliders para reducir horas diarias o eliminar stand-by y ver ahorro mensual/anual en vivo sin alterar datos reales.
  - [x] Historial real de facturas de **Electricidad (kWh, €)** y **Agua (m³, €)** en Firestore (`users/{uid}/facturas`) con comparativa frente a la estimación del hogar.
  - [x] Botón **"Descargar Resumen Familiar"** con documento limpio imprimible/descargable del desglose del hogar y consejos de ahorro.
