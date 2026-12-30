import { NextResponse } from "next/server";
import { Role } from "@/generated/prisma/client";
import { getAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: Request,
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
    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, role: true, isActive: true },
    });

    if (!target) {
      return NextResponse.json(
        { error: "Akun petugas tidak ditemukan" },
        { status: 404 },
      );
    }

    if (target.role !== Role.PETUGAS) {
      return NextResponse.json(
        { error: "Akun admin tidak dapat dinonaktifkan melalui endpoint ini" },
        { status: 400 },
      );
    }

    // Optional server-side double-check if confirmUsername is provided in body
    let confirmUsername: string | undefined;
    try {
      const text = await request.text();
      if (text) {
        const body = JSON.parse(text) as { confirmUsername?: string };
        confirmUsername = body.confirmUsername;
      }
    } catch {
      // Ignore empty/non-JSON body
    }

    if (
      confirmUsername !== undefined &&
      confirmUsername.trim() !== target.username
    ) {
      return NextResponse.json(
        { error: "Konfirmasi username tidak cocok" },
        { status: 400 },
      );
    }

    const cleaner = await prisma.user.update({
      where: { id },
      data: { isActive: false },
      select: {
        id: true,
        name: true,
        username: true,
        isActive: true,
      },
    });

    return NextResponse.json({ ok: true, cleaner });
  } catch (error) {
    console.error("DELETE /api/admin/cleaners/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menonaktifkan akun petugas" },
      { status: 500 },
    );
  }
}
