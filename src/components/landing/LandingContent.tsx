"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Camera, ClipboardList, Recycle } from "lucide-react";
import { BTN, EASE, H2, NAV_SECTIONS } from "./shared";

import { DampakSection }     from "./sections/DampakSection";
import { TeruraiSection }    from "./sections/TeruraiSection";
import { PilahSection }      from "./sections/PilahSection";
import { TigaRSection }      from "./sections/TigaRSection";
import { AlurSection }       from "./sections/AlurSection"
import { KebiasaanSection }  from "./sections/KebiasaanSection";
import { FaqSection }        from "./sections/FaqSection";

export function LandingContent() {
  const [activeSection, setActiveSection]   = useState("hero");
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("is-in");
        });
      },
      { threshold: 0.14 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) =>
      revealObserver.observe(el),
    );

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.target.id) setActiveSection(e.target.id);
        });
      },
      { threshold: 0.3 },
    );
    NAV_SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    const handleScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      revealObserver.disconnect();
      sectionObserver.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <main className="relative w-full">
      <style>{`
        html { scroll-behavior: smooth; }
        [data-reveal] {
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.65s ${EASE}, transform 0.65s ${EASE};
        }
        [data-reveal].is-in { opacity: 1; transform: translateY(0); }
        .rw-marquee { animation: rw-marquee 28s linear infinite; }
        .rw-marquee:hover { animation-play-state: paused; }
        @keyframes rw-marquee { to { transform: translateX(-50%); } }
        .rw-stage { animation: rw-stage 0.32s ${EASE}; }
        @keyframes rw-stage {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
          [data-reveal] { opacity: 1; transform: none; transition: none; }
          .rw-marquee, .rw-stage { animation: none; }
        }
      `}</style>

      {/* Scroll progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 right-0 left-0 z-50 h-0.5 origin-left bg-yellow-400 transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {/* Floating section navigator */}
      <nav
        aria-label="Navigasi bagian halaman"
        className="fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1.5 shadow-sm md:flex"
      >
        {NAV_SECTIONS.map((nav) => {
          const isCurrent = activeSection === nav.id;
          return (
            <a
              key={nav.id}
              href={`#${nav.id}`}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-[background-color,color,transform] duration-200 active:scale-95 ${
                isCurrent
                  ? "bg-[#0F766E] text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {nav.label}
            </a>
          );
        })}
      </nav>

      {/* 1–9 sections + map */}
      <DampakSection />
      <TeruraiSection />
      <PilahSection />
      <TigaRSection />
      <AlurSection />
      <KebiasaanSection />
      <FaqSection />

      {/* CTA penutup */}
      <section className="relative flex min-h-[90svh] w-full scroll-mt-4 items-center border-b border-slate-200 py-24 bg-[#042F2E] text-center text-white">
        <div data-reveal className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <Recycle className="mx-auto h-14 w-14 stroke-[1.5] text-yellow-400" />
          <h2 className={`${H2} mt-6`}>
            Lihat sampah menumpuk? Laporkan sekarang
          </h2>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/lapor"
              className={`${BTN} bg-yellow-400 font-semibold text-slate-950 hover:bg-yellow-300`}
            >
              <Camera className="h-4 w-4 stroke-[1.5]" />
              Lapor sampah sekarang
            </Link>
            <Link
              href="/laporan"
              className={`${BTN} border border-white/30 bg-transparent text-white hover:bg-white/10`}
            >
              <ClipboardList className="h-4 w-4 stroke-[1.5]" />
              Lihat status laporan
            </Link>
          </div>
          <p className="mx-auto mt-10 max-w-lg text-sm text-teal-100">
            Jl. Vihara, Purwokerto Wetan, Kec. Purwokerto Tim., Kabupaten
            Banyumas, Jawa Tengah 53111
          </p>
        </div>
      </section>
    </main>
  );
}
