"use client";

import { useEffect, useState, type PointerEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type TargetAndTransition,
} from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { H2 } from "../shared";
import { SectionWrapper } from "../SectionWrapper";

const HABITS = [
  { label: "Membawa tumbler sendiri ke kampus", effect: "Gelas plastik tidak lagi beterbangan.", spot: [56, 112] },
  { label: "Membuang sampah pada tempatnya", effect: "Jalur pejalan kaki kembali bersih.", spot: [168, 228] },
  { label: "Memilah sampah organik dan anorganik", effect: "Dua tong terpilah sudah terpasang.", spot: [327, 200] },
  { label: "Mengurangi cetak kertas yang tidak perlu", effect: "Kertas tidak lagi berserakan di taman.", spot: [112, 188] },
  { label: "Melaporkan tumpukan sampah yang saya temui", effect: "Tumpukan di bawah pohon sudah diangkut.", spot: [40, 226] },
];

const SOFT = { type: "spring", stiffness: 90, damping: 18 } as const;

function Spot({
  show,
  highlight,
  center,
  exit,
  onPick,
  children,
}: {
  show: boolean;
  highlight: boolean;
  center: number[];
  exit: TargetAndTransition;
  onPick: () => void;
  children: ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.g
          className="cursor-pointer"
          onClick={onPick}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          exit={{ ...exit, opacity: 0, transition: { duration: 0.7, ease: [0.4, 0, 0.2, 1] } }}
        >
          <circle cx={center[0]} cy={center[1]} r="28" fill="transparent" />
          {highlight && (
            <motion.circle
              cx={center[0]}
              cy={center[1]}
              r="26"
              fill="none"
              stroke="#0F766E"
              strokeWidth="2"
              strokeDasharray="5 5"
              initial={{ opacity: 0, scale: 1.4 }}
              animate={{ opacity: 1, scale: 1, rotate: 90 }}
              transition={{ duration: 0.5 }}
            />
          )}
          {children}
        </motion.g>
      )}
    </AnimatePresence>
  );
}

