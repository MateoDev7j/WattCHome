import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog/CatalogView";

export const metadata: Metadata = {
  title: "Catálogo de electrodomésticos · WattCHome",
  description:
    "Explora 30 electrodomésticos comunes en España con su potencia media, consumo en stand-by y consejos de ahorro.",
};

export default function CatalogoPage() {
  return <CatalogView />;
}
