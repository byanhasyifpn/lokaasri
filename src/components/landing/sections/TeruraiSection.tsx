"use client";

import { useState } from "react";
import { H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const DECAY = [
  {
    name: "Sisa makanan",
    time: "2–4 minggu",
    approxDays: 21,
    scale: 0.06,
    note: "Organik",
    tip: "Pisahkan ke wadah organik agar tidak memicu bau di area kantin dan bisa diolah jadi kompos.",
  },
  {
    name: "Kertas tugas & print",
    time: "2–6 minggu",
    approxDays: 35,
    scale: 0.1,
    note: "Kertas",
    tip: "Gunakan kedua sisi kertas sebelum dibuang dan simpan tetap kering agar mudah didaur ulang.",
  },
  {
    name: "Gelas kopi plastik",
    time: "10–30 tahun",
    approxDays: 7300,
    scale: 0.36,
    note: "Plastik tipis",
    tip: "Kosongkan sisa minuman sebelum dibuang, atau biasakan bawa tumbler sendiri ke kelas.",
  },
  {
    name: "Kaleng aluminium",
    time: "80–200 tahun",
    approxDays: 54750,
    scale: 0.68,
    note: "Logam",
    tip: "Kumpulkan di tempat sampah anorganik karena aluminium bisa didaur ulang berulang kali.",
  },
  {
    name: "Botol plastik",
    time: "450+ tahun",
    approxDays: 164250,
    scale: 1,
    note: "Plastik PET",
    tip: "Manfaatkan dispenser air minum kampus dan kurangi pembelian air kemasan sekali pakai.",
  },
];

export function TeruraiSection() {
  const [selected, setSelected] = useState(4);
  const d = DECAY[selected];

  return (
    <SectionWrapper id="terurai" className="bg-white text-slate-900">
      <div className="max-w-2xl">
        <h2 className={H2}>Berapa lama sampah bertahan</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Perbandingan perkiraan waktu terurai sampah yang paling sering ditemui di area kampus. Klik salah satu baris untuk melihat sarannya.
        </p>
      </div>

      <div className="mt-10 border-t border-slate-200">
        {DECAY.map((item, i) => {
          const isActive = selected === i;
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => setSelected(i)}
              aria-expanded={isActive}
              className={`group w-full border-b border-slate-200 py-4 text-left transition-colors sm:py-5 ${
                isActive ? "bg-slate-50/80" : "hover:bg-slate-50/50"
              }`}
            >
              <div className="grid grid-cols-1 items-center gap-3 px-2 sm:grid-cols-[200px_1fr_110px] sm:gap-6 sm:px-4">
                <div className="flex items-baseline justify-between sm:block">
                  <p className={`text-sm sm:text-[15px] ${isActive ? "font-semibold text-slate-900" : "font-medium text-slate-700"}`}>
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-400 sm:mt-0.5">{item.note}</p>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      isActive ? "bg-[#0F766E]" : "bg-slate-300 group-hover:bg-slate-400"
                    }`}
                    style={{ width: `${item.scale * 100}%` }}
                  />
                </div>

                <p className={`text-sm tabular-nums sm:text-right ${isActive ? "font-semibold text-[#0F766E]" : "font-medium text-slate-500"}`}>
                  {item.time}
                </p>
              </div>

              {isActive && (
                <div className="mt-3 px-2 sm:pl-[calc(200px+2.5rem)] sm:pr-4">
                  <p className="text-sm leading-relaxed text-slate-600">
                    {item.tip}{" "}
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      (~{item.approxDays.toLocaleString("id-ID")} hari)
                    </span>
                  </p>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </SectionWrapper>
  );
}