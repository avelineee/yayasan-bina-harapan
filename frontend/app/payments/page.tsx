
"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  RefreshCw,
  Search,
  Filter,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";

const API = process.env.NEXT_PUBLIC_API_URL;

type Payment = {
  id: number;
  transaction_id: string;
  amount: string | number;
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

export default function PaymentsPage() {
  const router = useRouter();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  async function loadPayments() {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (search) params.set("search", search);
      if (status) params.set("status", status);
      if (month) params.set("month", month);
      if (year) params.set("year", year);

      const response = await fetch(
        `${API}/payments?${params.toString()}`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil pembayaran.");
      }

      setPayments(result.data?.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayments();
  }, []);

  function getStatusStyle(value: string) {
    switch (value) {
      case "PAID":
        return "bg-emerald-50 text-emerald-700";
      case "PENDING":
        return "bg-amber-50 text-amber-700";
      case "FAILED":
        return "bg-red-50 text-red-700";
      case "EXPIRED":
        return "bg-slate-100 text-slate-600";
      default:
        return "bg-slate-100 text-slate-600";
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">

      <Sidebar />

      <main className="min-w-0 flex-1 p-5 md:p-8">
        <div className="mx-auto max-w-7xl">

          {/* HEADER */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">
                Yayasan Bina Harapan
              </p>

              <h1 className="mt-1 text-2xl font-bold">
                Pembayaran
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Pantau seluruh transaksi pembayaran SPP siswa.
              </p>
            </div>

            <button
              onClick={loadPayments}
              className="rounded-xl border bg-white p-3 text-slate-600 hover:bg-slate-50"
              title="Refresh pembayaran"
            >
              <RefreshCw size={19} />
            </button>
          </header>

          {/* ERROR */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* FILTER */}
          <section className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Filter size={20} />
              </div>

              <div>
                <h2 className="font-bold">Filter Transaksi</h2>
                <p className="text-xs text-slate-500">
                  Cari dan filter pembayaran dari database.
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadPayments();
              }}
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              <div className="flex items-center gap-2 rounded-xl border px-4">
                <Search size={18} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Nama, NIS, transaksi..."
                  className="w-full py-3 text-sm outline-none"
                />
              </div>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-xl border bg-white px-4 py-3 text-sm outline-none"
              >
                <option value="">Semua Status</option>
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="FAILED">Failed</option>
                <option value="EXPIRED">Expired</option>
              </select>

              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="rounded-xl border bg-white px-4 py-3 text-sm outline-none"
              >
                <option value="">Semua Bulan</option>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {monthName(i + 1)}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Tahun"
                min="2020"
                max="2100"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="rounded-xl border px-4 py-3 text-sm outline-none"
              />

              <div className="flex gap-2 sm:col-span-2 xl:col-span-4">
                <button
                  type="submit"
                  className="rounded-xl bg-blue-900 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Terapkan Filter
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatus("");
                    setMonth("");
                    setYear("");
                    setTimeout(loadPayments, 0);
                  }}
                  className="rounded-xl border px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
            </form>
          </section>

          {/* TABLE */}
          <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b p-6">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <CreditCard size={21} />
              </div>

              <div>
                <h2 className="font-bold">Riwayat Pembayaran</h2>
                <p className="text-xs text-slate-500">
                  {payments.length} transaksi ditampilkan di halaman ini
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-5">Transaksi</th>
                    <th className="p-5">Nama Siswa</th>
                    <th className="p-5">Periode</th>
                    <th className="p-5">Nominal</th>
                    <th className="p-5">Tanggal</th>
                    <th className="p-5">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        Memuat transaksi...
                      </td>
                    </tr>
                  ) : payments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        Tidak ada transaksi ditemukan.
                      </td>
                    </tr>
                  ) : (
                    payments.map((payment) => (
                      <tr
                        key={payment.id}
                        className="border-t hover:bg-slate-50"
                      >
                        <td className="p-5 font-medium">
                          {payment.transaction_id}
                        </td>

                        <td className="p-5">
                          <p className="font-semibold">
                            {payment.bill?.student?.name ?? "-"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            NIS: {payment.bill?.student?.nis ?? "-"}
                          </p>
                        </td>

                        <td className="p-5">
                          {payment.bill
                            ? `${monthName(payment.bill.month)} ${payment.bill.year}`
                            : "-"}
                        </td>

                        <td className="p-5 font-medium">
                          {formatRupiah(payment.amount)}
                        </td>

                        <td className="p-5 text-slate-500">
                          {new Date(payment.created_at).toLocaleDateString(
                            "id-ID",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </td>

                        <td className="p-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(payment.status)}`}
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
          </section>

          <p className="mt-8 text-center text-xs text-slate-400">
            © 2026 Yayasan Bina Harapan
          </p>
        </div>
      </main>
    </div>
  );
}
