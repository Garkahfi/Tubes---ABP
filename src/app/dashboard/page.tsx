"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppNavbar from "@/components/app-navbar";
import AuthGuard from "@/components/auth-guard";
import { getMyBookings, getMyProfile } from "@/lib/api";
import type { BookingItem, UserProfile } from "@/lib/types";

type ExtendedProfile = UserProfile & {
  full_name?: string;
};

function getDisplayName(profile: ExtendedProfile | null) {
  if (!profile) return "User";

  if (profile.full_name && profile.full_name.trim()) {
    return profile.full_name;
  }

  const combined = `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim();
  if (combined) return combined;

  if (profile.username && profile.username.trim()) {
    return profile.username;
  }

  return "User";
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "U";
  if (words.length === 1) return words[0].slice(0, 1).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function getBookingTitle(item: BookingItem) {
  if (item.kost_name && item.kost_name.trim()) return item.kost_name;
  if (item.room_details && item.room_details.trim()) return item.room_details;
  return `Booking #${item.id}`;
}

function getStatusBadge(status?: string) {
  const base =
    "inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize";

  switch (status) {
    case "approved":
    case "confirmed":
    case "paid":
      return `${base} bg-emerald-100 text-emerald-700`;
    case "pending":
    case "pending_payment":
      return `${base} bg-amber-100 text-amber-700`;
    case "cancelled":
    case "rejected":
      return `${base} bg-rose-100 text-rose-700`;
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

  return new Intl.NumberFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<ExtendedProfile | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        const [profileData, bookingData] = await Promise.all([
          getMyProfile(),
          getMyBookings(),
        ]);

        setProfile(profileData as ExtendedProfile);
        setBookings(bookingData.results ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat dashboard");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  const displayName = useMemo(() => getDisplayName(profile), [profile]);
  const initials = useMemo(() => getInitials(displayName), [displayName]);
  const latestBookings = bookings.slice(0, 4);

  const totalBookings = bookings.length;
  const pendingCount = bookings.filter((b) =>
    ["pending", "pending_payment"].includes(String(b.status))
  ).length;
  const activeCount = bookings.filter((b) =>
    ["approved", "confirmed", "paid"].includes(String(b.status))
  ).length;

  return (
    <AuthGuard>
      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-950">
        <AppNavbar current="dashboard" />

        <section className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-10">
          {loading && (
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">
              Memuat dashboard...
            </div>
          )}

          {error && (
            <div className="rounded-[28px] border border-red-100 bg-red-50 p-6 text-red-600 shadow-sm">
              {error}
            </div>
          )}

          {!loading && !error && (
            <div className="space-y-8">
              <section className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
                <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-sm">
                  <div className="relative p-6 md:p-8">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.10),_transparent_35%),radial-gradient(circle_at_bottom_left,_rgba(15,23,42,0.06),_transparent_35%)]" />
                    <div className="relative">
                      <div className="flex items-start gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-xl font-bold text-white">
                          {initials}
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-blue-700">
                            Dashboard
                          </p>
                          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
                            Halo, {displayName}
                          </h1>
                          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
                            Kelola aktivitas booking, cek status pesanan, dan
                            pantau data akun kamu dari satu dashboard yang lebih
                            rapi dan nyaman digunakan.
                          </p>
                        </div>
                      </div>

                      <div className="mt-8 grid gap-4 md:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                          <p className="text-sm text-slate-500">Total Booking</p>
                          <p className="mt-2 text-3xl font-bold text-slate-950">
                            {totalBookings}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                          <p className="text-sm text-slate-500">Perlu Tindakan</p>
                          <p className="mt-2 text-3xl font-bold text-slate-950">
                            {pendingCount}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                          <p className="text-sm text-slate-500">Sedang Aktif</p>
                          <p className="mt-2 text-3xl font-bold text-slate-950">
                            {activeCount}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[32px] border border-slate-200 bg-slate-950 p-6 text-white shadow-sm md:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-300">
                    Akun
                  </p>

                  <div className="mt-5 space-y-5">
                    <div>
                      <p className="text-sm text-slate-400">Nama</p>
                      <p className="mt-1 text-lg font-semibold">{displayName}</p>
                    </div>

                    <div>
                      <p className="text-sm text-slate-400">Email</p>
                      <p className="mt-1 break-all text-sm font-medium text-slate-100">
                        {profile?.email || "-"}
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                      <div>
                        <p className="text-sm text-slate-400">Role</p>
                        <p className="mt-1 text-base font-semibold capitalize">
                          {profile?.role || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-slate-400">Telepon</p>
                        <p className="mt-1 text-base font-semibold">
                          {profile?.phone_number || "-"}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2">
                      <Link
                        href="/me"
                        className="inline-flex rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-950 transition hover:opacity-90"
                      >
                        Edit Profil
                      </Link>
                    </div>
                  </div>
                </div>
              </section>

              <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-700">
                        Ringkasan
                      </p>
                      <h2 className="mt-2 text-2xl font-bold text-slate-950">
                        Status Booking
                      </h2>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-500">Booking Aktif</p>
                          <p className="mt-1 text-lg font-semibold text-slate-950">
                            {activeCount} booking
                          </p>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Aktif
                        </span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-500">Menunggu Tindakan</p>
                          <p className="mt-1 text-lg font-semibold text-slate-950">
                            {pendingCount} booking
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                          Pending
                        </span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Arah penggunaan</p>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        Gunakan menu <span className="font-semibold">Kamar</span>{" "}
                        untuk memilih kamar, lalu pantau statusnya di{" "}
                        <span className="font-semibold">Booking Saya</span>.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-700">
                        Aktivitas
                      </p>
                      <h2 className="mt-2 text-2xl font-bold text-slate-950">
                        Booking Terbaru
                      </h2>
                      <p className="mt-2 text-sm leading-7 text-slate-500">
                        Aktivitas booking terbaru kamu ditampilkan di sini agar
                        mudah dipantau.
                      </p>
                    </div>

                    <Link
                      href="/bookings"
                      className="text-sm font-semibold text-blue-700 transition hover:text-blue-800"
                    >
                      Lihat semua
                    </Link>
                  </div>

                  {latestBookings.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6">
                      <p className="text-lg font-bold text-slate-950">
                        Belum ada booking
                      </p>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        Setelah kamu menemukan kamar yang cocok, aktivitas booking
                        akan muncul di bagian ini.
                      </p>

                      <div className="mt-5">
                        <Link
                          href="/rooms"
                          className="inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
                        >
                          Mulai Cari Kamar
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {latestBookings.map((item, index) => (
                        <article
                          key={item.id}
                          className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:bg-white"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                                Booking {index + 1}
                              </p>
                              <h3 className="mt-1 text-lg font-bold text-slate-950">
                                {getBookingTitle(item)}
                              </h3>
                              <p className="mt-1 text-sm text-slate-500">
                                ID #{item.id}
                              </p>
                            </div>

                            <span className={getStatusBadge(item.status)}>
                              {item.status || "unknown"}
                            </span>
                          </div>

                          <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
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
                              {item.duration_months
                                ? `${item.duration_months} bulan`
                                : "-"}
                            </div>
                            <div>
                              <span className="font-medium text-slate-800">
                                Room:{" "}
                              </span>
                              {item.room_details || "-"}
                            </div>
                            <div>
                              <span className="font-medium text-slate-800">
                                Total:{" "}
                              </span>
                              {formatPrice(item.total_price)}
                            </div>
                          </div>

                          <div className="mt-4">
                            <Link
                              href={`/bookings/${item.id}`}
                              className="text-sm font-semibold text-blue-700 transition hover:text-blue-800"
                            >
                              Buka detail booking
                            </Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}
        </section>
      </main>
    </AuthGuard>
  );
}