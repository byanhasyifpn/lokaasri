"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence, MotionValue, easeInOut, motion, transform, useMotionValue,
  useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { AlertTriangle, Camera, MapPin, Trash2 } from "lucide-react";
import { MAP_VIEWBOX, BUILDING_PATHS, MAIN_ROAD_PATHS } from "../data/PasarWageMapPaths";

// `kartu` = posisi kartu terhadap titik (desktop), agar tidak saling menimpa
const TITIK_SAMPAH = [
  { id: "tps-vihara", nama: "Akses Jl. Vihara", detail: "Tumpukan sampah organik & plastik pagi hari", berat: "~450 kg", warna: "#F97316", x: 34, y: 38, kartu: "right-4 bottom-4" },
  { id: "gerbang-katamso", nama: "Jl. Brigjend. Katamso No. 1", detail: "Sisa sayuran di bahu jalan gerbang utama", berat: "~320 kg", warna: "#EF4444", x: 58, y: 49, kartu: "left-4 bottom-2" },
  { id: "sisi-timur", nama: "Lorong Bongkar Muat Timur", detail: "Kardus & karung bekas menumpuk", berat: "~210 kg", warna: "#0EA5E9", x: 40, y: 66, kartu: "right-4 top-2" },
  { id: "sudut-selatan", nama: "Persimpangan Parkir Selatan", detail: "Kantong sampah liar belum terangkut", berat: "~180 kg", warna: "#EAB308", x: 68, y: 72, kartu: "left-4 top-2" },
];

type Titik = (typeof TITIK_SAMPAH)[number];

const ease = { ease: easeInOut };
const TITIK_MULAI = 0.46;
const TITIK_JARAK = 0.12;

function IsiKartu({ titik }: { titik: Titik }) {
  return (
    <>
      <div style={{ backgroundColor: titik.warna }} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
        <Trash2 className="h-4 w-4 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-tight lg:text-xs">{titik.nama}</p>
        <p className="mt-1 text-xs leading-snug text-slate-300 lg:text-[11px]">{titik.detail}</p>
        <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-white/10 px-1.5 py-0.5 text-[11px] font-medium text-amber-300">
          <AlertTriangle className="h-3 w-3" /> Est. {titik.berat}
        </span>
      </div>
    </>
  );
}

function Penanda({ titik, index, progress, aktif }: { titik: Titik; index: number; progress: MotionValue<number>; aktif: boolean }) {
  const mulai = TITIK_MULAI + index * TITIK_JARAK;
  const scale = useTransform(progress, [mulai, mulai + 0.1], [0.3, 1], ease);
  const opacity = useTransform(progress, [mulai, mulai + 0.08], [0, 1], ease);
  const y = useTransform(progress, [mulai + 0.01, mulai + 0.11], [16, 0], ease);

  return (
    <div style={{ left: `${titik.x}%`, top: `${titik.y}%` }} className="absolute">
      {/* Zona radius */}
      <motion.div style={{ scale, opacity, x: "-50%", y: "-50%" }} className="absolute h-24 w-24 md:h-36 md:w-36">
        <div
          style={{ borderColor: titik.warna, backgroundColor: `${titik.warna}30` }}
          className="h-full w-full rounded-full border border-dashed"
        />
      </motion.div>
      {/* Titik tengah */}
      <motion.div style={{ opacity, x: "-50%", y: "-50%" }} className="absolute">
        <span
          style={{ backgroundColor: titik.warna }}
          className={`block h-3.5 w-3.5 rounded-full border-2 border-white transition-transform duration-500 ${aktif ? "scale-150 lg:scale-100" : ""}`}
        />
      </motion.div>
      {/* Kartu desktop */}
      <motion.div
        style={{ opacity, y }}
        className={`absolute z-10 hidden w-56 items-start gap-2.5 rounded-xl border border-white/15 bg-[#0F172A]/90 p-3 text-white shadow-xl backdrop-blur-md lg:flex ${titik.kartu}`}
      >
        <IsiKartu titik={titik} />
      </motion.div>
    </div>
  );
}

