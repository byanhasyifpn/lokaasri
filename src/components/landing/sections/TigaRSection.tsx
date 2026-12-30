"use client";

import { useState } from "react";
import { Check, Leaf, Recycle, RefreshCw } from "lucide-react";

import { SectionWrapper } from "../SectionWrapper";

const THREE_R = [
  {
    id: "reduce",
    num: "01",
    icon: Leaf,
    title: "Reduce",
    sub: "Kurangi dari awal",
    desc: "Langkah paling efektif adalah mencegah sampah muncul sejak sebelum masuk tas atau meja kelas.",
    list: [
      "Kumpulkan tugas dalam format digital jika tidak diminta cetak",
      "Tolak sedotan atau kantong plastik saat membeli minum di kantin",
      "Pesan makanan secukupnya agar tidak ada sisa terbuang",
    ],
  },
  {
    id: "reuse",
    num: "02",
    icon: RefreshCw,
    title: "Reuse",
    sub: "Gunakan ulang",
    desc: "Memperpanjang masa pakai barang harian di kampus menghemat biaya sekaligus mengurangi timbulan plastik.",
    list: [
      "Bawa tumbler sendiri dan isi ulang di dispenser air kampus",
      "Gunakan kotak makan saat membeli makanan untuk dibawa ke selasar",
      "Manfaatkan sisi belakang kertas bekas print untuk catatan atau coretan",
    ],
  },
  {
    id: "recycle",
    num: "03",
    icon: Recycle,
    title: "Recycle",
    sub: "Daur ulang terpilah",
    desc: "Sampah yang masih bernilai baru bisa diolah jika dipisahkan sejak awal sesuai tempat sampah di kampus.",
    list: [
      "Kosongkan dan pisahkan botol plastik, kaleng, serta kertas kering",
      "Buang sisa makanan kantin ke tempat sampah organik agar tidak mencemari plastik",
      "Pisahkan baterai bekas atau limbah elektronik ke wadah khusus B3",
    ],
  },
];

export function TigaRSection() {
  const [active, setActive] = useState(0);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const current = THREE_R[active];
  const CurrentIcon = current.icon;

  const toggleItem = (key: string) => {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const doneCount = current.list.filter(
    (_, idx) => checked[`${current.id}-${idx}`]
  ).length;

  return (
    <SectionWrapper id="3r" className="bg-white text-slate-900">
      <div className="max-w-2xl">
        <h2>Kebiasaan 3R di kampus</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Tiga langkah sederhana yang bisa langsung diterapkan saat berkuliah. Centang kebiasaan yang sudah kamu lakukan.
        </p>
      </div>

      <div className="mt-10 border-b border-slate-200">
        <div
          className="grid grid-cols-3 gap-2 sm:flex sm:gap-8"
          role="tablist"
          aria-label="Kategori 3R"
        >
          {THREE_R.map((item, i) => {
            const isActive = active === i;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(i)}
                className={`relative -mb-px border-b-2 pb-3.5 text-left transition-colors duration-200 ${
                  isActive
                    ? "border-[#0F766E] text-slate-900"
                    : "border-transparent text-slate-400 hover:text-slate-700"
                }`}
              >
                <span className="flex items-baseline gap-2">
                  <span className="font-mono text-xs tabular-nums">{item.num}</span>
                  <span className="text-base font-semibold sm:text-xl">{item.title}</span>
                </span>
                <span className="mt-0.5 hidden text-xs sm:block">{item.sub}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        key={current.id}
        className="rw-stage mt-8 grid items-start gap-8 md:grid-cols-[0.85fr_1.4fr] md:gap-12"
      >
        <div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E]">
            <CurrentIcon className="h-5 w-5 stroke-[1.5]" />
          </span>
          <h3 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
            {current.title} — {current.sub}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            {current.desc}
          </p>
          <p className="mt-5 font-mono text-xs text-slate-400 tabular-nums">
            {doneCount} / {current.list.length} diterapkan
          </p>
        </div>

        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {current.list.map((text, idx) => {
            const key = `${current.id}-${idx}`;
            const isChecked = !!checked[key];
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => toggleItem(key)}
                  aria-pressed={isChecked}
                  className="flex w-full items-start gap-3.5 py-4 text-left transition-colors hover:bg-slate-50/70 sm:px-2"
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      isChecked
                        ? "border-[#0F766E] bg-[#0F766E] text-white"
                        : "border-slate-300 bg-white text-transparent"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.2]" />
                  </span>
                  <span
                    className={`text-sm leading-relaxed transition-colors sm:text-[15px] ${
                      isChecked ? "text-slate-400 line-through" : "text-slate-800"
                    }`}
                  >
                    {text}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </SectionWrapper>
  );
}