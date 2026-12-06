import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "BIT Unified ERP — All 7 campuses, one portal",
  description:
    "Integrated ERP and portal for BIT Mesra, Jaipur, Patna, Deoghar, Lalpur, Noida and University Polytechnic.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
