import { NextResponse } from "next/server";
import { ReportStatus, Role } from "@/generated/prisma/client";
import { getAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * DELETE /api/admin/reports/[id]
 *
 * Admin-only. Permanently deletes a report that has status SUDAH_DIBERSIHKAN.
 * Reports in any other status cannot be deleted through this endpoint to prevent
 * accidental removal of active / in-progress work items.
 */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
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

    const { id } = await context.params;

    const report = await prisma.report.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!report) {
      return NextResponse.json(
        { error: "Laporan tidak ditemukan" },
        { status: 404 },
      );
    }

    if (report.status !== ReportStatus.SUDAH_DIBERSIHKAN) {
      return NextResponse.json(
        {
          error:
            "Hanya laporan yang sudah selesai dibersihkan yang dapat dihapus",
        },
        { status: 400 },
      );
    }

    await prisma.report.delete({ where: { id } });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/reports/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus laporan" },
      { status: 500 },
    );
  }
}
