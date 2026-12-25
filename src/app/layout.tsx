import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { InteractiveBackground } from "@/components/InteractiveBackground";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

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
    <html lang="es" className={plusJakartaSans.variable}>
      <body className="relative min-h-screen bg-[#FFFAF0] text-[#0A192F] antialiased selection:bg-[#ADD8E6]/60 selection:text-[#0A192F]">
        <InteractiveBackground />
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
