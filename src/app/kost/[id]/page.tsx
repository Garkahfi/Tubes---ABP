"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createBooking, getKostDetail } from "@/lib/api";
import type { KostDetail, KostRoom } from "@/lib/types";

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

function getImageUrl(path?: string) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `http://127.0.0.1:8000${path}`;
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

  const heroImage = kost?.images?.[0]?.image
    ? getImageUrl(kost.images[0].image)
    : "";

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
              href="/rooms"
              className="text-sm font-semibold text-slate-700 transition hover:text-slate-950"
            >
              Kamar
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold text-slate-700 transition hover:text-slate-950"
            >
              Dashboard
            </Link>
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-700 transition hover:text-slate-950"
            >
              Masuk
            </Link>
          </nav>

          <Link
            href="/register"
            className="rounded-full border border-blue-600 px-5 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Daftar
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        {loading && (
          <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            Memuat detail kost...
          </div>
        )}

        {error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-600 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            {error}
          </div>
        )}

        {!loading && !error && kost && (
          <div className="space-y-8">
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="overflow-hidden rounded-[36px] border border-white/60 bg-white/85 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
                <div className="h-[380px] bg-slate-100">
                  {heroImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={heroImage}
                      alt={kost.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#dbeafe,#eff6ff,#f8fafc)] text-slate-500">
                      Belum ada gambar kost
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-[36px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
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

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/"
                    className="rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    Kembali
                  </Link>
                  <Link
                    href="/rooms"
                    className="rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
                  >
                    Lihat Semua Kamar
                  </Link>
                </div>
              </div>
            </div>

            {kost.images && kost.images.length > 1 && (
              <section className="rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
                <div className="mb-6">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                    Galeri
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-950">
                    Foto Kost
                  </h2>
                </div>

                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {kost.images.map((img) => (
                    <div
                      key={img.id}
                      className="overflow-hidden rounded-[28px] border border-slate-200 bg-white"
                    >
                      <div className="h-56 bg-slate-100">
                        {img.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={getImageUrl(img.image)}
                            alt={img.caption || kost.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-500">
                            Tidak ada gambar
                          </div>
                        )}
                      </div>
                      <div className="p-4 text-sm text-slate-600">
                        {img.caption || "Foto kost"}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <section className="rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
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
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={roomImage}
                                alt={room.room_number}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#dbeafe,#eff6ff,#f8fafc)] text-slate-500">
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

              <aside className="h-fit rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl lg:sticky lg:top-8">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                  Form Booking
                </p>
                <h2 className="mt-3 text-3xl font-bold text-slate-950">
                  {selectedRoom
                    ? `Kamar ${selectedRoom.room_number}`
                    : "Pilih kamar dulu"}
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Pilih kamar dari daftar kiri, lalu isi tanggal mulai dan durasi sewa.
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
                      onClick={handleBooking}
                      disabled={bookingLoading}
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