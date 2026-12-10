import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "Mohib Ali Altaf",
  description: "Designer, photographer & poet.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full ${inter.variable}`}>
      <head />
      <body className="min-h-full" style={{ backgroundColor: "#1a2442" }}>
        {children}
      </body>
    </html>
  );
}
