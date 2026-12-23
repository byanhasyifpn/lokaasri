import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

const DEFAULT_FOLDER = "resik-wage";

function ensureCloudinaryConfigured() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not fully configured");
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
}

/**
 * Uploads a base64 data URI, base64 string, or Buffer image to Cloudinary
 * inside the `resik-wage` folder by default.
 */
export async function uploadImageToCloudinary(
  input: string | Buffer,
  options?: { folder?: string; publicId?: string },
): Promise<CloudinaryUploadResult> {
  ensureCloudinaryConfigured();

  const folder = options?.folder ?? DEFAULT_FOLDER;
  const uploadOptions = {
    folder,
    resource_type: "image" as const,
    ...(options?.publicId ? { public_id: options.publicId } : {}),
  };

  let result: UploadApiResponse;

  if (Buffer.isBuffer(input)) {
    result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, res) => {
        if (error || !res) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve(res);
      });
      stream.end(input);
    });
  } else {
    const dataUri = input.startsWith("data:")
      ? input
      : `data:image/jpeg;base64,${input}`;
    result = await cloudinary.uploader.upload(dataUri, uploadOptions);
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}
