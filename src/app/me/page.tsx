"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppNavbar from "@/components/app-navbar";
import AuthGuard from "@/components/auth-guard";
import { getMyProfile, updateMyProfile } from "@/lib/api";
import { clearTokens } from "@/lib/auth";
import type { UserProfile } from "@/lib/types";

type ExtendedProfile = UserProfile & {
  full_name?: string;
};

type ProfileFormValues = {
  full_name: string;
  phone_number: string;
};

function getDisplayName(profile: ExtendedProfile | null) {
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

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "U";
  if (words.length === 1) return words[0].slice(0, 1).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function buildInitialForm(profile: ExtendedProfile | null): ProfileFormValues {
  return {
    full_name: getDisplayName(profile) === "-" ? "" : getDisplayName(profile),
    phone_number: profile?.phone_number || "",
  };
}

function buildEmptyForm(): ProfileFormValues {
  return {
    full_name: "",
    phone_number: "",
  };
}

export default function MePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ExtendedProfile | null>(null);
  const [form, setForm] = useState<ProfileFormValues>(buildInitialForm(null));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        const data = await getMyProfile();
        setProfile(data as ExtendedProfile);
        setForm(buildInitialForm(data as ExtendedProfile));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat profil");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  const displayName = useMemo(() => getDisplayName(profile), [profile]);

  const handleChange = (key: keyof ProfileFormValues, value: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleResetForm = () => {
    setForm(buildEmptyForm());
    setSaveMessage("");
    setError("");
  };

  const handleCancel = () => {
    router.push("/dashboard");
  };

  const handleLogout = () => {
    clearTokens();
    window.location.href = "/login";
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage("");
    setError("");

    try {
      const updated = await updateMyProfile({
        full_name: form.full_name.trim(),
        phone_number: form.phone_number.trim(),
      });

      setProfile(updated as ExtendedProfile);
      setForm(buildInitialForm(updated as ExtendedProfile));
      setSaveMessage("Profil berhasil diperbarui.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan profil.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthGuard>
      <main className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200 text-slate-950">
        <AppNavbar current="profile" />

        <section className="mx-auto max-w-5xl px-4 py-8">
          <div className="rounded-[32px] border border-white/70 bg-white/85 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur md:p-8">
            <div className="mb-8 flex flex-col gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-700">
                  Profil
                </p>
                <h1 className="mt-2 text-3xl font-bold text-slate-950 md:text-4xl">
                  Kelola Profil Kamu
                </h1>
                <p className="mt-3 max-w-2xl text-slate-600">
                  Edit data utama akun kamu agar informasi penyewa tetap rapi dan
                  konsisten dengan sistem backend saat ini.
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-2xl font-bold text-slate-800 shadow-inner">
                  {getInitials(displayName === "-" ? "User" : displayName)}
                </div>
                <div>
                  <p className="text-lg font-semibold text-slate-950">
                    {displayName === "-" ? "Lengkapi nama kamu" : displayName}
                  </p>
                  <p className="text-sm text-slate-500">{profile?.email || "-"}</p>
                </div>
              </div>
            </div>

            {loading && (
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-600">
                Memuat profil...
              </div>
            )}

            {!loading && (
              <>
                {error && (
                  <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-red-600">
                    {error}
                  </div>
                )}

                {saveMessage && (
                  <div className="mb-6 rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-green-700">
                    {saveMessage}
                  </div>
                )}

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Username
                    </label>
                    <input
                      type="text"
                      value={profile?.username || ""}
                      readOnly
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Email
                    </label>
                    <input
                      type="text"
                      value={profile?.email || ""}
                      readOnly
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={form.full_name}
                      onChange={(e) => handleChange("full_name", e.target.value)}
                      placeholder="Masukkan nama lengkap"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Nomor Telepon
                    </label>
                    <input
                      type="text"
                      value={form.phone_number}
                      onChange={(e) => handleChange("phone_number", e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-2xl border border-slate-300 bg-white px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="rounded-2xl border-2 border-slate-950 bg-white px-5 py-3 font-medium text-slate-900 transition hover:bg-slate-50"
                  >
                    Reset Form
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:opacity-90 disabled:opacity-50"
                  >
                    {saving ? "Menyimpan..." : "Simpan"}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-2xl border border-slate-300 bg-white px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </AuthGuard>
  );
}