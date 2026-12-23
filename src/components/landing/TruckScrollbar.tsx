"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

const TRASH = ["#65a30d", "#0ea5e9", "#a16207", "#94a3b8", "#f97316", "#84cc16", "#64748b"];

export function TruckScrollbar() {
  const track = useRef<HTMLDivElement>(null);
  const truck = useRef<HTMLDivElement>(null);
  const [down, setDown] = useState(true);
  const [moving, setMoving] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let current = 0;
    let target = 0;
    let last = window.scrollY;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;

    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const truckH = truck.current?.offsetHeight ?? 56;
      const space = (track.current?.clientHeight ?? 0) - truckH;
      target = max > 0 ? (window.scrollY / max) * space : 0;
    };
    const animate = () => {
      current += (target - current) * 0.14;
      if (truck.current) truck.current.style.transform = `translate3d(0, ${current}px, 0)`;
      frame = Math.abs(target - current) > 0.3 ? requestAnimationFrame(animate) : 0;
    };
    const update = () => {
      measure();
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const onScroll = () => {
      if (window.scrollY !== last) setDown(window.scrollY > last);
      last = window.scrollY;
      setMoving(true);
      clearTimeout(timer);
      timer = setTimeout(() => setMoving(false), 220);
      update();
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  // Klik atau seret jalur untuk menggulir halaman
  const scrollToPointer = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const truckH = truck.current?.offsetHeight ?? 56;
    const ratio = (e.clientY - rect.top - truckH / 2) / Math.max(1, rect.height - truckH);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.min(1, Math.max(0, ratio)) * max, behavior: "instant" });
  };

  const dumping = !moving && !dragging;

  return (
    <div
      ref={track}
      aria-hidden="true"
      className="fixed inset-y-0 right-0 z-[9999] w-7 cursor-grab touch-none select-none overflow-visible border-l border-slate-700 bg-slate-800/95 shadow-[-4px_0_12px_rgba(0,0,0,0.25)] backdrop-blur-[2px] active:cursor-grabbing sm:w-[42px]"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        scrollToPointer(e);
      }}
      onPointerMove={(e) => dragging && scrollToPointer(e)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <style>{`
        html { scrollbar-width: none; }
        html::-webkit-scrollbar { display: none; }
        .road { position:absolute; left:50%; top:0; bottom:0; border-left:2px dashed #fde047; opacity:.45; }

        /* Menyusut & membalik sumbu (bukan berputar arah) */
        .tk-body {
          transform-origin: center;
          transition: transform .35s cubic-bezier(.4, 0, .2, 1);
        }
        .tk-bed { transform-origin: 8px 40px; transition: transform .55s cubic-bezier(.3,1.4,.5,1); }
        .tk-dump .tk-bed { transform: rotate(-34deg); }
        .tk-move .tk-wheel { animation: tk-spin .35s linear infinite; }
        .tk-wheel { transform-box: fill-box; transform-origin: center; }
        @keyframes tk-spin { to { transform: rotate(360deg); } }

        .tk-trash {
          position: absolute;
          width: 5px;
          height: 5px;
          opacity: 0;
        }
        @media (min-width: 640px) {
          .tk-trash { width: 7px; height: 7px; }
        }

        /* Truk menghadap bawah -> sampah terbuang ke kanan atas */
        .tk-trash-up-right {
          animation: tk-fall-up-right 1.2s ease-in infinite;
        }
        @keyframes tk-fall-up-right {
          0% { transform: translate(0, 0) rotate(0); opacity: 0; }
          15% { opacity: 1; }
          60% { transform: translate(12px, -18px) rotate(160deg); opacity: 1; }
          100% { transform: translate(20px, -36px) rotate(320deg); opacity: 0; }
        }

        /* Truk menghadap atas -> sampah terbuang ke kanan bawah */
        .tk-trash-down-right {
          animation: tk-fall-down-right 1.2s ease-in infinite;
        }
        @keyframes tk-fall-down-right {
          0% { transform: translate(0, 0) rotate(0); opacity: 0; }
          15% { opacity: 1; }
          60% { transform: translate(12px, 18px) rotate(160deg); opacity: 1; }
          100% { transform: translate(20px, 36px) rotate(320deg); opacity: 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          .tk-body, .tk-bed { transition: none; }
          .tk-trash, .tk-move .tk-wheel { animation: none; }
        }
      `}</style>
      <div className="road" />
      <div
        ref={truck}
        className="relative flex h-[54px] w-full items-center justify-center will-change-transform sm:h-[72px]"
      >
        {dumping &&
          TRASH.map((color, i) => (
            <span
              key={i}
              className={`tk-trash z-0 ${down ? "tk-trash-up-right" : "tk-trash-down-right"}`}
              style={{
                left: 6 + (i % 3) * 3,
                top: down ? 10 : undefined,
                bottom: !down ? 10 : undefined,
                background: color,
                borderRadius: i % 2 ? "50%" : "2px",
                animationDelay: `${0.35 + i * 0.17}s`,
              }}
            />
          ))}

        {/* Truk tetap berotasi 90deg, arah dibalik dengan scaleX agar menyusut */}
        <div
          className={`tk-body relative z-10 flex h-[28px] w-[50px] shrink-0 items-center justify-center sm:h-[40px] sm:w-[68px] ${
            dumping ? "tk-dump" : ""
          } ${moving ? "tk-move" : ""}`}
          style={{
            transform: down
              ? "rotate(90deg) scaleX(1) scaleY(-1)"
              : "rotate(90deg) scaleX(-1) scaleY(-1)",
          }}
        >
          <svg
            viewBox="0 0 96 56"
            className="h-full w-full overflow-visible"
          >
            <rect x="8" y="39" width="82" height="6" rx="2" fill="#0f172a" />
            <g className="tk-bed">
              <path d="M8 16h54v24H14L8 34Z" fill="#14b8a6" stroke="#ccfbf1" strokeWidth="2" />
              <path d="M22 20v16M35 20v16M48 20v16" stroke="#0f766e" strokeWidth="3" />
              <path d="M12 16q8-10 17-3q9-9 18-1q8-6 12 4Z" fill="#84cc16" />
            </g>
            <path d="M65 18h17l10 13v10H65Z" fill="#facc15" />
            <path d="M70 22h11l6 9H70Z" fill="#e0f2fe" />
            <rect x="89" y="35" width="4" height="4" fill="#fff" />
            {[20, 36, 78].map((cx) => (
              <g key={cx} className="tk-wheel">
                <circle cx={cx} cy="46" r="8" fill="#020617" stroke="#e2e8f0" strokeWidth="1.5" />
                <path d={`M${cx - 4} 46h8M${cx} 42v8`} stroke="#94a3b8" strokeWidth="1.5" />
              </g>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}