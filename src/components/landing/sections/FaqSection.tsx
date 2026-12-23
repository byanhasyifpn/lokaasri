"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const FAQ: [string, string][] = [
  [
    "Apakah harus login untuk melapor?",
    "Tidak. Laporan bisa dikirim langsung oleh warga atau pengunjung tanpa membuat akun.",
  ],
  [
    "Bolehkah memakai foto dari galeri?",
    "Tidak. Foto wajib diambil langsung dari kamera di lokasi agar waktu WIB dan koordinat GPS sesuai kenyataan.",
  ],
  [
    "Bagaimana cara tahu laporan sudah ditangani?",
    "Buka halaman Daftar Laporan untuk melihat status terkini serta perbandingan foto sebelum dan sesudah dibersihkan.",
  ],
  [
    "Bagaimana jika GPS tidak terbaca?",
    "Pastikan izin lokasi pada browser diaktifkan, lalu tekan tombol Perbarui Lokasi di area yang lebih terbuka.",
  ],
];

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <SectionWrapper id="faq" className="bg-[#F8FAFC]">
      <h2 className={H2}>Pertanyaan yang sering muncul</h2>
      <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-6">
        {FAQ.map(([q, a], i) => (
          <div key={q}>
            <button
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold text-slate-900 transition-colors hover:text-[#0F766E]"
            >
              {q}
              <ChevronDown
                className={`h-5 w-5 shrink-0 stroke-[1.5] text-slate-500 transition-transform duration-200 ${
                  open === i ? "rotate-180" : ""
                }`}
              />
            </button>
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                open === i
                  ? "grid-rows-[1fr] opacity-100"
                  : "invisible grid-rows-[0fr] opacity-0"
              }`}
            >
              <p className="overflow-hidden text-sm leading-relaxed text-slate-600">
                <span className="block pb-5">{a}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
}
