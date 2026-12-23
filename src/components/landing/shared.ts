import type { ReactNode } from "react";

export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
export const H2 = "text-3xl font-semibold tracking-[-0.025em] sm:text-5xl";
export const BTN =
  "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition-[transform,background-color,border-color,color,opacity] duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2";

export const NAV_SECTIONS = [
  { id: "hero",       label: "Beranda" },
  { id: "dampak",     label: "Dampak"  },
  { id: "terurai",    label: "Urai"    },
  { id: "pilah",      label: "Pilah"   },
  { id: "3r",         label: "3R"      },
  { id: "alur",       label: "Alur"    },
  { id: "peta",       label: "Peta"    },
  { id: "statistik",  label: "Angka"   },
  { id: "kebiasaan",  label: "Aksi"    },
  { id: "faq",        label: "FAQ"     },
] as const;

export type SectionProps = {
  id?: string;
  children: ReactNode;
  className?: string;
};
