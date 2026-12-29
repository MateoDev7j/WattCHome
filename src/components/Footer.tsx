import { BrandGlyph, BrandMark } from "@/components/BrandMark";

export function Footer() {
  return (
    <footer className="mt-14 border-t border-[#12201A]/14 bg-[#F3EFE6]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-center sm:flex-row sm:text-left lg:px-8">
        <div className="flex flex-col items-center gap-1.5 sm:items-start">
          <div className="inline-flex items-center gap-2">
            <BrandGlyph className="h-4 w-4" />
            <BrandMark className="text-base" />
          </div>
          <p className="text-xs text-[#5A6D64]">
            © 2026 WattCHome. Calculadora doméstica de consumo eléctrico
          </p>
        </div>

        <div className="flex flex-col items-center gap-1 text-xs text-[#3F5249] sm:items-end">
          <p className="font-semibold text-[#0E1C16]">Mateo Ortuño</p>
          <p>
            Contacto{" "}
            <a
              href="mailto:mateoortuno11@gmail.com"
              className="font-medium text-[#0B6E5B] underline-offset-4 transition-colors duration-150 hover:text-[#085747] hover:underline"
            >
              mateoortuno11@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
