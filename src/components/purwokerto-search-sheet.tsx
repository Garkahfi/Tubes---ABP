"use client";

import { useMemo, useState } from "react";

type SearchTab = "kampus" | "area" | "kerja" | "populer";

type SearchSheetProps = {
  open: boolean;
  value: string;
  onClose: () => void;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
};

const campusItems = [
  "UNSOED",
  "UIN SAIZU",
  "Telkom University Purwokerto",
  "Amikom Purwokerto",
  "Poltekkes Purwokerto",
];

const areaItems = [
  "Purwokerto Utara",
  "Purwokerto Selatan",
  "Purwokerto Timur",
  "Purwokerto Barat",
  "Sokaraja",
  "Kembaran",
  "Karanglewas",
  "Kalibagor",
  "Baturaden",
  "Ajibarang",
];

const workItems = [
  "RSUD Margono",
  "RS Ananda",
  "Stasiun Purwokerto",
  "Terminal Bulupitu",
  "GOR Satria",
  "Alun-Alun Purwokerto",
  "Rita Supermall",
  "Pusat Kota Purwokerto",
];

const popularItems = [
  "Kos dekat UNSOED",
  "Kos putri Purwokerto",
  "Kos murah Purwokerto",
  "Kos dekat Stasiun Purwokerto",
  "Kos dekat RSUD Margono",
  "Kos bebas Purwokerto",
  "Kos bulanan Purwokerto",
  "Kos harian Purwokerto",
];

const cityGroups: Record<string, string[]> = {
  Purwokerto: [
    "Purwokerto Utara",
    "Purwokerto Selatan",
    "Purwokerto Timur",
    "Purwokerto Barat",
  ],
  Banyumas: ["Sokaraja", "Kembaran", "Karanglewas", "Kalibagor"],
  Sekitar: ["Baturaden", "Ajibarang", "Wangon", "Cilongok"],
};

function TabButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border-b-2 px-1 pb-3 text-sm font-semibold transition ${
        active
          ? "border-slate-950 text-slate-950"
          : "border-transparent text-slate-500 hover:text-slate-800"
      }`}
    >
      {children}
    </button>
  );
}

function Chip({
  label,
  onClick,
}: {
  label: string;
  onClick: (value: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onClick(label)}
      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
    >
      {label}
    </button>
  );
}

export default function PurwokertoSearchSheet({
  open,
  value,
  onClose,
  onChange,
  onSubmit,
}: SearchSheetProps) {
  const [activeTab, setActiveTab] = useState<SearchTab>("kampus");
  const [expandedCity, setExpandedCity] = useState<string | null>("Purwokerto");

  const filteredPopular = useMemo(() => {
    if (!value.trim()) return popularItems;
    return popularItems.filter((item) =>
      item.toLowerCase().includes(value.toLowerCase())
    );
  }, [value]);

  if (!open) return null;

  const applySearch = (keyword: string) => {
    onChange(keyword);
    onSubmit(keyword);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-slate-950/40 px-4 py-6 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[32px] border border-white/60 bg-white shadow-[0_30px_100px_rgba(15,23,42,0.22)]">
        <div className="flex items-center gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-2xl text-slate-700 transition hover:bg-slate-50"
            aria-label="Tutup pencarian"
          >
            ←
          </button>

          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applySearch(value.trim());
              }
            }}
            placeholder="Coba UNSOED, Purwokerto Selatan, RSUD Margono..."
            className="h-14 flex-1 rounded-2xl border border-slate-200 bg-white px-5 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500"
          />
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-6">
          <button
            type="button"
            onClick={() => applySearch("Kos dekat lokasi saya di Purwokerto")}
            className="mb-6 flex w-full items-center gap-4 rounded-[24px] border border-slate-200 bg-white p-4 text-left transition hover:bg-slate-50"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 text-2xl">
              ◎
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">
                Cari di lokasi sekitar saya
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Cocok untuk mencari kos terdekat dari posisi kamu
              </p>
            </div>
          </button>

          <div className="mb-6 flex flex-wrap gap-6 border-b border-slate-200">
            <TabButton
              active={activeTab === "kampus"}
              onClick={() => setActiveTab("kampus")}
            >
              Kampus
            </TabButton>
            <TabButton
              active={activeTab === "area"}
              onClick={() => setActiveTab("area")}
            >
              Area
            </TabButton>
            <TabButton
              active={activeTab === "kerja"}
              onClick={() => setActiveTab("kerja")}
            >
              Tempat Kerja & RS
            </TabButton>
            <TabButton
              active={activeTab === "populer"}
              onClick={() => setActiveTab("populer")}
            >
              Populer
            </TabButton>
          </div>

          {activeTab === "kampus" && (
            <div className="space-y-8">
              <section>
                <h3 className="text-lg font-bold text-slate-950">
                  Kampus populer di Purwokerto
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  {campusItems.map((item) => (
                    <Chip
                      key={item}
                      label={item}
                      onClick={(v) => applySearch(`Kos dekat ${v}`)}
                    />
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-lg font-bold text-slate-950">
                  Cocok untuk mahasiswa
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  {[
                    "Kos dekat kampus Purwokerto",
                    "Kos putri dekat UNSOED",
                    "Kos murah mahasiswa Purwokerto",
                    "Kos bulanan sekitar kampus",
                  ].map((item) => (
                    <Chip key={item} label={item} onClick={applySearch} />
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === "area" && (
            <div className="space-y-8">
              <section>
                <h3 className="text-lg font-bold text-slate-950">
                  Area populer
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  {areaItems.map((item) => (
                    <Chip key={item} label={item} onClick={applySearch} />
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-lg font-bold text-slate-950">
                  Area berdasarkan kelompok wilayah
                </h3>
                <div className="mt-4 space-y-3">
                  {Object.entries(cityGroups).map(([group, values]) => {
                    const openGroup = expandedCity === group;

                    return (
                      <div
                        key={group}
                        className="overflow-hidden rounded-[24px] border border-slate-200 bg-white"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCity(openGroup ? null : group)
                          }
                          className="flex w-full items-center justify-between px-5 py-4 text-left"
                        >
                          <span className="text-xl font-bold text-slate-900">
                            {group}
                          </span>
                          <span className="text-xl text-slate-500">
                            {openGroup ? "−" : "+"}
                          </span>
                        </button>

                        {openGroup && (
                          <div className="border-t border-slate-100 px-5 py-4">
                            <div className="flex flex-wrap gap-3">
                              {values.map((item) => (
                                <Chip
                                  key={item}
                                  label={item}
                                  onClick={applySearch}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {activeTab === "kerja" && (
            <div className="space-y-8">
              <section>
                <h3 className="text-lg font-bold text-slate-950">
                  Tempat kerja & titik penting
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  {workItems.map((item) => (
                    <Chip
                      key={item}
                      label={item}
                      onClick={(v) => applySearch(`Kos dekat ${v}`)}
                    />
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-lg font-bold text-slate-950">
                  Cocok untuk pekerja & pendatang
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  {[
                    "Kos dekat pusat kota Purwokerto",
                    "Kos dekat stasiun Purwokerto",
                    "Kos dekat rumah sakit Purwokerto",
                    "Kos harian Purwokerto",
                  ].map((item) => (
                    <Chip key={item} label={item} onClick={applySearch} />
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === "populer" && (
            <div className="space-y-8">
              <section>
                <h3 className="text-lg font-bold text-slate-950">
                  Pencarian populer
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  {filteredPopular.map((item) => (
                    <Chip key={item} label={item} onClick={applySearch} />
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-lg font-bold text-slate-950">
                  Rekomendasi cepat
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  {[
                    "Kos putra Purwokerto",
                    "Kos putri Purwokerto",
                    "Kos bebas Purwokerto",
                    "Kos dekat kampus Purwokerto",
                    "Kos dekat tempat kerja Purwokerto",
                  ].map((item) => (
                    <Chip key={item} label={item} onClick={applySearch} />
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}