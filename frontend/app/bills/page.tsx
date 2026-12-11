
"use client";

import { useEffect, useState } from "react";
import { Receipt, RefreshCw, Plus, CalendarDays } from "lucide-react";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";

const API = process.env.NEXT_PUBLIC_API_URL;

type Bill = {
  id: number;
  month: number;
  year: number;
  amount: string | number;
  status: string;
  student?: {
    name: string;
    nis: string;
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

export default function BillsPage() {
  const router = useRouter();

  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [month, setMonth] = useState("12");
  const [year, setYear] = useState("2026");
  const [amount, setAmount] = useState("250000");
  const [generating, setGenerating] = useState(false);

  async function loadBills() {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/bills`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil data tagihan.");
      }

      setBills(result.data?.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  async function generateBills(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setGenerating(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/bills/generate`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          month: Number(month),
          year: Number(year),
          amount: Number(amount),
        }),
      });

      const result = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(result.message || "Gagal membuat tagihan.");
      }

      setMessage(result.message || "Tagihan berhasil diproses.");
      await loadBills();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setGenerating(false);
    }
  }

  useEffect(() => {
    loadBills();
  }, []);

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
                Tagihan SPP
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Kelola tagihan pembayaran SPP siswa.
              </p>
            </div>

            <button
              onClick={loadBills}
              className="rounded-xl border bg-white p-3 text-slate-600 hover:bg-slate-50"
              title="Refresh data"
            >
              <RefreshCw size={19} />
            </button>
          </header>

          {/* NOTIFICATION */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              {message}
            </div>
          )}

          {/* GENERATE BILL */}
          <section className="mb-8 rounded-2xl border bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Plus size={21} />
              </div>
              <div>
                <h2 className="font-bold">Generate Tagihan SPP</h2>
                <p className="text-sm text-slate-500">
                  Buat tagihan untuk seluruh siswa.
                </p>
              </div>
            </div>

            <form onSubmit={generateBills}>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Bulan
                  </label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {monthName(i + 1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Tahun
                  </label>
                  <input
                    type="number"
                    min="2020"
                    max="2100"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    required
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Nominal SPP
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={generating}
                className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                <Plus size={17} />
                {generating ? "Memproses..." : "Generate Tagihan"}
              </button>
            </form>
          </section>

          {/* BILL TABLE */}
          <section className="rounded-2xl border bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b p-6">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Receipt size={21} />
              </div>
              <div>
                <h2 className="font-bold">Daftar Tagihan</h2>
                <p className="text-xs text-slate-500">
                  {bills.length} tagihan ditampilkan di halaman ini
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-5">Siswa</th>
                    <th className="p-5">Periode</th>
                    <th className="p-5">Nominal</th>
                    <th className="p-5">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-400">
                        Memuat tagihan...
                      </td>
                    </tr>
                  ) : bills.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-400">
                        Belum ada tagihan.
                      </td>
                    </tr>
                  ) : (
                    bills.map((bill) => (
                      <tr
                        key={bill.id}
                        className="border-t hover:bg-slate-50"
                      >
                        <td className="p-5 font-semibold">
                          {bill.student?.name ?? "-"}
                          <p className="mt-1 text-xs font-normal text-slate-400">
                            NIS: {bill.student?.nis ?? "-"}
                          </p>
                        </td>

                        <td className="p-5">
                          <div className="flex items-center gap-2">
                            <CalendarDays size={16} className="text-slate-400" />
                            {monthName(bill.month)} {bill.year}
                          </div>
                        </td>

                        <td className="p-5 font-medium">
                          {formatRupiah(bill.amount)}
                        </td>

                        <td className="p-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              bill.status === "PAID"
                                ? "bg-emerald-50 text-emerald-700"
                                : bill.status === "UNPAID"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {bill.status}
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
