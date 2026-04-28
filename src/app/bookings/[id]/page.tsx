"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from "react";
import AppNavbar from "@/components/app-navbar";
import AuthGuard from "@/components/auth-guard";
import {
  apiFetch,
  getBookingDetail,
  getKostPaymentMethods,
  getRoomDetail,
  refreshAccessToken,
} from "@/lib/api";
import { getAccessToken } from "@/lib/auth";
import type {
  BookingResponse,
  PaymentMethodItem,
  PaymentMethodListResponse,
  RoomDetailResponse,
} from "@/lib/api";

type AnyBooking = BookingResponse & Record<string, unknown>;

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

function getApiOrigin() {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  return base.replace(/\/api\/v1\/?$/, "");
}

function getImageUrl(path?: string) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${getApiOrigin()}${path}`;
}

function normalizePaymentMethods(
  data: PaymentMethodListResponse | PaymentMethodItem[] | PaymentMethodItem | null
) {
  if (!data) return [];

  if (Array.isArray(data)) return data;

  if ("results" in data && Array.isArray(data.results)) {
    return data.results;
  }

  if ("id" in data && "kost" in data) {
    return [data as PaymentMethodItem];
  }

  return [];
}

function isImageFile(file: File) {
  return file.type.startsWith("image/");
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function uploadPaymentProof(params: {
  bookingId: string;
  file: File;
  onProgress?: (percent: number) => void;
}) {
  const { bookingId, file, onProgress } = params;

  let token = getAccessToken();

  if (!token) {
    token = await refreshAccessToken();
  }

  if (!token) {
    throw new Error("Sesi login tidak ditemukan atau sudah habis. Silakan login ulang.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const uploadOnce = (bearer: string) =>
    new Promise<{ status: number; data: unknown }>((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.open(
        "POST",
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/bookings/${bookingId}/upload_payment/`
      );

      xhr.setRequestHeader("Authorization", `Bearer ${bearer}`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        let response: unknown = null;

        try {
          response = xhr.responseText ? JSON.parse(xhr.responseText) : null;
        } catch {
          response = null;
        }

        resolve({
          status: xhr.status,
          data: response,
        });
      };

      xhr.onerror = () => {
        reject(new Error("Terjadi kesalahan jaringan saat upload."));
      };

      xhr.send(formData);
    });

  let result = await uploadOnce(token);

  if (result.status === 401) {
    const newAccess = await refreshAccessToken();

    if (!newAccess) {
      throw new Error("Sesi login sudah habis. Silakan login ulang.");
    }

    result = await uploadOnce(newAccess);
  }

  const responseData = result.data as
    | { detail?: string; pesan?: string; image?: string[] }
    | null;

  if (result.status < 200 || result.status >= 300) {
    throw new Error(
      responseData?.detail ||
        responseData?.pesan ||
        responseData?.image?.[0] ||
        "Upload bukti pembayaran gagal."
    );
  }

  return responseData;
}

