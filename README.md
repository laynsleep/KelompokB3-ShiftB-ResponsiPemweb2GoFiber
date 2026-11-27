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
| 1   |  						     |  		 |       		|      		  |  																				   |  																	   |
| 2   |     						 |  		 |       		|      		  |  																				   |																	   |
| 3   | Chaedar Ali Amrulloh | H1H024044 | Shift B | Shift B     |  |  |

---

## 📖 Deskripsi Aplikasi

...

---

## ⚙️ Penjelasan Teknis

### 1. Teknologi (Tech Stack)

- **Backend:** Go Fiber
- **Frontend:**
    -
- **Database:** MySQL
- **Library / Package:**
    -

### 2. Fitur Utama & Modul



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