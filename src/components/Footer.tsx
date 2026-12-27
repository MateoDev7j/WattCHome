import { BrandMark } from "@/components/BrandMark";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#14181F]/8 bg-[#F7F6F2]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-center sm:flex-row sm:text-left lg:px-8">
        <div className="flex flex-col items-center gap-1.5 sm:items-start">
          <BrandMark className="text-base" />
          <p className="text-xs text-[#636A78]">
            © 2026 WattCHome. Todos los derechos reservados
          </p>
        </div>

        <div className="flex flex-col items-center gap-1 text-xs text-[#4E5563] sm:items-end">
          <p className="font-medium text-[#14181F]">Mateo Ortuño</p>
          <p>
            Contacto{" "}
            <a
              href="mailto:mateoortuno11@gmail.com"
              className="font-medium text-[#1D4ED8] underline-offset-4 transition-colors duration-150 hover:text-[#1E40AF] hover:underline"
            >
              mateoortuno11@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
