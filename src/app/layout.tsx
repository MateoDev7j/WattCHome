import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "WattCHome · Calculadora doméstica de consumo eléctrico",
  description:
    "Calcula, entiende y reduce el gasto eléctrico de los electrodomésticos de tu hogar u oficina en España con WattCHome.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Azeret+Mono:wght@400;500;600&family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=JetBrains+Mono:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&display=swap"
        />
        <link
          rel="preload"
          as="image"
          href="/images/textures/pool-water-pixel.png"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/images/textures/lightning-pixel.png"
        />
      </head>
      <body className="min-h-screen bg-[#071324] text-[#F7F3E8] antialiased selection:bg-[#0D7D67]/30 selection:text-[#F7F3E8]">
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
