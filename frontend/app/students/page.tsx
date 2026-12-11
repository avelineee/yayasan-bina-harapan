
"use client";

import { useEffect, useState } from "react";
import { Search, RefreshCw, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function StudentsPage() {
  const router = useRouter();

  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadStudents() {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/students?search=${encodeURIComponent(search)}`,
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
        throw new Error(result.message || "Gagal mengambil data siswa");
      }

      setStudents(result.data?.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">

      {/* SIDEBAR */}
      <Sidebar />

      {/* KONTEN UTAMA */}
      <main className="min-w-0 flex-1 p-5 md:p-8">
        <div className="mx-auto max-w-7xl">

          {/* HEADER */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">
                Yayasan Bina Harapan
              </p>

              <h1 className="mt-1 text-2xl font-bold text-slate-900">
                Data Siswa
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Kelola seluruh data siswa yayasan.
              </p>
            </div>

            <button
              onClick={loadStudents}
              className="rounded-xl border bg-white p-3 text-slate-600 hover:bg-slate-50"
              title="Refresh data"
            >
              <RefreshCw size={19} />
            </button>
          </header>

          {/* SEARCH */}
          <div className="mb-6 rounded-2xl border bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Users size={21} />
              </div>

              <div>
                <p className="font-semibold text-slate-800">
                  Daftar Siswa
                </p>

                <p className="text-xs text-slate-500">
                  {students.length} siswa ditampilkan di halaman ini
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadStudents();
              }}
              className="flex gap-2"
            >
              <div className="flex flex-1 items-center gap-2 rounded-xl border px-4">
                <Search size={18} className="text-slate-400" />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama atau NIS siswa..."
                  className="w-full py-3 text-sm text-slate-800 outline-none"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-blue-900 px-5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Cari
              </button>
            </form>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* TABLE */}
          <div className="overflow-x-auto rounded-2xl border bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-5">NIS</th>
                  <th className="p-5">Nama Siswa</th>
                  <th className="p-5">Kelas</th>
                  <th className="p-5">Jurusan</th>
                  <th className="p-5">Orang Tua</th>
                  <th className="p-5">Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-slate-400"
                    >
                      Memuat data...
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-slate-400"
                    >
                      Data siswa tidak ditemukan.
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr
                      key={student.id}
                      className="border-t hover:bg-slate-50"
                    >
                      <td className="p-5">{student.nis}</td>

                      <td className="p-5 font-semibold text-slate-800">
                        {student.name}
                      </td>

                      <td className="p-5">{student.class}</td>

                      <td className="p-5">{student.major}</td>

                      <td className="p-5">
                        {student.parent_name ?? "-"}
                      </td>

                      <td className="p-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            student.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {student.is_active ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-8 text-center text-xs text-slate-400">
            © 2026 Yayasan Bina Harapan
          </p>
        </div>
      </main>
    </div>
  );
}
