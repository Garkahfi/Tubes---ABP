"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { BookingResponse } from "@/lib/types";

function RibbonBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        className="absolute left-[-8%] top-[-4%] h-[120%] w-[120%] opacity-75"
        viewBox="0 0 1600 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M140 760C220 620 300 520 390 420C470 330 580 250 700 190C860 110 1010 120 1160 180C1270 224 1360 300 1450 390"
          stroke="url(#paint0)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M120 690C240 560 320 450 430 360C530 280 610 230 720 190C870 136 1020 150 1170 240C1280 306 1370 360 1470 470"
          stroke="url(#paint1)"
          strokeWidth="18"
          strokeLinecap="round"
          opacity="0.22"
        />
        <path
          d="M260 820C300 690 360 600 430 500C510 390 580 320 650 250C710 190 770 130 850 100"
          stroke="url(#paint2)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient
            id="paint0"
            x1="140"
            y1="760"
            x2="1450"
            y2="390"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#9CA3AF" />
            <stop offset="0.45" stopColor="#2563EB" />
            <stop offset="1" stopColor="#D1D5DB" />
          </linearGradient>
          <linearGradient
            id="paint1"
            x1="120"
            y1="690"
            x2="1470"
            y2="470"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#E5E7EB" />
            <stop offset="0.55" stopColor="#60A5FA" />
            <stop offset="1" stopColor="#9CA3AF" />
          </linearGradient>
          <linearGradient
            id="paint2"
            x1="260"
            y1="820"
            x2="850"
            y2="100"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#D1D5DB" />
            <stop offset="0.5" stopColor="#1D4ED8" />
            <stop offset="1" stopColor="#E5E7EB" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function getStatusBadge(status?: string) {
  const base =
    "inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize";

  switch (status) {
    case "approved":
    case "confirmed":
    case "paid":
      return `${base} bg-green-100 text-green-700`;
    case "pending":
    case "pending_payment":
      return `${base} bg-yellow-100 text-yellow-700`;
    case "cancelled":
    case "rejected":
      return `${base} bg-red-100 text-red-700`;
    default:
      return `${base} bg-slate-100 text-slate-700`;
  }
}

function formatPrice(value?: string | number) {
  if (value === undefined || value === null) return "-";

  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) return String(value);

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

function formatDate(value?: string) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getImageUrl(path?: string) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `http://127.0.0.1:8000${path}`;
}

