"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Camera, ClipboardList, LogIn, Menu, X } from "lucide-react";

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <header className="fixed left-0 right-[28px] top-0 z-50 border-b border-slate-200 bg-white sm:right-[42px]">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-xl py-1 pr-2 transition active:scale-[0.98]"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 transition-transform duration-200 group-hover:scale-105 sm:h-12 sm:w-12">
            <Image
              src="/images/logo-resikwage.png"
              alt="Logo ResikWage"
              width={48}
              height={48}
              priority
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900 transition-colors group-hover:text-[#0F766E] sm:text-lg">
              ResikWage
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Pasar Wage Purwokerto
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1.5 sm:flex">
          <Link
            href="/laporan"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-150 active:scale-95 ${
              isActive("/laporan")
                ? "bg-teal-50 text-[#0F766E]"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Daftar Laporan
          </Link>

          <Link
            href="/login"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-150 active:scale-95 ${
              isActive("/login")
                ? "bg-teal-50 text-[#0F766E]"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <LogIn className="h-4 w-4" />
            Login Petugas
          </Link>

          <Link
            href="/lapor"
            className="ml-2 inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#115E59] hover:shadow-sm active:scale-95"
          >
            <Camera className="h-4 w-4" />
            Lapor Sampah
          </Link>
        </nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 sm:hidden">
          <Link
            href="/lapor"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 text-xs font-semibold text-white transition-all duration-150 hover:bg-[#115E59] active:scale-95"
          >
            <Camera className="h-4 w-4" />
            Lapor
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-150 active:scale-95 ${
              menuOpen
                ? "border-[#0F766E]/30 bg-teal-50 text-[#0F766E]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Menu
              className={`absolute h-5 w-5 transition-all duration-300 ease-out ${
                menuOpen
                  ? "rotate-90 scale-75 opacity-0"
                  : "rotate-0 scale-100 opacity-100"
              }`}
            />
            <X
              className={`absolute h-5 w-5 transition-all duration-300 ease-out ${
                menuOpen
                  ? "rotate-0 scale-100 opacity-100"
                  : "-rotate-90 scale-75 opacity-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu (Smooth Slide + Fade) */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out sm:hidden ${
          menuOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <nav
            className={`border-t border-slate-200 bg-white px-4 py-3 transition-transform duration-300 ease-out ${
              menuOpen ? "translate-y-0" : "-translate-y-2"
            }`}
          >
            <div className="flex flex-col gap-1.5">
              <Link
                href="/laporan"
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all active:scale-[0.98] ${
                  isActive("/laporan")
                    ? "bg-teal-50 text-[#0F766E]"
                    : "text-slate-700 hover:bg-slate-50 hover:text-[#0F766E]"
                }`}
              >
                <ClipboardList className="h-4 w-4 shrink-0" />
                Daftar Laporan
              </Link>
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all active:scale-[0.98] ${
                  isActive("/login")
                    ? "bg-teal-50 text-[#0F766E]"
                    : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <LogIn className="h-4 w-4 shrink-0" />
                Login Petugas
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}