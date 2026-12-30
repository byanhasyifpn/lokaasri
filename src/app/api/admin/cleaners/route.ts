import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Role } from "@/generated/prisma/client";
import { getAuthenticatedUser } from "@/lib/auth";
import { generateStrongPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

const createCleanerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama petugas minimal 2 karakter")
    .max(80, "Nama petugas maksimal 80 karakter"),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter")
    .max(32, "Username maksimal 32 karakter")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Username hanya boleh berisi huruf, angka, garis bawah, atau tanda hubung",
    ),
  password: z
    .string()
    .min(12, "Password minimal 12 karakter")
    .max(100, "Password maksimal 100 karakter")
    .optional(),
});

export async function GET() {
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

    const cleaners = await prisma.user.findMany({
      where: {
        role: Role.PETUGAS,
        isActive: true,
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            assignedReports: true,
          },
        },
      },
    });

    return NextResponse.json({ cleaners });
  } catch (error) {
    console.error("GET /api/admin/cleaners error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar petugas" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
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

    const body = await request.json();
    const parsed = createCleanerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data petugas tidak valid" },
        { status: 400 },
      );
    }

    const { name, username } = parsed.data;
    const rawPassword = parsed.data.password ?? generateStrongPassword(16);
    const normalizedUsername = username.toLowerCase();

    const existing = await prisma.user.findUnique({
      where: { username: normalizedUsername },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Username "${normalizedUsername}" sudah digunakan` },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(rawPassword, 12);

    const cleaner = await prisma.user.create({
      data: {
        name,
        username: normalizedUsername,
        passwordHash,
        role: Role.PETUGAS,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            assignedReports: true,
          },
        },
      },
    });

    return NextResponse.json({ cleaner }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/cleaners error:", error);
    return NextResponse.json(
      { error: "Gagal membuat akun petugas" },
      { status: 500 },
    );
  }
}
