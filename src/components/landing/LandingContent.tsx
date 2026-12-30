"use client";

import { useEffect, useState } from "react";
import { EASE, NAV_SECTIONS } from "./shared";

import { DampakSection }    from "./sections/DampakSection";
import { TeruraiSection }   from "./sections/TeruraiSection";
import { PilahSection }     from "./sections/PilahSection";
import { TigaRSection }     from "./sections/TigaRSection";
import { AlurSection }      from "./sections/AlurSection";
import { KebiasaanSection } from "./sections/KebiasaanSection";
import { FaqSection }       from "./sections/FaqSection";
import { CtaSection }       from "./sections/CtaSection";

export function LandingContent() {
  const [activeSection, setActiveSection]   = useState<string>("hero");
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
          if (e.isIntersecting && e.target.id) {
            setActiveSection(e.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      },
    );
    NAV_SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    const handleScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const currentY = window.scrollY;
      setScrollProgress(Math.min(1, Math.max(0, currentY / max)));

      if (currentY < 100) {
        setActiveSection("hero");
      } else if (currentY >= max - 80) {
        setActiveSection(NAV_SECTIONS[NAV_SECTIONS.length - 1].id);
      }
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
        .rw-stage { animation: rw-stage 0.32s ${EASE}; }
        @keyframes rw-stage {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
          [data-reveal] { opacity: 1; transform: none; transition: none; }
          .rw-stage { animation: none; }
        }
      `}</style>

      {/* Scroll progress bar */}
      <div
        aria-hidden="true"
        className="fixed left-0 right-0 top-0 z-50 h-0.5 origin-left bg-[#0F766E] transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {/* Floating section navigator */}
      <nav
        aria-label="Navigasi bagian halaman"
        className="fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-slate-200 bg-white/95 px-2 py-1.5 shadow-sm backdrop-blur-md md:flex"
      >
        {NAV_SECTIONS.map((nav) => {
          const isCurrent = activeSection === nav.id;
          return (
            <a
              key={nav.id}
              href={`#${nav.id}`}
              onClick={() => setActiveSection(nav.id)}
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

      <DampakSection />
      <TeruraiSection />
      <PilahSection />
      <TigaRSection />
      <AlurSection />
      <KebiasaanSection />
      <FaqSection />
      <CtaSection />
    </main>
  );
}