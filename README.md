# Switchlab

> Personalize how you type

---

## 📌 Informasi Kelompok

- **Nomor Kelompok:** Kelompok B3
- **Shift Praktikum:** Shift B

---

## 👥 Anggota Kelompok

| No  | Nama Lengkap            | NIM       | Shift Awal | Shift Akhir | Jobdesk / Kontribusi | Link Video Penjelasan |
| --- | ----------------------- | --------- | ---------- | ----------- | -------------------- | --------------------- |
| 1   | Khoirul Rosyid Gunawan  | H1H024036 | Shift B    | Shift B     | Autentikasi (register, login, profil, logout), JWT + bcrypt, middleware auth & role (`customer`/`admin`, 403), CRUD `categories` (`/api/auth/*`, `/api/categories`, halaman login/register & admin categories) |    https://youtu.be/zt-rHSTXZdg        |
| 2   | Fachriel Yoga Wicaksono | H1H024042 | Shift B    | Shift B     | CRUD `products`, relasi `Preload("Category")`, paginasi (`page`, `per_page`) + search & filter category/type (`/api/products`, halaman katalog & admin products) | [Hi yutub](https://youtu.be/foDyUBJ44bM) |
| 3   | Chaedar Ali Amrulloh    | H1H024044 | Shift B    | Shift B     | CRUD `orders` (transaction, hitung `total_price` di server, cek stok & status), kesiapan deploy backend (`/api/orders`, `/api/status`, halaman orders & checkout) | [Youtube](https://youtu.be/8k3x94uEPis) |

---

## 📖 Deskripsi Aplikasi

aplikasi yang kami buat digunakan untuk mereka yang punya hobi dalam permodifan keyboard atau enthusiast keyboard, banyak toko menawarkan keycaps costum, layout bermacam macam, sedangkan sedikit yang membahas bagaimana switch bisa di costum, di celah ini lah alasan kami membuat switchLab yang dapat jadi saran mereka(enthusiast keyboard), memastikan sendiri komponennya tidak kurang dan lebih, memastikan suara dari costuman yang dipilih. aplikasi kami menawarkan hal yang biasanya cuman di lihat dalam teks spesifikasi toko penjual swicth menjadi hal yang bahkan dapat dirasakan personal

---

## 🔑 Web Deploy

Web: [bb3.athafa.cloud](bb3.athafa.cloud)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@switchlab.test` | `admin123` |
| Customer | `customer@switchlab.test` | `customer123` |

---

## ⚙️ Penjelasan Teknis

### 1. Teknologi (Tech Stack)

- **Backend:** Go Fiber v3
- **Frontend:** React 19 + Vite 7 + React Three Fiber / drei
- **Database:** MySQL / MariaDB
- **Library / Package:** GORM + driver MySQL, `validator/v10`, `golang-jwt/jwt/v5`, `golang.org/x/crypto/bcrypt`, `godotenv`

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

- `users` — `id`, `name`, `email` (unik), `password` (hash bcrypt), `role` (`admin` / `customer`), `created_at`, `updated_at`
- `categories` — `id`, `name` (`Linear` / `Tactile` / `Clicky`), `description`, `created_at`, `updated_at`
- `products` — `id`, `code` (unik), `name`, `type`, `force` (gf), `actuation` & `travel` (mm), `sound`, `price`, `stock`, `description`, `image_url`, `category_id`, `created_at`, `updated_at`
- `orders` — `id`, `user_id`, `product_id`, `buyer_name`, `quantity`, `total_price`, `status` (`pending` / `paid` / `cancelled`), `created_at`, `updated_at`

Relasi:

- `users` (1 : N) `orders` — `orders.user_id`
- `categories` (1 : N) `products` — `products.category_id`
- `products` (1 : N) `orders` — `orders.product_id`
- `product.type` diturunkan dari `categories.name`, bukan input terpisah
- `Preload("Category")` pada produk; `Preload("User")` dan `Preload("Product")` pada order

---

## 🚀 Panduan Instalasi Lokal

```bash
# Clone repository
git clone https://github.com/laynsleep/KelompokB3-ShiftB-ResponsiPemweb2GoFiber
cd KelompokB3-ShiftB-ResponsiPemweb2GoFiber

# Pastikan MySQL/MariaDB berjalan, lalu buat database switchlab
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS switchlab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Salin template environment untuk backend dan frontend
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit backend/.env: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME=switchlab,
# JWT_SECRET (minimal 32 karakter), CORS_ORIGIN=http://localhost:5173
# Edit frontend/.env: VITE_API_URL=http://localhost:3000

# Install dependensi backend dan jalankan API
# AutoMigrate + seeder user & katalog berjalan otomatis saat start
cd backend
go mod download
go run ./cmd/api

# Di terminal terpisah, dari root repository, jalankan frontend
cd frontend
npm install
npm run dev
```

---

## 📡 Dokumentasi API

**Format respons**

Sukses:

```json
{
  "success": true,
  "message": "Daftar produk",
  "data": [],
  "meta": {}
}
```

Gagal:

```json
{
  "success": false,
  "message": "Validasi gagal",
  "errors": [{ "field": "name", "tag": "required", "message": "Name wajib diisi" }]
}
```

### Daftar Endpoint

| No | Method | Endpoint | Auth | Role / Akses | Deskripsi |
| --- | ------ | -------- | ---- | ------------ | --------- |
| 1 | `GET` | `/api/status` | Tidak | Publik | Health check API |
| 2 | `POST` | `/api/auth/register` | Tidak | Publik | Registrasi akun; role selalu `customer` |
| 3 | `POST` | `/api/auth/login` | Tidak | Publik | Login; mengembalikan JWT + profil user |
| 4 | `GET` | `/api/auth/me` | Ya | `admin`, `customer` | Profil user yang sedang login |
| 5 | `POST` | `/api/auth/logout` | Ya | `admin`, `customer` | Logout; token dihapus di sisi client |
| 6 | `GET` | `/api/categories` | Tidak | Publik | Daftar seluruh kategori |
| 7 | `GET` | `/api/categories/:id` | Tidak | Publik | Detail kategori |
| 8 | `POST` | `/api/categories` | Ya | `admin` | Buat kategori baru |
| 9 | `PATCH` | `/api/categories/:id` | Ya | `admin` | Perbarui kategori |
| 10 | `DELETE` | `/api/categories/:id` | Ya | `admin` | Hapus kategori |
| 11 | `GET` | `/api/products` | Tidak | Publik | Daftar produk + paginasi, search, filter kategori |
| 12 | `GET` | `/api/products/:id` | Tidak | Publik | Detail produk beserta kategori |
| 13 | `POST` | `/api/products` | Ya | `admin`, `customer` | Buat produk baru |
| 14 | `PATCH` | `/api/products/:id` | Ya | `admin` | Perbarui produk |
| 15 | `DELETE` | `/api/products/:id` | Ya | `admin` | Hapus produk |
| 16 | `GET` | `/api/orders` | Ya | `admin` semua order; `customer` order sendiri | Daftar order beserta user & produk |
| 17 | `GET` | `/api/orders/:id` | Ya | `admin` semua order; `customer` order sendiri | Detail order |
| 18 | `POST` | `/api/orders` | Ya | `admin`, `customer` | Buat order; stok dikurangi dalam transaksi |
| 19 | `PATCH` | `/api/orders/:id` | Ya | `admin` semua status; `customer` hanya `cancelled` saat `pending` | Perbarui status order |
| 20 | `DELETE` | `/api/orders/:id` | Ya | `admin` | Hapus order; stok dikembalikan |
