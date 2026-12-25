import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { InteractiveBackground } from "@/components/InteractiveBackground";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "WattCHome · Watt Calc Home · Control inteligente del consumo eléctrico",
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
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="relative min-h-screen bg-[#FFFAF0] text-[#0A192F] antialiased selection:bg-[#ADD8E6]/60 selection:text-[#0A192F]">
        <InteractiveBackground />
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
