"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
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

const REPORT_ZONES = [
  "Rektorat",
  "Gedung DC",
  "Gedung DSP",
  "Gedung TT",
  "Gedung IOT",
  "Kantin DC",
  "Kantin TT",
  "Parkiran",
  "Lainnya",
] as const;

type ReportZone = (typeof REPORT_ZONES)[number];

export default function LaporPage() {
  const [location, setLocation] = useState<GpsLocation | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [reporterName, setReporterName] = useState("");
  const [zone, setZone] = useState<ReportZone | "">("");
  const [locationLabel, setLocationLabel] = useState("");
  const [description, setDescription] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submittedTicketCode, setSubmittedTicketCode] = useState<string | null>(
    null,
  );

  const handleLocationChange = useCallback((next: GpsLocation | null) => {
    setLocation(next);
  }, []);

  const isLocationDetailReady =
    Boolean(zone) && locationLabel.trim().length > 0;
  const isReadyToSubmit =
    Boolean(location) && Boolean(photoDataUrl) && isLocationDetailReady;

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

    if (!zone) {
      setErrorMessage("Zona atau kawasan lokasi sampah wajib dipilih.");
      return;
    }

    if (!locationLabel.trim()) {
      setErrorMessage("Patokan lokasi wajib diisi agar petugas mudah menemukan titik sampah.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporterName: reporterName.trim() || undefined,
          zone,
          locationLabel: locationLabel.trim(),
          description: description.trim() || undefined,
          latitude: location.latitude,
          longitude: location.longitude,
          photoDataUrl,
        }),
      });

      const data = (await response.json()) as {
        report?: { id: string; ticketCode: string | null };
        error?: string;
      };

      if (!response.ok || !data.report) {
        setErrorMessage(data.error ?? "Gagal mengirim laporan.");
        return;
      }

      setSubmittedId(data.report.id);
      setSubmittedTicketCode(data.report.ticketCode);
    } catch {
      setErrorMessage("Terjadi gangguan jaringan saat mengirim laporan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAnother = () => {
    setSubmittedId(null);
    setSubmittedTicketCode(null);
    setPhotoDataUrl(null);
    setReporterName("");
    setZone("");
    setLocationLabel("");
    setDescription("");
    setErrorMessage(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <PublicHeader />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-12 pt-24 sm:px-6 sm:pt-28">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-[#0F766E]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/laporan"
            className="text-sm font-medium text-[#0F766E] transition hover:text-[#115E59]"
          >
            Daftar Laporan
          </Link>
        </div>

        {submittedId ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Laporan Berhasil Dikirim
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              Terima kasih telah membantu menjaga kebersihan Telkom University
              Purwokerto. Laporan Anda berstatus{" "}
              <span className="font-semibold text-amber-700">
                Belum Dibersihkan
              </span>{" "}
              dan siap ditangani petugas.
            </p>

            {submittedTicketCode && (
              <div className="mx-auto mt-6 max-w-xs rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3">
                <p className="text-xs text-slate-500">Kode Tiket Laporan</p>
                <p className="mt-1 font-mono text-xl font-bold tracking-widest text-[#0F766E]">
                  {submittedTicketCode}
                </p>
              </div>
            )}

            <p className="mt-3 font-mono text-[11px] text-slate-400">
              ID: {submittedId}
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/laporan"
                className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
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
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Laporkan Titik Sampah
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Telkom University Purwokerto • Foto diambil langsung dari kamera
                dengan stempel waktu WIB dan koordinat GPS otomatis.
              </p>

              {/* Status syarat wajib */}
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 ${
                    location
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  {location && <Check className="h-3 w-3 stroke-[2.5]" />}
                  1. GPS aktif
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 ${
                    photoDataUrl
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  {photoDataUrl && <Check className="h-3 w-3 stroke-[2.5]" />}
                  2. Foto diambil
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 ${
                    isLocationDetailReady
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  {isLocationDetailReady && (
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  )}
                  3. Zona &amp; patokan
                </span>
              </div>
            </div>

            <div className="space-y-4">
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
            </div>

            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div>
                <label className="block text-sm font-medium text-slate-900">
                  Zona / Kawasan <span className="text-red-500">*</span>
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {REPORT_ZONES.map((item) => {
                    const isSelected = zone === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => setZone(item)}
                        className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition sm:text-sm ${
                          isSelected
                            ? "border-[#0F766E] bg-teal-50 text-[#0F766E]"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                        } disabled:opacity-50`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="locationLabel"
                  className="block text-sm font-medium text-slate-900"
                >
                  Patokan Lokasi <span className="text-red-500">*</span>
                </label>
                <input
                  id="locationLabel"
                  type="text"
                  required
                  maxLength={160}
                  value={locationLabel}
                  onChange={(e) => setLocationLabel(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Contoh: Dekat tangga Gedung DC / Parkiran depan Gedung TT"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 disabled:bg-slate-50"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Wajib diisi agar petugas dapat menemukan titik sampah dengan cepat.
                </p>
              </div>

              <div className="border-t border-slate-100 pt-5 space-y-4">
                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-slate-900"
                  >
                    Deskripsi Singkat{" "}
                    <span className="font-normal text-slate-400">(opsional)</span>
                  </label>
                  <textarea
                    id="description"
                    rows={3}
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="Contoh: Tumpukan gelas kopi plastik dan kertas di sudut selasar."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reporterName"
                    className="block text-sm font-medium text-slate-900"
                  >
                    Nama Pelapor{" "}
                    <span className="font-normal text-slate-400">(opsional)</span>
                  </label>
                  <input
                    id="reporterName"
                    type="text"
                    maxLength={80}
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="Kosongkan jika ingin anonim"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 disabled:bg-slate-50"
                  />
                </div>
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
              disabled={isSubmitting || !isReadyToSubmit}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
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