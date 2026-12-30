"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Camera, CheckCircle2, Lock } from "lucide-react";
import { H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const STEPS = [
  {
    icon: Camera,
    badge: "Langkah 01",
    title: "Foto kamera langsung & GPS",
    text: "Mahasiswa atau pengunjung memotret titik sampah langsung dari kamera. Waktu WIB dan koordinat GPS terkunci otomatis pada foto.",
    previewLabel: "Kamera & GPS aktif",
    previewDetail: "-7.435260, 109.249090 • Watermark WIB",
  },
  {
    icon: Lock,
    badge: "Langkah 02",
    title: "Petugas mengunci tugas",
    text: "Petugas kebersihan menerima laporan baru dan mengambil tugas tersebut supaya tidak dikerjakan ganda oleh petugas lain.",
    previewLabel: "Status: Sedang Dibersihkan",
    previewDetail: "Dikunci oleh Petugas Kebersihan Kampus",
  },
  {
    icon: CheckCircle2,
    badge: "Langkah 03",
    title: "Bukti bersih transparan",
    text: "Setelah lokasi dibersihkan, petugas mengunggah foto bukti selesai yang bisa langsung dibandingkan di halaman Daftar Laporan.",
    previewLabel: "Status: Sudah Dibersihkan",
    previewDetail: "Foto sebelum & sesudah tersedia untuk civitas akademika",
  },
];

export function AlurSection() {
  const [step, setStep] = useState(0);
  const ActiveStepIcon = STEPS[step].icon;

  return (
    <SectionWrapper id="alur" className="bg-white text-slate-900">
      <div className="max-w-2xl">
        <h2 className={H2}>Perjalanan sebuah laporan</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Tiga tahap singkat dari laporan dikirim hingga area kampus kembali bersih.
        </p>
      </div>

      <div className="mt-8 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full origin-left bg-[#0F766E] transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }}
        />
      </div>

      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, badge, title, text }, i) => {
          const isActive = step === i;
          return (
            <li key={title}>
              <button
                type="button"
                onClick={() => setStep(i)}
                onMouseEnter={() => setStep(i)}
                className={`h-full w-full rounded-2xl border p-6 text-left transition-[transform,border-color,background-color] duration-200 active:scale-[0.98] ${
                  isActive
                    ? "-translate-y-0.5 border-[#0F766E] bg-teal-50/70"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className={`h-6 w-6 stroke-[1.5] ${
                      isActive ? "text-[#0F766E]" : "text-slate-500"
                    }`}
                  />
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {badge}
                  </span>
                </div>
                <span className="mt-4 block text-lg font-semibold text-slate-900">
                  {title}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-slate-600">
                  {text}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div
        key={step}
        className="rw-stage mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-white">
            <ActiveStepIcon className="h-5 w-5 stroke-[1.5]" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {STEPS[step].previewLabel}
            </p>
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              {STEPS[step].previewDetail}
            </p>
          </div>
        </div>
        <Link
          href="/lapor"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] transition-colors hover:text-[#115E59]"
        >
          Coba lapor sekarang
          <ArrowRight className="h-4 w-4 stroke-[1.5]" />
        </Link>
      </div>
    </SectionWrapper>
  );
}