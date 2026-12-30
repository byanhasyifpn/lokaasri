"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  MapPin,
  RefreshCw,
  UserCheck,
  X,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";

type ReportStatus =
  | "BELUM_DIBERSIHKAN"
  | "SEDANG_DIBERSIHKAN"
  | "SUDAH_DIBERSIHKAN";

interface PublicReport {
  id: string;
  reporterName: string | null;
  description: string | null;
  latitude: number;
  longitude: number;
  locationLabel: string;
  beforePhotoUrl: string;
  afterPhotoUrl: string | null;
  status: ReportStatus;
  createdAt: string;
  claimedAt: string | null;
  completedAt: string | null;
  assignedTo: {
    id: string;
    name: string;
  } | null;
}

const FILTER_TABS: { label: string; value: "ALL" | ReportStatus }[] = [
  { label: "Semua", value: "ALL" },
  { label: "Belum", value: "BELUM_DIBERSIHKAN" },
  { label: "Sedang", value: "SEDANG_DIBERSIHKAN" },
  { label: "Selesai", value: "SUDAH_DIBERSIHKAN" },
];

const STATUS_BADGE: Record<
  ReportStatus,
  { label: string; className: string }
> = {
  BELUM_DIBERSIHKAN: {
    label: "Belum Dibersihkan",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  SEDANG_DIBERSIHKAN: {
    label: "Sedang Dibersihkan",
    className: "bg-sky-50 text-sky-800 border-sky-200",
  },
  SUDAH_DIBERSIHKAN: {
    label: "Sudah Dibersihkan",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
};

function formatDateTimeWib(iso: string): string {
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(iso)) + " WIB"
  );
}

export default function LaporanPublikPage() {
  const [activeFilter, setActiveFilter] = useState<"ALL" | ReportStatus>("ALL");
  const [reports, setReports] = useState<PublicReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedComparison, setSelectedComparison] =
    useState<PublicReport | null>(null);

  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchReports() {
      try {
        const query = activeFilter === "ALL" ? "" : `?status=${activeFilter}`;
        const response = await fetch(`/api/reports${query}`, {
          cache: "no-store",
        });
        const data = (await response.json()) as {
          reports?: PublicReport[];
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok || !data.reports) {
          setErrorMessage(data.error ?? "Gagal memuat daftar laporan.");
          return;
        }
        setErrorMessage(null);
        setReports(data.reports);
      } catch {
        if (!cancelled) {
          setErrorMessage("Terjadi kesalahan saat memuat data laporan.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchReports();

    return () => {
      cancelled = true;
    };
  }, [activeFilter, refreshToken]);

  const handleFilterChange = (filter: "ALL" | ReportStatus) => {
    setIsLoading(true);
    setErrorMessage(null);
    setActiveFilter(filter);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setErrorMessage(null);
    setRefreshToken((prev) => prev + 1);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <PublicHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-24 pb-6 sm:px-6 sm:pt-28 sm:pb-10">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-[#0F766E]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Daftar Laporan Sampah
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Pantau status penanganan kebersihan di Telkom University Purwokerto.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
              Muat Ulang
            </button>
            <Link
              href="/lapor"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#115E59]"
            >
              <Camera className="h-4 w-4" />
              Lapor Baru
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleFilterChange(tab.value)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#0F766E] text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="mt-10 flex flex-col items-center justify-center gap-2 py-12 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-[#0F766E]" />
            <p className="text-sm">Memuat daftar laporan...</p>
          </div>
        ) : errorMessage ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {errorMessage}
          </div>
        ) : reports.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-medium text-slate-700">
              Belum ada laporan untuk kategori ini.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Jika menemukan titik sampah di Telkom University Purwokerto, silakan kirim laporan
              baru.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => {
              const badge = STATUS_BADGE[report.status];
              return (
                <article
                  key={report.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="relative aspect-[4/3] w-full bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={report.beforePhotoUrl}
                      alt={`Laporan sampah di ${report.locationLabel}`}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute top-3 left-3 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start gap-1.5 text-sm font-semibold text-slate-900">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>{report.locationLabel}</span>
                    </div>

                    {report.description && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {report.description}
                      </p>
                    )}

                    <div className="mt-3 space-y-1 text-xs text-slate-500">
                      <p>Pelapor: {report.reporterName ?? "Warga Anonim"}</p>
                      <p className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDateTimeWib(report.createdAt)}
                      </p>
                      {report.assignedTo && (
                        <p className="flex items-center gap-1 text-slate-700">
                          <UserCheck className="h-3.5 w-3.5 text-[#0F766E]" />
                          Petugas: {report.assignedTo.name}
                        </p>
                      )}
                    </div>

                    {report.status === "SUDAH_DIBERSIHKAN" &&
                      report.afterPhotoUrl && (
                        <button
                          type="button"
                          onClick={() => setSelectedComparison(report)}
                          className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Lihat Bukti Sebelum &amp; Sesudah
                        </button>
                      )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {selectedComparison && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedComparison(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Sudah Dibersihkan
                </span>
                <h2 className="mt-2 text-lg font-bold text-slate-900">
                  {selectedComparison.locationLabel}
                </h2>
                {selectedComparison.assignedTo && (
                  <p className="text-xs text-slate-500">
                    Ditangani oleh {selectedComparison.assignedTo.name}
                    {selectedComparison.completedAt
                      ? ` • Selesai ${formatDateTimeWib(selectedComparison.completedAt)}`
                      : ""}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedComparison(null)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Tutup modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Foto Sebelum (Laporan Warga)
                </p>
                <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedComparison.beforePhotoUrl}
                    alt="Foto kondisi sebelum dibersihkan"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-800">
                  Foto Sesudah (Bukti Bersih)
                </p>
                <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-200">
                  {selectedComparison.afterPhotoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedComparison.afterPhotoUrl}
                      alt="Foto kondisi sesudah dibersihkan"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}