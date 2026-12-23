import { PublicHeader } from "@/components/PublicHeader";
import PasarWageMapScroll from "@/components/landing/sections/PasarWageMapScroll";
import { LandingContent } from "@/components/landing/LandingContent";
import { TruckScrollbar } from "@/components/landing/TruckScrollbar";

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white pr-7 text-slate-900 sm:pr-[42px]">
      <PublicHeader />

      {/* Hero: scrollytelling peta Pasar Wage (tidak masuk LandingContent) */}
      <PasarWageMapScroll />

      {/* Sisa section landing */}
      <LandingContent />

      <footer className="border-t border-slate-200 bg-white px-5 py-6 text-center text-xs text-slate-500">
        ResikWage, Sistem Laporan Sampah Pasar Wage Purwokerto
      </footer>

      <TruckScrollbar />
    </div>
  );
}
