-- ============================================================
-- RibersGuard IAM — PT Ribers Group (E-Commerce Musiman Aksesori Natal)
-- Skrip Schema Database PostgreSQL + RBAC RLS + Seed Data
-- (Idempotent: aman dijalankan berulang kali di Supabase SQL Editor)
-- Penyusun: Regfran Clyverth Riry (241011701363 — Sistem Informasi)
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. Tabel Profiles (RBAC: admin vs auditor vs staff)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default 'Pengguna RibersGuard',
  role text not null default 'staff' check (role in ('admin', 'auditor', 'staff')),
  department text not null default 'HQ Jakarta',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Profiles readable by authenticated users" on public.profiles;
create policy "Profiles readable by authenticated users"
  on public.profiles for select to authenticated using (true);

drop policy if exists "Users can upsert own profile" on public.profiles;
create policy "Users can upsert own profile"
  on public.profiles for insert to authenticated with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update to authenticated using (auth.uid() = id);

-- Trigger otomatis buat profile saat user daftar via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, department)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', 'Pengguna RibersGuard'),
    coalesce(new.raw_user_meta_data->>'role', 'staff'),
    coalesce(new.raw_user_meta_data->>'department', 'HQ Jakarta')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper cek apakah user saat ini adalah IAM Admin
create or replace function public.is_iam_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- 2. Tabel Identitas & Akses Staf Musiman Natal (iam_identities)
create table if not exists public.iam_identities (
  id uuid primary key default gen_random_uuid(),
  employee_code text unique not null,
  full_name text not null,
  email text not null,
  role text not null check (role in ('admin', 'auditor', 'staff')),
  department text not null,
  employment_type text not null check (employment_type in ('Permanen', 'Musiman Natal')),
  mfa_enabled boolean not null default true,
  access_status text not null default 'Aktif' check (access_status in ('Aktif', 'MFA Pending', 'Suspended', 'Expired')),
  valid_until date not null default '2027-01-10',
  created_at timestamptz not null default now()
);

alter table public.iam_identities enable row level security;

drop policy if exists "IAM identities readable by authenticated" on public.iam_identities;
create policy "IAM identities readable by authenticated"
  on public.iam_identities for select to authenticated using (true);

drop policy if exists "IAM identities insertable by admin only" on public.iam_identities;
create policy "IAM identities insertable by admin only"
  on public.iam_identities for insert to authenticated with check (public.is_iam_admin());

drop policy if exists "IAM identities updatable by admin only" on public.iam_identities;
create policy "IAM identities updatable by admin only"
  on public.iam_identities for update to authenticated using (public.is_iam_admin());

drop policy if exists "IAM identities deletable by admin only" on public.iam_identities;
create policy "IAM identities deletable by admin only"
  on public.iam_identities for delete to authenticated using (public.is_iam_admin());

-- 3. Tabel Katalog Aksesori Natal & Klasifikasi Data (christmas_products)
create table if not exists public.christmas_products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null,
  product_name text not null,
  category text not null check (category in ('Pohon Natal', 'Lampu & LED', 'Ornamen & Bola', 'Hampers Korporat')),
  price bigint not null check (price >= 0),
  stock integer not null check (stock >= 0),
  data_classification text not null default 'Internal' check (data_classification in ('Publik', 'Internal', 'Rahasia')),
  created_at timestamptz not null default now()
);

alter table public.christmas_products enable row level security;

drop policy if exists "Products readable by authenticated" on public.christmas_products;
create policy "Products readable by authenticated"
  on public.christmas_products for select to authenticated using (true);

drop policy if exists "Products insertable by authenticated" on public.christmas_products;
create policy "Products insertable by authenticated"
  on public.christmas_products for insert to authenticated with check (true);

drop policy if exists "Products updatable by authenticated" on public.christmas_products;
create policy "Products updatable by authenticated"
  on public.christmas_products for update to authenticated using (true);

drop policy if exists "Products deletable by admin only" on public.christmas_products;
create policy "Products deletable by admin only"
  on public.christmas_products for delete to authenticated using (public.is_iam_admin());

-- 4. Tabel Pesanan E-Commerce Natal + Data PII Terproteksi (christmas_orders)
create table if not exists public.christmas_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  product_name text not null,
  qty integer not null check (qty > 0),
  total_amount bigint not null check (total_amount >= 0),
  payment_token text not null,
  encryption_cipher text not null default 'AES-256-GCM',
  status text not null check (status in ('Diproses', 'Dikirim', 'Selesai', 'Ditolak Fraud')),
  created_at timestamptz not null default now()
);

alter table public.christmas_orders enable row level security;

drop policy if exists "Orders readable by authenticated" on public.christmas_orders;
create policy "Orders readable by authenticated"
  on public.christmas_orders for select to authenticated using (true);