export default function BookingDetailPage() {
  const params = useParams();
  const rawId = params?.id;
  const bookingId = Array.isArray(rawId) ? rawId[0] : rawId;

  const [booking, setBooking] = useState<AnyBooking | null>(null);
  const [roomDetail, setRoomDetail] = useState<RoomDetailResponse | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");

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

      setLoading(true);
      setPaymentLoading(true);
      setError("");
      setPaymentError("");

      try {
        const bookingData = (await getBookingDetail(bookingId)) as AnyBooking;
        setBooking(bookingData);

        const roomId = bookingData.room;

        if (typeof roomId !== "number" && typeof roomId !== "string") {
          setRoomDetail(null);
          setPaymentMethods([]);
          setPaymentLoading(false);
          return;
        }

        const roomData = await getRoomDetail(roomId);
        setRoomDetail(roomData);

        if (roomData.kost === undefined || roomData.kost === null) {
          setPaymentMethods([]);
          setPaymentLoading(false);
          return;
        }

        try {
          const paymentData = await getKostPaymentMethods(roomData.kost);
          const normalized = normalizePaymentMethods(paymentData);
          setPaymentMethods(normalized);
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Gagal memuat metode pembayaran";

          if (
            message.toLowerCase().includes("tidak ditemukan") ||
            message.toLowerCase().includes("not found") ||
            message.toLowerCase().includes("404")
          ) {
            setPaymentMethods([]);
            setPaymentError("");
          } else {
            setPaymentError(message);
          }
        } finally {
          setPaymentLoading(false);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Gagal memuat detail booking"
        );
        setPaymentLoading(false);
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

  const qrisMethods = useMemo(() => {
    return paymentMethods.filter((item) => {
      const name = (item.name || "").toLowerCase();
      return name.includes("qris") || name.includes("qr");
    });
  }, [paymentMethods]);

  const displayMethods = useMemo(() => {
    if (qrisMethods.length > 0) return qrisMethods;
    return paymentMethods.filter((item) => Boolean(item.image));
  }, [paymentMethods, qrisMethods]);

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

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    applyFile(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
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
      const response = await uploadPaymentProof({
        bookingId,
        file: selectedFile,
        onProgress: setUploadProgress,
      });

      setUploadMessage(
        (response as { pesan?: string } | null)?.pesan ||
          "Bukti pembayaran berhasil diunggah."
      );

      const freshBooking = (await getBookingDetail(bookingId)) as AnyBooking;
      setBooking(freshBooking);
      clearSelectedFile();
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Upload bukti pembayaran gagal."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <AuthGuard>
      <main className="min-h-screen bg-[#f7f8fa] text-slate-950">
        <AppNavbar current="bookings" />

        <section className="mx-auto max-w-7xl px-6 py-10">
          {loading && (
            <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-sm">
              Memuat detail booking...
            </div>
          )}

          {error && (
            <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-600 shadow-sm">
              {error}
            </div>
          )}

          {!loading && !error && booking && (
            <div className="grid gap-8 lg:grid-cols-[1fr_0.95fr]">
              <section className="rounded-[32px] bg-white p-8 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                  Detail Booking
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <h1 className="text-4xl font-bold text-slate-950">
                    Booking #{String(booking.id)}
                  </h1>
                  <span className={getStatusBadge(String(booking.status || ""))}>
                    {String(booking.status || "unknown")}
                  </span>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Nama Kost</p>
                    <p className="mt-1 text-lg font-semibold text-slate-950">
                      {String(booking.kost_name || "-")}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Room Details</p>
                    <p className="mt-1 text-lg font-semibold text-slate-950">
                      {String(booking.room_details || "-")}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Start Date</p>
                    <p className="mt-1 text-lg font-semibold text-slate-950">
                      {formatDate(String(booking.start_date || ""))}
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
                      {formatPrice(
                        booking.total_price as string | number | undefined
                      )}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Created At</p>
                    <p className="mt-1 text-lg font-semibold text-slate-950">
                      {formatDate(String(booking.created_at || ""))}
                    </p>
                  </div>
                </div>

                {roomDetail && (
                  <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-medium text-slate-700">
                      Informasi pembayaran kost
                    </p>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      Booking ini terhubung ke kamar{" "}
                      <span className="font-semibold text-slate-900">
                        {roomDetail.room_number || "-"}
                      </span>{" "}
                      pada kost dengan ID{" "}
                      <span className="font-semibold text-slate-900">
                        {roomDetail.kost}
                      </span>
                      .
                    </p>
                  </div>
                )}

                <div className="mt-8">
                  <Link
                    href="/bookings"
                    className="inline-flex rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    Kembali ke Bookings
                  </Link>
                </div>
              </section>

              <aside className="space-y-6">
                <div className="rounded-[32px] bg-white p-8 shadow-sm">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                    Pembayaran
                  </p>

                  <h2 className="mt-3 text-3xl font-bold text-slate-950">
                    Payment Method & Bukti Pembayaran
                  </h2>

                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    QRIS akan ditampilkan otomatis jika kost ini punya payment
                    method bergambar. Setelah membayar, kamu bisa upload bukti
                    pembayaran di bawahnya.
                  </p>

                  {paymentLoading && (
                    <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                      Memuat metode pembayaran...
                    </div>
                  )}

                  {!paymentLoading && paymentError && (
                    <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
                      {paymentError}
                    </div>
                  )}

                  {!paymentLoading &&
                    !paymentError &&
                    displayMethods.length === 0 && (
                      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                        Belum ada metode pembayaran bergambar untuk kost ini.
                      </div>
                    )}

                  {!paymentLoading &&
                    !paymentError &&
                    displayMethods.length > 0 && (
                      <div className="mt-6 space-y-5">
                        {displayMethods.map((method) => {
                          const imageUrl = getImageUrl(method.image);

                          return (
                            <div
                              key={method.id}
                              className="rounded-2xl border border-slate-200 bg-white p-4"
                            >
                              <p className="text-sm text-slate-500">Metode</p>
                              <p className="mt-1 text-lg font-semibold text-slate-950">
                                {method.name}
                              </p>

                              {imageUrl ? (
                                <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                                  <img
                                    src={imageUrl}
                                    alt={method.name}
                                    className="h-72 w-full object-contain"
                                  />
                                </div>
                              ) : (
                                <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                                  Metode pembayaran ini tidak memiliki gambar.
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                  <div className="mt-8 border-t border-slate-200 pt-8">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                      Upload Bukti
                    </p>

                    {!canUploadPayment && (
                      <div className="mt-4 rounded-2xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
                        Upload hanya tersedia saat status booking adalah{" "}
                        <span className="font-semibold">pending_payment</span>.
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

                    {booking.payment_proof &&
                    typeof booking.payment_proof === "object" &&
                    "image" in booking.payment_proof &&
                    booking.payment_proof.image ? (
                      <div className="mt-8 rounded-[24px] border border-slate-200 bg-white p-4">
                        <p className="text-sm font-semibold text-slate-900">
                          Bukti yang sudah tersimpan
                        </p>
                        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
                          <img
                            src={getImageUrl(String(booking.payment_proof.image))}
                            alt="Bukti pembayaran tersimpan"
                            className="h-64 w-full object-cover"
                          />
                        </div>
                        <p className="mt-3 text-xs text-slate-500">
                          Uploaded:{" "}
                          {formatDate(
                            typeof booking.payment_proof === "object" &&
                              "uploaded_at" in booking.payment_proof
                              ? String(booking.payment_proof.uploaded_at || "")
                              : ""
                          )}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </aside>
            </div>
          )}
        </section>
      </main>
    </AuthGuard>
  );
}