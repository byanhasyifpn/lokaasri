"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence, MotionValue, easeInOut, motion, transform, useMotionValue,
  useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { AlertTriangle, Camera, MapPin, Trash2 } from "lucide-react";
import { MAP_VIEWBOX, BUILDING_PATHS } from "../data/LokaAsriMapPaths";

const TITIK_SAMPAH = [
  { id: "gedung-dsp", nama: "Area Gedung DSP", detail: "Tumpukan sampah plastik & kertas di selasar", berat: "~45 kg", warna: "#F97316", x: 30, y: 46, kartu: "right-4 bottom-4" },
  { id: "parkir", nama: "Parkiran Kandang Kuda", detail: "Sisa kemasan minuman", berat: "~32 kg", warna: "#EF4444", x: 34, y: 78, kartu: "left-4 bottom-2" },
  { id: "kantin-kampus", nama: "Selasar Kantin Kampus", detail: "Sampah organik & wadah makanan", berat: "~65 kg", warna: "#0EA5E9", x: 86, y: 20, kartu: "right-4 top-2" },
  { id: "gedung-dc", nama: "Area Gedung DC", detail: "Kantong sampah liar belum terangkut", berat: "~20 kg", warna: "#EAB308", x: 74, y: 60, kartu: "left-4 top-2" },
];

type Titik = (typeof TITIK_SAMPAH)[number];

const ease = { ease: easeInOut };
const TITIK_MULAI = 0.46;
const TITIK_JARAK = 0.12;
const CAMERA_ZOOM = 1.65;

const KAMERA_STOPS = [
  0.04,
  0.24,
  0.42,
  ...TITIK_SAMPAH.map((_, i) => TITIK_MULAI + i * TITIK_JARAK + 0.04),
  0.96,
];

const KAMERA_SCALE = [1, 1.55, 1, ...TITIK_SAMPAH.map(() => CAMERA_ZOOM), 1];

const clampOffset = (val: number, limit = 38) => Math.max(-limit, Math.min(limit, val));

const KAMERA_X = [
  0, 0, 0,
  ...TITIK_SAMPAH.map((t) => clampOffset((50 - t.x) * 0.85)),
  0,
];

const KAMERA_Y = [
  0, 0, 0,
  ...TITIK_SAMPAH.map((t) => clampOffset((46 - t.y) * 0.75, 28)),
  0,
];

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
      <motion.div style={{ scale, opacity, x: "-50%", y: "-50%" }} className="absolute h-20 w-20 md:h-36 md:w-36">
        <div
          style={{ borderColor: titik.warna, backgroundColor: `${titik.warna}30` }}
          className="h-full w-full rounded-full border border-dashed"
        />
      </motion.div>
      <motion.div style={{ opacity, x: "-50%", y: "-50%" }} className="absolute">
        <span
          style={{ backgroundColor: titik.warna }}
          className={`block h-3.5 w-3.5 rounded-full border-2 border-white transition-transform duration-500 ${aktif ? "scale-150 lg:scale-100" : ""}`}
        />
      </motion.div>
      <motion.div
        style={{ opacity, y }}
        className={`absolute z-10 hidden w-56 items-start gap-2.5 rounded-xl border border-white/15 bg-[#0F172A]/90 p-3 text-white shadow-xl backdrop-blur-md lg:flex ${titik.kartu}`}
      >
        <IsiKartu titik={titik} />
      </motion.div>
    </div>
  );
}

