"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppNavbar from "@/components/app-navbar";
import { getMyBookings, getMyProfile } from "@/lib/api";
import type { BookingItem, UserProfile } from "@/lib/types";

type ExtendedProfile = UserProfile & {
  gender?: string;
  birth_date?: string;
  occupation?: string;
  institution_name?: string;
  city_origin?: string;
  status_label?: string;
  education_level?: string;
  emergency_contact?: string;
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
    month: "short",
    year: "numeric",
  }).format(date);
}

function RibbonBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        className="absolute left-[-10%] top-[-6%] h-[130%] w-[130%] opacity-70"
        viewBox="0 0 1600 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M80 760C170 650 250 560 350 470C450 380 570 290 710 220C880 135 1030 145 1180 205C1300 253 1400 325 1510 420"
          stroke="url(#paint0)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M30 690C180 550 290 450 420 350C520 274 640 220 760 185C920 135 1080 160 1230 250C1350 320 1450 390 1560 500"
          stroke="url(#paint1)"
          strokeWidth="22"
          strokeLinecap="round"
          opacity="0.14"
        />
        <path
          d="M230 860C290 720 360 620 450 520C540 420 640 320 740 240C810 185 900 120 1010 85"
          stroke="url(#paint2)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient
            id="paint0"
            x1="80"
            y1="760"
            x2="1510"
            y2="420"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#CBD5E1" />
            <stop offset="0.5" stopColor="#2563EB" />
            <stop offset="1" stopColor="#BFDBFE" />
          </linearGradient>
          <linearGradient
            id="paint1"
            x1="30"
            y1="690"
            x2="1560"
            y2="500"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#E2E8F0" />
            <stop offset="0.55" stopColor="#60A5FA" />
            <stop offset="1" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient
            id="paint2"
            x1="230"
            y1="860"
            x2="1010"
            y2="85"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#DBEAFE" />
            <stop offset="0.45" stopColor="#1D4ED8" />
            <stop offset="1" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function calculateProfileCompletion(profile: ExtendedProfile | null) {
  if (!profile) return 0;

  const fields = [
    profile.full_name,
    profile.email,
    profile.phone_number,
    profile.gender,
    profile.birth_date,
    profile.occupation,
    profile.institution_name,
    profile.city_origin,
    profile.status_label,
    profile.education_level,
    profile.emergency_contact,
  ];

  const filled = fields.filter(
    (item) => typeof item === "string" && item.trim()
  ).length;

  return Math.round((filled / fields.length) * 100);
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
  const initials = useMemo(
    () => getInitials(displayName === "User" ? "User" : displayName),
    [displayName]
  );

  const totalBookings = bookings.length;
  const pendingCount = bookings.filter((b) =>
    ["pending", "pending_payment"].includes(String(b.status))
  ).length;
  const activeCount = bookings.filter((b) =>
    ["approved", "confirmed", "paid"].includes(String(b.status))
  ).length;
  const latestBookings = bookings.slice(0, 3);
  const completion = calculateProfileCompletion(profile);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f8fafc] text-slate-950">
      <RibbonBackground />

      <AppNavbar mode="user" current="dashboard" showLogout />

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-8">
        {loading && (
          <div className="rounded-3xl border border-white/60 bg-white/85 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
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
            <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-[32px] border border-white/60 bg-white/85 p-7 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl">
                <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-xl font-bold text-white">
                      {initials}
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-700">
                        Dashboard
                      </p>
                      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
                        Halo, {displayName}
                      </h1>
                      <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
                        Selamat datang kembali. Dari sini kamu bisa memantau
                        aktivitas booking, melihat perkembangan profil, dan memastikan
                        semua kebutuhan sewa berjalan lebih rapi.
                      </p>
                    </div>
                  </div>

                  <div className="w-full max-w-xs rounded-2xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-600">
                        Profil lengkap
                      </p>
                      <p className="text-sm font-bold text-slate-950">
                        {completion}%
                      </p>
                    </div>
                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{ width: `${completion}%` }}
                      />
                    </div>
                    <p className="mt-3 text-xs leading-6 text-slate-500">
                      Semakin lengkap profilmu, semakin mudah pemilik kos memahami
                      data penyewa.
                    </p>
                  </div>
                </div>

                <div className="mt-6 text-sm leading-7 text-slate-600">
                  <p>
                    Gunakan menu di navbar atas untuk berpindah ke halaman kamar,
                    booking, atau profil. Dashboard ini difokuskan untuk memberi
                    gambaran singkat tentang akun dan aktivitas terbarumu.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                <div className="rounded-[28px] border border-white/60 bg-white/85 p-5 shadow-[0_16px_45px_rgba(15,23,42,0.06)] backdrop-blur-xl">
                  <p className="text-sm text-slate-500">Total Booking</p>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-4xl font-bold text-slate-950">{totalBookings}</p>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                      Semua
                    </span>
                  </div>
                </div>

                <div className="rounded-[28px] border border-white/60 bg-white/85 p-5 shadow-[0_16px_45px_rgba(15,23,42,0.06)] backdrop-blur-xl">
                  <p className="text-sm text-slate-500">Perlu Tindakan</p>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-4xl font-bold text-slate-950">{pendingCount}</p>
                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                      Pending
                    </span>
                  </div>
                </div>

                <div className="rounded-[28px] border border-white/60 bg-white/85 p-5 shadow-[0_16px_45px_rgba(15,23,42,0.06)] backdrop-blur-xl">
                  <p className="text-sm text-slate-500">Sedang Aktif</p>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-4xl font-bold text-slate-950">{activeCount}</p>
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      Aktif
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-6">
                <div className="rounded-[32px] border border-white/60 bg-white/85 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl">
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-slate-950">
                      Profil Kamu
                    </h2>
                    <Link
                      href="/me"
                      className="text-sm font-semibold text-blue-700 transition hover:text-blue-800"
                    >
                      Edit profil
                    </Link>
                  </div>

                  <p className="mb-5 text-sm leading-7 text-slate-600">
                    Informasi dasar akunmu ditampilkan di sini agar kamu bisa
                    mengecek data penting secara cepat tanpa harus membuka halaman profil.
                  </p>

                  <div className="space-y-3">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Nama</p>
                      <p className="mt-1 text-lg font-semibold text-slate-950">
                        {displayName}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Email</p>
                      <p className="mt-1 text-lg font-semibold text-slate-950 break-all">
                        {profile?.email || "-"}
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">Role</p>
                        <p className="mt-1 text-lg font-semibold capitalize text-slate-950">
                          {profile?.role || "-"}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">Telepon</p>
                        <p className="mt-1 text-lg font-semibold text-slate-950">
                          {profile?.phone_number || "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[32px] bg-gradient-to-br from-blue-600 to-blue-700 p-6 text-white shadow-[0_20px_60px_rgba(37,99,235,0.25)]">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-100">
                    Informasi
                  </p>
                  <h3 className="mt-3 text-2xl font-bold">
                    Lengkapi profil untuk meningkatkan kepercayaan
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-blue-50/90">
                    Profil yang lengkap akan membantu proses booking terasa lebih
                    meyakinkan, terutama saat pemilik kos meninjau data penyewa.
                  </p>

                  <div className="mt-5">
                    <Link
                      href="/me"
                      className="inline-flex rounded-2xl bg-white px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
                    >
                      Lengkapi Profil
                    </Link>
                  </div>
                </div>
              </div>

              <div className="rounded-[32px] border border-white/60 bg-white/85 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-950">
                      Aktivitas Booking
                    </h2>
                    <p className="mt-2 text-sm leading-7 text-slate-500">
                      Berikut aktivitas booking terbaru yang bisa kamu pantau dari dashboard.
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
                      Kamu belum memiliki aktivitas booking. Setelah menemukan kamar
                      yang cocok, aktivitas booking akan muncul di bagian ini.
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
                        className="relative rounded-2xl border border-slate-200 bg-white p-5"
                      >
                        <div className="absolute left-0 top-0 h-full w-1 rounded-l-2xl bg-blue-600" />

                        <div className="ml-2">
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
  );
}