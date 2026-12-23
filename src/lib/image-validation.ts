const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB
const DATA_URI_REGEX = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;

function hasValidMagicBytes(
  mimeSubtype: "jpeg" | "png" | "webp",
  buffer: Buffer,
): boolean {
  if (buffer.byteLength < 12) return false;

  if (mimeSubtype === "jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeSubtype === "png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }

  // WebP: "RIFF" .... "WEBP"
  return (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  );
}

/**
 * Validates that a base64 data URI is a genuine JPEG, PNG, or WebP image
 * within the 3 MB size limit.
 */
export function validateImageDataUrl(
  dataUrl: string,
): { ok: true } | { ok: false; error: string } {
  const match = DATA_URI_REGEX.exec(dataUrl);
  if (!match) {
    return {
      ok: false,
      error: "Format foto tidak valid. Hanya menerima JPEG, PNG, atau WebP.",
    };
  }

  const mimeSubtype = match[1] as "jpeg" | "png" | "webp";
  const base64Payload = match[2];
  const buffer = Buffer.from(base64Payload, "base64");

  if (buffer.byteLength === 0) {
    return { ok: false, error: "File foto kosong." };
  }

  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: "Ukuran foto melebihi batas maksimal 3 MB.",
    };
  }

  if (!hasValidMagicBytes(mimeSubtype, buffer)) {
    return {
      ok: false,
      error: "Konten foto tidak sesuai dengan format gambar yang diizinkan.",
    };
  }

  return { ok: true };
}
