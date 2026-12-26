# Analisis Kompleksitas Algoritma — DNA String Matching

Aplikasi web untuk membandingkan efisiensi algoritma **Naive String Matching** versi **Iteratif** dan **Rekursif** pada sekuens DNA (NCBI GenBank & Kaggle) dalam tiga skenario pengujian (*Average Case*, *Best Case*, dan *Worst Case*).

## Tech Stack

- **Backend:** Go (Standard Library) — *HTTP API, Dataset Loader, & Adaptive Benchmark Runner*
- **Frontend:** React + Vite + Tailwind CSS + Chart.js (`react-chartjs-2`)

## Struktur Proyek

```text
tubes-aka/
├── backend/
│   ├── data/                  # File dataset DNA (.fasta / .txt)
│   ├── internal/
│   │   ├── algorithm/         # Implementasi NaiveMatchIteratif & NaiveMatchRekursif
│   │   ├── benchmark/         # Engine pengukuran waktu eksekusi adaptif (µs)
│   │   └── dataset/           # Parser FASTA/TSV & generator skenario uji
│   ├── go.mod
│   └── main.go
├── frontend/
│   ├── src/
│   │   ├── components/        # ConfigForm, TimeChart, ResultTable, JsonViewer
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prasyarat

Pastikan perangkat sudah terpasang:
- **Go** (versi 1.22 atau lebih baru) — cek dengan `go version`
- **Node.js & npm** (versi 18 atau lebih baru) — cek dengan `node -v` dan `npm -v`

## Cara Menjalankan Aplikasi

Aplikasi ini menggunakan arsitektur terpisah (*monorepo*), sehingga **Backend** dan **Frontend** perlu dijalankan bersamaan di **dua terminal berbeda**.

### 1. Jalankan Backend (Terminal 1)

Masuk ke folder `backend`, pastikan file dataset (`homo_sapiens_mt.fasta` dan/atau `human_data.txt`) sudah berada di dalam `backend/data/`, lalu jalankan server Go:

```bash
cd backend
go run .
```

Jika berhasil, terminal akan menampilkan daftar dataset yang dimuat beserta pesan:
```text
Backend Go jalan di http://localhost:8080
```

> **Catatan:** Jangan matikan terminal ini selama aplikasi digunakan.

### 2. Jalankan Frontend (Terminal 2)

Buka terminal baru, masuk ke folder `frontend`, pasang dependensi (cukup sekali saat pertama kali *clone*), lalu jalankan server pengembangan Vite:

```bash
cd frontend
npm install
npm run dev
```

### 3. Buka di Browser

Akses aplikasi melalui alamat frontend (bukan port `8080`):

```text
http://localhost:5173
```

---

## Menjalankan Unit Test (Opsional)

Untuk memverifikasi konsistensi hasil algoritma iteratif, rekursif, serta *parser* dataset, jalankan perintah berikut dari dalam folder `backend`:

```bash
cd backend
go test -v ./...
```

## Ringkasan Endpoint API

- `GET /api/health` — Cek status koneksi server backend
- `GET /api/datasets` — Menampilkan daftar file dataset DNA yang tersedia di `backend/data/`
- `POST /api/benchmark` — Menjalankan pengujian iteratif/rekursif dan mengembalikan hasil *running time* (dalam $\mu s$), jumlah *match*, dan jumlah perbandingan karakter