"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_URL, saveAuth } from "@/lib/api";

const DEMOS = [
  ["Student", "student@bit.ac.in"],
  ["Faculty", "anil.kumar@bit.ac.in"],
  ["COE", "coe@bit.ac.in"],
  ["Accounts", "accounts@bit.ac.in"],
  ["Placement", "placement@bit.ac.in"],
  ["Super Admin", "superadmin@bit.ac.in"],
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("student@bit.ac.in");
  const [password, setPassword] = useState("Bit@2026");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) throw new Error("Invalid credentials");
      const data = await res.json();
      saveAuth(data.token, data.user);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-x grid gap-10 py-16 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-2xl font-bold text-bit-ink">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">
          Unified login for students, faculty and staff across all campuses.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-bit-blue"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-bit-blue"
              required
            />
          </div>
          {error && <div className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-400">
          Forgot password? Contact the campus IT helpdesk.
        </p>
        <p className="mt-2 text-center text-sm">
          <Link href="/" className="text-bit-blue hover:underline">← Back to home</Link>
        </p>
      </div>

      <div className="mx-auto w-full max-w-md">
        <div className="card">
          <h3 className="font-semibold text-bit-navy">Demo accounts</h3>
          <p className="mt-1 text-xs text-slate-500">
            Password for all demo accounts: <code className="rounded bg-slate-100 px-1">Bit@2026</code>
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {DEMOS.map(([label, mail]) => (
              <button
                key={mail}
                onClick={() => {
                  setEmail(mail);
                  setPassword("Bit@2026");
                }}
                className="rounded-md border border-slate-200 px-3 py-2 text-left text-sm hover:border-bit-blue"
              >
                <div className="font-medium text-bit-ink">{label}</div>
                <div className="truncate text-xs text-slate-400">{mail}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
