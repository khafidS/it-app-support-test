# API Manajemen Karyawan

Ini adalah REST API untuk mengelola data karyawan menggunakan Node.js, Express.js, dan MySQL.

## Fitur

- Operasi CRUD untuk karyawan
- Endpoint API RESTful
- Integrasi database MySQL
- Validasi input
- Penanganan error
- Sistem logging komprehensif
- Ekspor log dalam berbagai format (JSON, CSV, TEXT)

## Endpoint API

### Karyawan

- `GET /employees` - Mendapatkan semua karyawan
- `GET /employees/:id` - Mendapatkan karyawan berdasarkan ID
- `POST /employees` - Membuat karyawan baru
- `PUT /employees/:id` - Memperbarui karyawan berdasarkan ID
- `DELETE /employees/:id` - Menghapus karyawan berdasarkan ID

### Logs

- `GET /logs` - Mendapatkan log terbaru
- `GET /logs/files` - Mendapatkan daftar file log yang tersedia
- `GET /logs/export?format=json` - Ekspor log dalam format JSON
- `GET /logs/export?format=csv` - Ekspor log dalam format CSV
- `GET /logs/export?format=text` - Ekspor log dalam format teks
- `GET /logs/date/:date` - Mendapatkan log untuk tanggal tertentu (format: YYYY-MM-DD)
- `POST /logs/clear` - Membersihkan log di memori

## Prasyarat

- Node.js (v14 atau lebih tinggi)
- Database MySQL

## Petunjuk Instalasi

1. **Klon repositori**
   ```bash
   git clone <your-repo-url>
   cd express-employee-api
   ```

2. **Instal dependensi**
   ```bash
   npm install
   ```

3. **Siapkan database MySQL**
   - Instal MySQL jika belum memiliki
   - Buat database dengan nama `employee_db`
   - Perbarui konfigurasi database di file `.env` jika diperlukan

4. **Konfigurasi database**
   - Buat file `.env` di direktori utama
   - Tambahkan variabel lingkungan berikut:
     ```
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=kata_sandi_anda
     DB_NAME=employee_db
     DB_PORT=3306
     PORT=3000
     ```

5. **Buat tabel database**
   - Eksekusi SQL di `config/schema.sql` untuk membuat tabel karyawan
   - Atau jalankan perintah SQL ini di klien MySQL:
     ```sql
     CREATE TABLE employees (
       id INT AUTO_INCREMENT PRIMARY KEY,
       name VARCHAR(255) NOT NULL,
       email VARCHAR(255) UNIQUE NOT NULL,
       position VARCHAR(100),
       salary DECIMAL(10, 2),
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
     );
     ```

6. **Jalankan server**
   - Untuk pengembangan (dengan restart otomatis saat perubahan):
     ```bash
     npm run dev
     ```
   - Untuk produksi:
     ```bash
     npm start
     ```

7. **Akses API**
   - Server akan berjalan di `http://localhost:3000`
   - Endpoint API akan tersedia di `/employees`
   - Endpoint logging akan tersedia di `/logs`

## Pengujian API

Anda dapat menguji endpoint API menggunakan alat seperti Postman, curl, atau klien HTTP lainnya.

### Contoh permintaan:

**Mendapatkan semua karyawan:**
```bash
curl http://localhost:3000/employees
```

**Mendapatkan karyawan berdasarkan ID:**
```bash
curl http://localhost:3000/employees/1
```

**Mendapatkan log terbaru:**
```bash
curl http://localhost:3000/logs
```

**Mendapatkan log untuk tanggal tertentu:**
```bash
curl http://localhost:3000/logs/date/2025-09-26
```

**Ekspor log dalam format JSON:**
```bash
curl http://localhost:3000/logs/export?format=json
```

**Ekspor log dalam format CSV:**
```bash
curl http://localhost:3000/logs/export?format=csv
```

**Ekspor log dalam format teks:**
```bash
curl http://localhost:3000/logs/export?format=text
```

**Membuat karyawan baru:**
```bash
curl -X POST http://localhost:3000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","position":"Developer","salary":75000}'
```

**Memperbarui karyawan:**
```bash
curl -X PUT http://localhost:3000/employees/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"John Smith","email":"johnsmith@example.com","position":"Senior Developer","salary":80000}'
```

**Menghapus karyawan:**
```bash
curl -X DELETE http://localhost:3000/employees/1
```

## Struktur Proyek

```
express-employee-api/
├── config/
│   ├── db.js          # Konfigurasi database
│   └── schema.sql     # Skema database
├── logs/              # Direktori penyimpanan log (dibuat otomatis)
├── middleware/
│   └── logger.js      # Middleware logging
├── models/            # Model database
│   └── Employee.js    # Model karyawan
├── routes/            # Route API
│   ├── employees.js   # Route karyawan
│   └── logs.js        # Route logging
├── utils/
│   └── logger.js      # Utilitas logging
├── .env               # Variabel lingkungan
├── .gitignore
├── README.md
├── package.json
└── server.js          # File server utama
```

## Skrip

- `npm start` - Menjalankan server dalam mode produksi
- `npm run dev` - Menjalankan server dalam mode pengembangan dengan nodemon
- `npm test` - Menjalankan tes (jika tersedia)

## Skema Database

Aplikasi ini menggunakan satu tabel bernama `employees`:

- `id`: SERIAL PRIMARY KEY - ID otomatis bertambah
- `name`: VARCHAR(255) NOT NULL - Nama karyawan
- `email`: VARCHAR(255) UNIQUE NOT NULL - Email karyawan
- `position`: VARCHAR(100) - Posisi karyawan
- `salary`: NUMERIC - Gaji karyawan
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP - Waktu pembuatan data

## Sistem Logging

Sistem logging mencakup:

- Logging otomatis untuk semua permintaan API
- Pencatatan detail permintaan termasuk method, URL, body, query, params
- Pencatatan detail respons termasuk status code dan durasi
- Pencatatan error sistem dan aplikasi
- Logging berbasis level (INFO, WARN, ERROR, DEBUG)
- Penyimpanan log di file harian (format app-YYYY-MM-DD.log)
- Ekspor log ke berbagai format (JSON, CSV, TEXT)
- Endpoint API untuk manajemen log

## Penanganan Error

API menyediakan kode status HTTP dan pesan error yang sesuai:

- 200: Sukses untuk permintaan GET, PUT
- 201: Dibuat untuk permintaan POST
- 204: Tidak ada konten untuk permintaan DELETE
- 400: Permintaan salah untuk input tidak valid
- 404: Tidak ditemukan untuk sumber daya yang tidak ada
- 500: Terjadi kesalahan internal server

## Penulis

Khafid