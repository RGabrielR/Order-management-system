import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { AppProviders } from "@/src/shared/providers/app-providers";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Order Management System",
  icons: "/icon.svg",
  description: "Stock, reservas y órdenes, sin vender dos veces la misma unidad.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={geist.variable}>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

