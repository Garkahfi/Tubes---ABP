"use client";

import Link from "next/link";
import { clearTokens } from "@/lib/auth";

type NavbarMode = "guest" | "user";

type AppNavbarProps = {
  mode?: NavbarMode;
  current?:
    | "home"
    | "rooms"
    | "bookings"
    | "dashboard"
    | "profile"
    | "login"
    | "register";
  rightAction?: React.ReactNode;
  showLogout?: boolean;
};

function navLinkClass(active: boolean) {
  return active
    ? "text-sm font-semibold text-slate-950"
    : "text-sm font-semibold text-slate-700 transition hover:text-slate-950";
}

export default function AppNavbar({
  mode = "guest",
  current,
  rightAction,
  showLogout = false,
}: AppNavbarProps) {
  const handleLogout = () => {
    clearTokens();
    window.location.href = "/login";
  };

  return (
    <header className="relative z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link
          href="/"
          className="text-3xl font-extrabold tracking-tight text-blue-700"
        >
          Ngekost.id
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link href="/" className={navLinkClass(current === "home")}>
            Beranda
          </Link>

          <Link href="/rooms" className={navLinkClass(current === "rooms")}>
            Kamar
          </Link>

          {mode === "user" ? (
            <>
              <Link
                href="/bookings"
                className={navLinkClass(current === "bookings")}
              >
                Booking Saya
              </Link>
              <Link
                href="/dashboard"
                className={navLinkClass(current === "dashboard")}
              >
                Dashboard
              </Link>
              <Link
                href="/me"
                className={navLinkClass(current === "profile")}
              >
                Profil
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className={navLinkClass(current === "login")}>
                Masuk
              </Link>
              <Link
                href="/register"
                className={navLinkClass(current === "register")}
              >
                Daftar
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {rightAction}

          {showLogout ? (
            <button
              onClick={handleLogout}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Logout
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}