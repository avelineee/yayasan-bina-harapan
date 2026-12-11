
# Sistem Manajemen SPP Yayasan Bina Harapan

## 1. Deskripsi Proyek

Sistem Manajemen SPP Yayasan Bina Harapan merupakan aplikasi berbasis web yang dirancang untuk membantu bendahara yayasan dalam mengelola pembayaran SPP siswa.

Sistem ini dibuat untuk mendukung pengelolaan sekitar 800 siswa, mulai dari pengelolaan data siswa, pembuatan tagihan SPP, pencatatan transaksi pembayaran, hingga pemantauan status pembayaran.

Sistem juga menyediakan mekanisme penerimaan callback dari payment gateway untuk memperbarui status pembayaran secara otomatis. Mekanisme tersebut dirancang agar dapat menangani callback yang diterima lebih dari satu kali serta mencegah perubahan status pembayaran yang tidak semestinya.

## 2. Tujuan Pengembangan

- Mempermudah bendahara dalam mengelola data siswa dan tagihan SPP.
- Membantu memantau pembayaran siswa melalui dashboard.
- Mengurangi kesalahan pencatatan status pembayaran.
- Menjaga konsistensi data ketika menerima callback pembayaran.
- Menyediakan fitur pencarian dan penyaringan transaksi pembayaran.

## 3. Teknologi yang Digunakan dan Alasannya

| Teknologi | Alasan Pemilihan |
|---|---|
| Next.js | Digunakan untuk membangun antarmuka aplikasi yang terstruktur, mendukung routing halaman, dan memudahkan pengembangan frontend berbasis React. |
| React | Digunakan untuk membangun antarmuka menggunakan komponen yang dapat digunakan kembali sehingga pengembangan halaman lebih terorganisir. |
| TypeScript | Membantu mengurangi kesalahan penulisan kode dengan sistem tipe data yang lebih jelas. |
| Laravel 12 | Digunakan sebagai backend karena menyediakan struktur pengembangan yang terorganisir, validasi, autentikasi, ORM, serta dukungan transaksi database. |
| PHP 8.3 | Menjadi bahasa pemrograman untuk menjalankan backend Laravel. |
| MySQL | Dipilih karena data siswa, tagihan, pembayaran, dan callback memiliki hubungan relasional yang membutuhkan konsistensi data. |
| Laravel Sanctum | Digunakan untuk autentikasi berbasis token pada komunikasi frontend dan backend. |
| Postman | Digunakan untuk menguji endpoint API, autentikasi, dan simulasi callback pembayaran. |

### Alasan Memilih MySQL

Saya memilih MySQL karena sistem ini memiliki beberapa data yang saling berhubungan, seperti siswa, tagihan SPP, pembayaran, dan riwayat callback pembayaran.

MySQL mendukung relasi antartabel melalui primary key dan foreign key sehingga hubungan data dapat dikelola dengan lebih terstruktur. Selain itu, MySQL mendukung transaksi database dan mekanisme penguncian baris yang digunakan untuk membantu menjaga konsistensi ketika beberapa proses pembayaran berlangsung secara bersamaan.

MySQL juga mudah digunakan dalam lingkungan pengembangan Laravel dan dapat dijalankan secara lokal menggunakan Laragon.

### Alasan Memilih Laravel untuk Backend

Laravel dipilih karena menyediakan fitur yang mendukung kebutuhan sistem, seperti Eloquent ORM untuk pengelolaan relasi data, middleware untuk membatasi akses berdasarkan autentikasi dan role, validasi request, serta database transaction untuk menjaga konsistensi perubahan data.

Laravel juga menyediakan mekanisme `lockForUpdate()` yang digunakan ketika memproses callback pembayaran agar transaksi yang sama tidak diproses secara bersamaan tanpa pengendalian.

### Alasan Memilih Next.js untuk Frontend

