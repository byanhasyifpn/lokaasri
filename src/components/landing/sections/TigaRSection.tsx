"use client";

import { useState } from "react";
import { Check, Leaf, Recycle, RefreshCw } from "lucide-react";
import { H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const THREE_R = [
  {
    icon: Leaf,
    title: "Reduce",
    sub: "Kurangi dari awal",
    list: [
      "Bawa tas belanja sendiri dari rumah",
      "Pilih barang tanpa kemasan plastik berlapis",
      "Beli bahan segar secukupnya agar tidak terbuang",
    ],
  },
  {
    icon: RefreshCw,
    title: "Reuse",
    sub: "Gunakan ulang",
    list: [
      "Pakai wadah tertutup sendiri untuk ikan dan daging",
      "Simpan kardus utuh untuk mengangkut dagangan",
      "Gunakan botol minum isi ulang selama beraktivitas",
    ],
  },
  {
    icon: Recycle,
    title: "Recycle",
    sub: "Daur ulang terpilah",
    list: [
      "Pisahkan botol plastik, kertas kering, dan kaleng",
      "Olah sisa sayur pasar menjadi kompos",
      "Setorkan barang layak daur ke bank sampah terdekat",
    ],
  },
];

export function TigaRSection() {
  const [r, setR] = useState(0);
  const RIcon = THREE_R[r].icon;

  return (
    <SectionWrapper id="3r" className="bg-[#0F766E] text-white">
      <h2 className={H2}>Kebiasaan 3R di pasar</h2>
      <div className="mt-8 grid grid-cols-3 gap-3">
        {THREE_R.map((x, i) => (
          <button
            key={x.title}
            type="button"
            onClick={() => setR(i)}
            aria-pressed={r === i}
            className={`border-b-2 py-3 text-left transition-[border-color,opacity,transform] duration-200 active:scale-[0.98] ${
              r === i
                ? "border-yellow-400 opacity-100"
                : "border-white/40 opacity-65 hover:opacity-90"
            }`}
          >
            <span className="block text-xl font-semibold sm:text-3xl">{x.title}</span>
            <span className="text-xs text-teal-100 sm:text-sm">{x.sub}</span>
          </button>
        ))}
      </div>
      <div
        key={r}
        className="rw-stage mt-10 grid items-center gap-8 rounded-2xl border border-white/30 bg-teal-700 p-6 sm:grid-cols-[0.8fr_1.4fr] sm:p-8"
      >
        <div className="flex flex-col items-center justify-center rounded-xl bg-teal-950 py-10">
          <RIcon className="h-24 w-24 stroke-[1.5] text-yellow-300" />
          <span className="mt-3 text-sm font-medium text-teal-100">
            {THREE_R[r].title} • {THREE_R[r].sub}
          </span>
        </div>
        <ul className="space-y-4">
          {THREE_R[r].list.map((t) => (
            <li key={t} className="flex items-start gap-3 text-base">
              <Check className="mt-0.5 h-5 w-5 shrink-0 stroke-[1.5] text-yellow-300" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </SectionWrapper>
  );
}
