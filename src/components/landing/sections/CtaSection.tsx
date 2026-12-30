"use client";

import Link from "next/link";
import { Camera, ClipboardList, MapPin } from "lucide-react";
import { BTN, H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

export function CtaSection() {
  return (
    <SectionWrapper id="lapor" className="bg-[#F8FAFC] text-slate-900">
      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-12 sm:px-12 sm:py-16">
        <div className="grid items-end gap-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E]">
              <MapPin className="h-3.5 w-3.5 stroke-[1.75]" />
              Telkom University Purwokerto
            </p>
            <h2 className={`${H2} mt-3`}>
              Lihat sampah menumpuk? Laporkan langsung dari lokasi
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Tanpa perlu login. Ambil foto melalui kamera, koordinat GPS otomatis tercatat, dan petugas kebersihan dapat segera menindaklanjuti.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-stretch lg:flex-row lg:justify-end">
            <Link
              href="/lapor"
              className={`${BTN} bg-slate-900 font-semibold text-white hover:bg-slate-800`}
            >
              <Camera className="h-4 w-4 stroke-[1.5]" />
              Lapor sekarang
            </Link>
            <Link
              href="/laporan"
              className={`${BTN} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50`}
            >
              <ClipboardList className="h-4 w-4 stroke-[1.5]" />
              Lihat laporan
            </Link>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-5 text-xs text-slate-500">
          Jl. DI Panjaitan No. 128, Karangreja, Purwokerto Kidul, Kec. Purwokerto Sel., Kabupaten Banyumas, Jawa Tengah 53147
        </div>
      </div>
    </SectionWrapper>
  );
}