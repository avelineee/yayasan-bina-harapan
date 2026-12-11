
"use client";

import { useEffect, useState } from "react";
import { FileText, RefreshCw, Download, Wallet } from "lucide-react";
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

const rupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const monthName = (month: number) =>
  new Intl.DateTimeFormat("id-ID", { month: "long" }).format(
    new Date(2026, month - 1, 1)
  );

export default function ReportsPage() {
  const router = useRouter();

  const [bills, setBills] = useState<Bill[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("2026");

  async function loadReports() {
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

      const [billResponse, paymentResponse] = await Promise.all([
        fetch(`${API}/bills`, { headers }),
        fetch(`${API}/payments`, { headers }),
      ]);

      if (
        billResponse.status === 401 ||
        paymentResponse.status === 401
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      if (!billResponse.ok || !paymentResponse.ok) {
        throw new Error("Gagal mengambil data laporan dari server.");
      }

      const billResult = await billResponse.json();
      const paymentResult = await paymentResponse.json();

      setBills(billResult.data?.data ?? []);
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
    loadReports();
  }, []);

  const filteredBills = bills.filter((bill) => {
    return (
      (!month || bill.month === Number(month)) &&
      (!year || bill.year === Number(year))
    );
  });

  const filteredPayments = payments.filter((payment) => {
    return (
      (!month || payment.bill?.month === Number(month)) &&
      (!year || payment.bill?.year === Number(year))
    );
  });

  const paidBills = filteredBills.filter(
    (bill) => bill.status === "PAID"
  );

  const unpaidBills = filteredBills.filter(
    (bill) => bill.status === "UNPAID"
  );

  const revenue = filteredPayments
    .filter((payment) => payment.status === "PAID")
    .reduce((total, payment) => total + Number(payment.amount), 0);

  function exportCSV() {
    const rows = [
      ["ID Transaksi", "Nama Siswa", "NIS", "Periode", "Nominal", "Status"],
      ...filteredPayments.map((payment) => [
        payment.transaction_id,
        payment.bill?.student?.name ?? "-",
        payment.bill?.student?.nis ?? "-",
        payment.bill
          ? `${monthName(payment.bill.month)} ${payment.bill.year}`
          : "-",
        String(payment.amount),
        payment.status,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `laporan-pembayaran-${year}${month ? "-" + month : ""}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-5 md:p-8">
        <div className="mx-auto max-w-7xl">

          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">
                Yayasan Bina Harapan
              </p>
              <h1 className="mt-1 text-2xl font-bold">Laporan</h1>
              <p className="mt-1 text-sm text-slate-500">
                Ringkasan tagihan dan transaksi pembayaran SPP.
              </p>
            </div>

            <button
              onClick={loadReports}
              className="rounded-xl border bg-white p-3 text-slate-600 hover:bg-slate-50"
              title="Refresh laporan"
            >
              <RefreshCw size={19} />
            </button>
          </header>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <section className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-bold">Filter Laporan</h2>

            <div className="flex flex-wrap gap-3">
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="rounded-xl border bg-white px-4 py-3 text-sm"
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
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Tahun"
                className="w-32 rounded-xl border px-4 py-3 text-sm"
              />

              <button
                onClick={exportCSV}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                <Download size={17} />
                Export CSV
              </button>
            </div>
          </section>

          <section className="mb-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Total Tagihan",
                value: filteredBills.length,
              },
              {
                title: "Tagihan Lunas",
                value: paidBills.length,
              },
              {
                title: "Belum Lunas",
                value: unpaidBills.length,
              },
              {
                title: "Total Pemasukan",
                value: rupiah(revenue),
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border bg-white p-5 shadow-sm"
              >
                <p className="text-sm text-slate-500">{item.title}</p>
                <h3 className="mt-4 text-xl font-bold">
                  {loading ? "..." : item.value}
                </h3>
              </div>
            ))}
          </section>

          <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b p-6">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <FileText size={21} />
              </div>
              <div>
                <h2 className="font-bold">Rincian Transaksi</h2>
                <p className="text-xs text-slate-500">
                  Data transaksi dari Laravel Backend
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
                        Memuat laporan...
                      </td>
                    </tr>
                  ) : filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-400">
                        Tidak ada transaksi untuk periode ini.
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map((payment) => (
                      <tr key={payment.id} className="border-t">
                        <td className="p-5 font-medium">
                          {payment.bill?.student?.name ?? "-"}
                          <p className="mt-1 text-xs text-slate-400">
                            {payment.transaction_id}
                          </p>
                        </td>

                        <td className="p-5">
                          {payment.bill
                            ? `${monthName(payment.bill.month)} ${payment.bill.year}`
                            : "-"}
                        </td>

                        <td className="p-5">
                          {rupiah(Number(payment.amount))}
                        </td>

                        <td className="p-5">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            payment.status === "PAID"
                              ? "bg-emerald-50 text-emerald-700"
                              : payment.status === "PENDING"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-700"
                          }`}>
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
