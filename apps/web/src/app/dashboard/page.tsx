"use client";

import Link from "next/link";
import { useAuth } from "@/lib/useAuth";

const ROLE_HOME: Record<string, string> = {
  STUDENT: "/dashboard/student",
  FACULTY: "/dashboard/faculty",
  HOD: "/dashboard/faculty",
  COE: "/dashboard/admin",
  EXAM_STAFF: "/dashboard/admin",
  ACCOUNTS: "/dashboard/admin",
  PLACEMENT: "/dashboard/admin",
  DSW: "/dashboard/admin",
  IQAC: "/dashboard/admin",
  REGISTRAR: "/dashboard/admin",
  CAMPUS_ADMIN: "/dashboard/admin",
  SUPERADMIN: "/dashboard/admin",
};

export default function DashboardHome() {
  const { user, ready } = useAuth();

  if (!ready) return <Center>Loading…</Center>;
  if (!user) return null;

  const home = ROLE_HOME[user.role] ?? "/dashboard/student";

  return (
    <div className="container-x py-12">
      <h1 className="text-2xl font-bold text-bit-ink">Welcome, {user.name}</h1>
      <p className="mt-1 text-sm text-slate-500">Role: {user.role}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashCard title="Your dashboard" desc="Open your role-specific workspace." href={home} />
        {user.role === "STUDENT" && (
          <>
            <DashCard title="Results" desc="Semester-wise grades and CGPA." href="/dashboard/student#results" />
            <DashCard title="Attendance" desc="Course-wise attendance and eligibility." href="/dashboard/student#attendance" />
            <DashCard title="Fees" desc="Invoices, payments and receipts." href="/dashboard/student#fees" />
          </>
        )}
        {["FACULTY", "HOD"].includes(user.role) && (
          <DashCard title="My Offerings" desc="Courses, students and marks." href="/dashboard/faculty" />
        )}
        {!["STUDENT", "FACULTY", "HOD"].includes(user.role) && (
          <>
            <DashCard title="Finance" desc="Billing, collections and reconciliation." href="/dashboard/admin#finance" />
            <DashCard title="Examinations" desc="Schedules, hall tickets and results." href="/dashboard/admin#exams" />
            <DashCard title="Overview" desc="Institute-wide KPIs." href="/dashboard/admin" />
          </>
        )}
      </div>
    </div>
  );
}

function DashCard({ title, desc, href }: { title: string; desc: string; href: string }) {
  return (
    <Link href={href} className="card transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="font-semibold text-bit-navy">{title}</div>
      <div className="mt-1 text-sm text-slate-500">{desc}</div>
    </Link>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="container-x py-24 text-center text-slate-500">{children}</div>;
}
