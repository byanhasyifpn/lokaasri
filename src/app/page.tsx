import { PublicHeader } from "@/components/PublicHeader";
import LokaAsriMapScroll from "@/components/landing/sections/LokaAsriMapScroll";
import { LandingContent } from "@/components/landing/LandingContent";
import { TruckScrollbar } from "@/components/landing/TruckScrollbar";

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-white text-slate-900">
      <PublicHeader />

      <LokaAsriMapScroll />

      <LandingContent />

      <footer className="border-t border-slate-200 bg-white px-5 py-6 text-center text-xs text-slate-500">
        LokaAsri, Sistem Laporan Sampah Telkom University Purwokerto
      </footer>

      <TruckScrollbar />
    </div>
  );
}