import { NextResponse } from "next/server";
import { ReportStatus, Role } from "@/generated/prisma/client";
import { getAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== Role.PETUGAS) {
      return NextResponse.json(
        { error: "Hanya petugas yang dapat mengambil tugas" },
        { status: 403 },
      );
    }

    const { id } = await context.params;

    const result = await prisma.report.updateMany({
      where: {
        id,
        status: ReportStatus.BELUM_DIBERSIHKAN,
      },
      data: {
        status: ReportStatus.SEDANG_DIBERSIHKAN,
        assignedToId: user.id,
        claimedAt: new Date(),
      },
    });

    if (result.count === 0) {
      const existing = await prisma.report.findUnique({
        where: { id },
        select: { id: true, status: true },
      });

      if (!existing) {
        return NextResponse.json(
          { error: "Laporan tidak ditemukan" },
          { status: 404 },
        );
      }

      return NextResponse.json(
        {
          error:
            "Laporan ini sudah diambil atau diselesaikan oleh petugas lain",
        },
        { status: 409 },
      );
    }

    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        assignedTo: {
          select: { id: true, name: true, username: true },
        },
      },
    });

    return NextResponse.json({ report });
  } catch (error) {
    console.error("PATCH /api/reports/[id]/claim error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil tugas laporan" },
      { status: 500 },
    );
  }
}
