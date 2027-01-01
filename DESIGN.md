---
name: WattCHome
description: Cuadro Eléctrico & Libro Técnico Ibérico — sistema visual de precisión doméstica para calcular y reducir el consumo eléctrico.
colors:
  mineral-paper: "#EFF2EC"
  enamel-white: "#FCFDFB"
  panel-recess: "#E3E8DF"
  switchboard-obsidian: "#07142E"
  flame-ice: "#CFE6FF"
  lightning-gold: "#FDE047"
  ink-primary: "#0E1C16"
  ink-secondary: "#3F5249"
  ink-muted: "#5A6D64"
  circuit-teal: "#0B6E5B"
  circuit-teal-deep: "#085747"
  meter-emerald: "#14A36C"
  breaker-vermilion: "#C93B2B"
  grid-cobalt: "#1E56A0"
  copper-amber: "#C87A08"
  copper-amber-ink: "#9A5B04"
  phosphor-amber: "#F4B63D"
  efficiency-green: "#117A4B"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "3.375rem"
    fontWeight: 600
    lineHeight: 1.03
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, -apple-system, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Manrope, system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  mono:
    fontFamily: "Azeret Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.3
    fontFeature: "tnum"
  retro-mono:
    fontFamily: "JetBrains Mono, Azeret Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.2
    fontFeature: "tnum"
rounded:
  md: "8px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.circuit-teal}"
    textColor: "#FFFFFF"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.circuit-teal-deep}"
  button-secondary:
    backgroundColor: "{colors.enamel-white}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  meter-display:
    backgroundColor: "{colors.switchboard-obsidian}"
    textColor: "#F3F6F1"
    rounded: "{rounded.xl}"
    padding: "24px"
  surface-card:
    backgroundColor: "{colors.enamel-white}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.xl}"
    padding: "20px"
  tab-rail:
    backgroundColor: "{colors.panel-recess}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.xl}"
    padding: "4px"
---

# Design System: WattCHome

## Overview
**Creative North Star: "Cuadro Eléctrico & Libro Técnico Ibérico"**

WattCHome combina la claridad de un instrumento doméstico moderno (porcelana mineral `#EFF2EC`, esmalte `#FCFDFB` y carriles `#E3E8DF`) con una **identidad visual pixel-art propia** (`public/images/textures/`, `image-rendering: pixelated`) que erradica las cajas negras lisas y aporta carácter real: cielo azul con nubes pixeladas (`sky-pixel.png`) en el Hero principal, paneles de llamas azules (`blue-flames-pixel.png`) con velo zafiro calibrado en todas las tarjetas de telemetría destacadas, agua de piscina pixelada (`pool-water-pixel.png`) a pantalla completa en Login/Registro y flujo infinito de rayos pixelados (`lightning-pixel.png`) detrás de la bombilla interactiva.

**Key Characteristics:**
- Identidad **WattCHome** en 3 tonos diferenciados (`Watt` `#0E1C16` · `C` `#C93B2B` · `Home` `#1E56A0`, variante oscura `#F3F6F1` · `#FF6B5B` · `#7BB4FF`).
- Texturas pixel-art nítidas (`image-rendering: pixelated`) integradas con velos translúcidos (`backdrop-blur`) y contraste verificado WCAG AA/AAA (`#FFFFFF`, `#CFE6FF`, `#6EE7B7`, `#FDE047`).
- Bombilla pixel-art interactiva (`crispEdges`) centrada sobre un bucle infinito de `lightning-pixel.png` de izquierda a derecha, sin textos superiores (`REPOSO` / `0 W`), con encendido progresivo y cortocircuito en errores.
- Movimiento físico e interrumpible basado en *Animations on the Web* (Emil Kowalski): `layoutId` con resorte en pestañas y navegación, despliegue fluido `AnimatedHeight`, contadores `AnimatedNumber` y respeto total a `prefers-reduced-motion`.

## Colors
Paleta sobria de instrumento doméstico con acento único de operación en Verde Circuito y semántica eléctrica estricta.

### Primary
- **Circuit Teal** (`#0B6E5B`, hover `#085747`): Acento principal de operación (CTAs primarios, foco, controles activos, deslizadores a medida y cifras destacadas en fondo claro).
- **Meter Emerald** (`#14A36C` / `#34D399`): Telemetría activa y botones principales sobre el visor oscuro `#0B1A15`.

