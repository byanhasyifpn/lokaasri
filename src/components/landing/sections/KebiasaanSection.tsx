"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, type TargetAndTransition } from "framer-motion";
import { Check } from "lucide-react";
import { H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const HABITS = [
  "Membawa tas belanja sendiri",
  "Membuang sampah pada tempatnya",
  "Memisahkan sampah basah dan kering",
  "Menjaga selokan depan lapak tetap bersih",
  "Melaporkan tumpukan sampah yang saya temui",
];

const CONFETTI = ["#0F766E", "#F59E0B", "#38BDF8", "#84CC16"];

/** Sampah di adegan: tampil selama kebiasaannya belum dicentang. */
function Trash({ show, exit, children }: { show: boolean; exit: TargetAndTransition; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.g
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ ...exit, opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
        >
          {children}
        </motion.g>
      )}
    </AnimatePresence>
  );
}

function Scene({ done }: { done: boolean[] }) {
  const p = done.filter(Boolean).length / done.length;

  return (
    <svg viewBox="0 0 400 260" className="block w-full" aria-hidden="true">
      <motion.rect width="400" height="260" initial={false} animate={{ fill: p > 0.6 ? "#BAE6FD" : p > 0.2 ? "#E0EFE6" : "#D6D3C4" }} />
      <motion.g initial={false} animate={{ y: -p * 90 }} transition={{ type: "spring", stiffness: 60 }}>
        <motion.circle cx="340" cy="140" r="26" fill="#FBBF24" animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 3 }} />
      </motion.g>

      {/* lapak */}
      <path d="M95 80v110M285 80v110" stroke="#78350F" strokeWidth="7" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.path
          key={i}
          d={`M${80 + i * 37} 58h37v28a18.5 14 0 0 1-37 0z`}
          fill={i % 2 ? "#FFFBEB" : "#0F766E"}
          animate={{ y: [0, 3, 0] }}
          transition={{ repeat: Infinity, duration: 2.4, delay: i * 0.15 }}
        />
      ))}
      <rect x="105" y="145" width="170" height="14" rx="4" fill="#B45309" />
      {["#DC2626", "#F97316", "#65A30D", "#FACC15", "#7C3AED", "#DC2626", "#65A30D"].map((c, i) => (
        <circle key={i} cx={122 + i * 23} cy="136" r="11" fill={c} />
      ))}

      <rect y="190" width="400" height="70" fill="#A8A29E" />
      {/* selokan */}
      <motion.rect y="226" width="400" height="24" initial={false} animate={{ fill: done[3] ? "#38BDF8" : "#57534E" }} />
      {done[3] && (
        <motion.path
          d="M0 238q12-6 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0"
          fill="none"
          stroke="#E0F2FE"
          strokeWidth="3"
          strokeDasharray="30 20"
          animate={{ strokeDashoffset: [0, -100] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
        />
      )}

      {/* 1: kantong plastik beterbangan */}
      <Trash show={!done[0]} exit={{ x: 120, y: -180, rotate: 200 }}>
        <motion.path
          d="M40 105l8-14 6 12h8l6-12 8 14-5 30H45z"
          fill="#F8FAFC"
          stroke="#64748B"
          strokeWidth="2"
          animate={{ y: [0, -18, 0], x: [0, 10, 0], rotate: [-10, 12, -10] }}
          transition={{ repeat: Infinity, duration: 3 }}
        />
      </Trash>
      {/* 2: botol dan kertas berserakan */}
      <Trash show={!done[1]} exit={{ x: 130, y: -20, rotate: 180, scale: 0.2 }}>
        <rect x="150" y="202" width="30" height="12" rx="5" fill="#22D3EE" transform="rotate(-18 165 208)" />
        <path d="M195 214l8-11 12 3 2 10-13 4z" fill="#FEF3C7" />
      </Trash>
      {/* 3: sampah campur, berganti dua tong terpilah */}
      <Trash show={!done[2]} exit={{ y: 20, scale: 0 }}>
        <path d="M290 212q4-22 20-16q10-12 20 2q18-2 16 16z" fill="#854D0E" />
      </Trash>
      <AnimatePresence>
        {done[2] &&
          ["#16A34A", "#F59E0B"].map((c, i) => (
            <motion.g key={c} initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", bounce: 0.6, delay: i * 0.15 }}>
              <path d={`M${296 + i * 34} 178h28l-4 36h-20z`} fill={c} />
              <rect x={293 + i * 34} y="171" width="34" height="7" rx="3" fill={c} />
            </motion.g>
          ))}
      </AnimatePresence>
      {/* 4: sumbatan selokan */}
      <Trash show={!done[3]} exit={{ x: 260 }}>
        <path d="M70 240q8-14 20-4q14-10 22 5zM200 243l14-12 16 11z" fill="#A16207" />
      </Trash>
      {/* 5: tumpukan sampah dan lalat */}
      <Trash show={!done[4]} exit={{ y: -40, scale: 0 }}>
        <path d="M12 220q6-30 26-26q14-22 32 2q22 0 20 24z" fill="#44403C" />
        {[0, 1, 2].map((i) => (
          <motion.circle
            key={i}
            cx={30 + i * 18}
            cy={180 - (i % 2) * 10}
            r="2.5"
            fill="#1C1917"
            animate={{ x: [0, 10, -8, 0], y: [0, -8, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.1 + i * 0.3 }}
          />
        ))}
      </Trash>
    </svg>
  );
}

export function KebiasaanSection() {
  const [habits, setHabits] = useState<number[]>([]);
  const complete = habits.length === HABITS.length;
  const toggle = (i: number) =>
    setHabits((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  return (
    <SectionWrapper id="kebiasaan" className="bg-amber-50">
      <MotionConfig reducedMotion="user">
        <h2 className={H2}>Sudah seberapa peduli kamu hari ini</h2>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl bg-white shadow-xl shadow-amber-900/10 lg:sticky lg:top-24">
            <Scene done={HABITS.map((_, i) => habits.includes(i))} />

            {complete &&
              Array.from({ length: 28 }, (_, i) => (
                <motion.span
                  key={i}
                  className="pointer-events-none absolute top-0 h-3 w-2 rounded-sm"
                  style={{ left: `${(i * 37) % 100}%`, backgroundColor: CONFETTI[i % 4] }}
                  initial={{ y: -20, opacity: 1 }}
                  animate={{ y: 340, rotate: (i % 2 ? 1 : -1) * 540, opacity: 0 }}
                  transition={{ duration: 2 + (i % 5) * 0.3, delay: (i % 7) * 0.08 }}
                />
              ))}

            <div className="p-5">
              <div className="h-3 overflow-hidden rounded-full bg-amber-100">
                <motion.div
                  className="h-full origin-left bg-[#0F766E]"
                  initial={false}
                  animate={{ scaleX: habits.length / HABITS.length }}
                  transition={{ type: "spring", stiffness: 120, damping: 14 }}
                />
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={habits.length}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="mt-3 text-sm font-semibold tabular-nums text-slate-700"
                  aria-live="polite"
                >
                  {complete
                    ? "Semua kebiasaan sudah dilakukan hari ini."
                    : `${habits.length} dari ${HABITS.length} kebiasaan`}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <motion.div
            className="space-y-3"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            variants={{ show: { transition: { staggerChildren: 0.09 } } }}
          >
            {HABITS.map((h, i) => {
              const on = habits.includes(i);
              return (
                <motion.button
                  key={h}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(i)}
                  variants={{ hidden: { opacity: 0, x: 60 }, show: { opacity: 1, x: 0 } }}
                  whileHover={{ x: 6 }}
                  whileTap={{ scale: 0.96 }}
                  className={`relative flex w-full items-center gap-3.5 overflow-hidden rounded-2xl border-2 bg-white p-4 text-left text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                    on ? "border-[#0F766E] text-white" : "border-amber-100 text-slate-800"
                  }`}
                >
                  <motion.span
                    className="absolute inset-0 bg-[#0F766E]"
                    initial={false}
                    animate={{ clipPath: `circle(${on ? 150 : 0}% at 28px 50%)` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                  <motion.span
                    className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-current"
                    initial={false}
                    animate={{ rotate: on ? 360 : 0, scale: on ? [1, 1.35, 1] : 1 }}
                    transition={{ duration: 0.45 }}
                  >
                    {on && <Check className="h-4 w-4 stroke-[3]" />}
                  </motion.span>
                  <span className="relative">{h}</span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>
      </MotionConfig>
    </SectionWrapper>
  );
}