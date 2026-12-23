"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  Eye,
  KeyRound,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { generateStrongPassword } from "@/lib/password";

type ReportStatus =
  | "BELUM_DIBERSIHKAN"
  | "SEDANG_DIBERSIHKAN"
  | "SUDAH_DIBERSIHKAN";

interface AdminUser {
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
  assignedTo: {
    id: string;
    name: string;
    username: string;
  } | null;
}

interface CleanerItem {
  id: string;
  name: string;
  username: string;
  role: "PETUGAS";
  isActive: boolean;
  createdAt: string;
  _count: {
    assignedReports: number;
  };
}

type AdminTab = "LAPORAN" | "PETUGAS";

const STATUS_BADGE: Record<
  ReportStatus,
  { label: string; className: string }
> = {
  BELUM_DIBERSIHKAN: {
    label: "Belum Dibersihkan",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  SEDANG_DIBERSIHKAN: {
    label: "Sedang Dikerjakan",
    className: "bg-sky-50 text-sky-800 border-sky-200",
  },
  SUDAH_DIBERSIHKAN: {
    label: "Selesai",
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

/** Returns true when completedAt is older than 24 hours */
function isExpiredReport(completedAt: string | null): boolean {
  if (!completedAt) return false;
  return Date.now() - new Date(completedAt).getTime() >= 24 * 60 * 60 * 1000;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [cleaners, setCleaners] = useState<CleanerItem[]>([]);
  const [activeTab, setActiveTab] = useState<AdminTab>("LAPORAN");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ReportStatus>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  // Report photo comparison modal
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);

  // Delete report modal
  const [deletingReport, setDeletingReport] = useState<ReportItem | null>(null);
  const [isDeletingReport, setIsDeletingReport] = useState(false);

  // Cleanup running state
  const [isRunningCleanup, setIsRunningCleanup] = useState(false);

  // Add cleaner form state
  const [newName, setNewName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isCreatingCleaner, setIsCreatingCleaner] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<{
    name: string;
    username: string;
    password: string;
  } | null>(null);
  const [copiedCredential, setCopiedCredential] = useState(false);

  // Soft-delete cleaner double-check modal
  const [deletingCleaner, setDeletingCleaner] = useState<CleanerItem | null>(null);
  const [confirmUsernameInput, setConfirmUsernameInput] = useState("");
  const [isDeletingCleaner, setIsDeletingCleaner] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadAdminData() {
      try {
        const [meRes, reportsRes, cleanersRes] = await Promise.all([
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/reports", { cache: "no-store" }),
          fetch("/api/admin/cleaners", { cache: "no-store" }),
        ]);

        if (meRes.status === 401) {
          router.push("/login");
          return;
        }

        const meData = (await meRes.json()) as { user?: AdminUser };
        const reportsData = (await reportsRes.json()) as {
          reports?: ReportItem[];
          error?: string;
        };
        const cleanersData = (await cleanersRes.json()) as {
          cleaners?: CleanerItem[];
          error?: string;
        };

        if (cancelled) return;

        if (meData.user) setCurrentUser(meData.user);

        if (!reportsRes.ok || !reportsData.reports) {
          setErrorBanner(reportsData.error ?? "Gagal memuat data laporan.");
          return;
        }
        if (!cleanersRes.ok || !cleanersData.cleaners) {
          setErrorBanner(cleanersData.error ?? "Gagal memuat data petugas.");
          return;
        }

        setReports(reportsData.reports);
        setCleaners(cleanersData.cleaners);
        setErrorBanner(null);
      } catch {
        if (!cancelled) {
          setErrorBanner("Terjadi kesalahan saat memuat dashboard admin.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadAdminData();
    return () => { cancelled = true; };
  }, [refreshToken, router]);

  const handleRefresh = () => {
    setIsLoading(true);
    setRefreshToken((prev) => prev + 1);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  /* ── Hapus laporan selesai (manual) ──────────────────────────────── */
  const handleOpenDeleteReportModal = (report: ReportItem) => {
    setDeletingReport(report);
    setErrorBanner(null);
    setSuccessBanner(null);
  };

  const handleConfirmDeleteReport = async () => {
    if (!deletingReport) return;
    setIsDeletingReport(true);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/admin/reports/${deletingReport.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorBanner(data.error ?? "Gagal menghapus laporan.");
        return;
      }
      setSuccessBanner("Laporan berhasil dihapus dari database.");
      setDeletingReport(null);
      setRefreshToken((prev) => prev + 1);
    } catch {
      setErrorBanner("Terjadi gangguan jaringan saat menghapus laporan.");
    } finally {
      setIsDeletingReport(false);
    }
  };

  /* ── Auto-cleanup laporan > 24 jam ──────────────────────────────── */
  const handleRunCleanup = async () => {
    setIsRunningCleanup(true);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await fetch("/api/admin/reports/cleanup", { method: "POST" });
      const data = (await res.json()) as {
        ok?: boolean;
        deleted?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setErrorBanner(data.error ?? "Gagal menjalankan pembersihan.");
        return;
      }
      setSuccessBanner(
        data.deleted === 0
          ? "Tidak ada laporan yang perlu dibersihkan saat ini."
          : `${data.deleted} laporan lama (>24 jam) berhasil dihapus.`,
      );
      setRefreshToken((prev) => prev + 1);
    } catch {
      setErrorBanner("Gagal menjalankan pembersihan otomatis.");
    } finally {
      setIsRunningCleanup(false);
    }
  };

  /* ── Cleaner management ──────────────────────────────────────────── */
  const handleGenerateCleanerPassword = () => {
    setNewPassword(generateStrongPassword(16));
  };

  const handleCopyCredentials = async () => {
    if (!createdCredentials) return;
    await navigator.clipboard.writeText(
      `Username: ${createdCredentials.username}\nPassword: ${createdCredentials.password}`,
    );
    setCopiedCredential(true);
    setTimeout(() => setCopiedCredential(false), 2500);
  };

  const handleCreateCleaner = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorBanner(null);
    setSuccessBanner(null);
    setCreatedCredentials(null);

    if (!newName.trim() || !newUsername.trim()) {
      setErrorBanner("Nama dan username petugas wajib diisi.");
      return;
    }

    const passwordToSend = newPassword || generateStrongPassword(16);
    if (passwordToSend.length < 12) {
      setErrorBanner("Password petugas minimal 12 karakter.");
      return;
    }

    setIsCreatingCleaner(true);
    try {
      const res = await fetch("/api/admin/cleaners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          username: newUsername.trim(),
          password: passwordToSend,
        }),
      });
      const data = (await res.json()) as {
        cleaner?: CleanerItem;
        error?: string;
      };
      if (!res.ok || !data.cleaner) {
        setErrorBanner(data.error ?? "Gagal menambahkan petugas.");
        return;
      }
      setCreatedCredentials({
        name: data.cleaner.name,
        username: data.cleaner.username,
        password: passwordToSend,
      });
      setNewName("");
      setNewUsername("");
      setNewPassword("");
      setSuccessBanner(
        `Akun petugas "${data.cleaner.name}" (@${data.cleaner.username}) berhasil dibuat.`,
      );
      setRefreshToken((prev) => prev + 1);
    } catch {
      setErrorBanner("Terjadi kesalahan jaringan saat membuat akun petugas.");
    } finally {
      setIsCreatingCleaner(false);
    }
  };

  const handleOpenDeleteModal = (cleaner: CleanerItem) => {
    setDeletingCleaner(cleaner);
    setConfirmUsernameInput("");
    setErrorBanner(null);
    setSuccessBanner(null);
  };

  const handleConfirmDeleteCleaner = async () => {
    if (!deletingCleaner) return;
    if (confirmUsernameInput.trim() !== deletingCleaner.username) return;

    setIsDeletingCleaner(true);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/admin/cleaners/${deletingCleaner.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmUsername: confirmUsernameInput.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorBanner(data.error ?? "Gagal menonaktifkan petugas.");
        return;
      }
      setSuccessBanner(
        `Akun petugas @${deletingCleaner.username} berhasil dinonaktifkan.`,
      );
      setDeletingCleaner(null);
      setConfirmUsernameInput("");
      setRefreshToken((prev) => prev + 1);
    } catch {
      setErrorBanner("Terjadi gangguan jaringan saat menonaktifkan petugas.");
    } finally {
      setIsDeletingCleaner(false);
    }
  };

  /* ── Derived data ─────────────────────────────────────────────────── */
  const totalCount = reports.length;
  const pendingCount = reports.filter((r) => r.status === "BELUM_DIBERSIHKAN").length;
  const inProgressCount = reports.filter((r) => r.status === "SEDANG_DIBERSIHKAN").length;
  const completedCount = reports.filter((r) => r.status === "SUDAH_DIBERSIHKAN").length;
  const filteredReports =
    statusFilter === "ALL" ? reports : reports.filter((r) => r.status === statusFilter);
  const isConfirmMatch =
    deletingCleaner !== null &&
    confirmUsernameInput.trim() === deletingCleaner.username;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
           <Image
              src="/images/logo-resikwage.png"
              alt="Logo ResikWage"
              width={50}
              height={50}
              priority
              className="h-10 w-10 shrink-0 rounded-xl object-cover sm:h-12 sm:w-12"
            />
            <div>
              <span className="block text-sm font-bold text-slate-900 sm:text-base">
                ResikWage Admin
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
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* ── Stat cards ───────────────────────────────────────────── */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Laporan",
              count: totalCount,
              icon: <ClipboardList className="h-4 w-4 text-[#0F766E]" />,
              border: "border-slate-200",
              text: "text-slate-900",
            },
            {
              label: "Belum Dibersihkan",
              count: pendingCount,
              icon: <Clock className="h-4 w-4 text-amber-600" />,
              border: "border-amber-200",
              text: "text-amber-800",
            },
            {
              label: "Sedang Dikerjakan",
              count: inProgressCount,
              icon: <ShieldCheck className="h-4 w-4 text-sky-600" />,
              border: "border-sky-200",
              text: "text-sky-800",
            },
            {
              label: "Selesai",
              count: completedCount,
              icon: <CheckCircle2 className="h-4 w-4 text-emerald-600" />,
              border: "border-emerald-200",
              text: "text-emerald-800",
            },
          ].map((s) => (
            <div
              key={s.label}
              className={`rounded-2xl border ${s.border} bg-white p-5 shadow-sm`}
            >
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{s.label}</span>
                {s.icon}
              </div>
              <p className={`mt-2 text-2xl font-bold ${s.text}`}>{s.count}</p>
            </div>
          ))}
        </section>

        {/* ── Tab switcher ─────────────────────────────────────────── */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("LAPORAN")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === "LAPORAN"
                ? "bg-[#0F766E] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Semua Laporan ({totalCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("PETUGAS")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === "PETUGAS"
                ? "bg-[#0F766E] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Users className="h-4 w-4" />
            Kelola Petugas ({cleaners.length})
          </button>
        </div>

        {/* ── Banners ──────────────────────────────────────────────── */}
        {errorBanner && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorBanner}</span>
          </div>
        )}
        {successBanner && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successBanner}</span>
          </div>
        )}

        {isLoading ? (
          <div className="mt-12 flex flex-col items-center justify-center gap-2 py-12 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-[#0F766E]" />
            <p className="text-sm">Memuat data admin...</p>
          </div>
        ) : activeTab === "LAPORAN" ? (
          /* ── Tabel laporan ───────────────────────────────────────── */
          <section className="mt-5 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
              <h2 className="text-base font-bold text-slate-900">
                Monitoring Laporan Sampah
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                {/* Filter pills */}
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { label: "Semua", value: "ALL" },
                      { label: "Belum", value: "BELUM_DIBERSIHKAN" },
                      { label: "Sedang", value: "SEDANG_DIBERSIHKAN" },
                      { label: "Selesai", value: "SUDAH_DIBERSIHKAN" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setStatusFilter(item.value)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        statusFilter === item.value
                          ? "bg-[#0F766E] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                {/* Auto-cleanup button */}
                <button
                  type="button"
                  onClick={() => void handleRunCleanup()}
                  disabled={isRunningCleanup}
                  title="Hapus semua laporan selesai yang lebih dari 24 jam"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                >
                  {isRunningCleanup ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Bersihkan &gt;24 Jam
                </button>
              </div>
            </div>

            {filteredReports.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Tidak ada laporan pada filter ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Sebelum</th>
                      <th className="px-4 py-3">Sesudah</th>
                      <th className="px-4 py-3">Lokasi &amp; Pelapor</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Petugas</th>
                      <th className="px-4 py-3">Waktu</th>
                      <th className="px-4 py-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredReports.map((report) => {
                      const badge = STATUS_BADGE[report.status];
                      const isCompleted = report.status === "SUDAH_DIBERSIHKAN";
                      const expired = isExpiredReport(report.completedAt);
                      return (
                        <tr
                          key={report.id}
                          className={`${expired ? "bg-red-50/40" : ""} hover:bg-slate-50/70`}
                        >
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => setSelectedReport(report)}
                              className="group relative h-14 w-20 overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                              title="Lihat detail foto"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={report.beforePhotoUrl}
                                alt="Foto sebelum"
                                className="h-full w-full object-cover"
                              />
                              <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 text-white opacity-0 transition group-hover:bg-slate-900/40 group-hover:opacity-100">
                                <Eye className="h-4 w-4" />
                              </span>
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            {report.afterPhotoUrl ? (
                              <button
                                type="button"
                                onClick={() => setSelectedReport(report)}
                                className="group relative h-14 w-20 overflow-hidden rounded-lg border border-emerald-200 bg-slate-100"
                                title="Lihat bukti bersih"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={report.afterPhotoUrl}
                                  alt="Foto sesudah"
                                  className="h-full w-full object-cover"
                                />
                                <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 text-white opacity-0 transition group-hover:bg-slate-900/40 group-hover:opacity-100">
                                  <Eye className="h-4 w-4" />
                                </span>
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">Belum ada</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">
                              {report.locationLabel}
                            </p>
                            {report.description && (
                              <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-600">
                                {report.description}
                              </p>
                            )}
                            <p className="mt-0.5 text-xs text-slate-500">
                              Pelapor: {report.reporterName ?? "Warga Anonim"} •{" "}
                              <span className="font-mono text-[11px]">
                                {report.latitude.toFixed(5)},{" "}
                                {report.longitude.toFixed(5)}
                              </span>
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                            {expired && (
                              <span className="mt-1 block text-[10px] font-medium text-red-600">
                                Siap dihapus (&gt;24 jam)
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {report.assignedTo ? (
                              <div>
                                <p className="font-semibold text-slate-900">
                                  {report.assignedTo.name}
                                </p>
                                <p className="text-slate-500">
                                  @{report.assignedTo.username}
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-400">Belum diambil</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">
                            <p>Lapor: {formatDateTimeWib(report.createdAt)}</p>
                            {report.completedAt && (
                              <p className="mt-0.5 text-emerald-700">
                                Selesai: {formatDateTimeWib(report.completedAt)}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {isCompleted && (
                              <button
                                type="button"
                                onClick={() => handleOpenDeleteReportModal(report)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                                title="Hapus laporan ini dari database"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Hapus
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          /* ── Tab Petugas ─────────────────────────────────────────── */
          <section className="mt-5 grid gap-6 lg:grid-cols-3">
            {/* Form tambah petugas */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-1">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-[#0F766E]" />
                <h2 className="text-base font-bold text-slate-900">Tambah Akun Petugas</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Petugas menggunakan akun ini untuk login dan menangani laporan.
              </p>

              <form onSubmit={(e) => void handleCreateCleaner(e)} className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="cleaner-name" className="block text-xs font-semibold text-slate-700">
                    Nama Lengkap
                  </label>
                  <input
                    id="cleaner-name"
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    disabled={isCreatingCleaner}
                    placeholder="Contoh: Slamet Riyadi"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  />
                </div>
                <div>
                  <label htmlFor="cleaner-username" className="block text-xs font-semibold text-slate-700">
                    Username
                  </label>
                  <input
                    id="cleaner-username"
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    disabled={isCreatingCleaner}
                    placeholder="Contoh: slamet"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="cleaner-password" className="block text-xs font-semibold text-slate-700">
                      Password Awal (min. 12 karakter)
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateCleanerPassword}
                      disabled={isCreatingCleaner}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E] hover:underline"
                    >
                      <KeyRound className="h-3 w-3" />
                      Generate Kuat
                    </button>
                  </div>
                  <input
                    id="cleaner-password"
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={isCreatingCleaner}
                    placeholder="Kosongkan untuk otomatis generate"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  />
                </div>

                {createdCredentials && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-amber-900">
                        Kredensial Baru (Tampil Sekali Saja)
                      </span>
                      <button
                        type="button"
                        onClick={() => setCreatedCredentials(null)}
                        className="text-amber-700 hover:text-amber-900"
                        aria-label="Tutup kredensial"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1.5 font-mono text-slate-800">
                      Username: {createdCredentials.username}
                    </p>
                    <p className="break-all font-mono text-slate-800">
                      Password: {createdCredentials.password}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleCopyCredentials()}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedCredential ? "Tersalin!" : "Salin Kredensial"}
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isCreatingCleaner}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59] disabled:opacity-50"
                >
                  {isCreatingCleaner ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      Buat Akun Petugas
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Daftar petugas */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
              <div className="border-b border-slate-100 p-4">
                <h2 className="text-base font-bold text-slate-900">
                  Daftar Petugas Aktif ({cleaners.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Menonaktifkan petugas menjaga riwayat laporan lama tetap tercatat.
                </p>
              </div>
              {cleaners.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  Belum ada petugas aktif.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {cleaners.map((cleaner) => (
                    <div
                      key={cleaner.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{cleaner.name}</p>
                        <p className="text-xs text-slate-500">
                          @{cleaner.username} •{" "}
                          {cleaner._count.assignedReports} tugas ditangani •
                          Dibuat {formatDateTimeWib(cleaner.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenDeleteModal(cleaner)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus Petugas
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* ── Modal: lihat foto laporan ─────────────────────────────────── */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setSelectedReport(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {selectedReport.locationLabel}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedReport.assignedTo
                    ? `Petugas: ${selectedReport.assignedTo.name} (@${selectedReport.assignedTo.username})`
                    : "Belum diambil petugas"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Tutup modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Foto Sebelum
                </p>
                <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedReport.beforePhotoUrl}
                    alt="Foto sebelum"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Foto Sesudah
                </p>
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-slate-200">
                  {selectedReport.afterPhotoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedReport.afterPhotoUrl}
                      alt="Foto sesudah"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-slate-500">
                      Belum ada foto bukti selesai
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: konfirmasi hapus laporan ──────────────────────────── */}
      {deletingReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => !isDeletingReport && setDeletingReport(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Hapus Laporan Selesai
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Laporan{" "}
                  <span className="font-semibold text-slate-900">
                    {deletingReport.locationLabel}
                  </span>{" "}
                  yang sudah selesai dibersihkan akan dihapus <strong>permanen</strong> dari
                  database. Tindakan ini tidak dapat dibatalkan.
                </p>
                {deletingReport.completedAt && (
                  <p className="mt-2 text-xs text-slate-500">
                    Selesai: {formatDateTimeWib(deletingReport.completedAt)}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isDeletingReport}
                onClick={() => setDeletingReport(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDeleteReport()}
                disabled={isDeletingReport}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isDeletingReport ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Menghapus...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    Ya, Hapus Permanen
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: soft-delete petugas ───────────────────────────────── */}
      {deletingCleaner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => !isDeletingCleaner && setDeletingCleaner(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Konfirmasi Nonaktifkan Petugas
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Akun{" "}
                  <span className="font-semibold text-slate-900">
                    {deletingCleaner.name}
                  </span>{" "}
                  (
                  <span className="font-mono font-semibold text-red-700">
                    {deletingCleaner.username}
                  </span>
                  ) akan dinonaktifkan dan tidak dapat login lagi. Riwayat laporan tetap
                  aman tersimpan.
                </p>
              </div>
            </div>
            <div className="mt-4">
              <label
                htmlFor="confirm-username"
                className="block text-xs font-medium text-slate-700"
              >
                Ketik ulang username{" "}
                <span className="font-mono font-bold text-slate-900">
                  {deletingCleaner.username}
                </span>{" "}
                untuk melanjutkan:
              </label>
              <input
                id="confirm-username"
                type="text"
                autoFocus
                value={confirmUsernameInput}
                onChange={(e) => setConfirmUsernameInput(e.target.value)}
                disabled={isDeletingCleaner}
                placeholder={deletingCleaner.username}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              />
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isDeletingCleaner}
                onClick={() => setDeletingCleaner(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDeleteCleaner()}
                disabled={!isConfirmMatch || isDeletingCleaner}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isDeletingCleaner ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  "Ya, Nonaktifkan Petugas"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
