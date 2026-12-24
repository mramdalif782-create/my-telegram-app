import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import PwaRegister from "@/components/v7/PwaRegister";

export const metadata: Metadata = {
  title: "Aura VIP Secret Lounge — Enterprise Creator CMS",
  description:
    "Exclusive bioluminescent creator CMS platform with encrypted vault, broadcast feed, 22+ AI engines, cloud storage, and real-time analytics.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Aura VIP",
  },
  icons: {
    icon: "/icon-192.svg",
    apple: "/icon-192.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#030712",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable} data-accent="sky">
      <body className="bg-[#030712] text-slate-100 antialiased">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
