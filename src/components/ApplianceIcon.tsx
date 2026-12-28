import type { ApplianceIconId } from "@/data/appliances";

interface ApplianceIconProps {
  id: ApplianceIconId;
  className?: string;
}

/**
 * Sistema uniforme de ilustraciones vectoriales SVG para los 30 electrodomésticos.
 * Armonizado con la paleta WattCHome: trazos #14181F, rellenos piedra #E5E2D9,
 * acento cobalto #1D4ED8 y detalle filamento ámbar #E08E0B.
 */
export function ApplianceIcon({
  id,
  className = "h-12 w-12",
}: ApplianceIconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {renderIconGraphic(id)}
    </svg>
  );
}

function renderIconGraphic(id: ApplianceIconId) {
  const stroke = "#0E1C16";
  const accent = "#0B6E5B";
  const soft = "#CBD4C6";
  const gold = "#C87A08";

  switch (id) {
    case "frigorifico":
      return (
        <>
          <rect x="13" y="6" width="22" height="36" rx="4" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <line x1="13" y1="26" x2="35" y2="26" stroke={stroke} strokeWidth="2" />
          <line x1="17" y1="13" x2="17" y2="21" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="17" y1="30" x2="17" y2="36" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </>
      );

    case "congelador":
      return (
        <>
          <rect x="13" y="7" width="22" height="34" rx="4" fill={soft} fillOpacity="0.45" stroke={stroke} strokeWidth="2" />
          <path d="M24 15v14M18 19l12 6M30 19l-12 6" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="22" r="2" fill={gold} />
          <line x1="17" y1="35" x2="31" y2="35" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "vitroceramica":
      return (
        <>
          <rect x="7" y="10" width="34" height="28" rx="4" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <circle cx="17" cy="20" r="5" stroke={accent} strokeWidth="2" />
          <circle cx="31" cy="20" r="4" stroke={stroke} strokeWidth="2" />
          <circle cx="17" cy="31" r="3.5" stroke={stroke} strokeWidth="2" />
          <circle cx="31" cy="30" r="4.5" fill={gold} fillOpacity="0.55" stroke={accent} strokeWidth="2" />
        </>
      );

    case "induccion":
      return (
        <>
          <rect x="7" y="10" width="34" height="28" rx="4" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <circle cx="18" cy="24" r="6" stroke={accent} strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="31" cy="24" r="5" stroke={accent} strokeWidth="2" strokeDasharray="3 2" />
          <path d="M18 20v8M14 24h8" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="31" cy="24" r="1.8" fill={gold} />
        </>
      );

    case "horno":
      return (
        <>
          <rect x="9" y="8" width="30" height="32" rx="4" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <line x1="9" y1="16" x2="39" y2="16" stroke={stroke} strokeWidth="2" />
          <circle cx="16" cy="12" r="1.5" fill={accent} />
          <circle cx="24" cy="12" r="1.5" fill={accent} />
          <circle cx="32" cy="12" r="1.5" fill={gold} />
          <rect x="14" y="21" width="20" height="14" rx="2.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <line x1="18" y1="28" x2="30" y2="28" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "microondas":
      return (
        <>
          <rect x="6" y="13" width="36" height="22" rx="4" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <rect x="10" y="17" width="20" height="14" rx="2" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <path d="M15 24c1.2-2 2.8-2 4 0s2.8 2 4 0" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="35.5" cy="20" r="2" fill={gold} stroke={stroke} strokeWidth="1.5" />
          <line x1="33.5" y1="26" x2="37.5" y2="26" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <line x1="33.5" y1="30" x2="37.5" y2="30" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "lavavajillas":
      return (
        <>
          <rect x="9" y="8" width="30" height="32" rx="4" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <line x1="9" y1="16" x2="39" y2="16" stroke={stroke} strokeWidth="2" />
          <line x1="19" y1="12" x2="29" y2="12" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="20" cy="28" r="5" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx="28" cy="28" r="5" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
          <path d="M14 35h20" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "freidora-aire":
      return (
        <>
          <rect x="13" y="8" width="22" height="32" rx="6" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <line x1="13" y1="24" x2="35" y2="24" stroke={stroke} strokeWidth="2" />
          <circle cx="24" cy="16" r="3" fill={gold} stroke={stroke} strokeWidth="1.8" />
          <path d="M20 30h8" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M18 35h12" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "cafetera":
      return (
        <>
          <rect x="11" y="9" width="24" height="8" rx="3" fill={soft} fillOpacity="0.5" stroke={stroke} strokeWidth="2" />
          <path d="M13 17v22h22v-6H19V17" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M23 23h9v6a4 4 0 0 1-4 4h-1a4 4 0 0 1-4-4v-6Z" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
          <path d="M32 25h2.5a2 2 0 0 1 0 4H32" stroke={accent} strokeWidth="2" />
          <circle cx="17" cy="13" r="1.5" fill={gold} />
        </>
      );

    case "tostadora":
      return (
        <>
          <path d="M16 17v-3a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v3" fill={gold} fillOpacity="0.5" stroke={stroke} strokeWidth="2" />
          <rect x="9" y="17" width="30" height="19" rx="5" fill={soft} fillOpacity="0.4" stroke={stroke} strokeWidth="2" />
          <line x1="14" y1="36" x2="14" y2="39" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="34" y1="36" x2="34" y2="39" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="34" y1="24" x2="41" y2="24" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        </>
      );

    case "campana-extractora":
      return (
        <>
          <rect x="19" y="8" width="10" height="11" fill={soft} fillOpacity="0.45" stroke={stroke} strokeWidth="2" />
          <path d="M19 19 8 29h32L29 19" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <line x1="8" y1="32" x2="40" y2="32" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M17 39c0-2 1.5-2.5 1.5-4.5M24 39c0-2 1.5-2.5 1.5-4.5M31 39c0-2 1.5-2.5 1.5-4.5" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "robot-cocina":
      return (
        <>
          <path d="M13 33h22l2 6H11l2-6Z" fill={soft} fillOpacity="0.5" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M15 15h18l-2 18H17l-2-18Z" fill="#FFFFFF" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M18 11h12l2 4H16l2-4Z" fill={soft} fillOpacity="0.6" stroke={stroke} strokeWidth="2" />
          <path d="M33 19h4a2.5 2.5 0 0 1 0 5h-4.5" stroke={accent} strokeWidth="2" />
          <circle cx="24" cy="36" r="1.8" fill={gold} />
        </>
      );

    case "lavadora":
      return (
        <>
          <rect x="9" y="7" width="30" height="34" rx="4" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <line x1="9" y1="15" x2="39" y2="15" stroke={stroke} strokeWidth="2" />
          <circle cx="15" cy="11" r="1.4" fill={accent} />
          <circle cx="20" cy="11" r="1.4" fill={gold} />
          <circle cx="24" cy="28" r="8.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <path d="M18 29c2-2 4-2 6 0s4 2 6 0" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "secadora":
      return (
        <>
          <rect x="9" y="7" width="30" height="34" rx="4" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <line x1="9" y1="15" x2="39" y2="15" stroke={stroke} strokeWidth="2" />
          <circle cx="33" cy="11" r="1.8" fill={gold} />
          <circle cx="24" cy="28" r="8.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <path d="M24 23a5 5 0 1 1-4.5 7.2" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <path d="M21 23h3v3" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );

    case "plancha":
      return (
        <>
          <path d="M13 21h15a9 9 0 0 1 9 9v3H9l4-12Z" fill={soft} fillOpacity="0.45" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M17 21v-4a3 3 0 0 1 3-3h12" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="9" y1="36" x2="39" y2="36" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="28" r="1.5" fill={gold} />
          <circle cx="22" cy="28" r="1.5" fill={accent} />
        </>
      );

    case "aspiradora":
      return (
        <>
          <rect x="9" y="25" width="18" height="11" rx="5.5" fill={soft} fillOpacity="0.5" stroke={stroke} strokeWidth="2" />
          <circle cx="15" cy="36" r="3" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <path d="M25 27c4-2 5-14 9-14v23" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M30 37h9" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
        </>
      );

    case "robot-aspirador":
      return (
        <>
          <circle cx="24" cy="24" r="14" fill={soft} fillOpacity="0.4" stroke={stroke} strokeWidth="2" />
          <circle cx="24" cy="24" r="5" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
          <circle cx="24" cy="24" r="1.8" fill={gold} />
          <path d="M14 17a12 12 0 0 1 20 0" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
        </>
      );

    case "aire-acondicionado":
      return (
        <>
          <rect x="6" y="10" width="36" height="15" rx="4" fill={soft} fillOpacity="0.4" stroke={stroke} strokeWidth="2" />
          <line x1="11" y1="20" x2="37" y2="20" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <circle cx="35" cy="15" r="1.6" fill={gold} />
          <path d="M15 29c0 3-2 4-2 7M24 29v8M33 29c0 3 2 4 2 7" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "calefactor":
      return (
        <>
          <rect x="11" y="13" width="26" height="24" rx="5" fill={soft} fillOpacity="0.4" stroke={stroke} strokeWidth="2" />
          <line x1="16" y1="20" x2="32" y2="20" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="25" x2="32" y2="25" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="30" x2="32" y2="30" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M19 9c0-2 1.5-2 1.5-4M24 9c0-2 1.5-2 1.5-4M29 9c0-2 1.5-2 1.5-4" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
        </>
      );

    case "radiador-aceite":
      return (
        <>
          <rect x="9" y="11" width="6" height="24" rx="3" fill={soft} fillOpacity="0.5" stroke={stroke} strokeWidth="2" />
          <rect x="17" y="11" width="6" height="24" rx="3" fill={soft} fillOpacity="0.5" stroke={stroke} strokeWidth="2" />
          <rect x="25" y="11" width="6" height="24" rx="3" fill={soft} fillOpacity="0.5" stroke={stroke} strokeWidth="2" />
          <rect x="33" y="11" width="6" height="24" rx="3" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
          <circle cx="13" cy="38" r="2" fill={stroke} />
          <circle cx="35" cy="38" r="2" fill={stroke} />
        </>
      );

    case "termo-electrico":
      return (
        <>
          <rect x="14" y="7" width="20" height="30" rx="8" fill={soft} fillOpacity="0.45" stroke={stroke} strokeWidth="2" />
          <path d="M24 16c-2.5 3.5-4 5.5-4 7.5a4 4 0 0 0 8 0c0-2-1.5-4-4-7.5Z" fill={gold} stroke={accent} strokeWidth="1.8" />
          <line x1="20" y1="37" x2="20" y2="41" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="28" y1="37" x2="28" y2="41" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        </>
      );

    case "ventilador":
      return (
        <>
          <circle cx="24" cy="20" r="11" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <path d="M24 20c0-4 3-6 5-4s0 4-5 4Zm0 0c4 0 6 3 4 5s-4 0-4-5Zm0 0c0 4-3 6-5 4s0-4 5-4Zm0 0c-4 0-6-3-4-5s4 0 4 5Z" fill={accent} fillOpacity="0.85" />
          <circle cx="24" cy="20" r="2.2" fill={gold} />
          <line x1="24" y1="31" x2="24" y2="39" stroke={stroke} strokeWidth="2.2" />
          <line x1="16" y1="39" x2="32" y2="39" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        </>
      );

    case "deshumidificador":
      return (
        <>
          <rect x="12" y="8" width="24" height="32" rx="5" fill={soft} fillOpacity="0.35" stroke={stroke} strokeWidth="2" />
          <line x1="17" y1="14" x2="31" y2="14" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M24 20c-3 4-4.5 6-4.5 8.5a4.5 4.5 0 0 0 9 0c0-2.5-1.5-4.5-4.5-8.5Z" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
          <line x1="20" y1="36" x2="28" y2="36" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "television":
      return (
        <>
          <rect x="6" y="10" width="36" height="23" rx="3.5" fill={soft} fillOpacity="0.4" stroke={stroke} strokeWidth="2" />
          <rect x="10" y="14" width="28" height="15" rx="1.5" fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
          <line x1="24" y1="33" x2="24" y2="38" stroke={stroke} strokeWidth="2.2" />
          <line x1="16" y1="38" x2="32" y2="38" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        </>
      );

    case "ordenador-sobremesa":
      return (
        <>
          <rect x="6" y="12" width="24" height="18" rx="3" fill={soft} fillOpacity="0.4" stroke={stroke} strokeWidth="2" />
          <line x1="18" y1="30" x2="18" y2="36" stroke={stroke} strokeWidth="2" />
          <line x1="12" y1="36" x2="24" y2="36" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="33" y="10" width="9" height="26" rx="2.5" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
          <circle cx="37.5" cy="16" r="1.5" fill={gold} />
          <line x1="36" y1="28" x2="39" y2="28" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "portatil":
      return (
        <>
          <rect x="10" y="12" width="28" height="19" rx="3" fill={soft} fillOpacity="0.4" stroke={stroke} strokeWidth="2" />
          <rect x="14" y="16" width="20" height="11" rx="1.5" fill="#FFFFFF" stroke={accent} strokeWidth="1.5" />
          <path d="M6 34h36l-2 3H8l-2-3Z" fill={soft} fillOpacity="0.6" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </>
      );

    case "consola":
      return (
        <>
          <rect x="7" y="16" width="34" height="18" rx="8" fill={soft} fillOpacity="0.45" stroke={stroke} strokeWidth="2" />
          <path d="M16 22v6M13 25h6" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="31" cy="23" r="1.6" fill={accent} />
          <circle cx="35" cy="27" r="1.6" fill={gold} />
          <circle cx="31" cy="27" r="1.4" fill={stroke} />
          <circle cx="35" cy="23" r="1.4" fill={stroke} />
        </>
      );

    case "router-wifi":
      return (
        <>
          <rect x="8" y="27" width="32" height="11" rx="3.5" fill={soft} fillOpacity="0.45" stroke={stroke} strokeWidth="2" />
          <line x1="15" y1="27" x2="15" y2="17" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="33" y1="27" x2="33" y2="17" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M19 15a7 7 0 0 1 10 0" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <path d="M21.5 19a3.5 3.5 0 0 1 5 0" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="15" cy="32.5" r="1.5" fill={gold} />
          <circle cx="21" cy="32.5" r="1.5" fill={accent} />
        </>
      );

    case "iluminacion-led":
      return (
        <>
          <path d="M17 26a10 10 0 1 1 14 0c-1.5 1.5-2.5 3.2-2.5 5h-9c0-1.8-1-3.5-2.5-5Z" fill={gold} fillOpacity="0.45" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 35h8M21.5 39h5" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 15v5M21 19l3 2 3-2" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );

    case "secador-pelo":
      return (
        <>
          <path d="M10 16c0-4 3.5-7 8-7h12l4 3v8l-4 3H18c-4.5 0-8-3-8-7Z" fill={soft} fillOpacity="0.45" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M19 23l3 15h5l-2-15" fill="#FFFFFF" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="18" cy="16" r="2.5" fill={gold} stroke={accent} strokeWidth="1.6" />
          <path d="M37 13h4M37 16h5M37 19h4" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </>
      );
  }
}