### Secondary
- **Breaker Vermilion** (`#C93B2B`): Letra `C` de **WattCHome**, alertas de *Alto consumo*, errores de formulario y estado de cortocircuito en la bombilla.
- **Grid Cobalt** (`#1E56A0`, oscuro `#7BB4FF`): Segmento `Home` del logotipo oficial y serie secundaria en gráficas de categorías.
- **Copper Amber** (`#C87A08`, tinta clara `#9A5B04`, fósforo oscuro `#F4B63D`): Filamento de la bombilla pixel-art, consumo en stand-by y curva de proyección a 30 días.
- **Efficiency Green** (`#117A4B`): Confirmaciones guardadas, desviaciones favorables frente a factura y ahorro en *¿Y si...?*.

### Neutral
- **Mineral Paper** (`#EFF2EC`): Lienzo global de toda la aplicación.
- **Enamel White** (`#FCFDFB`): Superficie de tarjetas, consolas y popovers.
- **Panel Recess** (`#E3E8DF`): Carriles de pestañas, botones secundarios y fondos de placas vectoriales.
- **Switchboard / Blue Flames Panel (`.flames-panel`, base `#07142E`):** Textura pixel-art `blue-flames-pixel.png` con velo zafiro translúcido, borde `#7DD3FC/28` y texto `#FFFFFF` / `#CFE6FF` / `#6EE7B7` / `#FDE047` para lectura de Inicio, tarjeta de Login, Simulador, barra móvil flotante, Mi Hogar y banda de cierre.
- **Sky Hero & Pool Backdrop (`.sky-hero-bg` / `.pool-water-bg`):** `sky-pixel.png` a sangre en Inicio con contenedor translúcido `#F8FBFF/84` y `pool-water-pixel.png` en mosaico continuo (`368px auto`) para Login/Registro.
- **Ink Primary / Secondary / Muted** (`#0E1C16` / `#3F5249` / `#5A6D64`): Jerarquía tipográfica con contraste `>= 4,6:1` sobre lienzo y superficie.

### Named Rules
**The Three-Tone Wordmark Rule.** El logotipo **WattCHome** siempre conserva 3 tonos diferenciados (`Watt` `#0E1C16` · `C` `#C93B2B` · `Home` `#1E56A0` en claro; `#F3F6F1` · `#FF6B5B` · `#7BB4FF` en oscuro), acompañado del glifo plano `<BrandGlyph />`.
**The Single-Accent Chrome Rule.** Solo Circuit Teal (`#0B6E5B`) opera como color interactivo primario; bermellón, ámbar y verde ahorro se reservan exclusivamente para significado semántico real.

## Typography
**Display:** `Bricolage Grotesque` (`500`, `600`, `700`) para titulares y nombres de aparato con carácter técnico europeo. **Body:** `Manrope` (`400`, `500`, `600`, `700`) para lectura ágil y densidad UI. **Mono:** `Azeret Mono` (`400`, `500`, `600`, `tabular-nums`) para `W`, `kWh`, `€` y fechas en formato español (`0,15 €/kWh`, `2.000 W`, `24,50 €`).

### Hierarchy
- **Display** (`600`, `38px–54px`, `1.03`, `-0.035em`): Titular principal de Portada y Login.
- **Headline** (`600`, `24px–36px`, `1.1`, `-0.025em`): Cabeceras de vista (`Catálogo`, `Simulador`, `Mi Hogar`).
- **Title** (`600`, `17px–20px`, `1.25`, `-0.02em`): Secciones internas y nombres de electrodoméstico.
- **Body** (`400–500`, `14px–16px`, `1.6`, `65–75ch`): Párrafos, descripciones y consejos de ahorro.
- **Mono Telemetry** (`500–600`, `11px–40px`, `tabular-nums`): Lecturas de contador, tablas de facturas y precios.

## Layout
Contenedor máximo `1152px` (`max-w-6xl`), rejilla base de 4px y 12 columnas en escritorio (`lg:1024px`). En móvil (`390px`), cero desbordamiento horizontal, objetivos táctiles `>= 44px`, filtros de categoría en carril horizontal deslizable y barra inferior flotante en vivo en el Simulador. Las cabeceras de vista viven directamente sobre `#EFF2EC` delimitadas por líneas *hairline* (`rgba(14, 28, 22, 0.12)`), eliminando envoltorios redundantes.

