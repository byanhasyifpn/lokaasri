import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { setAuthCookie, signAuthToken } from "@/lib/auth";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordFailedLoginAttempt,
} from "@/lib/rate-limit";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username wajib diisi").max(64),
  password: z.string().min(1, "Password wajib diisi").max(128),
});

// Pre-computed dummy hash to equalize timing when user does not exist or is inactive
const DUMMY_PASSWORD_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKxGhu6tZ1N0kQvN8f2e8V2K7F1W7G6Y8Q4K2";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input tidak valid" },
        { status: 400 },
      );
    }

    const username = parsed.data.username.toLowerCase();
    const { password } = parsed.data;
    const ip = getClientIp(request);
    const rateLimitKeys = [`ip:${ip}`, `user:${username}`];

    const rateCheck = checkLoginRateLimit(rateLimitKeys);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error:
            "Terlalu banyak percobaan login gagal. Silakan coba lagi dalam beberapa menit.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        },
      );
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    const hashToCompare = user ? user.passwordHash : DUMMY_PASSWORD_HASH;
    const isPasswordValid = await bcrypt.compare(password, hashToCompare);

    if (!user || !user.isActive || !isPasswordValid) {
      recordFailedLoginAttempt(rateLimitKeys);
      return NextResponse.json(
        { error: "Username atau password salah" },
        { status: 401 },
      );
    }

    clearLoginRateLimit(rateLimitKeys);

    const token = await signAuthToken({
      sub: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    });

    setAuthCookie(response, token);
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat login" },
      { status: 500 },
    );
  }
}
