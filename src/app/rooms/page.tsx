"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppNavbar from "@/components/app-navbar";
import { createBooking, getRooms } from "@/lib/api";
import { isLoggedIn } from "@/lib/auth";
import type { RoomItem } from "@/lib/types";

function formatPrice(value: string | number | undefined) {
  if (value === undefined || value === null) return "-";
  const amount = typeof value === "string" ? Number(value) : value;

  if (Number.isNaN(amount)) return String(value);

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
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

function todayPlusOne() {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  return now.toISOString().split("T")[0];
}

export default function RoomsPage() {
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("available");
  const [selectedRoom, setSelectedRoom] = useState<RoomItem | null>(null);

  const [startDate, setStartDate] = useState(todayPlusOne());
  const [durationMonths, setDurationMonths] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getRooms({
          status: statusFilter,
          ordering: "price",
        });

        setRooms(data.results ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat kamar");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [statusFilter]);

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

  const submitBooking = async () => {
    if (!selectedRoom) return;

    if (selectedRoom.status !== "available") {
      setBookingError("Kamar ini sudah tidak tersedia.");
      return;
    }

    if (!isLoggedIn()) {
      window.location.href = `/login?next=${encodeURIComponent("/rooms")}`;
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

      setRooms((prev) =>
        prev.map((room) =>
          room.id === selectedRoom.id ? { ...room, status: "booked" } : room
        )
      );

      setSelectedRoom((prev) =>
        prev ? { ...prev, status: "booked" } : prev
      );
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : "Booking gagal");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f8fa] text-slate-950">
      <AppNavbar current="rooms" />

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Pilih kamar
          </p>
          <h1 className="mt-3 text-4xl font-bold text-slate-950">
            Cari kamar yang tersedia
          </h1>
          <p className="mt-3 max-w-3xl text-lg leading-8 text-slate-700">
            Hanya kamar dengan status available yang bisa dipilih dan dibooking.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap items-center gap-3">
          {["available", "booked", "occupied"].map((status) => (
            <button
              key={status}
              onClick={() => {
                setStatusFilter(status);
                setSelectedRoom(null);
                setBookingError("");
                setBookingSuccess("");
              }}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                statusFilter === status
                  ? "bg-blue-700 text-white"
                  : "border border-slate-200 bg-white text-slate-700"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {loading && (
          <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-sm">
            Memuat kamar...
          </div>
        )}

        {error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-600 shadow-sm">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="grid gap-6 md:grid-cols-2">
              {rooms.length === 0 ? (
                <div className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-slate-600 shadow-sm">
                  Tidak ada kamar untuk filter ini.
                </div>
              ) : (
                rooms.map((room) => {
                  const image = room.images?.[0]?.image
                    ? getImageUrl(room.images[0].image)
                    : "";
                  const active = selectedRoom?.id === room.id;
                  const canBook = room.status === "available";

                  return (
                    <article
                      key={room.id}
                      className={`overflow-hidden rounded-[28px] border bg-white shadow-sm transition ${
                        active
                          ? "border-blue-500 ring-2 ring-blue-200"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="h-52 bg-slate-100">
                        {image ? (
                          <img
                            src={image}
                            alt={room.room_number}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-slate-50 text-slate-500">
                            Tidak ada gambar
                          </div>
                        )}
                      </div>

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-slate-500">Kamar</p>
                            <h2 className="mt-1 text-2xl font-bold text-slate-950">
                              {room.room_number}
                            </h2>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              room.status === "available"
                                ? "bg-green-100 text-green-700"
                                : room.status === "booked"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {room.status}
                          </span>
                        </div>

                        <p className="mt-4 line-clamp-3 min-h-[72px] text-sm leading-6 text-slate-600">
                          {room.description || "Belum ada deskripsi kamar."}
                        </p>

                        <div className="mt-5 flex items-center justify-between">
                          <div>
                            <p className="text-sm text-slate-500">Harga / bulan</p>
                            <p className="mt-1 text-xl font-bold text-blue-700">
                              {formatPrice(room.price)}
                            </p>
                          </div>

                          <button
                            onClick={() => {
                              if (!canBook) return;

                              if (!isLoggedIn()) {
                                window.location.href = `/login?next=${encodeURIComponent(
                                  "/rooms"
                                )}`;
                                return;
                              }

                              setSelectedRoom(room);
                              setBookingError("");
                              setBookingSuccess("");
                            }}
                            disabled={!canBook}
                            className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                              canBook
                                ? "bg-slate-950 text-white hover:opacity-90"
                                : "cursor-not-allowed bg-slate-200 text-slate-500"
                            }`}
                          >
                            {canBook ? "Pilih" : "Tidak Tersedia"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            <aside className="h-fit rounded-[32px] bg-white p-8 shadow-sm lg:sticky lg:top-8">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                Form booking
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">
                {selectedRoom ? `Kamar ${selectedRoom.room_number}` : "Pilih kamar dulu"}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Login diperlukan sebelum membuat booking.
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
                    onClick={submitBooking}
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
        )}
      </section>
    </main>
  );
}