# Sistem Manajemen SPP Yayasan Bina Harapan

## 1. Deskripsi Proyek

Sistem Manajemen SPP Yayasan Bina Harapan merupakan aplikasi berbasis web untuk membantu bendahara mengelola data sekitar 800 siswa, tagihan SPP, dan transaksi pembayaran.

Sistem menyediakan mekanisme callback payment gateway untuk memperbarui status pembayaran serta menjaga konsistensi data ketika callback diterima berulang kali atau dalam urutan yang tidak sesuai.

## 2. Tujuan Pengembangan

- Mempermudah pengelolaan data siswa dan tagihan SPP.
- Memantau pembayaran melalui dashboard.
- Mengurangi kesalahan pencatatan status pembayaran.
- Menjaga konsistensi transaksi pembayaran.
- Menyediakan pencarian dan penyaringan transaksi.

## 3. Teknologi yang Digunakan dan Alasannya

| Teknologi | Alasan Pemilihan |
|---|---|
| Next.js | Membangun antarmuka dengan routing halaman yang terstruktur. |
| React | Membuat komponen antarmuka yang dapat digunakan kembali. |
| TypeScript | Membantu mengurangi kesalahan melalui sistem tipe data. |
| Laravel 12 | Menyediakan validasi, autentikasi, ORM, middleware, dan transaksi database. |
| PHP 8.3 | Bahasa pemrograman untuk backend Laravel. |
| MySQL | Mengelola data relasional dengan dukungan transaksi dan foreign key. |
| Laravel Sanctum | Menangani autentikasi berbasis token. |
| Postman | Menguji API dan simulasi callback pembayaran. |

### Alasan Memilih MySQL

MySQL dipilih karena sistem memiliki data yang saling berhubungan, seperti siswa, tagihan, pembayaran, dan riwayat callback. MySQL mendukung primary key, foreign key, transaksi database, dan row locking untuk membantu menjaga konsistensi data. MySQL juga mudah digunakan bersama Laravel dan dapat dijalankan secara lokal menggunakan Laragon.

### Alasan Memilih Laravel

Laravel dipilih karena menyediakan Eloquent ORM, middleware, validasi request, database transaction, dan `lockForUpdate()` untuk membantu mengelola proses pembayaran secara terstruktur.

### Alasan Memilih Next.js

Next.js dipilih karena menyediakan routing yang terstruktur dan mendukung pengembangan frontend berbasis React. Penggunaan TypeScript membantu menjaga konsistensi tipe data pada aplikasi.

## 4. Fitur Sistem

### Dashboard
- Menampilkan ringkasan pembayaran.
- Menampilkan informasi tagihan.
- Menampilkan transaksi terbaru.

### Data Siswa
- Menampilkan dan mengelola data siswa.
- Mencari siswa berdasarkan nama atau NIS.
- Menampilkan data menggunakan pagination.

### Tagihan SPP
- Menampilkan tagihan siswa.
- Membuat tagihan SPP bulanan.
- Melihat status tagihan.

### Pembayaran
- Menampilkan transaksi pembayaran.
- Filter berdasarkan status, bulan, dan tahun.
- Pencarian berdasarkan ID transaksi, nama, atau NIS siswa.

### Callback Payment Gateway
- Menerima callback pembayaran.
- Memvalidasi tanda tangan HMAC SHA-256.
- Mencatat event menggunakan ID unik.
- Mencegah pemrosesan event yang sama berulang kali.
- Memperbarui status pembayaran dan tagihan dalam transaksi database.

## 5. Penanganan Callback Pembayaran

Salah satu fokus utama sistem adalah menjaga keakuratan status pembayaran ketika callback diterima lebih dari satu kali atau datang dalam urutan yang tidak sesuai.

Mekanisme yang diterapkan:

1. Sistem menerima callback dari payment gateway.
2. Sistem memverifikasi tanda tangan HMAC SHA-256.
3. Sistem memvalidasi ID transaksi dan nominal pembayaran.
4. Sistem mengunci data pembayaran menggunakan `lockForUpdate()`.
5. Sistem mencatat ID event callback.
6. Sistem memeriksa status pembayaran sebelum melakukan perubahan.
7. Pembaruan pembayaran dan tagihan dilakukan dalam satu transaksi database.

ID event memiliki batasan unik di database untuk mencegah pemrosesan ulang event yang sama. Pembayaran yang sudah berstatus `PAID` tidak boleh diturunkan menjadi `FAILED`, `EXPIRED`, atau `PENDING`.

**Catatan:** Payment gateway pada proyek ini masih berupa simulasi menggunakan Postman, belum terhubung dengan penyedia layanan pembayaran sebenarnya. Penentuan urutan callback yang benar-benar akurat juga memerlukan timestamp atau nomor urut event dari gateway.

## 6. Pertimbangan dan Trade-off

Next.js digunakan sebagai frontend terpisah dan Laravel sebagai backend REST API agar tanggung jawab masing-masing bagian lebih jelas dan dapat dikembangkan secara independen. Konsekuensinya, diperlukan konfigurasi komunikasi API, autentikasi token, dan environment variable secara terpisah.

MySQL dipilih untuk menjaga hubungan dan konsistensi data relasional. Transaksi database dan row locking membantu mengendalikan perubahan data pembayaran, tetapi membutuhkan pengelolaan transaksi yang cermat ketika terdapat permintaan bersamaan.

Callback payment gateway disimulasikan menggunakan Postman agar alur pembayaran dapat diuji tanpa bergantung pada layanan eksternal. Trade-off-nya adalah sistem belum mencakup integrasi langsung dengan penyedia payment gateway sebenarnya.

