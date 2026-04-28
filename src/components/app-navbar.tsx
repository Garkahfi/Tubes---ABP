"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { clearTokens, isLoggedIn } from "@/lib/auth";

type AppNavbarProps = {
  current?:
    | "home"
    | "rooms"
    | "bookings"
    | "dashboard"
    | "profile"
    | "login"
    | "register";
};

function navLinkClass(active: boolean) {
  return active
    ? "text-sm font-semibold text-slate-950"
    : "text-sm font-semibold text-slate-700 transition hover:text-slate-950";
}

function mobileNavLinkClass(active: boolean) {
  return active
    ? "rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white"
    : "rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50";
}

export default function AppNavbar({ current }: AppNavbarProps) {
  const pathname = usePathname();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const syncAuth = () => setLoggedIn(isLoggedIn());

    syncAuth();
    window.addEventListener("storage", syncAuth);

    return () => {
      window.removeEventListener("storage", syncAuth);
    };
  }, [pathname]);

  const handleLogout = () => {
    clearTokens();
    window.location.href = "/login";
  };

  const guestLinks = (
    <>
      <Link href="/login" className={navLinkClass(current === "login")}>
        Masuk
      </Link>
      <Link href="/register" className={navLinkClass(current === "register")}>
        Daftar
      </Link>
    </>
  );

  const userLinks = (
    <>
      <Link href="/bookings" className={navLinkClass(current === "bookings")}>
        Booking Saya
      </Link>
      <Link href="/dashboard" className={navLinkClass(current === "dashboard")}>
        Dashboard
      </Link>
      <Link href="/me" className={navLinkClass(current === "profile")}>
        Profil
      </Link>
    </>
  );

  return (
    <header className="relative z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto max-w-7xl px-6 py-5">
        <div className="flex items-center justify-between gap-4">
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

            {loggedIn ? userLinks : guestLinks}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {loggedIn ? (
              <button
                onClick={handleLogout}
                className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Logout
              </button>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 md:hidden">
          <Link href="/" className={mobileNavLinkClass(current === "home")}>
            Beranda
          </Link>
          <Link
            href="/rooms"
            className={mobileNavLinkClass(current === "rooms")}
          >
            Kamar
          </Link>

          {loggedIn ? (
            <>
              <Link
                href="/bookings"
                className={mobileNavLinkClass(current === "bookings")}
              >
                Booking
              </Link>
              <Link
                href="/dashboard"
                className={mobileNavLinkClass(current === "dashboard")}
              >
                Dashboard
              </Link>
              <Link
                href="/me"
                className={mobileNavLinkClass(current === "profile")}
              >
                Profil
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={mobileNavLinkClass(current === "login")}
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className={mobileNavLinkClass(current === "register")}
              >
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}