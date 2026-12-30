import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "LokaAsri — Sistem Laporan Sampah Telkom University Purwokerto",
    template: "%s | LokaAsri",
  },
  description:
    "Layanan pelaporan kebersihan dan titik sampah Telkom University Purwokerto (Jl. DI Panjaitan No. 128, Purwokerto Kidul, Banyumas) secara transparan dan real-time.",
  icons: {
    icon: [
      { url: "/images/logo-resikwage.png", sizes: "32x32", type: "image/png" },
      { url: "/images/logo-resikwage.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/images/logo-resikwage.png",
    apple: "/images/logo-resikwage.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#F8FAFC] text-slate-900">
        {children}
      </body>
    </html>
  );
}