export default function LokaAsriMapScroll() {
  const containerRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const mobile = useMotionValue(0);
  const [aktif, setAktif] = useState(-1);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => mobile.set(mq.matches ? 1 : 0);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [mobile]);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const halus = useSpring(scrollYProgress, { stiffness: 60, damping: 24, mass: 0.45, restDelta: 0.0001 });
  const p = reduce ? scrollYProgress : halus;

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

  const cameraScale = useTransform(p, KAMERA_STOPS, KAMERA_SCALE, ease);
  const cameraXNum = useTransform(p, KAMERA_STOPS, KAMERA_X, ease);
  const cameraYNum = useTransform(p, KAMERA_STOPS, KAMERA_Y, ease);
  const cameraX = useTransform(cameraXNum, (v) => `${v}%`);
  const cameraY = useTransform(cameraYNum, (v) => `${v}%`);

  const gelap = useTransform(p, [0.14, 0.28], [0, 1], ease);
  const labelOpacity = useTransform(p, [0.14, 0.24], [1, 0], ease);
  const gambarGedung = useTransform(p, [0.24, 0.44], [0, 1], ease);
  const keluar = useTransform(p, [0.96, 1], [1, 0]);

  useMotionValueEvent(p, "change", (v) => {
    setAktif(
      v < TITIK_MULAI
        ? -1
        : Math.min(TITIK_SAMPAH.length - 1, Math.floor((v - TITIK_MULAI) / TITIK_JARAK))
    );
  });

  return (
    <section id="hero" ref={containerRef} className="relative h-[800vh] scroll-mt-4 bg-[#0B1220]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-20 h-32 bg-gradient-to-b from-white to-transparent" />

      <motion.div style={{ opacity: keluar }} className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-white">
        <motion.div style={{ opacity: gelap }} className="absolute inset-0 bg-[#0F172A]" />

        <motion.div
          style={{
            scale: mapScale, x: mapX, y: mapY,
            rotateX: reduce ? 0 : rotateX,
            rotateZ: reduce ? 0 : rotateZ,
            borderRadius: radius,
            transformPerspective: 1200,
          }}
          className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#E5E9F0] shadow-2xl"
        >
          <motion.div style={{ opacity: gelap }} className="absolute inset-0 bg-[#0F172A]" />

          <motion.div
            style={{
              scale: reduce ? 1 : cameraScale,
              x: reduce ? "0%" : cameraX,
              y: reduce ? "0%" : cameraY,
            }}
            className="relative flex h-full w-full items-center justify-center"
          >
            <div className="relative aspect-[800/528] w-full max-w-none shrink-0 md:h-full md:w-auto md:min-w-full">
              <div className="absolute inset-0">
                <svg viewBox={MAP_VIEWBOX} className="h-full w-full">
                  {BUILDING_PATHS.map((d, i) => (
                    <path key={i} d={d} fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1" strokeLinejoin="round" />
                  ))}
                </svg>
              </div>

              <motion.div style={{ opacity: gelap }} className="absolute inset-0">
                <svg viewBox={MAP_VIEWBOX} className="h-full w-full">
                  {BUILDING_PATHS.map((d, i) => (
                    <path key={`base${i}`} d={d} fill="#1E293B" stroke="#334155" strokeWidth="1" strokeLinejoin="round" />
                  ))}
                  {BUILDING_PATHS.map((d, i) => (
                    <motion.path
                      key={`glow${i}`}
                      d={d}
                      fill="none"
                      stroke={i < 4 ? "#F59E0B" : "#D97706"}
                      strokeWidth={i < 4 ? 2.4 : 1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ pathLength: gambarGedung, opacity: gambarGedung }}
                    />
                  ))}
                </svg>
                {TITIK_SAMPAH.map((titik, i) => (
                  <Penanda key={titik.id} titik={titik} index={i} progress={p} aktif={aktif === i} />
                ))}
              </motion.div>

              <motion.div
                style={{ opacity: labelOpacity }}
                className="pointer-events-none absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2"
              >
                <div className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-lg">
                  <MapPin className="h-4 w-4 text-teal-600" />
                  <div>
                    <p className="text-xs font-bold leading-none text-slate-900">Telkom University</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">Purwokerto</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ opacity: introOpacity, y: introY, pointerEvents: introEvents }}
          className="absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-white via-white/90 via-40% to-transparent px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] md:justify-center md:bg-gradient-to-r md:px-16 md:pb-0"
        >
          <div className="max-w-md">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              Telkom University Purwokerto
            </span>
            <h2 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
              Jangan tunggu numpuk <span className="text-teal-600">baru lapor.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 md:text-base">
              Gulir ke bawah untuk melihat denah gedung Telkom University Purwokerto beserta contoh titik pemantauan kebersihan di area kampus.
            </p>
            <a
              href="/lapor"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-slate-800 sm:inline-flex sm:w-auto"
            >
              <Camera className="h-4 w-4" /> Lapor dari lokasi →
            </a>
          </div>
        </motion.div>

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