## 7. Asumsi Sistem

1. Sistem digunakan oleh bendahara Yayasan Bina Harapan.
2. Sistem dirancang untuk mengelola sekitar 800 siswa.
3. Setiap tagihan SPP terhubung dengan satu siswa.
4. Setiap transaksi pembayaran terhubung dengan satu tagihan.
5. Callback dapat diterima lebih dari satu kali.
6. Callback dapat diterima dalam urutan yang tidak sesuai.
7. ID event harus unik.
8. Callback harus memiliki tanda tangan HMAC yang valid.
9. Status `PAID` tidak boleh diturunkan akibat callback berikutnya.
10. Payment gateway diuji melalui simulasi Postman.

## 8. Panduan Login

### Akun Pengujian

| Informasi | Keterangan |
|---|---|
| Email | `bendahara@bina-harapan.test` |
| Password | `Bendahara123!` |
| Role | `TREASURER` |

### Langkah Login

1. Jalankan backend Laravel.
2. Jalankan frontend Next.js.
3. Buka `http://localhost:3000`.
4. Masukkan email dan password akun pengujian.
5. Klik tombol **Login**.
6. Setelah berhasil, pengguna diarahkan ke halaman Dashboard.

*Catatan: Akun tersebut merupakan akun pengujian lokal, bukan akun produksi.*

## 9. Fungsi Menu Sidebar

| Menu | Fungsi |
|---|---|
| **Dashboard** | Menampilkan ringkasan pembayaran, tagihan, dan transaksi terbaru. |
| **Data Siswa** | Melihat, mencari, dan mengelola data siswa dengan pagination. |
| **Tagihan SPP** | Melihat dan membuat tagihan SPP bulanan. |
| **Pembayaran** | Melihat transaksi serta melakukan filter status, bulan, tahun, dan pencarian. |
| **Laporan** | Melihat ringkasan dan laporan pembayaran. |
| **Keluar** | Mengakhiri sesi login dan kembali ke halaman login. |

## 10. Alur Penggunaan Sistem

1. Bendahara login ke aplikasi.
2. Bendahara melihat ringkasan melalui Dashboard.
3. Bendahara mengelola data siswa.
4. Bendahara membuat tagihan SPP.
5. Orang tua melakukan pembayaran melalui payment gateway.
6. Sistem menerima callback dan memperbarui status pembayaran.
7. Bendahara memantau transaksi melalui menu Pembayaran dan Laporan.

## 11. Struktur Proyek

```text
yayasan-bina-harapan/
├── backend/
│   ├── app/
│   ├── bootstrap/
│   ├── config/
│   ├── database/
│   ├── routes/
│   ├── .env.example
│   └── artisan
├── frontend/
│   ├── app/
│   ├── public/
│   ├── .env.example
│   └── package.json
└── README.md
```

## 12. Persyaratan Menjalankan Proyek

Pastikan perangkat memiliki:

- PHP 8.3 atau lebih baru.
- Composer.
- Node.js dan npm.
- MySQL.
- Git.

## 13. Cara Instalasi dan Menjalankan

### A. Clone Repository

```bash
git clone https://github.com/avelineee/yayasan-bina-harapan.git
cd yayasan-bina-harapan
```

### B. Menjalankan Backend

```bash
cd backend
composer install
```

Salin `.env.example` menjadi `.env`, lalu sesuaikan konfigurasi database dan secret payment gateway.

Jalankan:

```bash
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Backend berjalan di `http://127.0.0.1:8000`.

### C. Menjalankan Frontend

Buka terminal baru:

```bash
cd frontend
npm install
```

Salin `.env.example` menjadi `.env.local`, lalu atur:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

Jalankan:

```bash
npm run dev
```

Frontend berjalan di `http://localhost:3000`.

## 14. Konfigurasi Environment

Konfigurasi sensitif seperti kredensial database, application key, dan secret payment gateway disimpan dalam file `.env` dan tidak disertakan dalam repository.

File `.env.example` disediakan sebagai contoh konfigurasi untuk membantu pengembang menyiapkan lingkungan lokal.

## 15. Pengujian

Pengujian dilakukan menggunakan Postman untuk memeriksa:

- Login dan autentikasi.
- Pengelolaan data siswa.
- Pembuatan dan pengambilan tagihan.
- Pengambilan serta penyaringan pembayaran.
- Penerimaan callback pembayaran.
- Validasi tanda tangan HMAC.
- Pembaruan status pembayaran dan tagihan.

Pengujian data siswa menggunakan 800 data dummy. API mendukung pagination dengan 15 data per halaman dan pencarian berdasarkan nama atau NIS.

Pengujian 800 data tersebut merupakan pengujian jumlah data, bukan pengujian 800 request secara bersamaan.

## 16. Pengembangan Selanjutnya

- Integrasi dengan payment gateway sebenarnya.
- Pengujian beban untuk mendekati kebutuhan 800 siswa.
- Pemantauan callback yang lebih lengkap.
- Pengembangan laporan pembayaran lebih mendalam.

## 17. Repository

**GitHub:** https://github.com/avelineee/yayasan-bina-harapan

## 18. Penutup

Sistem ini dikembangkan untuk membantu pengelolaan pembayaran SPP Yayasan Bina Harapan dengan memperhatikan keteraturan data, kemudahan penggunaan, dan konsistensi transaksi pembayaran. Fokus utama pengembangan adalah membangun alur pengelolaan pembayaran serta mekanisme callback yang dapat menangani event berulang dan perubahan status secara lebih terkendali.
