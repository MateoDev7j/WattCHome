import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PixelBoltGlyph } from "@/components/BrandMark";
import { InteriorHeaderBand } from "@/components/ui/InteriorHeaderBand";

export const metadata: Metadata = {
  title: "Política de privacidad · WattCHome",
  description:
    "Información sobre el tratamiento de datos personales y almacenamiento en WattCHome.",
};

export default function PrivacidadPage() {
  return (
    <div className="min-h-screen bg-[#071324] text-[#F7F3E8]">
      <InteriorHeaderBand
        surface="navy"
        eyebrow="Información legal"
        title="Política de privacidad"
        subtitle="Cómo tratamos tus datos cuando utilizas WattCHome en modo invitado o con cuenta registrada."
        action={
          <Link
            href="/"
            className="press-tactile inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#93C5FD]/30 bg-[#0D213D]/85 px-4 text-xs font-semibold text-[#F7F3E8] hover:border-[#4ADE80]/55 hover:bg-[#122B4E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Volver a WattCHome</span>
          </Link>
        }
      />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <article className="space-y-6 rounded-[14px] border border-[#7DD3FC]/20 bg-[#0D1C33] p-6 text-sm leading-relaxed text-[#C5D8EC] shadow-[0_10px_24px_-12px_rgba(2,8,22,0.75)] sm:p-8">
          <section>
            <h2 className="font-display inline-flex items-center gap-2 text-lg font-semibold text-[#F7F3E8]">
              <PixelBoltGlyph
                className="h-4 w-3.5 shrink-0"
                fill="#F6D54A"
                outline="#071324"
              />
              <span>1. Qué datos guardamos</span>
            </h2>
            <p className="mt-2">
              Si usas el Modo Invitado no almacenamos datos personales en la
              nube. Si creas una cuenta (correo y contraseña o Google),
              guardamos únicamente tu identificador de usuario, nombre del
              hogar, tarifa eléctrica configurada, lista de electrodomésticos y
              las facturas de luz o agua que registres manualmente en Firebase
              Authentication y Cloud Firestore.
            </p>
          </section>

          <section className="border-t border-[#7DD3FC]/16 pt-5">
            <h2 className="font-display inline-flex items-center gap-2 text-lg font-semibold text-[#F7F3E8]">
              <PixelBoltGlyph
                className="h-4 w-3.5 shrink-0"
                fill="#F6D54A"
                outline="#071324"
              />
              <span>2. Finalidad y cesión a terceros</span>
            </h2>
            <p className="mt-2">
              Tus datos se emplean exclusivamente para sincronizar tu panel de
              Mi Hogar entre dispositivos. No vendemos datos ni los cedemos a
              comercializadoras eléctricas ni redes publicitarias.
            </p>
          </section>

          <section className="border-t border-[#7DD3FC]/16 pt-5">
            <h2 className="font-display inline-flex items-center gap-2 text-lg font-semibold text-[#F7F3E8]">
              <PixelBoltGlyph
                className="h-4 w-3.5 shrink-0"
                fill="#F6D54A"
                outline="#071324"
              />
              <span>3. Exportación y eliminación</span>
            </h2>
            <p className="mt-2">
              Desde <strong className="text-[#F7F3E8]">Mi Hogar → Tarifa</strong>{" "}
              puedes descargar una copia completa de tus datos en formato{" "}
              <code className="rounded-[6px] bg-[#071324] px-1.5 py-0.5 font-mono text-xs text-[#F6D54A]">
                .json
              </code>{" "}
              o borrar tu cuenta y toda la información asociada de forma
              inmediata. Para cualquier consulta escribe a{" "}
              <a
                href="mailto:mateoortuno11@gmail.com"
                className="break-all font-medium text-[#4ADE80] underline-offset-4 hover:underline"
              >
                mateoortuno11@gmail.com
              </a>
              .
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