function Tree({ x, grow }: { x: number; grow: number }) {
  return (
    <g transform={`translate(${x} 196)`}>
      <path d="M0 0V-52M0-30l-10-12M0-36l10-12" stroke="#6B5444" strokeWidth="5" strokeLinecap="round" fill="none" />
      <motion.g initial={false} animate={{ scale: 0.55 + grow * 0.45 }} transition={SOFT}>
        <motion.g
          animate={{ rotate: [-1.5, 1.5, -1.5] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
        >
          <circle cx="0" cy="-70" r="22" fill="#3F7D58" />
          <circle cx="-17" cy="-56" r="16" fill="#4C8C64" />
          <circle cx="17" cy="-56" r="16" fill="#356B4C" />
        </motion.g>
      </motion.g>
    </g>
  );
}

function Student({ delay, shirt, duration }: { delay: number; shirt: string; duration: number }) {
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.g
        initial={{ x: -30 }}
        animate={{ x: 430 }}
        transition={{ repeat: Infinity, duration, delay, ease: "linear" }}
      >
        <motion.g animate={{ y: [0, -2, 0] }} transition={{ repeat: Infinity, duration: 0.5 }}>
          <path d="M-3 232l-4 14M3 232l5 14" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <rect x="-7" y="213" width="14" height="21" rx="6" fill={shirt} />
          <rect x="-12" y="216" width="7" height="14" rx="3" fill="#334155" />
          <circle cx="0" cy="206" r="6" fill="#C68E6A" />
        </motion.g>
      </motion.g>
    </motion.g>
  );
}

function Scene({
  done,
  active,
  onPick,
}: {
  done: boolean[];
  active: number | null;
  onPick: (i: number) => void;
}) {
  const count = done.filter(Boolean).length;
  const p = count / done.length;

  const progress = useSpring(p, { stiffness: 50, damping: 18 });
  useEffect(() => progress.set(p), [p, progress]);

  const sky = useTransform(progress, [0, 0.5, 1], ["#CBC9C0", "#D3E3E6", "#C3E0EE"]);
  const lawn = useTransform(progress, [0, 1], ["#9A9878", "#7FA86B"]);
  const sunY = useTransform(progress, [0, 1], [120, 42]);

  const pointer = useMotionValue(0);
  const smooth = useSpring(pointer, { stiffness: 80, damping: 20 });
  const far = useTransform(smooth, [-0.5, 0.5], [6, -6]);
  const near = useTransform(smooth, [-0.5, 0.5], [-3, 3]);

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    pointer.set((e.clientX - box.left) / box.width - 0.5);
  };

  const spot = (i: number) => ({
    show: !done[i],
    highlight: active === i,
    center: HABITS[i].spot,
    onPick: () => onPick(i),
  });

  return (
    <svg
      viewBox="0 0 400 260"
      className="block w-full touch-manipulation"
      aria-hidden="true"
      onPointerMove={move}
      onPointerLeave={() => pointer.set(0)}
    >
      <motion.rect width="400" height="260" style={{ fill: sky }} />
      <motion.circle cx="345" r="20" fill="#F2C14E" style={{ cy: sunY }} />

      <motion.g style={{ x: far }}>
        {[
          [60, 40, 38],
          [240, 26, 52],
        ].map(([x, y, d]) => (
          <motion.path
            key={x}
            d={`M${x} ${y}a12 12 0 0 1 22-5a10 10 0 0 1 17 7h7a7 7 0 0 1 0 14h-48a8 8 0 0 1 2-16z`}
            fill="#fff"
            opacity="0.8"
            animate={{ x: [-16, 16, -16] }}
            transition={{ repeat: Infinity, duration: d / 2.5, ease: "easeInOut" }}
          />
        ))}

        <path d="M92 100h216v84H92z" fill="#B7694F" />
        <path d="M160 82h80v102h-80z" fill="#C57A5F" />
        <path d="M86 100h74v-8H92zM240 100h74l-6-8h-68zM150 84l50-30 50 30z" fill="#6E3F36" />
        <circle cx="200" cy="72" r="9" fill="#F8FAFC" />
        <motion.path
          d="M200 72v-6"
          stroke="#334155"
          strokeWidth="1.5"
          style={{ originX: "200px", originY: "72px", transformBox: "view-box" }}
          initial={false}
          animate={{ rotate: count * 72 }}
          transition={SOFT}
        />
        <path d="M200 72h5" stroke="#334155" strokeWidth="1.5" />

        {[104, 132, 252, 280].map((x, col) =>
          [112, 144].map((y, row) => (
            <motion.rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="16"
              height="20"
              rx="2"
              initial={false}
              animate={{ fill: count > col + row ? "#BFE3EF" : "#6F6A66" }}
              transition={{ duration: 0.5, delay: row * 0.1 }}
            />
          )),
        )}
        <rect x="170" y="96" width="60" height="13" rx="2" fill="#F8FAFC" />
        <text x="200" y="105.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#334155">
          KAMPUS
        </text>
        {[170, 190, 210, 226].map((x) => (
          <rect key={x} x={x} y="116" width="4" height="68" fill="#F1E9E0" />
        ))}
        <path d="M182 184v-34a18 18 0 0 1 36 0v34z" fill="#4A2F2A" />
      </motion.g>

      <motion.rect y="182" width="400" height="78" style={{ fill: lawn }} />
      <path d="M180 182h40l20 28H160z" fill="#D6D3D1" />
      <path d="M0 210h400v42H0z" fill="#D6D3D1" />
      <path d="M0 231h400" stroke="#B8B4B0" strokeDasharray="14 10" />

      <motion.g style={{ x: near }}>
        <Tree x={42} grow={p} />
        <Tree x={366} grow={p} />
        <path d="M250 196h38M254 196v9M284 196v9M250 188h38" stroke="#6B5444" strokeWidth="4" />

        <AnimatePresence>
          {count >= 2 && <Student key="a" delay={0} duration={11} shirt="#0F766E" />}
          {count >= 4 && <Student key="b" delay={3} duration={14} shirt="#475569" />}
        </AnimatePresence>

        <Spot {...spot(0)} exit={{ x: 110, y: -140, rotate: 160 }}>
          <motion.g
            animate={{ y: [0, -12, 0], rotate: [-9, 10, -9] }}
            transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}
          >
            <path d="M46 102h20l-4 26H50z" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.5" />
            <path d="M44 102h24M58 102l5-14" stroke="#64748B" strokeWidth="2.5" />
          </motion.g>
        </Spot>

        <Spot {...spot(1)} exit={{ x: 155, y: -30, rotate: 240, scale: 0.15 }}>
          <rect x="146" y="224" width="28" height="11" rx="5" fill="#7DBBC9" transform="rotate(-16 160 230)" />
          <path d="M180 232l7-11 13 3 1 10-13 3z" fill="#F5F0DC" />
          <path d="M164 242l12-5 6 8-12 3z" fill="#A8743A" />
        </Spot>

        <Spot {...spot(2)} exit={{ y: 18, scale: 0 }}>
          <path d="M305 212q4-22 20-15q9-12 19 2q17-2 14 13z" fill="#7A5230" />
          <path d="M318 196l10-8 6 11z" fill="#E2E8F0" />
        </Spot>
        <AnimatePresence>
          {done[2] &&
            ["#3F7D58", "#D29A3A"].map((c, i) => (
              <motion.g
                key={c}
                initial={{ y: -70, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
                transition={{ type: "spring", bounce: 0.45, delay: i * 0.12 }}
              >
                <path d={`M${304 + i * 25} 184h21l-3 28h-15z`} fill={c} />
                <rect x={302 + i * 25} y="178" width="25" height="6" rx="3" fill={c} />
              </motion.g>
            ))}
        </AnimatePresence>

        <Spot {...spot(3)} exit={{ x: -60, y: -120, rotate: -200 }}>
          {[
            [94, 184, -20],
            [112, 192, 14],
            [126, 180, 35],
          ].map(([x, y, r], i) => (
            <motion.g
              key={x}
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 2 + i * 0.4 }}
            >
              <rect x={x} y={y} width="12" height="15" fill="#fff" stroke="#94A3B8" transform={`rotate(${r} ${x} ${y})`} />
            </motion.g>
          ))}
        </Spot>

        <Spot {...spot(4)} exit={{ y: -30, scale: 0 }}>
          <path d="M14 244q4-30 24-25q13-22 28 1q20 1 16 24z" fill="#4B4845" />
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={28 + i * 16}
              cy={208 - (i % 2) * 8}
              r="2"
              fill="#1C1917"
              animate={{ x: [0, 9, -7, 0], y: [0, -7, 5, 0] }}
              transition={{ repeat: Infinity, duration: 1.2 + i * 0.3 }}
            />
          ))}
        </Spot>
      </motion.g>

      <AnimatePresence>
        {p === 1 &&
          Array.from({ length: 9 }, (_, i) => (
            <motion.g
              key={i}
              initial={{ x: 40 + i * 40, y: 215, opacity: 0 }}
              animate={{
                x: 40 + i * 40 + (i - 4) * 6,
                y: [215, 30 + (i % 3) * 22, 250],
                rotate: (i % 2 ? 1 : -1) * 360,
                opacity: [0, 1, 1, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.2, delay: (i % 4) * 0.12, ease: "easeInOut" }}
            >
              <path d="M-11 0L0-5L11 0L0 5z" fill="#1E293B" />
              <path d="M-5 3v4q5 3 10 0V3" fill="#1E293B" />
              <path d="M0 0l9 3v6" stroke="#D29A3A" strokeWidth="1.5" fill="none" />
            </motion.g>
          ))}
      </AnimatePresence>
    </svg>
  );
}

