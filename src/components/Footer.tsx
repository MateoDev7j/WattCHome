import Link from "next/link";
import { BrandMark, PixelBulbGlyph } from "@/components/BrandMark";

export function Footer() {
  return (
    <footer className="mt-14 border-t border-[#12201A]/14 bg-[#F3EFE6]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-6 py-8 text-center sm:flex-row sm:text-left lg:px-8">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <div className="inline-flex items-center gap-2">
            <PixelBulbGlyph className="h-5 w-5 shrink-0" />
            <BrandMark className="text-base" />
          </div>
          <p className="text-xs text-[#5A6D64]">
            © 2026 WattCHome. Calculadora doméstica de consumo eléctrico
          </p>
          <nav
            aria-label="Enlaces legales"
            className="flex items-center gap-3 text-xs text-[#5A6D64]"
          >
            <Link
              href="/privacidad"
              className="underline-offset-4 transition-colors duration-150 hover:text-[#0B6E5B] hover:underline"
            >
              Privacidad
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              href="/terminos"
              className="underline-offset-4 transition-colors duration-150 hover:text-[#0B6E5B] hover:underline"
            >
              Términos
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3 text-left">
          <img
            src="/images/creator-avatar.png"
            alt="Avatar pixel-art de Dev7J (Mateo Ortuño)"
            width={32}
            height={32}
            className="pixel-art h-8 w-8 shrink-0 rounded-lg border border-[#12201A]/20 bg-white object-contain p-0.5"
          />
          <div className="flex flex-col gap-0.5 text-xs text-[#3F5249]">
            <p className="font-semibold text-[#0E1C16]">
              Creador de la web: Mateo Ortuño
            </p>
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
      </div>
    </footer>
  );
}
