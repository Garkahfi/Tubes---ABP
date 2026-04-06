"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createBooking, getRooms } from "@/lib/api";
import type { RoomItem } from "@/lib/types";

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
          <linearGradient id="paint0" x1="140" y1="760" x2="1450" y2="390" gradientUnits="userSpaceOnUse">
            <stop stopColor="#9CA3AF" />
            <stop offset="0.45" stopColor="#2563EB" />
            <stop offset="1" stopColor="#D1D5DB" />
          </linearGradient>
          <linearGradient id="paint1" x1="120" y1="690" x2="1470" y2="470" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E5E7EB" />
            <stop offset="0.55" stopColor="#60A5FA" />
            <stop offset="1" stopColor="#9CA3AF" />
          </linearGradient>
          <linearGradient id="paint2" x1="260" y1="820" x2="850" y2="100" gradientUnits="userSpaceOnUse">
            <stop stopColor="#D1D5DB" />
            <stop offset="0.5" stopColor="#1D4ED8" />
            <stop offset="1" stopColor="#E5E7EB" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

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

function getImageUrl(path?: string) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `http://127.0.0.1:8000${path}`;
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
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : "Booking gagal");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7f8fa] text-slate-950">
      <RibbonBackground />

      <header className="relative z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-3xl font-extrabold tracking-tight text-blue-700">
            Ngekost.id
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <Link href="/" className="text-sm font-semibold text-slate-700 transition hover:text-slate-950">
              Beranda
            </Link>
            <Link href="/dashboard" className="text-sm font-semibold text-slate-700 transition hover:text-slate-950">
              Dashboard
            </Link>
            <Link href="/rooms" className="text-sm font-semibold text-slate-950">
              Kamar
            </Link>
            <Link href="/me" className="text-sm font-semibold text-slate-700 transition hover:text-slate-950">
              Profil
            </Link>
          </nav>

          <Link
            href="/dashboard"
            className="rounded-full border border-blue-600 px-5 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Pilih kamar
          </p>
          <h1 className="mt-3 text-4xl font-bold text-slate-950">
            Cari kamar yang tersedia
          </h1>
          <p className="mt-3 max-w-3xl text-lg leading-8 text-slate-700">
            Pilih kamar yang sesuai, lihat harga per bulan, lalu lakukan booking
            langsung dari halaman ini.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap items-center gap-3">
          <button
            onClick={() => setStatusFilter("available")}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              statusFilter === "available"
                ? "bg-blue-700 text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            Available
          </button>

          <button
            onClick={() => setStatusFilter("booked")}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              statusFilter === "booked"
                ? "bg-blue-700 text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            Booked
          </button>

          <button
            onClick={() => setStatusFilter("occupied")}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              statusFilter === "occupied"
                ? "bg-blue-700 text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            Occupied
          </button>
        </div>

        {loading && (
          <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            Memuat kamar...
          </div>
        )}

        {error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-600 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="grid gap-6 md:grid-cols-2">
              {rooms.length === 0 ? (
                <div className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-slate-600 shadow-[0_20px_60px_rgba(15,23,42,0.05)] backdrop-blur">
                  Tidak ada kamar untuk filter ini.
                </div>
              ) : (
                rooms.map((room) => {
                  const image = room.images?.[0]?.image
                    ? getImageUrl(room.images[0].image)
                    : "";

                  const active = selectedRoom?.id === room.id;

                  return (
                    <article
                      key={room.id}
                      className={`overflow-hidden rounded-[28px] border bg-white/85 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur transition ${
                        active
                          ? "border-blue-500 ring-2 ring-blue-200"
                          : "border-white/60"
                      }`}
                    >
                      <div className="h-52 bg-slate-100">
                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={image}
                            alt={room.room_number}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#dbeafe,#eff6ff,#f8fafc)] text-slate-500">
                            Tidak ada gambar
                          </div>
                        )}
                      </div>

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-slate-500">
                              Kamar
                            </p>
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
                              setSelectedRoom(room);
                              setBookingError("");
                              setBookingSuccess("");
                            }}
                            className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
                          >
                            Booking
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            <aside className="h-fit rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl lg:sticky lg:top-8">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                Form booking
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">
                {selectedRoom ? `Kamar ${selectedRoom.room_number}` : "Pilih kamar dulu"}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Pilih kamar dari daftar kiri, lalu isi tanggal mulai dan durasi sewa.
              </p>

              {selectedRoom ? (
                <>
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
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Durasi (bulan)
                      </label>
                      <select
                        value={durationMonths}
                        onChange={(e) => setDurationMonths(Number(e.target.value))}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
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

                    {bookingError ? (
                      <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {bookingError}
                      </div>
                    ) : null}

                    {bookingSuccess ? (
                      <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {bookingSuccess}
                      </div>
                    ) : null}

                    <button
                      onClick={submitBooking}
                      disabled={bookingLoading}
                      className="w-full rounded-full bg-slate-950 px-4 py-4 text-base font-bold text-white transition hover:opacity-90 disabled:opacity-50"
                    >
                      {bookingLoading ? "Memproses booking..." : "Konfirmasi Booking"}
                    </button>
                  </div>
                </>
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