export default function PasarWageMapScroll() {
  const containerRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const mobile = useMotionValue(0); // 1 = layar < 768px
  const [aktif, setAktif] = useState(-1);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => mobile.set(mq.matches ? 1 : 0);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [mobile]);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  // Spring lebih lembut agar gerakan tetap halus walau scroll wheel melompat
  const halus = useSpring(scrollYProgress, { stiffness: 65, damping: 24, mass: 0.4, restDelta: 0.0001 });
  const p = reduce ? scrollYProgress : halus;

  // Nilai intro berbeda untuk desktop dan mobile
  const intro = (desktop: number, hp: number, akhir: number) =>
    ([v, m]: number[]) => transform(v, [0, 0.18], [m ? hp : desktop, akhir], ease);

  const mapScale = useTransform([p, mobile], intro(0.66, 0.82, 1));
  const mapXNum = useTransform([p, mobile], intro(22, 0, 0));
  const mapYNum = useTransform([p, mobile], intro(8, -16, 0));
  const mapX = useTransform(mapXNum, (v) => `${v}%`);
  const mapY = useTransform(mapYNum, (v) => `${v}%`);
  const rotateX = useTransform([p, mobile], intro(28, 16, 0));
  const rotateZ = useTransform([p, mobile], intro(-18, -8, 0));
  const radius = useTransform(p, [0, 0.18], [28, 0], ease);

  const introOpacity = useTransform(p, [0, 0.12], [1, 0], ease);
  const introY = useTransform(p, [0, 0.12], [0, -48], ease);
  const introEvents = useTransform(introOpacity, (v) => (v < 0.1 ? "none" : "auto"));

  // Kamera: menyelam saat mulai gelap, lalu zoom out perlahan sebelum titik muncul
  const camera = useTransform(p, [0.04, 0.24, 0.48], [1, 1.55, 1], ease);
  const gelap = useTransform(p, [0.14, 0.28], [0, 1], ease);
  const jalan = useTransform(p, [0.24, 0.48], [0, 1], ease);
  const keluar = useTransform(p, [0.96, 1], [1, 0]);

  useMotionValueEvent(p, "change", (v) => {
    setAktif(
      v < TITIK_MULAI
        ? -1
        : Math.min(TITIK_SAMPAH.length - 1, Math.floor((v - TITIK_MULAI) / TITIK_JARAK))
    );
  });

  return (
    // id="peta" dipakai IntersectionObserver di LandingContent
    <section id="peta" ref={containerRef} className="relative h-[700vh] scroll-mt-4 bg-[#0B1220]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-20 h-32 bg-gradient-to-b from-white to-transparent" />

      <motion.div style={{ opacity: keluar }} className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-white">
        {/* Latar ikut menggelap agar tidak ada tepi putih */}
        <motion.div style={{ opacity: gelap }} className="absolute inset-0 bg-[#0F172A]" />

        <motion.div
          style={{
            scale: mapScale, x: mapX, y: mapY,
            rotateX: reduce ? 0 : rotateX,
            rotateZ: reduce ? 0 : rotateZ,
            borderRadius: radius,
            transformPerspective: 1200,
          }}
          className="absolute inset-0 overflow-hidden shadow-2xl"
        >
          <motion.div style={{ scale: reduce ? 1 : camera }} className="absolute inset-0">
            <div className="absolute inset-0 bg-[#E5E9F0]">
              <svg viewBox={MAP_VIEWBOX} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                {BUILDING_PATHS.map((d, i) => (
                  <path key={i} d={d} fill="#CBD5E1" stroke="#94A3B8" strokeWidth="0.6" />
                ))}
                {MAIN_ROAD_PATHS.map((d, i) => (
                  <path key={`r${i}`} d={d} fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                ))}
              </svg>
            </div>

            <motion.div style={{ opacity: gelap }} className="absolute inset-0 bg-[#0F172A]">
              <svg viewBox={MAP_VIEWBOX} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                {BUILDING_PATHS.map((d, i) => (
                  <path key={i} d={d} fill="#1E293B" stroke="#334155" strokeWidth="0.6" />
                ))}
                {MAIN_ROAD_PATHS.map((d, i) => (
                  <path key={`base${i}`} d={d} fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                ))}
                {MAIN_ROAD_PATHS.map((d, i) => (
                  <motion.path
                    key={`glow${i}`} d={d} fill="none"
                    stroke={i < 4 ? "#F59E0B" : "#D97706"}
                    strokeWidth={i < 4 ? 3.2 : 2.2}
                    strokeLinecap="round" strokeLinejoin="round"
                    style={{ pathLength: jalan, opacity: jalan }}
                  />
                ))}
              </svg>
              {TITIK_SAMPAH.map((titik, i) => (
                <Penanda key={titik.id} titik={titik} index={i} progress={p} aktif={aktif === i} />
              ))}
            </motion.div>

            <div className="pointer-events-none absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2">
              <div className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-lg">
                <MapPin className="h-4 w-4 text-teal-600" />
                <div>
                  <p className="text-xs font-bold leading-none text-slate-900">Pasar Wage</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">Purwokerto Timur</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Teks intro: di bawah pada mobile, di tengah-kiri pada desktop */}
        <motion.div
          style={{ opacity: introOpacity, y: introY, pointerEvents: introEvents }}
          className="absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-white via-white/90 via-40% to-transparent px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] md:justify-center md:bg-gradient-to-r md:px-16 md:pb-0"
        >
          <div className="max-w-md">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              Jl. Brigjend. Katamso No. 1 · Jl. Vihara
            </span>
            <h2 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
              Jangan tunggu numpuk <span className="text-teal-600">baru lapor.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 md:text-base">
              Gulir ke bawah untuk melihat jalur utama Pasar Wage dan empat titik kritis yang paling sering dilaporkan warga.
            </p>
            <a
              href="/lapor"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-slate-800 sm:inline-flex sm:w-auto"
            >
              <Camera className="h-4 w-4" /> Lapor dari lokasi →
            </a>
          </div>
        </motion.div>

        {/* Kartu bawah untuk mobile & tablet: satu titik per tahap scroll */}
        <div className="pointer-events-none absolute inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-10 mx-auto max-w-sm lg:hidden">
          <AnimatePresence mode="wait">
            {aktif >= 0 && (
              <motion.div
                key={TITIK_SAMPAH[aktif].id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-start gap-3 rounded-2xl border border-white/15 bg-[#0F172A]/95 p-4 text-white shadow-2xl"
              >
                <IsiKartu titik={TITIK_SAMPAH[aktif]} />
                <span className="ml-auto shrink-0 text-xs tabular-nums text-slate-400">
                  {aktif + 1}/{TITIK_SAMPAH.length}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-b from-transparent to-[#020617]" />
    </section>
  );
}