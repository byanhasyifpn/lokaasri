"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, MapPin, RefreshCw } from "lucide-react";

export interface GpsLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface LiveLocationBadgeProps {
  onLocationChange: (location: GpsLocation | null) => void;
  disabled?: boolean;
}

type LocationStatus = "loading" | "locked" | "error";

function mapGeolocationError(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) {
    return "Izin lokasi ditolak. Aktifkan GPS browser Anda.";
  }
  if (error.code === error.POSITION_UNAVAILABLE) {
    return "Sinyal GPS tidak tersedia saat ini.";
  }
  if (error.code === error.TIMEOUT) {
    return "Waktu pengambilan lokasi habis. Coba perbarui.";
  }
  return "Gagal mendapatkan lokasi GPS.";
}

export function LiveLocationBadge({
  onLocationChange,
  disabled = false,
}: LiveLocationBadgeProps) {
  const [status, setStatus] = useState<LocationStatus>("loading");
  const [location, setLocation] = useState<GpsLocation | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      queueMicrotask(() => {
        if (!cancelled) {
          setStatus("error");
          setLocation(null);
          setErrorMessage("Browser tidak mendukung geolokasi GPS.");
          onLocationChange(null);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (cancelled) return;
        const nextLocation: GpsLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy),
        };
        setLocation(nextLocation);
        setStatus("locked");
        setErrorMessage(null);
        onLocationChange(nextLocation);
      },
      (error) => {
        if (cancelled) return;
        setStatus("error");
        setLocation(null);
        setErrorMessage(mapGeolocationError(error));
        onLocationChange(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );

    return () => {
      cancelled = true;
    };
  }, [onLocationChange, refreshToken]);

  const handleRefresh = () => {
    setStatus("loading");
    setErrorMessage(null);
    setRefreshToken((prev) => prev + 1);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {status === "loading" && (
            <>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin" />
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Memuat lokasi GPS...
                </p>
                <p className="text-xs text-slate-500">
                  Menunggu koordinat perangkat
                </p>
              </div>
            </>
          )}

          {status === "locked" && location && (
            <>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-teal-50 text-[#0F766E]">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold text-slate-900">
                    Lokasi Terkunci
                  </p>
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-[#0F766E]">
                    ±{location.accuracy} m
                  </span>
                </div>
                <p className="font-mono text-xs text-slate-600">
                  {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                </p>
              </div>
            </>
          )}

          {status === "error" && (
            <>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-amber-800">
                  GPS Gagal Terkunci
                </p>
                <p className="text-xs text-amber-700">{errorMessage}</p>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={disabled || status === "loading"}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${status === "loading" ? "animate-spin" : ""}`}
          />
          Perbarui Lokasi
        </button>
      </div>
    </div>
  );
}
