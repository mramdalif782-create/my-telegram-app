import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atelier — private club for women who build",
  description:
    "A Telegram-inspired community app for creators: channels, direct messages, stories, and a shared media vault.",
};

export const viewport: Viewport = {
  themeColor: "#0d1117",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable} data-accent="rose">
      <body className="bg-obsidian-900 text-ink-100 antialiased">{children}</body>
    </html>
  );
}
