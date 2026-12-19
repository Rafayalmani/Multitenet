import type { Metadata } from "next";
import "@fontsource-variable/karla";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import "./themes.css";

export const metadata: Metadata = {
  title: "Zeylo — Create Your Pakistani Business Website in Minutes",
  description:
    "Launch custom storefronts at yourbrand.zelyo.site for clothing, nail studios, stitching boutiques, restaurants, and homemade kitchens with WhatsApp & COD checkout.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#FAF8F5] text-[#111111] antialiased">
        {children}
      </body>
    </html>
  );
}