export function KebiasaanSection() {
  const [habits, setHabits] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const complete = habits.length === HABITS.length;
  const done = HABITS.map((_, i) => habits.includes(i));
  const toggle = (i: number) =>
    setHabits((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  return (
    <SectionWrapper id="kebiasaan" className="bg-slate-50">
      <MotionConfig reducedMotion="user">
        <h2 className={H2}>Sudah seberapa peduli kamu di kampus hari ini?</h2>

        <div className="mt-8 flex flex-col gap-6 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-8">
          <div className="sticky top-20 z-10 overflow-hidden rounded-3xl border border-slate-200 bg-white lg:top-24">
            <Scene done={done} active={active} onPick={toggle} />

            <div className="px-5 py-4">
              <div className="flex gap-1.5">
                {HABITS.map((h, i) => (
                  <div key={h.label} className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      className="h-full origin-left bg-[#0F766E]"
                      initial={false}
                      animate={{ scaleX: i < habits.length ? 1 : 0 }}
                      transition={SOFT}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-3 flex min-h-8 items-center justify-between gap-3">
                <p className="text-sm font-semibold tabular-nums text-slate-700" aria-live="polite">
                  {complete
                    ? "Kampusmu bersih. Semua kebiasaan terlaksana."
                    : `${habits.length} dari ${HABITS.length} kebiasaan`}
                </p>
                <AnimatePresence>
                  {habits.length > 0 && (
                    <motion.button
                      type="button"
                      onClick={() => setHabits([])}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Ulangi
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <ul className="space-y-1" onPointerLeave={() => setActive(null)}>
            {HABITS.map((h, i) => {
              const on = done[i];
              return (
                <motion.li key={h.label} layout="position" transition={SOFT}>
                  <motion.button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(i)}
                    onHoverStart={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    whileTap={{ scale: 0.98 }}
                    className="relative flex w-full items-start gap-3.5 rounded-2xl p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E]"
                  >
                    {active === i && (
                      <motion.span
                        layoutId="kebiasaan-hover"
                        className="absolute inset-0 rounded-2xl bg-white shadow-sm ring-1 ring-slate-200"
                        transition={{ type: "spring", stiffness: 350, damping: 32 }}
                      />
                    )}
                    <motion.span
                      className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2"
                      initial={false}
                      animate={{
                        backgroundColor: on ? "#0F766E" : "#FFFFFF",
                        borderColor: on ? "#0F766E" : "#CBD5E1",
                        scale: on ? [1, 1.2, 1] : 1,
                      }}
                      transition={{ duration: 0.35 }}
                    >
                      <Check
                        className={`h-4 w-4 stroke-[3] text-white transition-all duration-300 ${
                          on ? "scale-100 opacity-100" : "scale-50 opacity-0"
                        }`}
                      />
                    </motion.span>
                    <span className="relative min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-slate-800">{h.label}</span>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span
                            className="block overflow-hidden text-sm text-[#0F766E]"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                          >
                            {h.effect}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </motion.button>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </MotionConfig>
    </SectionWrapper>
  );
}