## Elevation & Depth
Elevación sobria basada en contraste tonal, líneas *hairline* de `1px` y tres sombras arquitectónicas calibradas con desplazamiento real (sin halos neón ni desenfoques decorativos):
- **Card (`--shadow-card`):** `0 1px 2px rgba(11, 26, 21, 0.05), 0 6px 16px -8px rgba(11, 26, 21, 0.06)`
- **Float (`--shadow-float`):** `0 12px 32px -8px rgba(11, 26, 21, 0.12), 0 2px 6px rgba(11, 26, 21, 0.05)`
- **Meter (`--shadow-meter`):** `0 18px 40px -14px rgba(11, 26, 21, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.06)`

**The Zero-Nested-Cards Rule.** Nunca encapsular tarjetas dentro de otras tarjetas con bordes y rellenos repetidos; usar divisores `1px` (`divide-y` / `divide-x`) para agrupar controles internos.

## Shapes
Radios anidados coherentes: `rounded-2xl` (`16px`) en tarjetas principales, visores de contador, modales y carriles de pestañas; `rounded-xl` (`12px`) en botones primarios, inputs y menús desplegables; `rounded-lg` (`8px`) en indicadores `layoutId` internos y chips compactos; `rounded-full` en interruptores táctiles y barras de progreso.

## Components
- **Buttons (`press-tactile`):** `44px` de altura base, `rounded-xl`, compresión táctil `scale(0.97)` a `120ms` (`--ease-out-quint`). Primario `#0B6E5B` / hover `#085747`; secundario `#FCFDFB` con borde `#0E1C16/16`.
- **Shared-Layout Tabs (`LayoutGroup` + `layoutId`):** Carril `#E3E8DF` con píldora `#FCFDFB` (o `#0B1A15` en filtros de Catálogo) conducida por `SPRING_SNAPPY` (`stiffness: 420, damping: 34`).
- **CustomSelect (`src/components/ui/CustomSelect.tsx`):** Desplegable accesible de `44px` con chevron giratorio y popover animado (`200ms` entrada / `130ms` salida), reemplazando `<select>` nativos inconsistentes.
- **TactileSwitch (`src/components/motion/MotionPrimitives.tsx`):** Interruptor `role="switch"` con zona táctil `>= 44px` y deslizador con física `layout` de resorte.
- **Custom Range Slider (`.watt-range`):** Carril `#D5DDD2` de `6px` con tirador circular `#0B6E5B` de `18px` bordeado en `#FCFDFB`.
- **Signature · InteractiveBulb Bay:** Caja cielo claro (`#EAF3FF → #E2EEFC`) sin indicadores de texto superiores, con cinta infinita de `lightning-pixel.png` desplazándose suavemente de izquierda a derecha detrás de la bombilla pixel-art (`crispEdges`) con sus 5 rayos encendibles y cortocircuito.
- **Signature · Blue Flames Telemetry Panel (`.flames-panel`):** Textura pixel-art `blue-flames-pixel.png` en mosaico limpio con velo zafiro, cifras `AnimatedNumber` en `Azeret Mono` y reparto en píldoras/tarjetas de datos sin barras de carga genéricas.

## Do's and Don'ts

### Do:
- **Do** mantener `<MotionConfig reducedMotion="user">` en raíz y usar las curvas de `src/lib/motion.ts` (`EASE_OUT_QUINT`, `EASE_EXIT`, `SPRING_SNAPPY`), garantizando siempre salidas ~25 % más rápidas que las entradas.
- **Do** mantener todo contenido visible por defecto (nunca ocultar secciones enteras en `opacity: 0` esperando un disparo de scroll).
- **Do** aplicar movimiento hover solo al hijo interno (ej. `group-hover:scale-[1.03]` en imágenes), dejando estable el área interactiva.
- **Do** formatear cada cifra energética en `es-ES` con `Azeret Mono` y `tabular-nums`.

### Don't:
- **Don't** usar tarjetas anidadas, rejillas genéricas de 3 cajas con icono+título+texto ni bloques numerados decorativos `01 / 02 / 03`.
- **Don't** usar `<select>` o `<input type="range">` sin estilizado a medida en las vistas principales.
- **Don't** alterar los 3 tonos oficiales de **WattCHome** ni sustituir la bombilla pixel-art del acceso.
