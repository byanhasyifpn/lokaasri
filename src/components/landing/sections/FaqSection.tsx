"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const FAQ: [string, string][] = [
  [
    "Apakah harus login untuk melapor?",
    "Tidak. Mahasiswa, dosen, staf, maupun pengunjung kampus bisa mengirim laporan langsung tanpa membuat akun.",
  ],
  [
    "Bolehkah memakai foto dari galeri?",
    "Tidak. Foto wajib diambil langsung melalui kamera di lokasi agar waktu dan koordinat GPS sesuai kondisi sebenarnya di area kampus.",
  ],
  [
    "Bagaimana cara tahu laporan sudah ditangani?",
    "Buka halaman Daftar Laporan untuk melihat status terbaru beserta dokumentasi foto sebelum dan sesudah dibersihkan oleh petugas.",
  ],
  [
    "Bagaimana jika GPS tidak terbaca di dalam gedung?",
    "Pastikan izin lokasi pada browser aktif, lalu coba tekan tombol Perbarui Lokasi di dekat jendela, selasar, atau area terbuka.",
  ],
];

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <SectionWrapper id="faq" className="bg-white text-slate-900">
      <div className="max-w-2xl">
        <h2 className={H2}>Pertanyaan yang sering muncul</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Informasi singkat seputar pelaporan kebersihan di lingkungan Telkom University Purwokerto.
        </p>
      </div>

      <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
        {FAQ.map(([q, a], i) => {
          const isOpen = open === i;
          return (
            <div key={q}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold text-slate-900 transition-colors hover:text-[#0F766E]"
              >
                <span>{q}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 stroke-[1.5] text-slate-400 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[#0F766E]" : ""
                  }`}
                />
              </button>
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "invisible grid-rows-[0fr] opacity-0"
                }`}
              >
                <p className="overflow-hidden text-sm leading-relaxed text-slate-600">
                  <span className="block max-w-3xl pb-5">{a}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </SectionWrapper>
  );
}