"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { login } from "@/lib/api";
import { setTokens } from "@/lib/auth";

const loginSchema = z.object({
  username: z.string().min(3, "Username wajib diisi"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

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
        <path
          d="M350 830C420 690 470 590 560 470C650 350 740 260 830 190C900 140 980 100 1060 80"
          stroke="url(#paint3)"
          strokeWidth="20"
          strokeLinecap="round"
          opacity="0.16"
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
          <linearGradient id="paint3" x1="350" y1="830" x2="1060" y2="80" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F3F4F6" />
            <stop offset="0.55" stopColor="#93C5FD" />
            <stop offset="1" stopColor="#D1D5DB" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError("");

    try {
      const result = await login(values);
      setTokens(result.access, result.refresh);
      router.push("/dashboard");
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Login gagal");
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
            <Link href="/register" className="text-sm font-semibold text-slate-700 transition hover:text-slate-950">
              Cari Kost
            </Link>
            <Link href="/me" className="text-sm font-semibold text-slate-700 transition hover:text-slate-950">
              Profil
            </Link>
            <Link href="/login" className="text-sm font-semibold text-slate-950">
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

      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-84px)] max-w-7xl items-center px-6 py-12">
        <div className="grid w-full gap-10 lg:grid-cols-[1fr_480px] lg:items-center">
          <div className="max-w-2xl">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.3em] text-blue-700">
              Masuk ke akun kamu
            </p>

            <h1 className="text-5xl font-semibold leading-tight tracking-tight text-slate-950 md:text-6xl">
              Akses pencarian kost
              <br />
              yang lebih cepat
              <br />
              dan rapi.
            </h1>

            <p className="mt-7 max-w-xl text-xl leading-9 text-slate-700">
              Login untuk membuka profil, booking, dan seluruh pengalaman tenant
              yang sudah terhubung ke backend Ngekost.id.
            </p>

            <div className="mt-10 grid max-w-2xl gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/60 bg-white/70 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur">
                <p className="text-sm text-slate-500">Akses</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">Profil</p>
              </div>
              <div className="rounded-3xl border border-white/60 bg-white/70 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur">
                <p className="text-sm text-slate-500">Data</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">Aman</p>
              </div>
              <div className="rounded-3xl border border-white/60 bg-white/70 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur">
                <p className="text-sm text-slate-500">Alur</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">Praktis</p>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-white/60 bg-white/80 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                Welcome back
              </p>
              <h2 className="mt-3 text-4xl font-bold text-slate-950">Login</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Masuk menggunakan username dan password yang terdaftar.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Username
                </label>
                <input
                  type="text"
                  {...register("username")}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500"
                  placeholder="masukkan username"
                />
                {errors.username && (
                  <p className="mt-2 text-sm text-red-500">{errors.username.message}</p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  {...register("password")}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500"
                  placeholder="******"
                />
                {errors.password && (
                  <p className="mt-2 text-sm text-red-500">{errors.password.message}</p>
                )}
              </div>

              {serverError ? (
                <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {serverError}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-full bg-slate-950 px-4 py-4 text-base font-bold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {isSubmitting ? "Sedang login..." : "Masuk ke Akun"}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between text-sm">
              <Link href="/" className="text-slate-600 transition hover:text-slate-950">
                Kembali ke home
              </Link>
              <Link
                href="/register"
                className="font-semibold text-blue-700 transition hover:text-blue-800"
              >
                Belum punya akun?
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}