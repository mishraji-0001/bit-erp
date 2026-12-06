"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clearAuth, getUser, type AuthUser } from "@/lib/api";

const LINKS = [
  ["Campuses", "/campuses"],
  ["Programs", "/programs"],
  ["Admissions", "/admissions"],
  ["Placements", "/placements"],
  ["Research", "/research"],
  ["Notices", "/notices"],
  ["Events", "/events"],
];

export default function Nav() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setUser(getUser());
    const onStorage = () => setUser(getUser());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function logout() {
    clearAuth();
    setUser(null);
    window.location.href = "/";
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-bit-navy text-white">
      <div className="container-x flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-bit-gold font-bold text-bit-ink">
            BIT
          </span>
          <span className="text-sm font-semibold leading-tight">
            BIT Unified ERP
            <span className="block text-[11px] font-normal text-white/70">
              All 7 campuses · One portal
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {LINKS.map(([label, href]) => (
            <Link key={href} href={href} className="text-sm text-white/85 hover:text-white">
              {label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link href="/dashboard" className="text-sm text-white/90 hover:text-white">
                {user.name.split(" ")[0]} · Dashboard
              </Link>
              <button onClick={logout} className="btn-outline">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-white/90 hover:text-white">
                Login
              </Link>
              <Link href="/admissions" className="btn-gold">
                Apply Now
              </Link>
            </>
          )}
        </div>

        <button
          className="lg:hidden"
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="text-2xl">≡</span>
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-bit-navy lg:hidden">
          <div className="container-x flex flex-col py-3">
            {LINKS.map(([label, href]) => (
              <Link key={href} href={href} className="py-2 text-sm text-white/90" onClick={() => setOpen(false)}>
                {label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/dashboard" className="py-2 text-sm text-white/90" onClick={() => setOpen(false)}>
                  Dashboard
                </Link>
                <button onClick={logout} className="btn-outline mt-2 self-start">
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className="btn-gold mt-2 self-start" onClick={() => setOpen(false)}>
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
