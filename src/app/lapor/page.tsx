"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Send,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { CameraCapture } from "@/components/CameraCapture";
import {
  LiveLocationBadge,
  type GpsLocation,
} from "@/components/LiveLocationBadge";

export default function LaporPage() {
  const [location, setLocation] = useState<GpsLocation | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [reporterName, setReporterName] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [description, setDescription] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleLocationChange = useCallback((next: GpsLocation | null) => {
    setLocation(next);
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!location) {
      setErrorMessage("Lokasi GPS wajib terkunci sebelum mengirim laporan.");
      return;
    }

    if (!photoDataUrl) {
      setErrorMessage("Foto kamera langsung wajib diambil terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporterName: reporterName.trim() || undefined,
          locationLabel: locationLabel.trim() || undefined,
          description: description.trim() || undefined,
          latitude: location.latitude,
          longitude: location.longitude,
          photoDataUrl,
        }),
      });

      const data = (await response.json()) as {
        report?: { id: string };
        error?: string;
      };

      if (!response.ok || !data.report) {
        setErrorMessage(data.error ?? "Gagal mengirim laporan.");
        return;
      }

      setSubmittedId(data.report.id);
    } catch {
      setErrorMessage("Terjadi gangguan jaringan saat mengirim laporan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAnother = () => {
    setSubmittedId(null);
    setPhotoDataUrl(null);
    setReporterName("");
    setLocationLabel("");
    setDescription("");
    setErrorMessage(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <PublicHeader />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-10 pt-24 sm:px-6 sm:pb-12 sm:pt-28">
        <div className="mb-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-[#0F766E]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/laporan"
            className="text-sm font-medium text-[#0F766E] hover:underline"
          >
            Lihat Daftar Laporan
          </Link>
        </div>

        {submittedId ? (
          <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-8">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <h1 className="mt-4 text-xl font-bold text-slate-900">
              Laporan Berhasil Dikirim
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Terima kasih telah membantu menjaga kebersihan Pasar Wage
              Purwokerto. Laporan Anda berstatus{" "}
              <span className="font-semibold text-amber-700">
                Belum Dibersihkan
              </span>{" "}
              dan siap ditangani petugas.
            </p>
            <p className="mt-2 font-mono text-xs text-slate-400">
              ID Laporan: {submittedId}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/laporan"
                className="inline-flex items-center justify-center rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]"
              >
                Pantau Status Laporan
              </Link>
              <button
                type="button"
                onClick={handleCreateAnother}
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Buat Laporan Lain
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h1 className="text-xl font-bold text-slate-900">
                Form Laporan Sampah
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Pasar Wage Purwokerto • Foto diambil langsung dari kamera dengan
                stempel waktu &amp; GPS otomatis.
              </p>
            </div>

            <LiveLocationBadge
              onLocationChange={handleLocationChange}
              disabled={isSubmitting}
            />

            <CameraCapture
              latitude={location?.latitude ?? null}
              longitude={location?.longitude ?? null}
              value={photoDataUrl}
              onCapture={setPhotoDataUrl}
              disabled={isSubmitting}
            />

            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div>
                <label
                  htmlFor="locationLabel"
                  className="block text-sm font-medium text-slate-800"
                >
                  Patokan Lokasi <span className="text-slate-400">(opsional)</span>
                </label>
                <input
                  id="locationLabel"
                  type="text"
                  maxLength={160}
                  value={locationLabel}
                  onChange={(e) => setLocationLabel(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Contoh: Dekat Los Sayur Timur / Pintu Jl. Vihara"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 disabled:bg-slate-50"
                />
              </div>

              <div>
                <label
                  htmlFor="reporterName"
                  className="block text-sm font-medium text-slate-800"
                >
                  Nama Pelapor <span className="text-slate-400">(opsional)</span>
                </label>
                <input
                  id="reporterName"
                  type="text"
                  maxLength={80}
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Kosongkan jika ingin anonim"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 disabled:bg-slate-50"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-slate-800"
                >
                  Deskripsi Singkat{" "}
                  <span className="text-slate-400">(opsional)</span>
                </label>
                <textarea
                  id="description"
                  rows={3}
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Contoh: Tumpukan sampah plastik dan sisa sayuran menghalangi jalan lorong."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 disabled:bg-slate-50"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !location || !photoDataUrl}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mengunggah &amp; Mengirim Laporan...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Kirim Laporan Sampah
                </>
              )}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
