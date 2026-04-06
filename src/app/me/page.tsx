"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { clearTokens } from "@/lib/auth";
import { getMyProfile } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

function getDisplayName(profile: UserProfile | null) {
  if (!profile) return "-";

  if (profile.full_name && profile.full_name.trim()) {
    return profile.full_name;
  }

  const combined = `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim();
  if (combined) return combined;

  if (profile.username && profile.username.trim()) {
    return profile.username;
  }

  return "-";
}

export default function MePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      try {
        const data = await getMyProfile();
        setProfile(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat profil");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  const displayName = useMemo(() => getDisplayName(profile), [profile]);

  const handleLogout = () => {
    clearTokens();
    window.location.href = "/login";
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 px-4 py-10">
      <div className="mx-auto max-w-4xl rounded-[32px] bg-white p-6 shadow-2xl md:p-8">
        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Akun Saya</p>
            <h1 className="mt-2 text-4xl font-bold text-slate-900">
              Profil Saya
            </h1>
            <p className="mt-2 text-slate-500">
              Data ini diambil langsung dari backend Django kamu.
            </p>
          </div>

          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-950 text-2xl font-bold text-white">
            {displayName !== "-" ? displayName.charAt(0).toUpperCase() : "U"}
          </div>
        </div>

        {loading && (
          <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-slate-600">
            Memuat profil...
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-red-600">
            {error}
          </div>
        )}

        {profile && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Nama</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">
                {displayName}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Email</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">
                {profile.email}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Role</p>
              <p className="mt-2 text-lg font-semibold capitalize text-slate-900">
                {profile.role}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Nomor Telepon</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">
                {profile.phone_number || "-"}
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-2xl border border-slate-200 px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Home
          </Link>
          <Link
            href="/register"
            className="rounded-2xl border border-slate-200 px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Register
          </Link>
          <button
            onClick={handleLogout}
            className="rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:opacity-90"
          >
            Logout
          </button>
        </div>
      </div>
    </main>
  );
}