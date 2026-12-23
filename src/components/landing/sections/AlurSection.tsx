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
    text: "Warga memotret titik sampah langsung dari kamera. Stempel waktu WIB dan koordinat GPS terkunci otomatis di foto.",
    previewLabel: "Kamera & GPS aktif",
    previewDetail: "-7.424310, 109.239140 • Watermark WIB",
  },
  {
    icon: Lock,
    badge: "Langkah 02",
    title: "Petugas mengunci tugas",
    text: "Petugas kebersihan menerima notifikasi laporan baru dan mengambil tugas secara atomik agar tidak dikerjakan ganda.",
    previewLabel: "Status: Sedang Dibersihkan",
    previewDetail: "Dikunci oleh Petugas Kebersihan Pasar Wage",
  },
  {
    icon: CheckCircle2,
    badge: "Langkah 03",
    title: "Bukti bersih transparan",
    text: "Setelah lokasi dibersihkan, petugas mengunggah foto bukti selesai yang dapat dibandingkan langsung oleh warga.",
    previewLabel: "Status: Sudah Dibersihkan",
    previewDetail: "Foto sebelum & sesudah tersedia untuk publik",
  },
];

export function AlurSection() {
  const [step, setStep] = useState(0);
  const ActiveStepIcon = STEPS[step].icon;

  return (
    <SectionWrapper id="alur" className="bg-white">
      <h2 className={H2}>Perjalanan sebuah laporan</h2>
      <div className="mt-8 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full origin-left bg-[#0F766E] transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${(step + 1) / 3})` }}
        />
      </div>
      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, badge, title, text }, i) => (
          <li key={title}>
            <button
              type="button"
              onClick={() => setStep(i)}
              onMouseEnter={() => setStep(i)}
              className={`h-full w-full rounded-2xl border p-6 text-left transition-[transform,border-color,background-color] duration-200 active:scale-[0.98] ${
                step === i
                  ? "-translate-y-0.5 border-[#0F766E] bg-teal-50"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className="h-7 w-7 stroke-[1.5] text-[#0F766E]" />
                <span className="font-mono text-xs text-slate-400">{badge}</span>
              </div>
              <span className="mt-4 block text-lg font-semibold text-slate-900">{title}</span>
              <span className="mt-2 block text-sm leading-relaxed text-slate-600">{text}</span>
            </button>
          </li>
        ))}
      </ol>

      <div
        key={step}
        className="rw-stage mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white">
            <ActiveStepIcon className="h-5 w-5 stroke-[1.5]" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">{STEPS[step].previewLabel}</p>
            <p className="font-mono text-xs text-slate-500">{STEPS[step].previewDetail}</p>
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
