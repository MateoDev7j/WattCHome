# PLAN MAESTRO: WATTHOME (ESTILO APPLE + DISEÑO PROPIO)

## Identidad Visual y Reglas UI
- **Tipografía:** `Plus Jakarta Sans` (estilo limpio tipo Apple SF Pro).
- **Paleta obligatoria:**
  - Fondo general: `#FFFAF0` (FloralWhite) y tarjetas en `#FFFFFF` con bordes suaves.
  - Color primario (confianza): `#0000CD` (MediumBlue).
  - Color secundario (categorías/badges): `#ADD8E6` (LightBlue) con texto azul oscuro.
  - Botones de acción principal (CTA): `#FFD700` (Gold) con texto oscuro `#0A192F` de alto contraste.
- **Estética:** Curvas generosas estilo Apple (`rounded-3xl` en secciones, `rounded-2xl` en tarjetas), sombras difusas suaves y micro-zoom (`transition-transform duration-300 hover:scale-[1.02]`) al pasar el ratón sobre los electrodomésticos.

## Arquitectura de Pantallas
1. **Header minimalista:** Logo a la izquierda, navegación limpia y acceso directo al **Perfil / Mi Hogar** a la izquierda/lateral.
2. **Hero + Buscador flotante (inspirado en diseño de referencia):** Banner superior redondeado con título claro, botón dorado **"Haz tu primera prueba"** y una barra de búsqueda rápida flotante debajo (Categoría + Nombre del aparato + Horas de uso + Botón buscar/añadir).
3. **Sección Tutorial ("Haz tu primera prueba"):** Guía visual paso a paso en 3 tarjetas curvas en la página principal para enganchar al usuario desde el primer segundo.
4. **Catálogo Visual ("Electrodomésticos populares"):** Rejilla de tarjetas limpias con ilustración SVG uniforme, vatios medios y micro-zoom al hacer hover.
5. **Perfil y Panel de Cálculo ("Mi Hogar"):** Datos básicos del perfil/tarifa del usuario, lista de electrodomésticos guardados y selector **Diario / Semanal / Mensual**. Si aún no se cumple el tiempo (ej. menos de 7 días o menos de 30 días), muestra el cálculo como **Proyección estimada según uso medio**.

## Fases de Ejecución
- [ ] **Tarea 1.1:** Inicializar Next.js + TypeScript + Tailwind CSS, configurar la paleta (`#FFFAF0`, `#0000CD`, `#ADD8E6`, `#FFD700`), tipografía `Plus Jakarta Sans` y el Header minimalista.
- [ ] **Tarea 1.2:** Crear `src/data/appliances.ts` con 30 electrodomésticos comunes, sus vatios medios, stand-by y componentes SVG limpios uniformes.
- [ ] **Tarea 1.3:** Construir la página principal: Hero curvo estilo referencia + barra de búsqueda flotante + sección tutorial **"Haz tu primera prueba"** + catálogo con micro-zoom.
- [ ] **Tarea 2.1:** Crear el motor de cálculo y proyección (`src/lib/calculator.ts`) con modos **Diario, Semanal y Mensual**, detectando automáticamente si es dato acumulado o proyección según la media de uso.
- [ ] **Tarea 2.2:** Construir el apartado de **Perfil y Mis Electrodomésticos Guardados** con guardado en `localStorage`, edición de hábitos de uso y creación de dispositivos personalizados.
