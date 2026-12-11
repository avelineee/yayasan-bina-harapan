
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Wallet, Mail, LockKeyhole, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;

      if (!apiUrl) {
        throw new Error("URL API belum dikonfigurasi.");
      }

      const response = await fetch(`${apiUrl}/login`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const contentType = response.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        throw new Error(
          "Server tidak mengirim JSON. Periksa alamat API dan server Laravel."
        );
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Email atau password salah.");
      }

      const user =
        result.data?.user || result.user || result.data;

      const token =
        result.data?.token || result.token;

      if (!token) {
        throw new Error("Token login tidak ditemukan.");
      }

      if (user?.role !== "TREASURER") {
        throw new Error("Akun ini bukan akun bendahara.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      router.push("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat login."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60 sm:p-10">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-900 text-white shadow-lg shadow-blue-900/20">
            <Wallet size={32} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Bina Harapan
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Sistem Manajemen Pembayaran SPP
          </p>
        </div>

        <div className="mb-7">
          <h2 className="text-lg font-semibold text-slate-800">
            Selamat Datang!
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Silakan masuk menggunakan akun bendahara.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email Bendahara
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 transition focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-100">
              <Mail size={19} className="shrink-0 text-slate-400" />

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email"
                className="w-full py-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 transition focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-100">
              <LockKeyhole size={19} className="shrink-0 text-slate-400" />

              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full py-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-900 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Sedang masuk..." : "Masuk"}
          </button>
        </form>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center">
          <p className="text-xs text-slate-400">
            © 2026 Yayasan Bina Harapan
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Sistem Informasi Pembayaran SPP
          </p>
        </div>
      </div>
    </main>
  );
}
