# Website ...

> ...

---

## 📌 Informasi Kelompok

- **Nomor Kelompok:** Kelompok B3
- **Shift Praktikum:** Shift B

---

## 👥 Anggota Kelompok

| No  | Nama Lengkap                 | NIM       | Shift Awal   | Shift Akhir | Jobdesk / Kontribusi                                                               | Link Video Penjelasan                                                 |
| --- | ---------------------------- | --------- | ------------ | ----------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1   | Khoirul Rosyid Gunawan| H1H024036| Shift B | Shift B |  																				   |  																	   |
| 2   | Fachriel Yoga Wicaksono | H1H024042| Shift B | Shift B|   |	   |
| 3   | Chaedar Ali Amrulloh | H1H024044 | Shift B | Shift B     |  |  |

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
- **Library / Package:**
    -

### 2. Fitur Utama & Modul

#### Prototype 3D — SwitchLab (`frontend/`)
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
