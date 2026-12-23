import { NextResponse } from "next/server";
import { z } from "zod";
import { ReportStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { validateImageDataUrl } from "@/lib/image-validation";

const VALID_STATUSES = new Set<ReportStatus>([
  ReportStatus.BELUM_DIBERSIHKAN,
  ReportStatus.SEDANG_DIBERSIHKAN,
  ReportStatus.SUDAH_DIBERSIHKAN,
]);

const createReportSchema = z.object({
  reporterName: z.string().trim().max(80, "Nama maksimal 80 karakter").optional(),
  description: z
    .string()
    .trim()
    .max(500, "Deskripsi maksimal 500 karakter")
    .optional(),
  locationLabel: z
    .string()
    .trim()
    .max(160, "Patokan lokasi maksimal 160 karakter")
    .optional(),
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  photoDataUrl: z
    .string()
    .min(1, "Foto kamera wajib diambil")
    .refine(
      (val) => val.startsWith("data:image/"),
      "Format foto harus berupa gambar dari kamera",
    ),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");
    const sinceParam = searchParams.get("since");

    let statusFilter: ReportStatus | undefined;
    if (statusParam && statusParam !== "ALL") {
      if (!VALID_STATUSES.has(statusParam as ReportStatus)) {
        return NextResponse.json(
          { error: "Filter status tidak valid" },
          { status: 400 },
        );
      }
      statusFilter = statusParam as ReportStatus;
    }

    let sinceDate: Date | undefined;
    if (sinceParam) {
      const parsedDate = new Date(sinceParam);
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { error: "Parameter since tidak valid" },
          { status: 400 },
        );
      }
      sinceDate = parsedDate;
    }

    const reports = await prisma.report.findMany({
      where: {
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(sinceDate ? { createdAt: { gt: sinceDate } } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
    });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error("GET /api/reports error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar laporan" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createReportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data laporan tidak valid" },
        { status: 400 },
      );
    }

    const {
      reporterName,
      description,
      locationLabel,
      latitude,
      longitude,
      photoDataUrl,
    } = parsed.data;

    const imageCheck = validateImageDataUrl(photoDataUrl);
    if (!imageCheck.ok) {
      return NextResponse.json({ error: imageCheck.error }, { status: 400 });
    }

    const uploadResult = await uploadImageToCloudinary(photoDataUrl, {
      folder: "resik-wage/before",
    });

    const report = await prisma.report.create({
      data: {
        reporterName: reporterName && reporterName.length > 0 ? reporterName : null,
        description: description && description.length > 0 ? description : null,
        locationLabel:
          locationLabel && locationLabel.length > 0
            ? locationLabel
            : "Pasar Wage Purwokerto",
        latitude,
        longitude,
        beforePhotoUrl: uploadResult.url,
        status: ReportStatus.BELUM_DIBERSIHKAN,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reports error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim laporan sampah" },
      { status: 500 },
    );
  }
}
