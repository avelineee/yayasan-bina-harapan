
"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Receipt,
  CreditCard,
  FileText,
  Settings,
  Bell,
  Wallet,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type DashboardData = {
  total_students: number;
  total_bills: number;
  paid_bills: number;
  unpaid_bills: number;
  pending_bills: number;
  total_revenue: string;
  total_transactions: number;
  total_events: number;
};

type Payment = {
  id: number;
  transaction_id: string;
  amount: string;
  status: string;
  created_at: string;
  bill?: {
    month: number;
    year: number;
    student?: {
      name: string;
      nis: string;
    };
  };
};

const menu = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Data Siswa", icon: Users, href: "/students" },
  { label: "Tagihan SPP", icon: Receipt, href: "/bills" },
  { label: "Pembayaran", icon: CreditCard, href: "/payments" },
  { label: "Laporan", icon: FileText, href: "/reports" },
];

const formatRupiah = (value: string | number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const monthName = (month: number) =>
  new Intl.DateTimeFormat("id-ID", { month: "long" }).format(
    new Date(2026, month - 1, 1)
  );

export default function Dashboard() {
  const router = useRouter();

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const headers = {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      };

      const [dashboardResponse, paymentResponse] = await Promise.all([
        fetch(`${API_URL}/dashboard`, { headers }),
        fetch(`${API_URL}/payments`, { headers }),
      ]);

      if (
        dashboardResponse.status === 401 ||
        paymentResponse.status === 401
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      if (!dashboardResponse.ok || !paymentResponse.ok) {
        throw new Error("Gagal mengambil data dari server.");
      }

      const dashboardResult = await dashboardResponse.json();
      const paymentResult = await paymentResponse.json();

      setDashboard(dashboardResult.data);
      setPayments(paymentResult.data?.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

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

  const cards = [
    {
      title: "Total Siswa",
      value: dashboard?.total_students ?? 0,
      note: "Siswa aktif",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Total Pemasukan",
      value: formatRupiah(dashboard?.total_revenue ?? 0),
      note: "Pembayaran diterima",
      icon: Wallet,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Belum Lunas",
      value: dashboard?.unpaid_bills ?? 0,
      note: "Tagihan perlu ditindaklanjuti",
      icon: AlertCircle,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Total Transaksi",
      value: dashboard?.total_transactions ?? 0,
      note: "Transaksi pembayaran",
      icon: CreditCard,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
  ];

  const totalBills = dashboard?.total_bills ?? 0;
  const paidPercentage =
    totalBills > 0 ? (dashboard!.paid_bills / totalBills) * 100 : 0;
  const unpaidPercentage =
    totalBills > 0 ? (dashboard!.unpaid_bills / totalBills) * 100 : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
      <aside className="w-full bg-[#142b4a] p-6 text-white md:min-h-screen md:w-64">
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
          {menu.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                item.href === "/"
                  ? "bg-blue-600 text-white"
                  : "text-blue-100 hover:bg-white/10"
              }`}
            >
              <item.icon size={19} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-10 border-t border-white/10 pt-5">
          <div className="flex items-center gap-3 px-4 py-3 text-sm text-blue-100">
            <Settings size={19} />
            Pengaturan
          </div>
        </div>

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

      <main className="min-w-0 flex-1 p-5 md:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">
              Yayasan Bina Harapan
            </p>
            <h2 className="mt-1 text-2xl font-bold">Dashboard</h2>
            <p className="mt-1 text-sm text-slate-500">
              Ringkasan pembayaran SPP siswa
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadDashboard}
              className="rounded-xl border bg-white p-3 text-slate-600 hover:bg-slate-50"
              title="Refresh data"
            >
              <RefreshCw size={19} />
            </button>
            <div className="rounded-xl border bg-white p-3 text-slate-600">
              <Bell size={19} />
            </div>
            <div className="rounded-xl bg-white px-4 py-3 text-sm font-medium shadow-sm">
              Bendahara
            </div>
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={loadDashboard}
              className="ml-3 font-bold underline"
            >
              Coba lagi
            </button>
          </div>
        )}

        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.title}</p>
                <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                  <item.icon size={21} />
                </div>
              </div>
              <h3 className="mt-5 text-2xl font-bold">
                {loading ? "..." : item.value}
              </h3>
              <p className="mt-1 text-xs text-slate-500">{item.note}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">
            <div className="mb-6">
              <h3 className="font-bold">Pembayaran Terbaru</h3>
              <p className="mt-1 text-sm text-slate-500">
                Transaksi dari database
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-slate-400">
                  <tr>
                    <th className="pb-4">Nama Siswa</th>
                    <th className="pb-4">Tagihan</th>
                    <th className="pb-4">Nominal</th>
                    <th className="pb-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        Memuat pembayaran...
                      </td>
                    </tr>
                  ) : payments.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        Belum ada transaksi pembayaran.
                      </td>
                    </tr>
                  ) : (
                    payments.map((payment) => (
                      <tr key={payment.id} className="border-b last:border-0">
                        <td className="py-5 font-medium">
                          {payment.bill?.student?.name ?? "-"}
                          <p className="mt-1 text-xs text-slate-400">
                            {payment.transaction_id}
                          </p>
                        </td>
                        <td className="py-5 text-slate-500">
                          {payment.bill
                            ? `SPP ${monthName(payment.bill.month)} ${payment.bill.year}`
                            : "-"}
                        </td>
                        <td className="py-5">
                          {formatRupiah(payment.amount)}
                        </td>
                        <td className="py-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              payment.status === "PAID"
                                ? "bg-emerald-50 text-emerald-700"
                                : payment.status === "PENDING"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-red-50 text-red-700"
                            }`}
                          >
                            {payment.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="font-bold">Ringkasan Tagihan</h3>
            <p className="mt-1 text-sm text-slate-500">
              Seluruh tagihan
            </p>

            {loading ? (
              <p className="mt-8 text-sm text-slate-400">
                Memuat ringkasan...
              </p>
            ) : (
              <div className="mt-7 space-y-6">
                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">Lunas</span>
                    <b>{dashboard?.paid_bills ?? 0} tagihan</b>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-emerald-500"
                      style={{ width: `${paidPercentage}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">Belum lunas</span>
                    <b>{dashboard?.unpaid_bills ?? 0} tagihan</b>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-amber-500"
                      style={{ width: `${unpaidPercentage}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">Pending</span>
                    <b>{dashboard?.pending_bills ?? 0} tagihan</b>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 rounded-xl bg-blue-50 p-4">
              <div className="flex items-center gap-2 text-blue-700">
                <TrendingUp size={18} />
                <span className="text-sm font-semibold">Informasi</span>
              </div>
              <p className="mt-2 text-sm text-blue-800">
                {loading
                  ? "Memuat informasi..."
                  : `${dashboard?.unpaid_bills ?? 0} tagihan belum lunas dan ${dashboard?.pending_bills ?? 0} tagihan sedang diproses.`}
              </p>
            </div>
          </div>
        </section>

        <p className="mt-8 text-center text-xs text-slate-400">
          © 2026 Yayasan Bina Harapan
        </p>
      </main>
    </div>
  );
}