Next.js dipilih karena memudahkan pembuatan halaman aplikasi dengan sistem routing yang terstruktur. Dengan React dan TypeScript, komponen antarmuka dapat dibuat secara terpisah dan digunakan kembali sehingga pengembangan dashboard, data siswa, tagihan, dan pembayaran menjadi lebih mudah dikelola.

## 4. Fitur Sistem

### Dashboard
- Menampilkan ringkasan data pembayaran.
- Menampilkan informasi tagihan dan pembayaran.
- Menampilkan transaksi pembayaran terbaru.

### Data Siswa
- Menampilkan daftar siswa.
- Melakukan pencarian data siswa.
- Mengelola informasi siswa.

### Tagihan SPP
- Menampilkan daftar tagihan.
- Membuat tagihan SPP.
- Menampilkan status pembayaran tagihan.

### Pembayaran
- Menampilkan daftar transaksi pembayaran.
- Menyaring pembayaran berdasarkan status, bulan, dan tahun.
- Mencari transaksi berdasarkan informasi siswa atau ID transaksi.

### Callback Payment Gateway
- Menerima callback dari payment gateway.
- Memvalidasi tanda tangan menggunakan HMAC SHA-256.
- Mencatat event callback dengan ID event unik.
- Menggunakan transaksi database untuk memperbarui status pembayaran dan tagihan.
- Mencegah pemrosesan ulang event dengan ID yang sama.
- Melindungi pembayaran yang sudah berhasil agar tidak berubah menjadi gagal akibat callback yang datang kemudian.

## 5. Penanganan Callback Pembayaran

Salah satu fokus utama pengembangan sistem ini adalah menjaga keakuratan status pembayaran ketika callback diterima lebih dari satu kali atau datang dalam urutan yang tidak sesuai.

Mekanisme yang diterapkan:

1. Sistem menerima callback dari payment gateway.
2. Sistem memverifikasi tanda tangan HMAC SHA-256 menggunakan secret yang telah dikonfigurasi.
3. Sistem memeriksa data callback dan mencocokkan ID transaksi serta nominal pembayaran.
4. Sistem mengunci data pembayaran selama proses pembaruan menggunakan `lockForUpdate()`.
5. Sistem mencatat ID event callback yang diterima.
6. Sistem memeriksa status pembayaran sebelum melakukan perubahan.
7. Perubahan status pembayaran dan tagihan dilakukan dalam satu transaksi database.

ID event memiliki batasan unik di database sehingga event yang sama tidak dapat diproses berulang kali.

Pembayaran yang sudah berstatus `PAID` tidak boleh diturunkan kembali menjadi `FAILED`, `EXPIRED`, atau `PENDING`.

Untuk callback dengan status akhir yang saling bertentangan, sistem menerapkan aturan transisi status. Namun, untuk memastikan urutan kejadian yang benar-benar akurat, integrasi gateway sebenarnya perlu menyediakan informasi urutan event atau timestamp yang dapat dipercaya.

**Catatan:** Integrasi payment gateway pada proyek ini masih berupa simulasi menggunakan Postman. Sistem belum terhubung dengan penyedia payment gateway sebenarnya.

## 6. Pertimbangan dan Trade-off

Dalam pengembangan sistem ini, saya memilih menggunakan Next.js sebagai frontend terpisah dan Laravel sebagai backend yang menyediakan REST API. Pemisahan ini membuat tanggung jawab frontend dan backend lebih jelas serta memungkinkan keduanya dikembangkan secara independen. Namun, pendekatan tersebut membutuhkan konfigurasi komunikasi API, autentikasi token, dan pengelolaan environment variable secara terpisah.

MySQL dipilih untuk menjaga hubungan dan konsistensi data relasional. Penggunaan transaksi database dan row locking membantu menangani perubahan data pembayaran secara lebih aman. Sebagai konsekuensinya, proses callback membutuhkan pengelolaan transaksi dan penguncian data yang lebih cermat agar tidak menimbulkan konflik ketika terdapat banyak permintaan bersamaan.

