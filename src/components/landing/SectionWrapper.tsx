import type { SectionProps } from "./shared";

export function SectionWrapper({ id, children, className = "" }: SectionProps) {
  return (
    <section
      id={id}
      className={`relative flex min-h-[90svh] w-full scroll-mt-4 items-center border-b border-slate-200 py-24 ${className}`}
    >
      <div data-reveal className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        {children}
      </div>
    </section>
  );
}
