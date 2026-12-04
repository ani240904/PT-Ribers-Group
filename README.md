# RibersGuard IAM — PT Ribers Group

**Implementasi Sistem Manajemen Keamanan Data dan Pengelolaan Akses (IAM) pada E-Commerce Musiman Aksesori Natal**

- **Penyusun:** Regfran Clyverth Riry
- **NIM:** 241011701363
- **Program Studi:** Sistem Informasi
- **Studi Kasus:** PT Ribers Group (E-Commerce Musiman Aksesori Natal)

## Fitur Utama
- **Pengelolaan Akses (IAM) & Staf Musiman:** CRUD akun staf permanen & kontrak musiman Natal lengkap dengan masa berlaku akses (*auto-expire*), status MFA, dan kunci RBAC (`IAM Admin`, `Security Auditor`, `Staf Gudang Musiman`).
- **E-Commerce Natal & Proteksi PII (Data Masking):** Manajemen pesanan & katalog aksesori Natal dengan *masking* otomatis data sensitif pelanggan (email, telepon, token PCI) dan pencatatan audit saat data dibuka (*unmask*).
- **Kebijakan Keamanan & Enkripsi:** Pengelolaan kebijakan Zero-Trust, AES-256-GCM, TLS 1.3, dan Supabase Row-Level Security (RLS).
- **Simulasi Uji Akses IAM & Audit Trail:** Uji coba matriks otorisasi *Role × Resource × Action* secara langsung serta ekspor laporan CSV dan cetak PDF.
- **Dual-Mode:** Otomatis terhubung ke Supabase Auth & PostgreSQL apabila `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` diisi, dan berjalan lancar di Mode Demo Lokal sebelum env dipasang.
