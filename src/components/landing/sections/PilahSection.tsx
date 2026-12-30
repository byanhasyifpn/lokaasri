"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { Apple, BatteryWarning, Coffee, CupSoda, Package } from "lucide-react";
import { BTN, H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const BINS = [
  { id: "organik",   label: "Organik",        body: "bg-emerald-50 border-emerald-200 text-emerald-950", lid: "bg-emerald-600", badge: "text-emerald-700" },
  { id: "anorganik", label: "Anorganik",      body: "bg-amber-50 border-amber-200 text-amber-950",       lid: "bg-amber-500",   badge: "text-amber-700" },
  { id: "b3",        label: "B3 (Berbahaya)", body: "bg-rose-50 border-rose-200 text-rose-950",          lid: "bg-rose-600",    badge: "text-rose-700" },
  { id: "residu",    label: "Residu",         body: "bg-slate-100 border-slate-300 text-slate-900",      lid: "bg-slate-500",   badge: "text-slate-600" },
];

const ITEMS = [
  { icon: Apple,          name: "Kulit & sisa buah",           bin: "organik",   why: "Berasal dari sisa makanan organik dan mudah terurai menjadi kompos." },
  { icon: Package,        name: "Kardus bekas kering",         bin: "anorganik", why: "Berbahan serat kertas kering yang bisa dikumpulkan untuk didaur ulang." },
  { icon: BatteryWarning, name: "Baterai bekas",               bin: "b3",        why: "Mengandung bahan kimia berbahaya; pisahkan agar tidak mencemari tanah dan air." },
  { icon: Coffee,         name: "Gelas kopi kertas berlapis",  bin: "residu",    why: "Memiliki lapisan plastik tipis di dalamnya sehingga sulit didaur ulang bersama kertas biasa." },
  { icon: CupSoda,        name: "Gelas & botol minuman plastik", bin: "anorganik", why: "Kosongkan sisa minuman terlebih dahulu agar tidak mengotori sampah daur ulang lain." },
];

const AUTO_NEXT_MS = 2200;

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

  const reset = (next: number) => {
    x.set(0); y.set(0); scale.set(1); rotate.set(0);
    setItem(next);
    setWrongBin(null);
    setPhase("play");
    busy.current = false;
  };

  useEffect(() => {
    if (phase !== "feedback" || done) return;
    const timer = window.setTimeout(() => {
      reset(item + 1);
    }, AUTO_NEXT_MS);
    return () => window.clearTimeout(timer);
  }, [phase, item, done]);

  const flyTo = async (id: string) => {
    const bin = binRefs.current[id]?.getBoundingClientRect();
    const el = itemRef.current?.getBoundingClientRect();
    if (!bin || !el) return;
    const tx = x.get() + bin.left + bin.width / 2 - (el.left + el.width / 2);
    const ty = y.get() + bin.top - (el.top + el.height / 2);
    await Promise.all([
      animate(x, tx, { duration: t(0.55), ease: "easeInOut" }),
      animate(y, [y.get(), Math.min(y.get(), ty) - 72, ty], { duration: t(0.55), ease: "easeInOut" }),
      animate(rotate, rotate.get() + 240, { duration: t(0.55) }),
      animate(scale, 0.55, { duration: t(0.55) }),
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
      setOpenBin(null);
      setWrongBin(id);
      await animate(scale, [0.55, 0.95, 0.8], { duration: t(0.45) });
      setOpenBin(current.bin);
      await flyTo(current.bin);
    }
    await Promise.all([
      animate(y, y.get() + 48, { duration: t(0.2), ease: "easeIn" }),
      animate(scale, 0, { duration: t(0.2) }),
    ]);
    setOpenBin(null);
    setResults((r) => [...r, correct]);
    setPhase("feedback");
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
    <SectionWrapper id="pilah" className="bg-[#F8FAFC]">
      <div className="max-w-2xl">
        <h2 className={H2}>Coba pilah sampah ini</h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Seret sampah ke tong yang tepat, atau cukup ketuk tongnya. Soal berlanjut otomatis setelah dipilih.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex flex-1 gap-1.5">
            {ITEMS.map((it, i) => (
              <div key={it.name} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  className={`h-full origin-left ${results[i] ? "bg-emerald-600" : "bg-rose-500"}`}
                  initial={false}
                  animate={{ scaleX: i < results.length ? 1 : 0 }}
                  transition={{ duration: t(0.4) }}
                />
              </div>
            ))}
          </div>
          <p className="text-sm font-medium text-slate-600 tabular-nums">
            Skor <span className="font-semibold text-slate-900">{score}</span>/{ITEMS.length}
          </p>
        </div>

        <div className="relative flex h-56 flex-col items-center justify-center border-b border-slate-100">
          {!done ? (
            <motion.div
              key={item}
              initial={{ y: reduce ? 0 : -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: t(0.35), ease: "easeOut" }}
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
                <span className="flex h-24 w-24 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-800 shadow-sm">
                  <current.icon className="h-11 w-11 stroke-[1.5]" />
                </span>
              </motion.div>
              <p className="mt-4 h-7 text-lg font-semibold text-slate-900 sm:text-xl">
                {phase === "play" ? current.name : ""}
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ scale: reduce ? 1 : 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: t(0.3) }}
              className="text-center"
              role="status"
            >
              <p className="text-3xl font-semibold text-slate-900 tabular-nums sm:text-4xl">
                {score} dari {ITEMS.length} tepat
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Akurasi pemilahan {Math.round((score / ITEMS.length) * 100)}%
              </p>
              <button
                type="button"
                onClick={() => { setResults([]); reset(0); }}
                className={`${BTN} mt-5 bg-slate-900 text-white hover:bg-slate-800`}
              >
                Ulangi
              </button>
            </motion.div>
          )}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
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
                whileHover={reduce ? undefined : { y: -3 }}
                whileTap={{ scale: 0.97 }}
                animate={wrongBin === b.id && !reduce ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0, scale: active ? 1.03 : 1 }}
                className="relative pt-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900"
              >
                <motion.span
                  aria-hidden
                  className={`absolute left-1 right-1 top-0 h-2 rounded-full ${b.lid}`}
                  style={{ originX: 0, originY: 1 }}
                  animate={{ rotate: active ? -24 : 0 }}
                  transition={{ type: "spring", stiffness: 280, damping: 18 }}
                />
                <span className={`flex h-24 flex-col items-center justify-center rounded-b-xl rounded-t-sm border px-2 transition-shadow ${b.body} ${active ? "shadow-md" : ""}`}>
                  <span className="text-sm font-semibold">{b.label}</span>
                  <span className={`mt-1 text-xs tabular-nums ${b.badge}`}>
                    {count} item
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-5 min-h-[3.5rem]">
          <AnimatePresence mode="wait">
            {phase === "feedback" && !done && (
              <motion.div
                key={item}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: t(0.25) }}
                className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
              >
                <p className="px-4 py-3 text-sm text-slate-700">
                  <span className={`font-semibold ${results[item] ? "text-emerald-700" : "text-rose-700"}`}>
                    {results[item] ? "Tepat. " : `Belum tepat, ${current.name.toLowerCase()} masuk ${BINS.find((b) => b.id === current.bin)?.label}. `}
                  </span>
                  {current.why}
                </p>
                <div className="h-1 w-full bg-slate-200">
                  <motion.div
                    className="h-full origin-left bg-[#0F766E]"
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: AUTO_NEXT_MS / 1000, ease: "linear" }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </SectionWrapper>
  );
}