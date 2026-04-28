"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import AppNavbar from "@/components/app-navbar";
import { login } from "@/lib/api";
import { isLoggedIn, setTokens } from "@/lib/auth";

const loginSchema = z.object({
  username: z.string().min(3, "Username wajib diisi"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/dashboard";
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (isLoggedIn()) {
      router.replace("/dashboard");
    }
  }, [router]);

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
      router.push(nextUrl);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Login gagal");
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f8fa] text-slate-950">
      <AppNavbar current="login" />

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mx-auto max-w-xl rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Login
          </p>
          <h1 className="mt-3 text-4xl font-bold text-slate-950">
            Masuk ke akunmu
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Login diperlukan untuk mengakses dashboard, booking, dan profil.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Username
              </label>
              <input
                {...register("username")}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 outline-none transition focus:border-blue-500"
                placeholder="masukkan username"
              />
              {errors.username && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                type="password"
                {...register("password")}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 outline-none transition focus:border-blue-500"
                placeholder="******"
              />
              {errors.password && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            {serverError && (
              <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-slate-950 px-4 py-4 text-base font-bold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? "Sedang login..." : "Masuk"}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm">
            <Link href="/" className="text-slate-600 hover:text-slate-950">
              Kembali ke home
            </Link>
            <Link
              href="/register"
              className="font-semibold text-blue-700 hover:text-blue-800"
            >
              Belum punya akun?
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}