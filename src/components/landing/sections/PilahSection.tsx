"use client";

import { useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { Apple, BatteryWarning, Package, ShoppingBag, Trash2 } from "lucide-react";
import { BTN, H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const BINS = [
  { id: "organik",   label: "Organik",        body: "bg-emerald-600", lid: "bg-emerald-500", text: "text-white" },
  { id: "anorganik", label: "Anorganik",      body: "bg-amber-400",   lid: "bg-amber-300",   text: "text-slate-950" },
  { id: "b3",        label: "B3 (Berbahaya)", body: "bg-rose-600",    lid: "bg-rose-500",    text: "text-white" },
  { id: "residu",    label: "Residu",         body: "bg-slate-500",   lid: "bg-slate-400",   text: "text-white" },
];

const ITEMS = [
  { icon: Apple,          name: "Kulit buah",         bin: "organik",   why: "Berasal dari makhluk hidup dan mudah terurai." },
  { icon: Package,        name: "Kardus kering",      bin: "anorganik", why: "Kelompokkan bersama bahan daur ulang." },
  { icon: BatteryWarning, name: "Baterai bekas",      bin: "b3",        why: "Mengandung bahan berbahaya, jangan dicampur atau dibakar." },
  { icon: Trash2,         name: "Popok sekali pakai", bin: "residu",    why: "Sulit didaur ulang. Bungkus rapat sebelum dibuang." },
  { icon: ShoppingBag,    name: "Botol plastik",      bin: "anorganik", why: "Kosongkan, bilas, lalu remukkan agar hemat tempat." },
];

export function PilahSection() {
  const [item, setItem] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [phase, setPhase] = useState<"play" | "flying" | "feedback">("play");
  const [openBin, setOpenBin] = useState<string | null>(null);
  const [wrongBin, setWrongBin] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  const busy = useRef(false);
  const itemRef = useRef<HTMLDivElement>(null);
  const binRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const rotate = useMotionValue(0);

  const done = item >= ITEMS.length;
  const current = ITEMS[item];
  const score = results.filter(Boolean).length;
  const t = (seconds: number) => (reduce ? 0 : seconds);

  // Lempar sampah melengkung ke mulut tong
  const flyTo = async (id: string) => {
    const bin = binRefs.current[id]?.getBoundingClientRect();
    const el = itemRef.current?.getBoundingClientRect();
    if (!bin || !el) return;
    const tx = x.get() + bin.left + bin.width / 2 - (el.left + el.width / 2);
    const ty = y.get() + bin.top - (el.top + el.height / 2);
    await Promise.all([
      animate(x, tx, { duration: t(0.6), ease: "easeInOut" }),
      animate(y, [y.get(), Math.min(y.get(), ty) - 90, ty], { duration: t(0.6), ease: "easeInOut" }),
      animate(rotate, rotate.get() + 360, { duration: t(0.6) }),
      animate(scale, 0.6, { duration: t(0.6) }),
    ]);
  };

  const choose = async (id: string) => {
    if (busy.current || done) return;
    busy.current = true;
    setPhase("flying");
    setHover(null);
    const correct = id === current.bin;
    setOpenBin(id);
    await flyTo(id);
    if (!correct) {
      // Ditolak, lalu pindah ke tong yang benar
      setOpenBin(null);
      setWrongBin(id);
      await animate(scale, [0.6, 1, 0.85], { duration: t(0.5) });
      setOpenBin(current.bin);
      await flyTo(current.bin);
    }
    await Promise.all([
      animate(y, y.get() + 60, { duration: t(0.25), ease: "easeIn" }),
      animate(scale, 0, { duration: t(0.25) }),
    ]);
    setOpenBin(null);
    setResults((r) => [...r, correct]);
    setPhase("feedback");
  };

  const reset = (next: number) => {
    x.set(0); y.set(0); scale.set(1); rotate.set(0);
    setItem(next);
    setWrongBin(null);
    setPhase("play");
    busy.current = false;
  };

  const binAt = (px: number, py: number) =>
    BINS.find((b) => {
      const r = binRefs.current[b.id]?.getBoundingClientRect();
      if (!r) return false;
      const vx = px - window.scrollX;
      const vy = py - window.scrollY;
      return vx >= r.left && vx <= r.right && vy >= r.top && vy <= r.bottom;
    })?.id ?? null;

  return (
    <SectionWrapper id="pilah" className="bg-teal-50">
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: t(0.6) }}
      >
        <h2 className={H2}>Coba pilah sampah ini</h2>
        <p className="mt-2 text-sm text-slate-600">
          Seret sampah ke tong yang tepat, atau cukup ketuk tongnya.
        </p>
      </motion.div>

      <div className="relative mt-8 rounded-[2rem] bg-[#0B3B37] px-4 pb-8 pt-6 text-white sm:px-8">
        {/* Progres dan skor */}
        <div className="flex items-center gap-4">
          <div className="flex flex-1 gap-1.5">
            {ITEMS.map((it, i) => (
              <div key={it.name} className="h-2 flex-1 overflow-hidden rounded-full bg-white/15">
                <motion.div
                  className={`h-full origin-left ${results[i] ? "bg-emerald-400" : "bg-rose-400"}`}
                  initial={false}
                  animate={{ scaleX: i < results.length ? 1 : 0 }}
                  transition={{ duration: t(0.5) }}
                />
              </div>
            ))}
          </div>
          <motion.p
            key={score}
            initial={{ scale: reduce ? 1 : 1.6 }}
            animate={{ scale: 1 }}
            className="text-sm font-semibold tabular-nums"
          >
            Skor {score}/{ITEMS.length}
          </motion.p>
        </div>

        {/* Ban berjalan */}
        <div className="relative flex h-60 flex-col items-center justify-end">
          {!done ? (
            <motion.div
              key={item}
              initial={{ y: reduce ? 0 : -160, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", bounce: 0.55, duration: t(0.9) }}
              className="relative z-20 flex flex-col items-center"
            >
              <motion.div
                ref={itemRef}
                style={{ x, y, scale, rotate, touchAction: "none" }}
                drag={phase === "play"}
                dragMomentum={false}
                whileDrag={{ cursor: "grabbing" }}
                onDrag={(_, info) => setHover(binAt(info.point.x, info.point.y))}
                onDragEnd={(_, info) => {
                  const id = binAt(info.point.x, info.point.y);
                  if (id) return void choose(id);
                  setHover(null);
                  animate(x, 0, { type: "spring" });
                  animate(y, 0, { type: "spring" });
                }}
                className="cursor-grab"
              >
                <motion.span
                  animate={reduce || phase !== "play" ? { y: 0 } : { y: [0, -10, 0] }}
                  transition={{ repeat: phase === "play" ? Infinity : 0, duration: 1.8 }}
                  className="flex h-28 w-28 items-center justify-center rounded-full bg-white text-[#0F766E] shadow-2xl"
                >
                  <current.icon className="h-14 w-14 stroke-[1.5]" />
                </motion.span>
              </motion.div>
              <p className="mt-3 h-8 text-2xl font-semibold">
                {phase === "play" ? current.name : ""}
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ scale: reduce ? 1 : 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", bounce: 0.5 }}
              className="mb-6 text-center"
              role="status"
            >
              <p className="text-4xl font-semibold tabular-nums">Skor kamu {score} dari {ITEMS.length}</p>
              <p className="mt-2 text-teal-100">Akurasi pemilahan: {Math.round((score / ITEMS.length) * 100)}%</p>
              <button type="button" onClick={() => { setResults([]); reset(0); }}
                className={`${BTN} mt-5 bg-white text-[#0F766E] hover:bg-teal-100`}>
                Main lagi
              </button>
            </motion.div>
          )}
          <motion.div
            aria-hidden
            className="mt-2 h-4 w-full rounded-full"
            style={{ backgroundImage: "repeating-linear-gradient(110deg,#134e48 0 14px,#2dd4bf55 14px 28px)", backgroundSize: "119.2px 100%" }}
            animate={reduce ? undefined : { backgroundPositionX: ["0px", "119.2px"] }}
            transition={{ repeat: Infinity, ease: "linear", duration: 2 }}
          />
        </div>

        {/* Tong sampah */}
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {BINS.map((b) => {
            const active = openBin === b.id || hover === b.id;
            const count = results.filter((_, i) => ITEMS[i].bin === b.id).length;
            return (
              <motion.button
                key={b.id}
                ref={(el) => { binRefs.current[b.id] = el; }}
                type="button"
                disabled={phase !== "play" || done}
                onClick={() => choose(b.id)}
                whileHover={reduce ? undefined : { y: -6 }}
                whileTap={{ scale: 0.95 }}
                animate={wrongBin === b.id && !reduce ? { x: [0, -12, 12, -8, 8, 0] } : { x: 0, scale: active ? 1.06 : 1 }}
                className="relative rounded-b-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <motion.span
                  aria-hidden
                  className={`absolute -left-1 -right-1 -top-3 h-3 rounded-full ${b.lid}`}
                  style={{ originX: 0, originY: 1 }}
                  animate={{ rotate: active ? -38 : 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 14 }}
                />
                <span className={`flex h-28 flex-col items-center justify-center rounded-b-3xl rounded-t-md px-2 ${b.body} ${b.text}`}>
                  <span className="text-sm font-semibold">{b.label}</span>
                  <motion.span key={count} initial={{ scale: reduce ? 1 : 2 }} animate={{ scale: 1 }} className="mt-1 text-xs tabular-nums">
                    {count} item
                  </motion.span>
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Penjelasan */}
        <div aria-live="polite">
          <AnimatePresence>
            {phase === "feedback" && !done && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: t(0.35) }}
                className="overflow-hidden"
              >
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-4 text-slate-800">
                  <p className="text-sm font-medium">
                    {results[item] ? "Tepat. " : `Belum tepat, ${current.name.toLowerCase()} masuk ${BINS.find((b) => b.id === current.bin)?.label}. `}
                    {current.why}
                  </p>
                  <button type="button" onClick={() => reset(item + 1)}
                    className={`${BTN} bg-slate-900 text-white hover:bg-slate-800`}>
                    {item === ITEMS.length - 1 ? "Lihat skor" : "Lanjut"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Konfeti saat selesai */}
        {done && !reduce && (
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]">
            {Array.from({ length: 36 }, (_, i) => (
              <motion.span
                key={i}
                className={`absolute top-0 h-3 w-2 rounded-sm ${BINS[i % 4].lid}`}
                style={{ left: `${(i * 37) % 100}%` }}
                initial={{ y: -20, rotate: 0 }}
                animate={{ y: 700, rotate: i % 2 ? 540 : -540 }}
                transition={{ duration: 2 + (i % 5) * 0.3, delay: (i % 9) * 0.1, ease: "easeIn" }}
              />
            ))}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}