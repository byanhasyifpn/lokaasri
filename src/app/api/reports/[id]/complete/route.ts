import { NextResponse } from "next/server";
import { z } from "zod";
import { ReportStatus, Role } from "@/generated/prisma/client";
import { getAuthenticatedUser } from "@/lib/auth";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { validateImageDataUrl } from "@/lib/image-validation";
import { prisma } from "@/lib/prisma";

const completeSchema = z.object({
  photoDataUrl: z
    .string()
    .min(1, "Foto bukti selesai wajib diambil")
    .refine(
      (val) => val.startsWith("data:image/"),
      "Format foto harus berupa gambar dari kamera",
    ),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== Role.PETUGAS) {
      return NextResponse.json(
        { error: "Hanya petugas yang dapat menyelesaikan tugas" },
        { status: 403 },
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = completeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input tidak valid" },
        { status: 400 },
      );
    }

    const imageCheck = validateImageDataUrl(parsed.data.photoDataUrl);
    if (!imageCheck.ok) {
      return NextResponse.json({ error: imageCheck.error }, { status: 400 });
    }

    const existing = await prisma.report.findUnique({
      where: { id },
      select: { id: true, status: true, assignedToId: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Laporan tidak ditemukan" },
        { status: 404 },
      );
    }

    if (existing.assignedToId !== user.id) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses untuk menyelesaikan tugas ini" },
        { status: 403 },
      );
    }

    if (existing.status !== ReportStatus.SEDANG_DIBERSIHKAN) {
      return NextResponse.json(
        { error: "Laporan ini tidak dalam status sedang dibersihkan" },
        { status: 409 },
      );
    }

    const uploadResult = await uploadImageToCloudinary(
      parsed.data.photoDataUrl,
      { folder: "loka-asri/after" },
    );

    const updated = await prisma.report.updateMany({
      where: {
        id,
        assignedToId: user.id,
        status: ReportStatus.SEDANG_DIBERSIHKAN,
      },
      data: {
        status: ReportStatus.SUDAH_DIBERSIHKAN,
        afterPhotoUrl: uploadResult.url,
        completedAt: new Date(),
      },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { error: "Gagal memperbarui status laporan" },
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
    console.error("PATCH /api/reports/[id]/complete error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim bukti selesai" },
      { status: 500 },
    );
  }
}
