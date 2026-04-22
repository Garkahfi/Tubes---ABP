"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppNavbar from "@/components/app-navbar";
import { getMyProfile, updateMyProfile } from "@/lib/api";
import { clearTokens } from "@/lib/auth";
import type { UserProfile } from "@/lib/types";

type ExtendedProfile = UserProfile & {
  gender?: string;
  birth_date?: string;
  occupation?: string;
  institution_name?: string;
  city_origin?: string;
  status_label?: string;
  education_level?: string;
  emergency_contact?: string;
  avatar_url?: string;
};

type ProfileFormValues = {
  full_name: string;
  gender: string;
  birth_date: string;
  occupation: string;
  institution_name: string;
  city_origin: string;
  status_label: string;
  education_level: string;
  phone_number: string;
  emergency_contact: string;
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
    gender: profile?.gender || "",
    birth_date: profile?.birth_date || "",
    occupation: profile?.occupation || "",
    institution_name: profile?.institution_name || "",
    city_origin: profile?.city_origin || "",
    status_label: profile?.status_label || "",
    education_level: profile?.education_level || "",
    phone_number: profile?.phone_number || "",
    emergency_contact: profile?.emergency_contact || "",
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
    setForm(buildInitialForm(profile));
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
      const payload = {
        full_name: form.full_name,
        phone_number: form.phone_number,
        gender: form.gender,
        birth_date: form.birth_date,
        occupation: form.occupation,
        institution_name: form.institution_name,
        city_origin: form.city_origin,
        status_label: form.status_label,
        education_level: form.education_level,
        emergency_contact: form.emergency_contact,
      };

      const updated = await updateMyProfile(payload);

      setProfile(updated as ExtendedProfile);
      setForm(buildInitialForm(updated as ExtendedProfile));
      setSaveMessage("Profil berhasil diperbarui.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan profil. Pastikan endpoint update profile tersedia."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f8fa] text-slate-950">
      <AppNavbar mode="user" current="profile" />

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="rounded-[32px] border border-white/60 bg-white/90 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl md:p-8">
          <div className="mb-8 flex flex-col gap-6 border-b border-slate-100 pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-700">
                Informasi Pribadi
              </p>
              <h1 className="mt-2 text-3xl font-bold text-slate-950 md:text-4xl">
                Lengkapi Profil Kamu
              </h1>
              <p className="mt-3 max-w-2xl text-slate-600">
                Profil yang lebih lengkap membantu pemilik kos memahami calon penyewa
                dengan lebih baik.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-2xl font-bold text-slate-800">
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
            <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-slate-600">
              Memuat profil...
            </div>
          )}

          {!loading && (
            <>
              <div className="mb-6 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                Lengkapi data diri untuk meningkatkan kepercayaan saat booking kos.
              </div>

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
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => handleChange("full_name", e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Jenis Kelamin
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) => handleChange("gender", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                  >
                    <option value="">Pilih jenis kelamin</option>
                    <option value="male">Laki-laki</option>
                    <option value="female">Perempuan</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    value={form.birth_date}
                    onChange={(e) => handleChange("birth_date", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Pekerjaan
                  </label>
                  <select
                    value={form.occupation}
                    onChange={(e) => handleChange("occupation", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                  >
                    <option value="">Pilih pekerjaan</option>
                    <option value="student">Mahasiswa</option>
                    <option value="employee">Pekerja</option>
                    <option value="freelancer">Freelancer</option>
                    <option value="entrepreneur">Wiraswasta</option>
                    <option value="other">Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Nama Instansi / Kampus / Sekolah
                  </label>
                  <input
                    type="text"
                    value={form.institution_name}
                    onChange={(e) =>
                      handleChange("institution_name", e.target.value)
                    }
                    placeholder="Masukkan nama instansi / kampus / sekolah"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Kota Asal
                  </label>
                  <input
                    type="text"
                    value={form.city_origin}
                    onChange={(e) => handleChange("city_origin", e.target.value)}
                    placeholder="Masukkan kota asal"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    value={form.status_label}
                    onChange={(e) => handleChange("status_label", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                  >
                    <option value="">Pilih status</option>
                    <option value="single">Belum Menikah</option>
                    <option value="married">Menikah</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Pendidikan Terakhir
                  </label>
                  <select
                    value={form.education_level}
                    onChange={(e) =>
                      handleChange("education_level", e.target.value)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                  >
                    <option value="">Pilih pendidikan terakhir</option>
                    <option value="sma">SMA / SMK</option>
                    <option value="d3">D3</option>
                    <option value="s1">S1</option>
                    <option value="s2">S2</option>
                    <option value="s3">S3</option>
                    <option value="other">Lainnya</option>
                  </select>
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
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Nomor Kontak Darurat
                  </label>
                  <input
                    type="text"
                    value={form.emergency_contact}
                    onChange={(e) =>
                      handleChange("emergency_contact", e.target.value)
                    }
                    placeholder="+62 xxxx xxxx xxxx"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-950 outline-none transition focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-2xl border border-slate-300 px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="rounded-2xl border border-slate-300 px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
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
                  className="rounded-2xl border border-slate-300 px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}