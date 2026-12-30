import { NextResponse } from "next/server";
import { ReportStatus, Role } from "@/generated/prisma/client";
import { getAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const TTL_HOURS = 24;

/**
 * POST /api/admin/reports/cleanup
 *
 * Permanently deletes all reports with status SUDAH_DIBERSIHKAN whose
 * completedAt timestamp is older than TTL_HOURS (24 h).
 *
 * Can be called:
 *   • By an authenticated Admin manually from the dashboard.
 *   • By a scheduled cron job (e.g. Vercel Cron / external scheduler) using
 *     the CRON_SECRET header:
 *       Authorization: Bearer <CRON_SECRET env var>
 *
 * Returns the count of deleted rows.
 */
export async function POST(request: Request) {
  try {
    // Allow either an authenticated Admin session OR a trusted cron token.
    const cronSecret = process.env.CRON_SECRET;
    const authHeader = request.headers.get("authorization");
    const isCronCall =
      cronSecret &&
      authHeader === `Bearer ${cronSecret}`;

    if (!isCronCall) {
      const user = await getAuthenticatedUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      if (user.role !== Role.ADMIN) {
        return NextResponse.json(
          { error: "Akses khusus Admin" },
          { status: 403 },
        );
      }
    }

    const cutoff = new Date(Date.now() - TTL_HOURS * 60 * 60 * 1000);

    const { count } = await prisma.report.deleteMany({
      where: {
        status: ReportStatus.SUDAH_DIBERSIHKAN,
        completedAt: { lte: cutoff },
      },
    });

    return NextResponse.json({ ok: true, deleted: count, cutoff });
  } catch (error) {
    console.error("POST /api/admin/reports/cleanup error:", error);
    return NextResponse.json(
      { error: "Gagal menjalankan pembersihan laporan otomatis" },
      { status: 500 },
    );
  }
}
