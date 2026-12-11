
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Receipt,
  CreditCard,
  FileText,
  LogOut,
} from "lucide-react";

const menu = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Data Siswa", icon: Users, href: "/students" },
  { label: "Tagihan SPP", icon: Receipt, href: "/bills" },
  { label: "Pembayaran", icon: CreditCard, href: "/payments" },
  { label: "Laporan", icon: FileText, href: "/reports" },
];

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    const token = localStorage.getItem("token");

    fetch(`${API_URL}/logout`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    }).finally(() => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.replace("/login");
    });
  }

  return (
    <aside className="w-full shrink-0 bg-[#142b4a] p-6 text-white md:min-h-screen md:w-64">
      <div className="mb-10">
        <h1 className="text-xl font-bold">Bina Harapan</h1>
        <p className="mt-1 text-xs text-blue-200">
          SPP Management System
        </p>
      </div>

      <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-blue-300">
        Menu Utama
      </p>

      <nav className="space-y-2">
        {menu.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-blue-100 hover:bg-white/10"
              }`}
            >
              <item.icon size={19} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-10 rounded-xl bg-white/10 p-4">
        <p className="text-sm font-semibold">Bendahara</p>
        <p className="mt-1 text-xs text-blue-200">Administrator</p>

        <button
          onClick={handleLogout}
          className="mt-4 flex items-center gap-2 text-sm text-blue-200 hover:text-white"
        >
          <LogOut size={16} />
          Keluar
        </button>
      </div>
    </aside>
  );
}