Untuk kebutuhan tugas ini, callback payment gateway disimulasikan menggunakan Postman. Pendekatan ini mempermudah pengujian alur pembayaran tanpa membutuhkan akun penyedia layanan pembayaran, tetapi belum mencakup proses integrasi, autentikasi, dan pengujian langsung dengan payment gateway sebenarnya.

## 7. Asumsi Sistem

1. Sistem digunakan oleh bendahara Yayasan Bina Harapan.
2. Jumlah siswa yang dikelola sekitar 800 siswa.
3. Setiap tagihan SPP terhubung dengan satu siswa.
4. Setiap transaksi pembayaran terhubung dengan satu tagihan.
5. Pembayaran dapat menerima callback lebih dari satu kali.
6. Callback dapat diterima dalam urutan yang tidak sesuai.
7. ID event callback harus unik untuk mencegah pemrosesan ganda.
8. Callback hanya dapat diproses apabila tanda tangan HMAC valid.
9. Status pembayaran `PAID` tidak boleh berubah menjadi status yang lebih rendah akibat callback berikutnya.
10. Pengujian payment gateway dilakukan melalui simulasi menggunakan Postman.

## 8. Struktur Proyek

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
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## 9. Persyaratan Menjalankan Proyek

Pastikan perangkat telah memiliki:

- PHP 8.3 atau lebih baru.
- Composer.
- Node.js dan npm.
- MySQL.
- Git.

## 10. Cara Instalasi dan Menjalankan

### A. Clone Repository

```bash
git clone <URL_REPOSITORY_GITHUB>
cd yayasan-bina-harapan
```

### B. Menjalankan Backend

Masuk ke folder backend:

```bash
cd backend
composer install
```

Salin `.env.example` menjadi `.env`, lalu sesuaikan konfigurasi database dan secret payment gateway.

Buat application key:

```bash
php artisan key:generate
```

Jalankan migrasi database:

```bash
php artisan migrate --seed
```

Jalankan server Laravel:

```bash
php artisan serve
```

Backend dapat diakses melalui:

`http://127.0.0.1:8000`

### C. Menjalankan Frontend

Buka terminal baru dan masuk ke folder frontend:

```bash
cd frontend
npm install
```

Salin `.env.example` menjadi `.env.local`, kemudian atur alamat API:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

Jalankan frontend:

```bash
npm run dev
```

Frontend dapat diakses melalui:

`http://localhost:3000`

## 11. Konfigurasi Environment

Konfigurasi sensitif seperti kredensial database, application key, dan secret payment gateway disimpan dalam file `.env` dan tidak disertakan dalam repository.

File `.env.example` disediakan sebagai contoh konfigurasi agar pengembang lain dapat menyiapkan lingkungan lokal masing-masing.

## 12. Pengujian

Pengujian dilakukan menggunakan Postman untuk memeriksa:

- Login dan autentikasi.
- Pengelolaan data siswa.
- Pembuatan dan pengambilan tagihan.
- Pengambilan serta penyaringan data pembayaran.
- Penerimaan callback pembayaran.
- Validasi tanda tangan HMAC.
- Pembaruan status pembayaran dan tagihan.

## 13. Pengembangan Selanjutnya

Beberapa pengembangan yang dapat dilakukan:

- Integrasi dengan payment gateway sebenarnya.
- Pengujian beban untuk mendekati kebutuhan 800 siswa.
- Penambahan pencatatan dan pemantauan callback yang lebih lengkap.
- Pengembangan laporan pembayaran yang lebih mendalam.

## 14. Penutup

Sistem ini dikembangkan untuk membantu pengelolaan pembayaran SPP Yayasan Bina Harapan dengan memperhatikan keteraturan data, kemudahan penggunaan, dan konsistensi transaksi pembayaran. Fokus utama pengembangan adalah membangun alur pengelolaan pembayaran serta mekanisme callback yang dapat menangani event berulang dan perubahan status secara lebih terkendali.
=======
# yayasan-bina-harapan