drop policy if exists "Orders insertable by authenticated" on public.christmas_orders;
create policy "Orders insertable by authenticated"
  on public.christmas_orders for insert to authenticated with check (true);

drop policy if exists "Orders updatable by authenticated" on public.christmas_orders;
create policy "Orders updatable by authenticated"
  on public.christmas_orders for update to authenticated using (true);

drop policy if exists "Orders deletable by admin only" on public.christmas_orders;
create policy "Orders deletable by admin only"
  on public.christmas_orders for delete to authenticated using (public.is_iam_admin());

-- 5. Tabel Kebijakan Keamanan Data & RBAC (iam_policies)
create table if not exists public.iam_policies (
  id uuid primary key default gen_random_uuid(),
  policy_code text unique not null,
  policy_name text not null,
  target_role text not null,
  data_scope text not null,
  encryption_standard text not null,
  enforced boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.iam_policies enable row level security;

drop policy if exists "Policies readable by authenticated" on public.iam_policies;
create policy "Policies readable by authenticated"
  on public.iam_policies for select to authenticated using (true);

drop policy if exists "Policies insertable by admin only" on public.iam_policies;
create policy "Policies insertable by admin only"
  on public.iam_policies for insert to authenticated with check (public.is_iam_admin());

drop policy if exists "Policies updatable by admin only" on public.iam_policies;
create policy "Policies updatable by admin only"
  on public.iam_policies for update to authenticated using (public.is_iam_admin());

drop policy if exists "Policies deletable by admin only" on public.iam_policies;
create policy "Policies deletable by admin only"
  on public.iam_policies for delete to authenticated using (public.is_iam_admin());

-- 6. Tabel Audit Trail Keamanan Immutable (iam_audit_logs)
create table if not exists public.iam_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_name text not null,
  actor_role text not null,
  action_type text not null,
  target_resource text not null,
  ip_address text not null default '103.47.132.18 (JKT)',
  verdict text not null check (verdict in ('ALLOWED', 'BLOCKED', 'FLAGGED')),
  detail text not null,
  created_at timestamptz not null default now()
);

alter table public.iam_audit_logs enable row level security;

drop policy if exists "Audit logs readable by authenticated" on public.iam_audit_logs;
create policy "Audit logs readable by authenticated"
  on public.iam_audit_logs for select to authenticated using (true);

drop policy if exists "Audit logs insertable by authenticated" on public.iam_audit_logs;
create policy "Audit logs insertable by authenticated"
  on public.iam_audit_logs for insert to authenticated with check (true);

-- Aktifkan Realtime agar perubahan IAM & order langsung sinkron
do $$
begin
  alter publication supabase_realtime add table public.iam_identities;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.christmas_orders;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.iam_policies;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.iam_audit_logs;
exception when duplicate_object then null;
end $$;

-- ============================================================
-- SEED DATA AWAL PT RIBERS GROUP (E-COMMERCE NATAL 2026)
-- ============================================================
insert into public.iam_identities (employee_code, full_name, email, role, department, employment_type, mfa_enabled, access_status, valid_until) values
  ('RBR-ADM-001', 'Regfran Clyverth Riry', 'regfran@ribersgroup.co.id', 'admin', 'HQ Jakarta', 'Permanen', true, 'Aktif', '2028-12-31'),
  ('RBR-AUD-004', 'Clarissa Natalia Wijaya', 'clarissa.audit@ribersgroup.co.id', 'auditor', 'HQ Jakarta', 'Permanen', true, 'Aktif', '2028-12-31'),
  ('RBR-XMAS-101', 'Kevin Pratama Putra', 'kevin.musiman@ribersgroup.co.id', 'staff', 'Gudang Natal Cikarang', 'Musiman Natal', true, 'Aktif', '2027-01-10'),
  ('RBR-XMAS-102', 'Siti Rahma Maulida', 'siti.cs@ribersgroup.co.id', 'staff', 'CS & Retur Natal', 'Musiman Natal', false, 'MFA Pending', '2027-01-10'),
  ('RBR-XMAS-103', 'Darius Hendrik T.', 'darius.pack@ribersgroup.co.id', 'staff', 'Fulfillment Surabaya', 'Musiman Natal', true, 'Suspended', '2027-01-05'),
  ('RBR-XMAS-089', 'Nadia Kusuma Dewi', 'nadia.temp@ribersgroup.co.id', 'staff', 'Gudang Natal Cikarang', 'Musiman Natal', true, 'Expired', '2026-11-30')
on conflict (employee_code) do nothing;

