# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Gestor del hogar en España:** Familias o personas que reciben la factura mensual de la luz sin desglose por aparato y necesitan identificar qué electrodomésticos disparan el recibo, controlar el gasto fantasma en stand-by y evitar sobresaltos.
- **Administrador de pequeña oficina:** Responsables de pequeños espacios de trabajo que centralizan suministros (luz y agua), comparan periodos reales frente a estimaciones y ajustan hábitos o tarifas.
- **Usuario con conciencia ecológica:** Personas interesadas en medir y reducir su consumo eléctrico diario mediante cambios prácticos en el uso de sus dispositivos.

## Product Purpose
WattCHome calcula, desglosa y proyecta el consumo eléctrico (`kWh`) y coste (`€`) de los electrodomésticos habituales en hogares y pequeñas oficinas de España, permitiendo simular escenarios de ahorro («¿Y si...?») y contrastar la estimación con facturas reales de electricidad y agua, sin sensores físicos ni suscripciones. El éxito significa que cualquier persona entienda en segundos cuánto cuesta cada aparato al mes y al año y qué ajuste genera un ahorro real.

## Positioning
A diferencia de las comercializadoras eléctricas (que entregan recibos agregados a mes vencido sin desglose por dispositivo) y de los sistemas domóticos de pago (que exigen comprar e instalar enchufes inteligentes), WattCHome ofrece cálculo inmediato por aparato adaptado a hábitos y tarifas de España (`€/kWh`, ciclos semanales u horas diarias y stand-by), simulador libre sin registro previo (**Modo Invitado**) y contraste directo frente a facturas reales en la nube.

## Operating Context
- Uso habitual en escritorio doméstico y móvil (`390px` en mano junto al cuadro eléctrico o revisando el recibo de la luz).
- Referencia directa a la factura eléctrica española (tarifa fija 24 h o precio medio PVPC / tramos horarios, formato decimal con coma y símbolo `€` pospuesto: `0,15 €/kWh`, `2.000 W`, `24,50 €`).
- Entrega de un **Resumen Familiar** imprimible o exportable a PDF y copia de seguridad completa en `.json`.

## Capabilities and Constraints
- **Motor de cálculo puro (`src/lib/calculator.ts`):** Modos **Diario (1 día)**, **Semanal (7 días)** y **Mensual (30 días)** con detección automática de consumo acumulado frente a proyección según `fechaInicioRegistro`.
- **Autenticación y persistencia en la nube (`Firebase Auth` + `Cloud Firestore`):** Correo y contraseña, recuperación por correo, Google Sign-In (`prompt: "select_account"` + fallback `signInWithRedirect`), **Modo Invitado** con aviso contextual al guardar y sincronización en `users/{uid}` y subcolección `users/{uid}/facturas`.
- **5 vistas clave:** Acceso (Login/Registro), Inicio (`/`), Catálogo de 30 electrodomésticos (`/catalogo`), Simulador multi-aparato (`/primera-prueba`) y Mi Hogar en 4 pestañas (`/mi-hogar`).
- **Restricción técnica:** Next.js 15 (App Router), React 19, TypeScript estricto, Tailwind CSS v4 y `motion/react`. Toda la lógica de cálculo, Firebase Auth y Firestore es innegociable e inmutable.

## Brand Commitments
- **Nombre obligatorio:** **WattCHome**, manteniendo siempre el juego cromático de **3 tonos diferenciados** entre `Watt`, la `C` central y `Home`.
- **Pieza icónica obligatoria:** La **bombilla pixel-art interactiva** (`InteractiveBulb`) en la pantalla de Login/Registro con encendido progresivo al escribir y animación de cortocircuito en errores de validación/autenticación.
- **Tono de voz:** Español neutro/España, claro, preciso, cotidiano y sin jerga técnica innecesaria ni exageraciones comerciales.
- **Autoría:** Proyecto creado por Mateo Ortuño (`mateoortuno11@gmail.com`).

## Evidence on Hand
- Catálogo curado de 30 electrodomésticos habituales en España con potencias reales, stand-by, horas recomendadas, consejos de ahorro y fotografías/respaldo SVG (`src/data/appliances.ts`).
- Motor de cálculo verificado y formateadores `es-ES` (`src/lib/calculator.ts`).
- Generador de informe familiar imprimible (`src/lib/familyReport.ts`).
- No fabricar testimonios, reseñas de clientes ni estadísticas comerciales inventadas; las lecturas de ejemplo en Portada y Login se etiquetan explícitamente como *Lectura de ejemplo* / *Ejemplo real*.

## Product Principles
1. **Desglose inmediato antes de pedir compromiso:** El usuario puede comprobar costes reales en Login, Portada, Catálogo y Simulador (incluido Modo Invitado) antes de crear cuenta.
2. **Transparencia entre estimación y dato real:** Diferenciar siempre el consumo acumulado de las proyecciones a 7/30 días y ofrecer contraste directo con la factura real.
3. **Cero fricción doméstica:** Hablar en usos semanales para aparatos por ciclo (lavadora, horno, lavavajillas) y en horas diarias para uso continuo.
4. **Ahorro accionable, no solo diagnóstico:** Acompañar cada dato de mayor consumo con un consejo concreto y un simulador *¿Y si...?* no destructivo.

## Accessibility & Inclusion
- Contraste mínimo WCAG AA (`>= 4,5:1` en texto normal y `>= 3:1` en texto grande y controles).
- Objetivos táctiles `>= 44px` en móvil (`390px`) y cero desbordamiento horizontal.
- Soporte real y deliberado de `prefers-reduced-motion` (`MotionConfig reducedMotion="user"` + alternativas por opacidad sin eliminar el feedback de estado).
- Navegación por teclado completa, `focus-visible` consistente y roles ARIA en pestañas, interruptores, listboxes y modales.
