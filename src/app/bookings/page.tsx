"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppNavbar from "@/components/app-navbar";
import AuthGuard from "@/components/auth-guard";
import { getMyBookings } from "@/lib/api";
import type { BookingItem } from "@/lib/types";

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
  if (item.kost_name && item.kost_name.trim()) return item.kost_name;
  if (item.room_details && item.room_details.trim()) return item.room_details;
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
    <AuthGuard>
      <main className="min-h-screen bg-[#f7f8fa] text-slate-950">
        <AppNavbar current="bookings" />

        <section className="mx-auto max-w-7xl px-6 py-10">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
              Booking Saya
            </p>
            <h1 className="mt-3 text-4xl font-bold text-slate-950">
              Riwayat dan aktivitas booking
            </h1>
            <p className="mt-3 max-w-3xl text-lg leading-8 text-slate-700">
              Pantau booking yang sedang berjalan, yang menunggu tindakan, dan
              semua riwayat booking kamu dari satu halaman.
            </p>
          </div>

          <div className="mb-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Total Booking</p>
              <p className="mt-2 text-4xl font-bold text-slate-950">
                {totalBooking}
              </p>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Pending</p>
              <p className="mt-2 text-4xl font-bold text-slate-950">
                {pendingBooking}
              </p>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Aktif</p>
              <p className="mt-2 text-4xl font-bold text-slate-950">
                {activeBooking}
              </p>
            </div>
          </div>

          {loading && (
            <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-sm">
              Memuat daftar booking...
            </div>
          )}

          {error && (
            <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-600 shadow-sm">
              {error}
            </div>
          )}

          {!loading && !error && bookings.length === 0 && (
            <div className="rounded-[32px] border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
              <div className="mx-auto max-w-xl">
                <h2 className="text-3xl font-bold text-slate-950">
                  Belum ada booking
                </h2>
                <p className="mt-4 text-base leading-8 text-slate-600">
                  Kamu belum memiliki booking aktif. Mulai dari melihat daftar
                  kamar dan pilih yang paling cocok.
                </p>
                <div className="mt-8">
                  <Link
                    href="/rooms"
                    className="rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition hover:opacity-90"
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
                  className="rounded-[28px] bg-white p-6 shadow-sm"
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
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </AuthGuard>
  );
}