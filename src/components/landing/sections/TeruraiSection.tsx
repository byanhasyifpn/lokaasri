"use client";

import { useState } from "react";
import { BTN, H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const DECAY = [
  { name: "Sisa sayur",       time: "2–4 minggu",   approxDays: 21,     scale: 0.08, tip: "Bisa dijadikan kompos untuk tanaman."                  },
  { name: "Kertas",           time: "2–6 minggu",   approxDays: 35,     scale: 0.15, tip: "Simpan tetap kering agar bisa didaur ulang."           },
  { name: "Kantong plastik",  time: "10–20 tahun",  approxDays: 7300,   scale: 0.44, tip: "Bawa tas belanja kain sendiri dari rumah."             },
  { name: "Kaleng aluminium", time: "80–200 tahun", approxDays: 54750,  scale: 0.72, tip: "Kumpulkan dan pilah untuk didaur ulang."               },
  { name: "Botol plastik",    time: "450+ tahun",   approxDays: 164250, scale: 1,    tip: "Gunakan botol minum isi ulang."                        },
];

export function TeruraiSection() {
  const [decay, setDecay] = useState(0);
  const d = DECAY[decay];

  return (
    <SectionWrapper id="terurai" className="bg-slate-900 text-white">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className={H2}>Berapa lama sampah bertahan</h2>
          <p className="mt-3 text-sm text-slate-300 sm:text-base">
            Pilih jenis sampah untuk membandingkan perkiraan waktu terurainya.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-400 tabular-nums">
          {d.approxDays.toLocaleString("id-ID")} hari perkiraan
        </span>
      </div>

      <div className="mt-8 flex flex-wrap gap-2.5">
        {DECAY.map((item, i) => (
          <button
            key={item.name}
            type="button"
            onClick={() => setDecay(i)}
            aria-pressed={decay === i}
            className={`${BTN} ${
              decay === i
                ? "bg-yellow-400 font-semibold text-slate-950"
                : "border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950 p-6 sm:p-8">
        <div className="h-4 overflow-hidden rounded-full bg-slate-800 p-0.5">
          <div
            className="h-full origin-left rounded-full bg-teal-400 transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${d.scale})` }}
          />
        </div>
        <div className="mt-2 flex justify-between font-mono text-[11px] text-slate-500 tabular-nums">
          <span>2 minggu</span>
          <span>20 tahun</span>
          <span>150 tahun</span>
          <span>450+ tahun</span>
        </div>
        <div key={decay} className="rw-stage mt-6" aria-live="polite">
          <p className="text-3xl font-semibold tabular-nums sm:text-5xl">{d.time}</p>
          <p className="mt-2 text-sm text-teal-200">{d.tip}</p>
        </div>
      </div>
    </SectionWrapper>
  );
}
