# Website Labswitch

---

## 📌 Informasi Kelompok

- **Nomor Kelompok:** Kelompok B3
- **Shift Praktikum:** Shift B

---

## 👥 Anggota Kelompok

| No  | Nama Lengkap            | NIM       | Shift Awal | Shift Akhir | Jobdesk / Kontribusi | Link Video Penjelasan |
| --- | ----------------------- | --------- | ---------- | ----------- | -------------------- | --------------------- |
| 1   | Khoirul Rosyid Gunawan  | H1H024036 | Shift B    | Shift B     | Autentikasi (register, login, profil, logout), JWT + bcrypt, middleware auth & role (`customer`/`admin`, 403), CRUD `categories` (`/api/auth/*`, `/api/categories`, halaman login/register & admin categories) |            |
| 2   | Fachriel Yoga Wicaksono | H1H024042 | Shift B    | Shift B     | CRUD `products`, relasi `Preload("Category")`, paginasi (`page`, `per_page`) + search & filter category/type (`/api/products`, halaman katalog & admin products) |  |
| 3   | Chaedar Ali Amrulloh    | H1H024044 | Shift B    | Shift B     | CRUD `orders` (transaction, hitung `total_price` di server, cek stok & status), kesiapan deploy backend (`/api/orders`, `/api/status`, halaman orders & checkout) |  |

---

## 📖 Deskripsi Aplikasi

aplikasi yang kami buat digunakan untuk mereka yang punya hobi dalam permodifan keyboard atau enthusiast keyboard, banyak toko menawarkan keycaps costum, layout bermacam macam, sedangkan sedikit yang membahas bagaimana switch bisa di costum, di celah ini lah alasan kami membuat switchLab yang dapat jadi saran mereka(enthusiast keyboard), memastikan sendiri komponennya tidak kurang dan lebih, memastikan suara dari costuman yang dipilih. aplikasi kami menawarkan hal yang biasanya cuman di lihat dalam teks spesifikasi toko penjual swicth menjadi hal yang bahkan dapat dirasakan personal

---

## ⚙️ Penjelasan Teknis

### 1. Teknologi (Tech Stack)

- **Backend:** Go Fiber
- **Frontend:**
  - Prototype 3D: React 19 + Vite 7 + React Three Fiber / drei (arsitektur Atomic Design)
- **Database:** MySQL
- ## **Library / Package:**

### 2. Fitur Utama & Modul

#### Marketplace & Prototype 3D — SwitchLab
- **Autentikasi & Otorisasi JWT:** Register (`customer`), login, profil (`/api/auth/me`), logout, hash password `bcrypt`, middleware JWT & role (`admin` / `customer`).
- **Manajemen Katalog (`categories` & `products`):** CRUD kategori & produk switch lengkap dengan relasi `Preload("Category")`, paginasi, search, serta filter kategori dan tipe switch (`Linear`, `Tactile`, `Clicky`).
- **Transaksi Pemesanan (`orders`):** Pembuatan order dalam transaksi database (`SELECT ... FOR UPDATE`), perhitungan `total_price` di server, pengurangan/pengembalian stok otomatis, serta kontrol status order (`pending`, `paid`, `cancelled`).
- **Prototype 3D (`frontend/`):** Model switch prosedural (top/bottom housing, stem, spring, contact pins, LED slot) tanpa aset 3D eksternal dengan interaksi rotate, zoom, klik komponen untuk highlight, exploded view, auto-rotate, ghost keycap, dan simulasi penekanan switch.

- Model switch prosedural (top/bottom housing, stem, spring, contact pins, LED slot) tanpa aset 3D eksternal.
- Interaksi: rotate, zoom, klik komponen untuk highlight, exploded view, auto-rotate, ghost keycap, simulasi penekanan switch.
- Tiga profil: Linear, Tactile, Clicky — masing-masing dengan warna stem dan spesifikasi berbeda.
- Menjalankan: `cd frontend && npm install && npm run dev` lalu buka `http://localhost:5173`.

### 3. Skema Data Singkat

- `users` (1 : N) `aspirations`
- `users` (1 : N) `comments`
- `aspirations` (1 : N) `comments`
- `users` (M : N) `upvotes`
- `categories` (M : N) `aspirations`
- `aspirations` (M : N) `upvotes`

---

## 🚀 Panduan Instalasi Lokal

```bash
# Clone repository
git clone https://github.com/laynsleep/KelompokB3-ShiftB-ResponsiPemweb2GoFiber
cd KelompokB3-ShiftB-ResponsiPemweb2GoFiber

# Install dependensi Go
go mod download

# Konfigurasi Environment
cp .env.example .env

# Konfigurasi database di file .env, lalu migrasi & seed
php artisan migrate --seed

# Jalankan development server
go run .
npm run dev
```
