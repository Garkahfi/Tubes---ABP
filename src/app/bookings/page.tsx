"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getMyBookings } from "@/lib/api";
import type { BookingItem } from "@/lib/types";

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

function getBookingTitle(item: BookingItem) {
  if (item.kost_name && item.kost_name.trim()) {
    return item.kost_name;
  }

  if (item.room_details && item.room_details.trim()) {
    return item.room_details;
  }

  return `Booking #${item.id}`;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        const data = await getMyBookings();
        setBookings(data.results ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat booking");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  const totalBooking = useMemo(() => bookings.length, [bookings]);
  const pendingBooking = useMemo(
    () =>
      bookings.filter((item) =>
        ["pending", "pending_payment"].includes(String(item.status))
      ).length,
    [bookings]
  );
  const activeBooking = useMemo(
    () =>
      bookings.filter((item) =>
        ["approved", "confirmed", "paid"].includes(String(item.status))
      ).length,
    [bookings]
  );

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
            <Link href="/bookings" className="text-sm font-semibold text-slate-950">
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
            href="/rooms"
            className="rounded-full border border-blue-600 px-5 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Booking Baru
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Booking Saya
          </p>
          <h1 className="mt-3 text-4xl font-bold text-slate-950">
            Pantau semua booking kamu
          </h1>
          <p className="mt-3 max-w-3xl text-lg leading-8 text-slate-700">
            Lihat status booking, detail kamar, total pembayaran, dan lanjutkan
            ke halaman detail booking bila diperlukan.
          </p>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            <p className="text-sm text-slate-500">Total Booking</p>
            <p className="mt-2 text-4xl font-bold text-slate-950">
              {totalBooking}
            </p>
          </div>

          <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            <p className="text-sm text-slate-500">Pending</p>
            <p className="mt-2 text-4xl font-bold text-slate-950">
              {pendingBooking}
            </p>
          </div>

          <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            <p className="text-sm text-slate-500">Aktif</p>
            <p className="mt-2 text-4xl font-bold text-slate-950">
              {activeBooking}
            </p>
          </div>
        </div>

        {loading && (
          <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            Memuat daftar booking...
          </div>
        )}

        {error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-600 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            {error}
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-[32px] border border-dashed border-slate-300 bg-white/80 p-10 text-center shadow-[0_20px_60px_rgba(15,23,42,0.05)] backdrop-blur-xl">
            <div className="mx-auto max-w-xl">
              <h2 className="text-3xl font-bold text-slate-950">
                Belum ada booking
              </h2>
              <p className="mt-4 text-base leading-8 text-slate-600">
                Kamu belum memiliki booking aktif. Mulai dari melihat daftar kost
                dan pilih kamar yang paling cocok untuk kamu.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/"
                  className="rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition hover:opacity-90"
                >
                  Lihat Kost
                </Link>
                <Link
                  href="/rooms"
                  className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Lihat Kamar
                </Link>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <div className="space-y-5">
            {bookings.map((item) => (
              <article
                key={item.id}
                className="rounded-[28px] border border-white/60 bg-white/85 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-2xl font-bold text-slate-950">
                        {getBookingTitle(item)}
                      </h2>
                      <span className={getStatusBadge(item.status)}>
                        {item.status || "unknown"}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                      Booking ID #{item.id}
                    </p>

                    <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                      <div>
                        <span className="font-medium text-slate-800">
                          Room Details:{" "}
                        </span>
                        {item.room_details || "-"}
                      </div>
                      <div>
                        <span className="font-medium text-slate-800">
                          Kost Name:{" "}
                        </span>
                        {item.kost_name || "-"}
                      </div>
                      <div>
                        <span className="font-medium text-slate-800">
                          Start Date:{" "}
                        </span>
                        {formatDate(item.start_date)}
                      </div>
                      <div>
                        <span className="font-medium text-slate-800">
                          Durasi:{" "}
                        </span>
                        {item.duration_months ? `${item.duration_months} bulan` : "-"}
                      </div>
                      <div>
                        <span className="font-medium text-slate-800">
                          Total Price:{" "}
                        </span>
                        {formatPrice(item.total_price)}
                      </div>
                      <div>
                        <span className="font-medium text-slate-800">
                          Dibuat:{" "}
                        </span>
                        {formatDate(item.created_at)}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-3">
                    <Link
                      href={`/bookings/${item.id}`}
                      className="rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
                    >
                      Lihat Detail
                    </Link>
                    <Link
                      href="/rooms"
                      className="rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      Booking Lagi
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}