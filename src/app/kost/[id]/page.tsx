"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import AppNavbar from "@/components/app-navbar";
import { createBooking, getKostDetail } from "@/lib/api";
import { isLoggedIn } from "@/lib/auth";
import type { KostDetail, KostRoom } from "@/lib/types";

function getApiOrigin() {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  return base.replace(/\/api\/v1\/?$/, "");
}

function getImageUrl(path?: string) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${getApiOrigin()}${path}`;
}

function formatPrice(value?: string | number) {
  if (value === undefined || value === null) return "Harga belum tersedia";

  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) return String(value);

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

function todayPlusOne() {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  return now.toISOString().split("T")[0];
}

function getStatusBadge(status?: string) {
  const base =
    "inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize";

  switch (status) {
    case "available":
      return `${base} bg-green-100 text-green-700`;
    case "booked":
      return `${base} bg-yellow-100 text-yellow-700`;
    case "occupied":
      return `${base} bg-red-100 text-red-700`;
    default:
      return `${base} bg-slate-100 text-slate-700`;
  }
}

export default function KostDetailPage() {
  const params = useParams();
  const rawId = params?.id;
  const kostId = Array.isArray(rawId) ? rawId[0] : rawId;

  const [kost, setKost] = useState<KostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedRoom, setSelectedRoom] = useState<KostRoom | null>(null);
  const [startDate, setStartDate] = useState(todayPlusOne());
  const [durationMonths, setDurationMonths] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  useEffect(() => {
    const run = async () => {
      if (!kostId) return;

      setLoading(true);
      setError("");

      try {
        const data = await getKostDetail(kostId);
        setKost(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat detail kost");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [kostId]);

  const availableRooms = useMemo(() => {
    return (kost?.rooms ?? []).filter((room) => room.status === "available");
  }, [kost]);

  const selectedPrice = useMemo(() => {
    if (!selectedRoom?.price) return 0;
    const num =
      typeof selectedRoom.price === "string"
        ? Number(selectedRoom.price)
        : selectedRoom.price;

    return Number.isNaN(num) ? 0 : num;
  }, [selectedRoom]);

  const estimatedTotal = useMemo(() => {
    return selectedPrice * durationMonths;
  }, [selectedPrice, durationMonths]);

  const handleBooking = async () => {
    if (!selectedRoom) return;

    if (selectedRoom.status !== "available") {
      setBookingError("Kamar ini sudah tidak tersedia.");
      return;
    }

    if (!isLoggedIn()) {
      window.location.href = `/login?next=${encodeURIComponent(`/kost/${kostId}`)}`;
      return;
    }

    setBookingLoading(true);
    setBookingError("");
    setBookingSuccess("");

    try {
      const result = await createBooking({
        room: selectedRoom.id,
        start_date: startDate,
        duration_months: durationMonths,
      });

      setBookingSuccess(
        `Booking berhasil dibuat dengan status: ${result.status ?? "pending"}`
      );

      setKost((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          rooms: (prev.rooms ?? []).map((room) =>
            room.id === selectedRoom.id ? { ...room, status: "booked" } : room
          ),
        };
      });

      setSelectedRoom((prev) =>
        prev ? { ...prev, status: "booked" } : prev
      );
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : "Booking gagal");
    } finally {
      setBookingLoading(false);
    }
  };

  const heroImage = kost?.images?.[0]?.image
    ? getImageUrl(kost.images[0].image)
    : "";

  return (
    <main className="min-h-screen bg-[#f7f8fa] text-slate-950">
      <AppNavbar current="rooms" />

      <section className="mx-auto max-w-7xl px-6 py-10">
        {loading && (
          <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-sm">
            Memuat detail kost...
          </div>
        )}

        {error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-600 shadow-sm">
            {error}
          </div>
        )}

        {!loading && !error && kost && (
          <div className="space-y-8">
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="overflow-hidden rounded-[36px] bg-white shadow-sm">
                <div className="h-[380px] bg-slate-100">
                  {heroImage ? (
                    <img
                      src={heroImage}
                      alt={kost.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-slate-50 text-slate-500">
                      Belum ada gambar kost
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-[36px] bg-white p-8 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-700">
                  Detail Kost
                </p>

                <h1 className="mt-3 text-4xl font-bold text-slate-950">
                  {kost.name}
                </h1>

                <p className="mt-4 text-base leading-7 text-slate-600">
                  {kost.address}
                </p>

                <p className="mt-6 text-sm leading-7 text-slate-700">
                  {kost.description || "Belum ada deskripsi kost."}
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Owner</p>
                    <p className="mt-1 text-lg font-semibold text-slate-950">
                      {kost.owner_name || "-"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Mulai dari</p>
                    <p className="mt-1 text-lg font-semibold text-blue-700">
                      {formatPrice(kost.min_price)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Fasilitas</p>
                  <p className="mt-2 text-sm leading-7 text-slate-700">
                    {kost.facilities || "Belum ada data fasilitas."}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <section className="rounded-[32px] bg-white p-8 shadow-sm">
                <div className="mb-6">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                    Pilih Kamar
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-950">
                    Kamar Tersedia
                  </h2>
                </div>

                {availableRooms.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-slate-600">
                    Belum ada kamar available untuk kost ini.
                  </div>
                ) : (
                  <div className="grid gap-5 md:grid-cols-2">
                    {availableRooms.map((room) => {
                      const roomImage = room.images?.[0]?.image
                        ? getImageUrl(room.images[0].image)
                        : "";

                      const active = selectedRoom?.id === room.id;

                      return (
                        <article
                          key={room.id}
                          className={`overflow-hidden rounded-[28px] border bg-white shadow-sm transition ${
                            active
                              ? "border-blue-500 ring-2 ring-blue-200"
                              : "border-slate-200"
                          }`}
                        >
                          <div className="h-44 bg-slate-100">
                            {roomImage ? (
                              <img
                                src={roomImage}
                                alt={room.room_number}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center bg-slate-50 text-slate-500">
                                Tidak ada gambar kamar
                              </div>
                            )}
                          </div>

                          <div className="p-5">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="text-sm text-slate-500">Nomor Kamar</p>
                                <h3 className="mt-1 text-2xl font-bold text-slate-950">
                                  {room.room_number}
                                </h3>
                              </div>

                              <span className={getStatusBadge(room.status)}>
                                {room.status}
                              </span>
                            </div>

                            <p className="mt-4 line-clamp-3 min-h-[72px] text-sm leading-7 text-slate-600">
                              {room.description || "Belum ada deskripsi kamar."}
                            </p>

                            <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                              <p className="text-sm text-slate-500">Harga / bulan</p>
                              <p className="mt-1 text-xl font-bold text-blue-700">
                                {formatPrice(room.price)}
                              </p>
                            </div>

                            <button
                              onClick={() => {
                                if (!isLoggedIn()) {
                                  window.location.href = `/login?next=${encodeURIComponent(
                                    `/kost/${kostId}`
                                  )}`;
                                  return;
                                }

                                setSelectedRoom(room);
                                setBookingError("");
                                setBookingSuccess("");
                              }}
                              className="mt-5 w-full rounded-full bg-slate-950 px-4 py-3 text-sm font-bold text-white transition hover:opacity-90"
                            >
                              Pilih Kamar Ini
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <aside className="h-fit rounded-[32px] bg-white p-8 shadow-sm lg:sticky lg:top-8">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                  Form Booking
                </p>
                <h2 className="mt-3 text-3xl font-bold text-slate-950">
                  {selectedRoom
                    ? `Kamar ${selectedRoom.room_number}`
                    : "Pilih kamar dulu"}
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Hanya user yang sudah login yang bisa melanjutkan booking.
                </p>

                {selectedRoom ? (
                  <div className="mt-6 space-y-4">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Harga per bulan</p>
                      <p className="mt-1 text-xl font-bold text-slate-950">
                        {formatPrice(selectedRoom.price)}
                      </p>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 outline-none transition focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Durasi (bulan)
                      </label>
                      <select
                        value={durationMonths}
                        onChange={(e) => setDurationMonths(Number(e.target.value))}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 outline-none transition focus:border-blue-500"
                      >
                        {[1, 2, 3, 6, 12].map((month) => (
                          <option key={month} value={month}>
                            {month} bulan
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                      <p className="text-sm text-slate-600">Estimasi total</p>
                      <p className="mt-1 text-2xl font-bold text-blue-700">
                        {formatPrice(estimatedTotal)}
                      </p>
                    </div>

                    {bookingError && (
                      <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {bookingError}
                      </div>
                    )}

                    {bookingSuccess && (
                      <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {bookingSuccess}
                      </div>
                    )}

                    <button
                      onClick={handleBooking}
                      disabled={bookingLoading || selectedRoom.status !== "available"}
                      className="w-full rounded-full bg-slate-950 px-4 py-4 text-base font-bold text-white transition hover:opacity-90 disabled:opacity-50"
                    >
                      {bookingLoading ? "Memproses booking..." : "Konfirmasi Booking"}
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-slate-600">
                    Belum ada kamar yang dipilih.
                  </div>
                )}
              </aside>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}