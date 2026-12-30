"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  AlertCircle,
  Bell,
  Camera,
  CheckCircle2,
  Clock,
  Hand,
  Loader2,
  LogOut,
  MapPin,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { CameraCapture } from "@/components/CameraCapture";
import {
  LiveLocationBadge,
  type GpsLocation,
} from "@/components/LiveLocationBadge";

type ReportStatus =
  | "BELUM_DIBERSIHKAN"
  | "SEDANG_DIBERSIHKAN"
  | "SUDAH_DIBERSIHKAN";

interface PetugasUser {
  id: string;
  name: string;
  username: string;
  role: "ADMIN" | "PETUGAS";
}

interface ReportItem {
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
  assignedToId: string | null;
  assignedTo: {
    id: string;
    name: string;
    username: string;
  } | null;
}

type PetugasTab = "BARU" | "DIKERJAKAN" | "SELESAI";

const POLL_INTERVAL_MS = 30_000;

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

export default function PetugasDashboardPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<PetugasUser | null>(null);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [newTaskCount, setNewTaskCount] = useState(0);
  const [activeTab, setActiveTab] = useState<PetugasTab>("BARU");
  const [isLoading, setIsLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  // Modal state for completing a task with CameraCapture
  const [completingReport, setCompletingReport] = useState<ReportItem | null>(
    null,
  );
  const [proofLocation, setProofLocation] = useState<GpsLocation | null>(null);
  const [proofPhotoUrl, setProofPhotoUrl] = useState<string | null>(null);
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);

  const knownNewReportIdsRef = useRef<Set<string> | null>(null);

  const handleLocationChange = useCallback((loc: GpsLocation | null) => {
    setProofLocation(loc);
  }, []);

  // Load initial user and all reports
  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const [meRes, reportsRes] = await Promise.all([
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/reports", { cache: "no-store" }),
        ]);

        if (meRes.status === 401) {
          router.push("/login");
          return;
        }

        const meData = (await meRes.json()) as { user?: PetugasUser };
        const reportsData = (await reportsRes.json()) as {
          reports?: ReportItem[];
          error?: string;
        };

        if (cancelled) return;

        if (meData.user) {
          setCurrentUser(meData.user);
        }

        if (!reportsRes.ok || !reportsData.reports) {
          setErrorBanner(reportsData.error ?? "Gagal memuat daftar laporan.");
          return;
        }

        const allReports = reportsData.reports;
        const incoming = allReports.filter(
          (r) => r.status === "BELUM_DIBERSIHKAN",
        );

        knownNewReportIdsRef.current = new Set(incoming.map((r) => r.id));
        setNewTaskCount(incoming.length);
        setReports(allReports);
        setErrorBanner(null);
      } catch {
        if (!cancelled) {
          setErrorBanner("Gagal terhubung ke server.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [refreshToken, router]);

  // Poll every 30 seconds for new BELUM_DIBERSIHKAN reports
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/reports?status=BELUM_DIBERSIHKAN", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { reports?: ReportItem[] };
        const incoming = data.reports ?? [];

        setNewTaskCount(incoming.length);

        const prevIds = knownNewReportIdsRef.current;
        if (prevIds) {
          const newlyArrived = incoming.filter((r) => !prevIds.has(r.id));
          if (newlyArrived.length > 0) {
            setToastMessage(
              `${newlyArrived.length} laporan sampah baru masuk!`,
            );
            setRefreshToken((prev) => prev + 1);
          }
        }
        knownNewReportIdsRef.current = new Set(incoming.map((r) => r.id));
      } catch {
        // Silent polling failure; next interval will retry
      }
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  // Auto-dismiss toast after 5 seconds
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleRefresh = () => {
    setIsLoading(true);
    setRefreshToken((prev) => prev + 1);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const handleClaimTask = async (reportId: string) => {
    setActionId(reportId);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/reports/${reportId}/claim`, {
        method: "PATCH",
      });
      const data = (await res.json()) as {
        report?: ReportItem;
        error?: string;
      };

      if (!res.ok || !data.report) {
        setErrorBanner(data.error ?? "Gagal mengambil tugas.");
        setRefreshToken((prev) => prev + 1);
        return;
      }

      setToastMessage("Tugas berhasil diambil. Silakan bersihkan lokasi.");
      setActiveTab("DIKERJAKAN");
      setRefreshToken((prev) => prev + 1);
    } catch {
      setErrorBanner("Terjadi kesalahan jaringan saat mengambil tugas.");
    } finally {
      setActionId(null);
    }
  };

  const handleOpenCompleteModal = (report: ReportItem) => {
    setCompletingReport(report);
    setProofPhotoUrl(null);
    setErrorBanner(null);
  };

  const handleSubmitComplete = async () => {
    if (!completingReport || !proofPhotoUrl) return;
    setIsSubmittingProof(true);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/reports/${completingReport.id}/complete`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoDataUrl: proofPhotoUrl }),
      });

      const data = (await res.json()) as {
        report?: ReportItem;
        error?: string;
      };

      if (!res.ok || !data.report) {
        setErrorBanner(data.error ?? "Gagal mengirim bukti selesai.");
        return;
      }

      setCompletingReport(null);
      setProofPhotoUrl(null);
      setToastMessage("Laporan ditandai Sudah Dibersihkan!");
      setActiveTab("SELESAI");
      setRefreshToken((prev) => prev + 1);
    } catch {
      setErrorBanner("Terjadi kesalahan jaringan saat mengirim bukti.");
    } finally {
      setIsSubmittingProof(false);
    }
  };

  const newTasks = reports.filter((r) => r.status === "BELUM_DIBERSIHKAN");
  const myActiveTasks = reports.filter(
    (r) =>
      r.status === "SEDANG_DIBERSIHKAN" &&
      currentUser &&
      r.assignedToId === currentUser.id,
  );
  const myCompletedTasks = reports.filter(
    (r) =>
      r.status === "SUDAH_DIBERSIHKAN" &&
      currentUser &&
      r.assignedToId === currentUser.id,
  );

  const visibleReports =
    activeTab === "BARU"
      ? newTasks
      : activeTab === "DIKERJAKAN"
        ? myActiveTasks
        : myCompletedTasks;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/lokaasri.png"
              alt="Logo LokaAsri"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-xl object-contain"
              priority
            />
            <div>
              <span className="block text-sm font-bold text-slate-900 sm:text-base">
                LokaAsri Petugas
              </span>
              <span className="block text-[11px] text-slate-500">
                {currentUser
                  ? `${currentUser.name} (@${currentUser.username})`
                  : "Memuat akun..."}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("BARU")}
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
              title="Laporan belum dibersihkan"
            >
              <Bell className="h-4 w-4 text-[#0F766E]" />
              <span className="hidden sm:inline">Baru</span>
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
                {newTaskCount}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {toastMessage && (
        <div className="fixed right-4 bottom-4 z-50 flex items-center gap-2.5 rounded-xl border border-teal-200 bg-[#0F766E] px-4 py-3 text-sm font-medium text-white shadow-lg">
          <Bell className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="rounded p-0.5 text-teal-100 hover:text-white"
            aria-label="Tutup notifikasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("BARU")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === "BARU"
                ? "bg-[#0F766E] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            Tugas Baru
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === "BARU"
                  ? "bg-white/20 text-white"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {newTasks.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("DIKERJAKAN")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === "DIKERJAKAN"
                ? "bg-[#0F766E] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            Sedang Saya Kerjakan
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === "DIKERJAKAN"
                  ? "bg-white/20 text-white"
                  : "bg-sky-100 text-sky-800"
              }`}
            >
              {myActiveTasks.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("SELESAI")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === "SELESAI"
                ? "bg-[#0F766E] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            Selesai
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === "SELESAI"
                  ? "bg-white/20 text-white"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {myCompletedTasks.length}
            </span>
          </button>
        </div>

        {errorBanner && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorBanner}</span>
          </div>
        )}

        {isLoading ? (
          <div className="mt-12 flex flex-col items-center justify-center gap-2 py-12 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-[#0F766E]" />
            <p className="text-sm">Memuat daftar tugas...</p>
          </div>
        ) : visibleReports.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-medium text-slate-700">
              {activeTab === "BARU" && "Belum ada laporan baru yang masuk."}
              {activeTab === "DIKERJAKAN" &&
                "Anda belum memiliki tugas yang sedang dikerjakan."}
              {activeTab === "SELESAI" &&
                "Belum ada tugas yang Anda selesaikan."}
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleReports.map((report) => (
              <article
                key={report.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3] w-full bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      activeTab === "SELESAI" && report.afterPhotoUrl
                        ? report.afterPhotoUrl
                        : report.beforePhotoUrl
                    }
                    alt={report.locationLabel}
                    className="h-full w-full object-cover"
                  />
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
                    <p className="font-mono text-[11px] text-slate-400">
                      {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
                    </p>
                  </div>

                  <div className="mt-4 pt-2">
                    {activeTab === "BARU" && (
                      <button
                        type="button"
                        onClick={() => void handleClaimTask(report.id)}
                        disabled={actionId === report.id}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#115E59] disabled:opacity-50"
                      >
                        {actionId === report.id ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Mengambil...
                          </>
                        ) : (
                          <>
                            <Hand className="h-4 w-4" />
                            Ambil Tugas
                          </>
                        )}
                      </button>
                    )}

                    {activeTab === "DIKERJAKAN" && (
                      <button
                        type="button"
                        onClick={() => handleOpenCompleteModal(report)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#115E59]"
                      >
                        <Camera className="h-4 w-4" />
                        Foto &amp; Selesaikan Tugas
                      </button>
                    )}

                    {activeTab === "SELESAI" && (
                      <div className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>
                          Selesai{" "}
                          {report.completedAt
                            ? formatDateTimeWib(report.completedAt)
                            : ""}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {completingReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => !isSubmittingProof && setCompletingReport(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Upload Bukti Selesai
                </h2>
                <p className="text-xs text-slate-500">
                  {completingReport.locationLabel}
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmittingProof}
                onClick={() => setCompletingReport(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <LiveLocationBadge
                onLocationChange={handleLocationChange}
                disabled={isSubmittingProof}
              />

              <CameraCapture
                latitude={proofLocation?.latitude ?? completingReport.latitude}
                longitude={
                  proofLocation?.longitude ?? completingReport.longitude
                }
                value={proofPhotoUrl}
                onCapture={setProofPhotoUrl}
                disabled={isSubmittingProof}
              />

              <button
                type="button"
                onClick={() => void handleSubmitComplete()}
                disabled={isSubmittingProof || !proofPhotoUrl}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmittingProof ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Mengirim Bukti...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Kirim Bukti Selesai
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
