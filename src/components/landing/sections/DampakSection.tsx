"use client";

import { useState } from "react";
import { ArrowRight, Bug, CloudRain, Droplets, Wind } from "lucide-react";
import { H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const IMPACTS = [
  {
    num: "01",
    icon: CloudRain,
    title: "Saluran tersumbat",
    text: "Plastik dan sisa kemasan minuman menghalangi aliran air. Saat hujan deras, genangan lebih mudah muncul di selasar gedung dan area parkir.",
    action: "Buang sampah ke tempat sampah terdekat setelah beraktivitas dan jangan meninggalkannya di selasar.",
    metric: "Risiko genangan di selasar dan area parkir",
  },
  {
    num: "02",
    icon: Bug,
    title: "Sarang pembawa penyakit",
    text: "Sisa makanan dan wadah minuman yang menumpuk menarik lalat, semut, serta kecoak di sekitar area belajar dan tempat makan.",
    action: "Kosongkan sisa minuman dan tutup rapat kemasan makanan sebelum dibuang ke tempat sampah.",
    metric: "Menjaga higienitas area kantin dan ruang belajar",
  },
  {
    num: "03",
    icon: Wind,
    title: "Bau menyengat",
    text: "Sampah organik dari sisa makanan cepat membusuk di udara lembap sehingga mengganggu kenyamanan civitas akademika yang melintas.",
    action: "Pisahkan sampah organik dan anorganik sesuai jenis tempat sampah agar lebih mudah diangkut petugas.",
    metric: "Kenyamanan ruang bersama bagi mahasiswa & dosen",
  },
  {
    num: "04",
    icon: Droplets,
    title: "Air tercemar",
    text: "Cairan dari tumpukan sampah basah dapat meresap ke tanah atau mengalir masuk ke selokan di sekitar kampus.",
    action: "Pastikan limbah cair atau sisa minuman dibuang pada wadah yang tertutup dan tidak bocor.",
    metric: "Menjaga kebersihan drainase lingkungan kampus",
  },
];

export function DampakSection() {
  const [activeImpact, setActiveImpact] = useState(0);
  const data = IMPACTS[activeImpact];
  const ActiveIcon = data.icon;

  return (
    <SectionWrapper id="dampak" className="bg-[#F8FAFC]">
      <div className="max-w-2xl">
        <h2 className={H2}>Apa akibatnya jika sampah dibiarkan</h2>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">
          Pilih salah satu kondisi di bawah untuk melihat dampaknya terhadap
          lingkungan kampus dan langkah pencegahannya.
        </p>
      </div>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {IMPACTS.map((imp, idx) => {
            const Icon = imp.icon;
            const isSelected = activeImpact === idx;
            return (
              <button
                key={imp.title}
                type="button"
                onClick={() => setActiveImpact(idx)}
                className={`flex w-full items-center justify-between gap-4 p-4 text-left transition-[background-color,transform] duration-200 first:rounded-t-2xl last:rounded-b-2xl active:scale-[0.99] sm:p-5 ${
                  isSelected ? "bg-teal-50" : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                    {imp.num}
                  </span>
                  <Icon
                    className={`h-5 w-5 shrink-0 stroke-[1.5] ${
                      isSelected ? "text-[#0F766E]" : "text-slate-500"
                    }`}
                  />
                  <span
                    className={`text-sm font-semibold sm:text-base ${
                      isSelected ? "text-[#0F766E]" : "text-slate-900"
                    }`}
                  >
                    {imp.title}
                  </span>
                </div>
                <ArrowRight
                  className={`h-4 w-4 shrink-0 stroke-[1.5] transition-transform duration-200 ${
                    isSelected ? "translate-x-0.5 text-[#0F766E]" : "text-slate-300"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div
          key={activeImpact}
          className="rw-stage rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E]">
              <ActiveIcon className="h-5 w-5 stroke-[1.5]" />
            </span>
            <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
              Dampak {data.num} / 04
            </span>
          </div>
          <h3 className="mt-5 text-2xl font-semibold text-slate-900">{data.title}</h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">{data.text}</p>
          <div className="mt-6 rounded-xl border border-teal-100 bg-teal-50 p-4">
            <p className="text-xs font-semibold text-[#0F766E]">Tindakan di area kampus</p>
            <p className="mt-1 text-sm text-slate-800">{data.action}</p>
          </div>
          <p className="mt-4 text-xs text-slate-500">Fokus: {data.metric}</p>
        </div>
      </div>
    </SectionWrapper>
  );
}