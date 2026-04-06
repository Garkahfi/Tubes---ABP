"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getKosts } from "@/lib/api";
import type { KostItem } from "@/lib/types";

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

function getMinRoomPrice(kost: KostItem) {
  return formatPrice(kost.min_price);
}

export default function HomePage() {
  const [kosts, setKosts] = useState<KostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getKosts({
          search: searchTerm || undefined,
          ordering: "-created_at",
        });

        setKosts(data.results ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat daftar kost");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [searchTerm]);

  const totalKost = useMemo(() => kosts.length, [kosts]);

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
            <Link href="/" className="text-sm font-semibold text-slate-950">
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

      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-14 pb-10">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.3em] text-blue-700">
            Platform pencarian kost modern
          </p>

          <h1 className="text-5xl font-semibold leading-tight tracking-tight text-slate-950 md:text-7xl">
            Temukan kost yang
            <br />
            tepat untuk hidupmu.
          </h1>

          <p className="mx-auto mt-8 max-w-3xl text-xl leading-9 text-slate-700 md:text-2xl">
            Jelajahi kost terbaik, lihat detailnya, lalu lanjutkan ke pemilihan
            kamar dan booking dengan pengalaman yang lebih cepat dan lebih rapi.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearchTerm(searchInput.trim());
            }}
            className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 rounded-[28px] border border-white/60 bg-white/80 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur sm:flex-row"
          >
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama kost, alamat, atau fasilitas..."
              className="h-14 flex-1 rounded-2xl border border-slate-200 bg-white px-5 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500"
            />
            <button
              type="submit"
              className="h-14 rounded-2xl bg-slate-950 px-6 text-sm font-bold text-white transition hover:opacity-90"
            >
              Cari Kost
            </button>
          </form>

          <div className="mx-auto mt-8 grid max-w-4xl gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-white/60 bg-white/70 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur">
              <p className="text-sm text-slate-500">Total hasil</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{totalKost}</p>
            </div>
            <div className="rounded-3xl border border-white/60 bg-white/70 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur">
              <p className="text-sm text-slate-500">Alur</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">Lihat detail</p>
            </div>
            <div className="rounded-3xl border border-white/60 bg-white/70 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur">
              <p className="text-sm text-slate-500">Next step</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">Pilih kamar</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
              Daftar Kost
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">
              Kost yang tersedia
            </h2>
          </div>
        </div>

        {loading && (
          <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            Memuat daftar kost...
          </div>
        )}

        {error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-600 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            {error}
          </div>
        )}

        {!loading && !error && kosts.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-10 text-center text-slate-600 shadow-[0_20px_60px_rgba(15,23,42,0.05)] backdrop-blur">
            Belum ada kost yang tersedia untuk pencarian ini.
          </div>
        )}

        {!loading && !error && kosts.length > 0 && (
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {kosts.map((kost) => {
              const image = kost.images?.[0]?.image
                ? getImageUrl(kost.images[0].image)
                : "";

              return (
                <article
                  key={kost.id}
                  className="group overflow-hidden rounded-[32px] border border-white/60 bg-white/85 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur transition hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(15,23,42,0.12)]"
                >
                  <div className="h-64 bg-slate-100">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt={kost.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#dbeafe,#eff6ff,#f8fafc)] text-slate-500">
                        Belum ada gambar kost
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-2xl font-bold text-slate-950">
                          {kost.name}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                          {kost.address}
                        </p>
                      </div>
                    </div>

                    <p className="mt-5 line-clamp-3 min-h-[72px] text-sm leading-7 text-slate-600">
                      {kost.description || "Belum ada deskripsi kost."}
                    </p>

                    <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Mulai dari</p>
                      <p className="mt-1 text-xl font-bold text-blue-700">
                        {getMinRoomPrice(kost)}
                      </p>
                    </div>

                    <div className="mt-6 flex gap-3">
                      <Link
                        href={`/kost/${kost.id}`}
                        className="flex-1 rounded-full bg-slate-950 px-5 py-3 text-center text-sm font-bold text-white transition hover:opacity-90"
                      >
                        Lihat Detail
                      </Link>
                      <Link
                        href="/rooms"
                        className="rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                      >
                        Kamar
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}