function isImageFile(file: File) {
  return file.type.startsWith("image/");
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function BookingDetailPage() {
  const params = useParams();
  const rawId = params?.id;
  const bookingId = Array.isArray(rawId) ? rawId[0] : rawId;

  const [booking, setBooking] = useState<BookingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const run = async () => {
      if (!bookingId) return;

      try {
        const data = await apiFetch<BookingResponse>(`/bookings/${bookingId}/`);
        setBooking(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat detail booking");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [bookingId]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const canUploadPayment = useMemo(() => {
    return booking?.status === "pending_payment";
  }, [booking]);

  const resetUploadState = () => {
    setUploadError("");
    setUploadMessage("");
  };

  const applyFile = (file: File | null) => {
    resetUploadState();

    if (!file) return;

    if (!isImageFile(file)) {
      setUploadError("File harus berupa gambar (jpg, png, jpeg, webp, dll).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Ukuran file maksimal 10 MB.");
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    applyFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0] ?? null;
    applyFile(file);
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setUploadProgress(0);
    resetUploadState();

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError("Pilih gambar bukti pembayaran terlebih dahulu.");
      return;
    }

    if (!bookingId) {
      setUploadError("Booking ID tidak valid.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadError("");
    setUploadMessage("");

    try {
      const token = localStorage.getItem("access");
      if (!token) {
        throw new Error("Token login tidak ditemukan. Silakan login ulang.");
      }

      const formData = new FormData();
      formData.append("image", selectedFile);

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open(
          "POST",
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/bookings/${bookingId}/upload_payment/`
        );

        xhr.setRequestHeader("Authorization", `Bearer ${token}`);

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(percent);
          }
        };

        xhr.onload = () => {
          try {
            const response = xhr.responseText ? JSON.parse(xhr.responseText) : null;

            if (xhr.status >= 200 && xhr.status < 300) {
              setUploadMessage(
                response?.pesan || "Bukti pembayaran berhasil diunggah."
              );
              resolve();
            } else {
              reject(
                new Error(
                  response?.detail ||
                    response?.pesan ||
                    response?.image?.[0] ||
                    "Upload bukti pembayaran gagal."
                )
              );
            }
          } catch {
            if (xhr.status >= 200 && xhr.status < 300) {
              setUploadMessage("Bukti pembayaran berhasil diunggah.");
              resolve();
            } else {
              reject(new Error("Upload bukti pembayaran gagal."));
            }
          }
        };

        xhr.onerror = () => {
          reject(new Error("Terjadi kesalahan jaringan saat upload."));
        };

        xhr.send(formData);
      });

      const freshBooking = await apiFetch<BookingResponse>(`/bookings/${bookingId}/`);
      setBooking(freshBooking);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Upload bukti pembayaran gagal."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7f8fa] text-slate-950">
      <RibbonBackground />

      <header className="relative z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-3xl font-extrabold tracking-tight text-blue-700"
          >
            Ngekost.id
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <Link
              href="/"
              className="text-sm font-semibold text-slate-700 transition hover:text-slate-950"
            >
              Beranda
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold text-slate-700 transition hover:text-slate-950"
            >
              Dashboard
            </Link>
            <Link
              href="/bookings"
              className="text-sm font-semibold text-slate-950"
            >
              Bookings
            </Link>
            <Link
              href="/rooms"
              className="text-sm font-semibold text-slate-700 transition hover:text-slate-950"
            >
              Kamar
            </Link>
          </nav>

          <Link
            href="/bookings"
            className="rounded-full border border-blue-600 px-5 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Kembali
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        {loading && (
          <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            Memuat detail booking...
          </div>
        )}

        {error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-600 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            {error}
          </div>
        )}

        {!loading && !error && booking && (
          <div className="grid gap-8 lg:grid-cols-[1fr_0.95fr]">
            <section className="rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                Detail Booking
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <h1 className="text-4xl font-bold text-slate-950">
                  Booking #{booking.id}
                </h1>
                <span className={getStatusBadge(booking.status)}>
                  {booking.status || "unknown"}
                </span>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Nama Kost</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">
                    {booking.kost_name || "-"}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Room Details</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">
                    {booking.room_details || "-"}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Start Date</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">
                    {formatDate(booking.start_date)}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Durasi</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">
                    {booking.duration_months
                      ? `${booking.duration_months} bulan`
                      : "-"}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Total Price</p>
                  <p className="mt-1 text-lg font-semibold text-blue-700">
                    {formatPrice(booking.total_price)}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Created At</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">
                    {formatDate(booking.created_at)}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/bookings"
                  className="rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Kembali ke Bookings
                </Link>
                <Link
                  href="/rooms"
                  className="rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
                >
                  Booking Lagi
                </Link>
              </div>
            </section>

            <aside className="space-y-6">
              <div className="rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                  Payment Proof
                </p>

                <h2 className="mt-3 text-3xl font-bold text-slate-950">
                  Upload Bukti Pembayaran
                </h2>

                <p className="mt-4 text-sm leading-7 text-slate-600">
                  Unggah gambar bukti transfer atau pembayaran jika status booking
                  masih <span className="font-semibold">pending_payment</span>.
                </p>

                {!canUploadPayment && (
                  <div className="mt-6 rounded-2xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
                    Upload hanya tersedia saat status booking adalah
                    <span className="ml-1 font-semibold">pending_payment</span>.
                  </div>
                )}

                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => canUploadPayment && fileInputRef.current?.click()}
                  className={`mt-6 rounded-[24px] border-2 border-dashed p-6 transition ${
                    dragActive
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-300 bg-slate-50"
                  } ${canUploadPayment ? "cursor-pointer" : "cursor-not-allowed opacity-70"}`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    disabled={!canUploadPayment || uploading}
                    className="hidden"
                  />

                  <div className="text-center">
                    <p className="text-base font-semibold text-slate-900">
                      Drag & drop gambar di sini
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      atau klik untuk memilih file
                    </p>
                    <p className="mt-3 text-xs text-slate-400">
                      Format gambar, maksimal 10 MB
                    </p>
                  </div>
                </div>

                {selectedFile && (
                  <div className="mt-6 rounded-[24px] border border-slate-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          File dipilih
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {selectedFile.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatFileSize(selectedFile.size)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={clearSelectedFile}
                        disabled={uploading}
                        className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                      >
                        Hapus
                      </button>
                    </div>

                    {previewUrl && (
                      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={previewUrl}
                          alt="Preview bukti pembayaran"
                          className="h-64 w-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}

                {uploading && (
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
                      <span>Mengunggah file...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {uploadError && (
                  <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {uploadError}
                  </div>
                )}

                {uploadMessage && (
                  <div className="mt-6 rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {uploadMessage}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={!canUploadPayment || !selectedFile || uploading}
                  className="mt-6 w-full rounded-full bg-slate-950 px-4 py-4 text-base font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading ? "Mengunggah..." : "Upload Bukti Pembayaran"}
                </button>

                {booking.payment_proof?.image && (
                  <div className="mt-8 rounded-[24px] border border-slate-200 bg-white p-4">
                    <p className="text-sm font-semibold text-slate-900">
                      Bukti yang sudah tersimpan
                    </p>
                    <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getImageUrl(booking.payment_proof.image)}
                        alt="Bukti pembayaran tersimpan"
                        className="h-64 w-full object-cover"
                      />
                    </div>
                    <p className="mt-3 text-xs text-slate-500">
                      Uploaded: {formatDate(booking.payment_proof.uploaded_at)}
                    </p>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}