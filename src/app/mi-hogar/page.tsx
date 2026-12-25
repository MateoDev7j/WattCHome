import type { Metadata } from "next";
import { MiHogarView } from "@/components/profile/MiHogarView";

export const metadata: Metadata = {
  title: "Perfil / Mi Hogar · WattCHome",
  description:
    "Configura tu tarifa eléctrica, gestiona tus electrodomésticos guardados y consulta tu gasto diario, semanal o mensual con proyección.",
};

export default function MiHogarPage() {
  return <MiHogarView />;
}