insert into public.christmas_products (sku, product_name, category, price, stock, data_classification) values
  ('XMAS-TR-210', 'Pohon Natal Alpine Snow Pine 210cm', 'Pohon Natal', 1850000, 42, 'Publik'),
  ('XMAS-LD-50M', 'Lampu LED Warm Fairy Garland 50m', 'Lampu & LED', 245000, 180, 'Publik'),
  ('XMAS-OR-36P', 'Set Ornamen Bola Kristal Merah-Emas (36 pcs)', 'Ornamen & Bola', 320000, 95, 'Internal'),
  ('XMAS-HM-VIP', 'Hampers Natal Korporat Velvet Pine Edition', 'Hampers Korporat', 980000, 28, 'Rahasia')
on conflict (sku) do nothing;

insert into public.christmas_orders (order_code, customer_name, customer_email, customer_phone, product_name, qty, total_amount, payment_token, encryption_cipher, status) values
  ('RBR-XMAS-2601', 'Jonathan Suryaputra', 'jonathan.surya@gmail.com', '081288904411', 'Pohon Natal Alpine Snow Pine 210cm', 2, 3700000, 'tok_pci_live_9821a7', 'AES-256-GCM', 'Dikirim'),
  ('RBR-XMAS-2602', 'PT Sinar Harapan Sejahtera', 'procurement@sinarharapan.co.id', '081190237745', 'Hampers Natal Korporat Velvet Pine Edition', 15, 14700000, 'tok_pci_live_5540c9', 'AES-256-GCM', 'Diproses'),
  ('RBR-XMAS-2603', 'Michelle Anggraini', 'michelle.ang@yahoo.com', '081377542290', 'Set Ornamen Bola Kristal Merah-Emas (36 pcs)', 4, 1280000, 'tok_pci_live_3194f2', 'AES-256-GCM', 'Selesai'),
  ('RBR-XMAS-2604', 'Anonim Bot Checkout', 'bot.scrap99@tempmail.org', '089900001122', 'Lampu LED Warm Fairy Garland 50m', 40, 9800000, 'tok_pci_flagged_008x', 'AES-256-GCM', 'Ditolak Fraud')
on conflict (order_code) do nothing;

insert into public.iam_policies (policy_code, policy_name, target_role, data_scope, encryption_standard, enforced) values
  ('POL-IAM-01', 'Auto-Expire Akun Staf Musiman Natal Pasca 10 Januari', 'Staf Musiman Natal', 'Sistem & Auth IAM', 'Supabase RLS + JWT', true),
  ('POL-PII-02', 'Masking Otomatis Email, Telepon & Token Pembayaran Pelanggan', 'Staf Musiman Natal', 'PII Pelanggan', 'AES-256-GCM', true),
  ('POL-MFA-03', 'Wajib TOTP Multi-Factor Authentication untuk Akses Admin & Auditor', 'IAM Admin & Auditor', 'Token Pembayaran PCI', 'TOTP MFA + RBAC', true),
  ('POL-GEO-04', 'Blokir Ekspor Massal & Akses Gudang di Luar Jam Shift (22:00-06:00)', 'Semua Role', 'Akses Gudang & Stok', 'TLS 1.3 + SHA-256', true)
on conflict (policy_code) do nothing;

insert into public.iam_audit_logs (actor_name, actor_role, action_type, target_resource, ip_address, verdict, detail)
select 'Regfran Clyverth Riry', 'admin', 'POLICY_ENFORCED', 'POL-PII-02 (Masking PII)', '103.47.132.18 (HQ JKT)', 'ALLOWED', 'Enkripsi AES-256-GCM & masking PII diaktifkan untuk peak season Natal'
where not exists (select 1 from public.iam_audit_logs where target_resource = 'POL-PII-02 (Masking PII)');

insert into public.iam_audit_logs (actor_name, actor_role, action_type, target_resource, ip_address, verdict, detail)
select 'Kevin Pratama Putra', 'staff', 'EXPORT_PII_ATTEMPT', 'christmas_orders (CSV Full)', '182.253.44.91 (Cikarang)', 'BLOCKED', 'Ditolak RLS & RBAC: Staf Musiman Natal tidak diizinkan membuka PII tanpa masking'
where not exists (select 1 from public.iam_audit_logs where action_type = 'EXPORT_PII_ATTEMPT');

insert into public.iam_audit_logs (actor_name, actor_role, action_type, target_resource, ip_address, verdict, detail)
select 'Clarissa Natalia Wijaya', 'auditor', 'PII_UNMASKED', 'RBR-XMAS-2604 (Fraud Check)', '103.47.132.22 (HQ JKT)', 'FLAGGED', 'Auditor membuka data kontak transaksi Ditolak Fraud untuk investigasi'
where not exists (select 1 from public.iam_audit_logs where target_resource = 'RBR-XMAS-2604 (Fraud Check)');
