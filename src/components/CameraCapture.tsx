"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Camera, CheckCircle2, RotateCcw } from "lucide-react";

export interface CameraCaptureProps {
  latitude: number | null;
  longitude: number | null;
  value?: string | null;
  onCapture: (dataUrl: string | null) => void;
  disabled?: boolean;
}

const MAX_IMAGE_WIDTH = 1024;
const JPEG_QUALITY = 0.75;

function formatWibTimestamp(date: Date): string {
  const formatted = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);

  return `${formatted} WIB`;
}

async function openPreferredCameraStream(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    });
  } catch {
    // Fallback to any available camera (e.g., laptop webcam without rear lens)
    return navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });
  }
}

function mapCameraError(error: unknown): string {
  const errName = error instanceof Error ? error.name : "";
  if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
    return "Izin kamera ditolak. Mohon aktifkan izin kamera pada browser Anda.";
  }
  if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
    return "Kamera tidak ditemukan pada perangkat ini.";
  }
  return "Gagal mengakses kamera. Pastikan tidak digunakan aplikasi lain.";
}

export function CameraCapture({
  latitude,
  longitude,
  value,
  onCapture,
  disabled = false,
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [internalUrl, setInternalUrl] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(true);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const capturedUrl = value !== undefined ? value : internalUrl;

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (capturedUrl) {
      stopStream();
      return;
    }

    let cancelled = false;

    async function connectCamera() {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          setErrorMessage("Browser tidak mendukung akses kamera langsung.");
          setIsStarting(false);
          setIsCameraReady(false);
        }
        return;
      }

      try {
        const stream = await openPreferredCameraStream();
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }

        if (!cancelled) {
          setErrorMessage(null);
          setIsCameraReady(true);
          setIsStarting(false);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(mapCameraError(error));
          setIsCameraReady(false);
          setIsStarting(false);
        }
      }
    }

    void connectCamera();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [capturedUrl, retryToken, stopStream]);

  const handleRetryCamera = () => {
    setIsStarting(true);
    setIsCameraReady(false);
    setErrorMessage(null);
    setRetryToken((prev) => prev + 1);
  };

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !isCameraReady) {
      return;
    }

    const sourceWidth = video.videoWidth || 1280;
    const sourceHeight = video.videoHeight || 720;

    const scale = sourceWidth > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / sourceWidth : 1;
    const targetWidth = Math.round(sourceWidth * scale);
    const targetHeight = Math.round(sourceHeight * scale);

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setErrorMessage("Gagal memproses gambar dari kamera.");
      return;
    }

    ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

    const wibTime = formatWibTimestamp(new Date());
    const coordsText =
      latitude !== null && longitude !== null
        ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
        : "GPS belum terkunci";

    const watermarkText = `LOKAASRI • Telkom University Purwokerto | ${wibTime} | ${coordsText}`;

    const fontSize = Math.max(12, Math.round(targetWidth * 0.018));
    const paddingX = Math.round(fontSize * 0.8);
    const paddingY = Math.round(fontSize * 0.55);
    const margin = Math.round(targetWidth * 0.02);

    ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const textMetrics = ctx.measureText(watermarkText);
    const maxBoxWidth = targetWidth - margin * 2;
    const boxWidth = Math.min(textMetrics.width + paddingX * 2, maxBoxWidth);
    const boxHeight = fontSize + paddingY * 2;
    const boxX = margin;
    const boxY = targetHeight - boxHeight - margin;

    ctx.fillStyle = "rgba(15, 23, 42, 0.74)";
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxWidth, boxHeight, 6);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.textBaseline = "middle";
    ctx.fillText(
      watermarkText,
      boxX + paddingX,
      boxY + boxHeight / 2,
      maxBoxWidth - paddingX * 2,
    );

    const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    setInternalUrl(dataUrl);
    setIsCameraReady(false);
    stopStream();
    onCapture(dataUrl);
  };

  const handleRetake = () => {
    setInternalUrl(null);
    setIsStarting(true);
    setIsCameraReady(false);
    setErrorMessage(null);
    onCapture(null);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera className="h-4 w-4 text-[#0F766E]" />
          <span className="text-sm font-semibold text-slate-900">
            Foto Kamera Langsung
          </span>
        </div>
        {capturedUrl ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Foto siap dikirim
          </span>
        ) : (
          <span className="text-xs text-slate-500">Wajib kamera langsung</span>
        )}
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
        {capturedUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={capturedUrl}
            alt="Hasil foto laporan dengan watermark"
            className="h-full w-full object-cover"
          />
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            {isStarting && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/70 text-sm text-white">
                Mengaktifkan kamera...
              </div>
            )}
            {errorMessage && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/85 p-4 text-center text-white">
                <AlertCircle className="h-7 w-7 text-amber-400" />
                <p className="text-xs leading-relaxed text-slate-200">{errorMessage}</p>
                <button
                  type="button"
                  onClick={handleRetryCamera}
                  disabled={disabled}
                  className="rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#115E59] disabled:opacity-50"
                >
                  Coba Lagi
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="mt-3 flex items-center justify-between gap-2">
        {capturedUrl ? (
          <button
            type="button"
            onClick={handleRetake}
            disabled={disabled}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" />
            Foto Ulang
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCapture}
            disabled={disabled || !isCameraReady || isStarting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Camera className="h-4 w-4" />
            Jepret
          </button>
        )}
      </div>
    </div>
  );
}
