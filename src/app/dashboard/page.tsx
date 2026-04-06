"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { clearTokens } from "@/lib/auth";
import { getMyBookings, getMyProfile } from "@/lib/api";
import type { BookingItem, UserProfile } from "@/lib/types";

function getDisplayName(profile: UserProfile | null) {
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

function getBookingTitle(item: BookingItem) {
  if (item.kost_name && item.kost_name.trim()) {
    return item.kost_name;
  }

  if (item.room_details && item.room_details.trim()) {
    return item.room_details;
  }

  return `Booking #${item.id}`;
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

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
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

        setProfile(profileData);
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

  const pendingCount = bookings.filter((b) =>
    ["pending", "pending_payment"].includes(String(b.status))
  ).length;

  const activeCount = bookings.filter((b) =>
    ["approved", "confirmed", "paid"].includes(String(b.status))
  ).length;

  const handleLogout = () => {
    clearTokens();
    window.location.href = "/login";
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
              className="text-sm font-semibold text-slate-950"
            >
              Dashboard
            </Link>
            <Link
              href="/bookings"
              className="text-sm font-semibold text-slate-700 transition hover:text-slate-950"
            >
              Bookings
            </Link>
            <Link
              href="/rooms"
              className="text-sm font-semibold text-slate-700 transition hover:text-slate-950"
            >
              Kamar
            </Link>
            <Link
              href="/me"
              className="text-sm font-semibold text-slate-700 transition hover:text-slate-950"
            >
              Profil
            </Link>
          </nav>

          <button
            onClick={handleLogout}
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Logout
          </button>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        {loading && (
          <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            Memuat dashboard...
          </div>
        )}

        {error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-600 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-8">
            <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                  Tenant Dashboard
                </p>

                <h1 className="mt-3 text-4xl font-bold text-slate-950 md:text-5xl">
                  Halo, {displayName}
                </h1>

                <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-700">
                  Kelola pencarian kost, pantau booking, dan akses akun kamu
                  dari satu dashboard yang rapi dan nyaman digunakan.
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  <Link
                    href="/rooms"
                    className="rounded-[24px] border border-white/60 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <p className="text-sm text-slate-500">Shortcut</p>
                    <h2 className="mt-2 text-xl font-bold text-slate-950">
                      Lihat Kamar
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Temukan kamar yang tersedia dan lanjutkan booking.
                    </p>
                  </Link>

                  <Link
                    href="/bookings"
                    className="rounded-[24px] border border-white/60 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <p className="text-sm text-slate-500">Shortcut</p>
                    <h2 className="mt-2 text-xl font-bold text-slate-950">
                      Lihat Bookings
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Cek status booking, detail, dan histori pesananmu.
                    </p>
                  </Link>

                  <Link
                    href="/me"
                    className="rounded-[24px] border border-white/60 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <p className="text-sm text-slate-500">Shortcut</p>
                    <h2 className="mt-2 text-xl font-bold text-slate-950">
                      Profil
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Lihat dan pastikan informasi akunmu tetap lengkap.
                    </p>
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                <div className="rounded-3xl border border-white/60 bg-white/85 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
                  <p className="text-sm text-slate-500">Total Booking</p>
                  <p className="mt-2 text-4xl font-bold text-slate-950">
                    {bookings.length}
                  </p>
                </div>

                <div className="rounded-3xl border border-white/60 bg-white/85 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
                  <p className="text-sm text-slate-500">Booking Pending</p>
                  <p className="mt-2 text-4xl font-bold text-slate-950">
                    {pendingCount}
                  </p>
                </div>

                <div className="rounded-3xl border border-white/60 bg-white/85 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
                  <p className="text-sm text-slate-500">Booking Aktif</p>
                  <p className="mt-2 text-4xl font-bold text-slate-950">
                    {activeCount}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
                <h2 className="text-2xl font-bold text-slate-950">
                  Ringkasan Akun
                </h2>

                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Nama</p>
                    <p className="mt-1 text-lg font-semibold text-slate-950">
                      {displayName}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Email</p>
                    <p className="mt-1 text-lg font-semibold text-slate-950">
                      {profile?.email || "-"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Role</p>
                    <p className="mt-1 text-lg font-semibold capitalize text-slate-950">
                      {profile?.role || "-"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Nomor Telepon</p>
                    <p className="mt-1 text-lg font-semibold text-slate-950">
                      {profile?.phone_number || "-"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-slate-950">
                    Booking Terbaru
                  </h2>
                  <Link
                    href="/bookings"
                    className="text-sm font-semibold text-blue-700 transition hover:text-blue-800"
                  >
                    Lihat semua
                  </Link>
                </div>

                {bookings.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-slate-600">
                    Belum ada booking. Mulai pilih kamar dan lakukan booking
                    pertamamu.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-lg font-semibold text-slate-950">
                              {getBookingTitle(item)}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              Booking ID #{item.id}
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
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}