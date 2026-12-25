import { BrandMark } from "@/components/BrandMark";

export function Footer() {
  return (
    <footer className="relative z-10 mt-12 border-t border-[#0A192F]/10 bg-[#FFFAF0]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-7 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex flex-col items-center gap-1 sm:items-start">
          <BrandMark className="text-base" />
          <p className="text-xs font-medium text-[#475569]">
            © 2025 WattCHome. Todos los derechos reservados.
          </p>
        </div>

        <div className="flex flex-col items-center gap-1 text-xs text-[#475569] sm:items-end">
          <p className="font-semibold text-[#0A192F]">
            Creador de la web: Mateo Ortuño
          </p>
          <p>
            Contacto:{" "}
            <a
              href="mailto:mateoortuno11@gmail.com"
              className="font-bold text-[#0000CD] underline-offset-4 transition-colors hover:text-[#0A192F] hover:underline"
            >
              mateoortuno11@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
