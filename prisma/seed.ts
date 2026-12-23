import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function assertStrongPassword(password: string, envName: string): void {
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (password.length < 16 || !hasUpper || !hasLower || !hasDigit || !hasSymbol) {
    throw new Error(
      `${envName} must be at least 16 characters and include uppercase, lowercase, digit, and symbol.`,
    );
  }
}

async function main() {
  const adminUsername = requireEnv("SEED_ADMIN_USERNAME").toLowerCase();
  const adminPassword = requireEnv("SEED_ADMIN_PASSWORD");
  const adminName = process.env.SEED_ADMIN_NAME?.trim() || "Admin Pasar Wage";
  const forceResetAdmin = process.env.FORCE_RESET_ADMIN_PASSWORD === "true";

  assertStrongPassword(adminPassword, "SEED_ADMIN_PASSWORD");

  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { username: adminUsername },
    update: {
      name: adminName,
      role: Role.ADMIN,
      isActive: true,
      // Only overwrite passwordHash if FORCE_RESET_ADMIN_PASSWORD=true is explicitly set
      ...(forceResetAdmin ? { passwordHash: adminPasswordHash } : {}),
    },
    create: {
      name: adminName,
      username: adminUsername,
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      isActive: true,
    },
  });

  if (process.env.SEED_SAMPLE_PETUGAS === "true") {
    const petugasUsername = requireEnv("SEED_PETUGAS_USERNAME").toLowerCase();
    const petugasPassword = requireEnv("SEED_PETUGAS_PASSWORD");
    const petugasName =
      process.env.SEED_PETUGAS_NAME?.trim() || "Petugas Lapangan";

    assertStrongPassword(petugasPassword, "SEED_PETUGAS_PASSWORD");

    const petugasPasswordHash = await bcrypt.hash(petugasPassword, 12);

    const petugas = await prisma.user.upsert({
      where: { username: petugasUsername },
      update: {
        name: petugasName,
        role: Role.PETUGAS,
        isActive: true,
      },
      create: {
        name: petugasName,
        username: petugasUsername,
        passwordHash: petugasPasswordHash,
        role: Role.PETUGAS,
        isActive: true,
      },
    });

    console.log("Seeded petugas:", {
      id: petugas.id,
      username: petugas.username,
      role: petugas.role,
    });
  }

  console.log("Seeded admin:", {
    id: admin.id,
    username: admin.username,
    role: admin.role,
    passwordResetApplied: forceResetAdmin,
  });
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
