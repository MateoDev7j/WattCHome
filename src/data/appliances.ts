export type ApplianceCategory =
  | "cocina"
  | "lavado"
  | "climatizacion"
  | "tecnologia"
  | "iluminacion";

export type ApplianceIconId =
  | "frigorifico"
  | "congelador"
  | "vitroceramica"
  | "induccion"
  | "horno"
  | "microondas"
  | "lavavajillas"
  | "freidora-aire"
  | "cafetera"
  | "tostadora"
  | "campana-extractora"
  | "robot-cocina"
  | "lavadora"
  | "secadora"
  | "plancha"
  | "aspiradora"
  | "robot-aspirador"
  | "aire-acondicionado"
  | "calefactor"
  | "radiador-aceite"
  | "termo-electrico"
  | "ventilador"
  | "deshumidificador"
  | "television"
  | "ordenador-sobremesa"
  | "portatil"
  | "consola"
  | "router-wifi"
  | "iluminacion-led"
  | "secador-pelo";

export interface Appliance {
  id: ApplianceIconId;
  name: string;
  category: ApplianceCategory;
  categoryLabel: string;
  /** Fotografía real de producto en alta calidad (Unsplash). */
  imageUrl: string;
  /** Texto alternativo descriptivo para accesibilidad. */
  imageAlt: string;
  /** Potencia media real de consumo activo en vatios (W). */
  avgWatts: number;
  /** Consumo en modo espera (stand-by) en vatios (W). */
  standbyWatts: number;
  /** Horas de uso diario recomendadas o habituales en hogares de España. */
  recommendedDailyHours: number;
  /** Consejo práctico de ahorro adaptado a hábitos y tarifas en España. */
  savingTip: string;
}

export const APPLIANCE_CATEGORIES: ReadonlyArray<{
  id: ApplianceCategory;
  label: string;
}> = [
  { id: "cocina", label: "Cocina" },
  { id: "lavado", label: "Lavado y limpieza" },
  { id: "climatizacion", label: "Climatización y agua" },
  { id: "tecnologia", label: "Ocio y tecnología" },
  { id: "iluminacion", label: "Iluminación y cuidado" },
];

