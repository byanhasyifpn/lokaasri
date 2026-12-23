import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  AUTH_COOKIE_NAME,
  clearAuthCookie,
  verifyAuthToken,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function redirectToLogin(request: NextRequest, pathname: string): NextResponse {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", pathname);
  const response = NextResponse.redirect(loginUrl);
  clearAuthCookie(response);
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return redirectToLogin(request, pathname);
  }

  const session = await verifyAuthToken(token);
  if (!session) {
    return redirectToLogin(request, pathname);
  }

  // Re-verify role and isActive directly against Neon PostgreSQL
  const dbUser = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { role: true, isActive: true },
  });

  if (!dbUser || !dbUser.isActive) {
    return redirectToLogin(request, pathname);
  }

  if (pathname.startsWith("/admin") && dbUser.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/petugas", request.url));
  }

  if (pathname.startsWith("/petugas") && dbUser.role !== "PETUGAS") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/petugas/:path*"],
};
