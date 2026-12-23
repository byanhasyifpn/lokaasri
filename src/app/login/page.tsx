"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  User,
} from "lucide-react";

const vibrate = (pattern: number | number[]) => {
  if (typeof navigator !== "undefined") navigator.vibrate?.(pattern);
};

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const shakeRef = useRef<HTMLDivElement>(null);
  const redirectTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(redirectTimer.current), []);

  const showError = (message: string) => {
    setErrorMessage(message);
    vibrate([30, 50, 30]);
    if (!reducedMotion()) {
      shakeRef.current?.animate(
        [0, -8, 7, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        { duration: 360, easing: "ease-out" },
      );
    }
  };

  const checkCapsLock = (event: React.KeyboardEvent<HTMLInputElement>) =>
    setCapsLock(event.getModifierState?.("CapsLock") ?? false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!username.trim() || !password) {
      showError("Username dan password wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = (await response.json()) as {
        user?: { role: "ADMIN" | "PETUGAS" };
        error?: string;
      };

      if (!response.ok || !data.user) {
        showError(data.error ?? "Gagal login. Periksa kembali akun Anda.");
        setIsSubmitting(false);
        return;
      }

      const target = data.user.role === "ADMIN" ? "/admin" : "/petugas";
      setIsSuccess(true);
      vibrate([15, 30, 45]);
      redirectTimer.current = window.setTimeout(() => {
        router.push(target);
        router.refresh();
      }, 650);
    } catch {
      showError("Terjadi gangguan jaringan saat login.");
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "rw-input peer h-14 w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-11 pt-5 pb-1 text-base text-white outline-none transition duration-200 hover:border-white/20 focus:border-teal-400/70 focus:bg-white/[0.07] focus:ring-4 focus:ring-teal-400/10 disabled:opacity-60";
  const iconClass =
    "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors duration-200 peer-focus:text-teal-300";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#061311] px-4 py-10 text-slate-100">
      <style>{styles}</style>

      {/* Latar minimalis: satu soft glow statis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(600px circle at 50% 0%, rgba(20, 184, 166, 0.14), transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="rw-in mb-7 text-center">
          <Link
            href="/"
            className="inline-flex flex-col items-center gap-3 transition active:scale-95"
          >
            <div className="relative h-14 w-14 overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-lg shadow-teal-950/60">
              <Image
                src="/images/logo-resikwageputih.png"
                alt="Logo ResikWage"
                fill
                priority
                sizes="56px"
                className="object-contain p-1.5"
              />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white">
              ResikWage
            </span>
          </Link>
          <p className="mt-1.5 text-sm text-slate-400">
            Portal Login Petugas &amp; Admin Pasar Wage Purwokerto
          </p>
        </div>

        <div className="rw-in" style={{ animationDelay: "80ms" }}>
          <div ref={shakeRef}>
            <div className="rounded-3xl border border-white/10 bg-[#0A1D1A]/85 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
              <h1 className="text-lg font-semibold text-white">Masuk ke Akun</h1>
              <p className="mt-1 text-xs text-slate-400">
                Gunakan username dan password yang telah didaftarkan.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="relative">
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={isSubmitting}
                    placeholder=" "
                    className={`${inputClass} pr-4`}
                  />
                  <label htmlFor="username" className="rw-label">
                    Username
                  </label>
                  <User className={iconClass} />
                </div>

                <div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      enterKeyHint="go"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={checkCapsLock}
                      onKeyUp={checkCapsLock}
                      onBlur={() => setCapsLock(false)}
                      disabled={isSubmitting}
                      placeholder=" "
                      className={`${inputClass} pr-14`}
                    />
                    <label htmlFor="password" className="rw-label">
                      Password
                    </label>
                    <Lock className={iconClass} />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white active:scale-90"
                      aria-label={
                        showPassword ? "Sembunyikan password" : "Lihat password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {capsLock && (
                    <p className="mt-1.5 text-xs text-amber-300">
                      Caps Lock aktif
                    </p>
                  )}
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl border border-red-400/25 bg-red-500/10 p-3 text-xs text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`group flex h-13 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white transition duration-200 active:scale-[0.98] disabled:cursor-not-allowed ${
                    isSuccess
                      ? "bg-emerald-600"
                      : "bg-teal-600 hover:bg-teal-500 disabled:opacity-60"
                  }`}
                >
                  {isSuccess ? (
                    <>
                      <Check className="h-5 w-5" />
                      Berhasil masuk
                    </>
                  ) : isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      Masuk
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="rw-in mt-5 text-center" style={{ animationDelay: "160ms" }}>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 px-4 text-xs font-medium text-slate-400 transition hover:text-teal-300 active:scale-95"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Halaman Warga
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = `
.rw-label { position:absolute; left:2.75rem; top:1.75rem; transform:translateY(-50%); font-size:.875rem; color:#94A3B8; pointer-events:none; transition:top .18s ease,font-size .18s ease,color .18s ease; }
.rw-input:focus + .rw-label { top:.95rem; font-size:.68rem; color:#5EEAD4; }
.rw-input:not(:placeholder-shown) + .rw-label,
.rw-input:-webkit-autofill + .rw-label { top:.95rem; font-size:.68rem; }
.rw-input:-webkit-autofill { -webkit-text-fill-color:#fff; transition:background-color 9999s; }

.rw-in { animation:rw-in .45s cubic-bezier(.2,.8,.2,1) both; }
@keyframes rw-in { from { opacity:0; transform:translateY(12px); } }

@media (prefers-reduced-motion: reduce) {
  .rw-in { animation:none; }
}
`;