export const APPLIANCES: ReadonlyArray<Appliance> = [
  // --- COCINA (12) ---
  {
    id: "frigorifico",
    name: "Frigorífico combi",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1721613877687-c9099b698faa?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Frigorífico combi moderno de acero inoxidable en cocina",
    avgWatts: 55,
    standbyWatts: 0,
    recommendedDailyHours: 24,
    savingTip:
      "Ajústalo a 4 °C en nevera y -18 °C en congelador; cada grado menos aumenta el consumo un 5 %.",
  },
  {
    id: "congelador",
    name: "Congelador vertical",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1721563927724-74b1a0ddef33?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Congelador vertical blanco doméstico",
    avgWatts: 45,
    standbyWatts: 0,
    recommendedDailyHours: 24,
    savingTip:
      "Descongela antes de que la escarcha supere 3 mm y deja enfriar los alimentos antes de guardarlos.",
  },
  {
    id: "vitroceramica",
    name: "Placa vitrocerámica",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1762346224725-3ed7a11e58db?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Placa vitrocerámica eléctrica encendida",
    avgWatts: 1800,
    standbyWatts: 1,
    recommendedDailyHours: 0.75,
    savingTip:
      "Apaga el fuego 5 minutos antes de terminar para aprovechar el calor residual y cocina siempre con tapa.",
  },
  {
    id: "induccion",
    name: "Placa de inducción",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1578845425669-b6562f83b11e?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Placa de inducción moderna en encimera de cocina",
    avgWatts: 1500,
    standbyWatts: 1,
    recommendedDailyHours: 0.6,
    savingTip:
      "Usa recipientes con base del mismo diámetro que la zona de cocción y tapa las ollas para ahorrar hasta un 25 %.",
  },
  {
    id: "horno",
    name: "Horno eléctrico",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1722942627289-483395ba37a2?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Horno eléctrico encastrable moderno",
    avgWatts: 2000,
    standbyWatts: 1.5,
    recommendedDailyHours: 0.5,
    savingTip:
      "Evita abrir la puerta durante el horneado (pierde hasta un 20 % del calor) y apágalo 10 minutos antes.",
  },
  {
    id: "microondas",
    name: "Microondas",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1711077360834-6dedd995fd41?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Horno microondas moderno en cocina doméstica",
    avgWatts: 900,
    standbyWatts: 2,
    recommendedDailyHours: 0.25,
    savingTip:
      "Calentar raciones en microondas consume hasta un 70 % menos que hacerlo en horno convencional.",
  },
  {
    id: "lavavajillas",
    name: "Lavavajillas",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1556185781-a47769abb7ee?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Lavavajillas moderno integrado en cocina",
    avgWatts: 1200,
    standbyWatts: 1,
    recommendedDailyHours: 1,
    savingTip:
      "Activa el programa ECO a carga completa y prográmalo en horas valle si tienes tarifa con discriminación horaria.",
  },
  {
    id: "freidora-aire",
    name: "Freidora de aire",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://plus.unsplash.com/premium_photo-1672192166833-c8ae84e5e127?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Freidora de aire moderna sobre encimera de cocina",
    avgWatts: 1400,
    standbyWatts: 0.5,
    recommendedDailyHours: 0.4,
    savingTip:
      "Sustituye al horno en raciones medianas sin necesidad de precalentar y reduce el tiempo de cocción a la mitad.",
  },
  {
    id: "cafetera",
    name: "Cafetera exprés",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1461988091159-192b6df7054f?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Cafetera exprés de diseño moderno",
    avgWatts: 1200,
    standbyWatts: 1,
    recommendedDailyHours: 0.15,
    savingTip:
      "Apágala tras preparar el café y descalcifícala periódicamente para mantener la eficiencia de la resistencia.",
  },
  {
    id: "tostadora",
    name: "Tostadora",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1686644823126-7ed947386b77?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Tostadora eléctrica moderna en encimera",
    avgWatts: 850,
    standbyWatts: 0,
    recommendedDailyHours: 0.15,
    savingTip:
      "Ajusta el nivel de tostado al mínimo necesario y desenchúfala si dispone de pantalla o piloto luminoso.",
  },
  {
    id: "campana-extractora",
    name: "Campana extractora",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Campana extractora de acero inoxidable en cocina luminosa",
    avgWatts: 120,
    standbyWatts: 0.5,
    recommendedDailyHours: 0.75,
    savingTip:
      "Limpia los filtros antigrasa cada mes para no forzar el motor y utiliza la velocidad mínima al inicio.",
  },
  {
    id: "robot-cocina",
    name: "Robot de cocina",
    category: "cocina",
    categoryLabel: "Cocina",
    imageUrl:
      "https://images.unsplash.com/photo-1577495917765-9497a0de7caa?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Robot de cocina multifunción sobre encimera",
    avgWatts: 1000,
    standbyWatts: 1.5,
    recommendedDailyHours: 0.4,
    savingTip:
      "Aprovecha la cocción por niveles al vapor para preparar dos platos a la vez con la misma energía.",
  },

  // --- LAVADO Y LIMPIEZA (5) ---
  {
    id: "lavadora",
    name: "Lavadora",
    category: "lavado",
    categoryLabel: "Lavado y limpieza",
    imageUrl:
      "https://images.unsplash.com/photo-1617741679940-1477d98551f9?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Lavadora blanca de carga frontal moderna",
    avgWatts: 900,
    standbyWatts: 1,
    recommendedDailyHours: 0.8,
    savingTip:
      "Lava en frío o a 30 °C: hasta el 80 % de la electricidad de la lavadora se destina a calentar el agua.",
  },
  {
    id: "secadora",
    name: "Secadora bomba de calor",
    category: "lavado",
    categoryLabel: "Lavado y limpieza",
    imageUrl:
      "https://images.unsplash.com/photo-1646592474094-342fbc28736c?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Secadora de ropa en zona de lavado doméstica",
    avgWatts: 800,
    standbyWatts: 1,
    recommendedDailyHours: 0.6,
    savingTip:
      "Centrifuga bien en la lavadora (1200 rpm) antes de secar y limpia el filtro de pelusas tras cada ciclo.",
  },
  {
    id: "plancha",
    name: "Plancha de vapor",
    category: "lavado",
    categoryLabel: "Lavado y limpieza",
    imageUrl:
      "https://images.unsplash.com/photo-1633680889715-2c9752bf0840?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Plancha de vapor sobre prenda de ropa",
    avgWatts: 2200,
    standbyWatts: 0,
    recommendedDailyHours: 0.3,
    savingTip:
      "Agrupa toda la ropa en una sola sesión para evitar múltiples calentamientos y termina con el calor residual.",
  },
  {
    id: "aspiradora",
    name: "Aspiradora",
    category: "lavado",
    categoryLabel: "Lavado y limpieza",
    imageUrl:
      "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Aspiradora sin cable moderna para el hogar",
    avgWatts: 700,
    standbyWatts: 1,
    recommendedDailyHours: 0.35,
    savingTip:
      "Vacía el depósito y limpia el filtro HEPA con regularidad para mantener la succión sin subir la potencia.",
  },
  {
    id: "robot-aspirador",
    name: "Robot aspirador",
    category: "lavado",
    categoryLabel: "Lavado y limpieza",
    imageUrl:
      "https://images.unsplash.com/photo-1647940990395-967898eb0d65?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Robot aspirador inteligente limpiando suelo de vivienda",
    avgWatts: 40,
    standbyWatts: 2.5,
    recommendedDailyHours: 1,
    savingTip:
      "Prográmalo en modo ECO para mantenimiento diario y recárgalo preferiblemente en tramo horario valle.",
  },

  // --- CLIMATIZACIÓN Y AGUA (6) ---
  {
    id: "aire-acondicionado",
    name: "Aire acondicionado (Split)",
    category: "climatizacion",
    categoryLabel: "Climatización y agua",
    imageUrl:
      "https://images.unsplash.com/photo-1722131646940-b821a6cc6252?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Unidad split de aire acondicionado montada en pared",
    avgWatts: 1100,
    standbyWatts: 2,
    recommendedDailyHours: 3,
    savingTip:
      "Fija el termostato entre 25 °C y 26 °C en verano; bajar un solo grado incrementa el gasto cerca de un 7 %.",
  },
  {
    id: "calefactor",
    name: "Calefactor eléctrico",
    category: "climatizacion",
    categoryLabel: "Climatización y agua",
    imageUrl:
      "https://images.unsplash.com/photo-1740847262528-a29f09775256?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Calefactor eléctrico compacto de hogar",
    avgWatts: 2000,
    standbyWatts: 0,
    recommendedDailyHours: 2,
    savingTip:
      "Úsalo solo de apoyo puntual en estancias pequeñas y cierra puertas para evitar fugas de calor.",
  },
  {
    id: "radiador-aceite",
    name: "Radiador de aceite",
    category: "climatizacion",
    categoryLabel: "Climatización y agua",
    imageUrl:
      "https://images.unsplash.com/photo-1594100618242-737edc8c517e?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Radiador blanco de calefacción doméstica",
    avgWatts: 1500,
    standbyWatts: 0,
    recommendedDailyHours: 3,
    savingTip:
      "Mantén el termostato a 20 °C y apágalo 20 minutos antes de salir: conserva la inercia térmica del aceite.",
  },
  {
    id: "termo-electrico",
    name: "Termo eléctrico (80 L)",
    category: "climatizacion",
    categoryLabel: "Climatización y agua",
    imageUrl:
      "https://images.unsplash.com/photo-1575299737366-39c143459bc5?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Termo eléctrico de agua caliente instalado en vivienda",
    avgWatts: 1500,
    standbyWatts: 0,
    recommendedDailyHours: 2.5,
    savingTip:
      "Regúlalo a 55 °C e instala un enchufe temporizador para calentarlo en horas baratas antes de las duchas.",
  },
  {
    id: "ventilador",
    name: "Ventilador de techo o pie",
    category: "climatizacion",
    categoryLabel: "Climatización y agua",
    imageUrl:
      "https://images.unsplash.com/photo-1707409464237-44bb7575024a?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Ventilador eléctrico doméstico moderno",
    avgWatts: 45,
    standbyWatts: 0.5,
    recommendedDailyHours: 4,
    savingTip:
      "Consume hasta 20 veces menos que un aire acondicionado; apágalo siempre al abandonar la habitación.",
  },
  {
    id: "deshumidificador",
    name: "Deshumidificador",
    category: "climatizacion",
    categoryLabel: "Climatización y agua",
    imageUrl:
      "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Deshumidificador y purificador de aire doméstico",
    avgWatts: 300,
    standbyWatts: 1,
    recommendedDailyHours: 2.5,
    savingTip:
      "Ajústalo al 50-55 % de humedad relativa con puertas cerradas para que se detenga automáticamente al alcanzarlo.",
  },

  // --- OCIO Y TECNOLOGÍA (5) ---
  {
    id: "television",
    name: "Televisor Smart TV",
    category: "tecnologia",
    categoryLabel: "Ocio y tecnología",
    imageUrl:
      "https://images.unsplash.com/photo-1698674913743-88148adc7b26?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Televisor Smart TV moderno en salón luminoso",
    avgWatts: 95,
    standbyWatts: 2,
    recommendedDailyHours: 4,
    savingTip:
      "Activa el sensor de brillo automático o modo ECO y usa una regleta con interruptor para eliminar el stand-by.",
  },
  {
    id: "ordenador-sobremesa",
    name: "Ordenador de sobremesa",
    category: "tecnologia",
    categoryLabel: "Ocio y tecnología",
    imageUrl:
      "https://images.unsplash.com/photo-1760278041741-085d84aae77b?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Ordenador de sobremesa con monitor minimalista",
    avgWatts: 220,
    standbyWatts: 4,
    recommendedDailyHours: 4,
    savingTip:
      "Configura la suspensión automática a los 10 minutos de inactividad y apaga el monitor cuando te levantes.",
  },
  {
    id: "portatil",
    name: "Ordenador portátil",
    category: "tecnologia",
    categoryLabel: "Ocio y tecnología",
    imageUrl:
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Ordenador portátil moderno sobre escritorio minimalista",
    avgWatts: 55,
    standbyWatts: 1.5,
    recommendedDailyHours: 5,
    savingTip:
      "Usa el plan de energía equilibrado y baja el brillo de la pantalla al 70 % para reducir consumo y alargar batería.",
  },
  {
    id: "consola",
    name: "Videoconsola",
    category: "tecnologia",
    categoryLabel: "Ocio y tecnología",
    imageUrl:
      "https://images.unsplash.com/photo-1752262526779-bd65a9b83c25?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Videoconsola moderna con mando inalámbrico",
    avgWatts: 160,
    standbyWatts: 3,
    recommendedDailyHours: 1.5,
    savingTip:
      "Desactiva el encendido instantáneo y usa el apagado completo si no vas a descargar actualizaciones de noche.",
  },
  {
    id: "router-wifi",
    name: "Router Wi-Fi",
    category: "tecnologia",
    categoryLabel: "Ocio y tecnología",
    imageUrl:
      "https://images.unsplash.com/photo-1745847768408-b7b83796cae6?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Router Wi-Fi doméstico moderno",
    avgWatts: 12,
    standbyWatts: 0,
    recommendedDailyHours: 24,
    savingTip:
      "Aunque su potencia es baja, funciona todo el año; apágalo si te vas de vacaciones varios días.",
  },

  // --- ILUMINACIÓN Y CUIDADO PERSONAL (2) ---
  {
    id: "iluminacion-led",
    name: "Iluminación LED del hogar",
    category: "iluminacion",
    categoryLabel: "Iluminación y cuidado",
    imageUrl:
      "https://images.unsplash.com/photo-1647459732899-d1eab3c6047a?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Lámpara con bombilla LED eficiente",
    avgWatts: 90,
    standbyWatts: 0,
    recommendedDailyHours: 4.5,
    savingTip:
      "Sustituir bombillas halógenas por LED ahorra hasta un 80 % de energía y multiplica su vida útil.",
  },
  {
    id: "secador-pelo",
    name: "Secador de pelo",
    category: "iluminacion",
    categoryLabel: "Iluminación y cuidado",
    imageUrl:
      "https://images.unsplash.com/photo-1727755868077-22f0d2ff8353?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Secador de pelo eléctrico moderno",
    avgWatts: 1800,
    standbyWatts: 0,
    recommendedDailyHours: 0.2,
    savingTip:
      "Retira el exceso de humedad con una toalla antes de encenderlo y usa temperatura media para gastar menos.",
  },
];

export function getApplianceById(id: ApplianceIconId): Appliance | undefined {
  return APPLIANCES.find((item) => item.id === id);
}
