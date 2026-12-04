import { supabase, isSupabaseConfigured } from "./supabase";
import type {
  ChristmasOrder,
  ChristmasProduct,
  DepartmentName,
  IamAuditLog,
  IamIdentity,
  IamRole,
  SecurityPolicy,
  UserProfile,
} from "@/types/iam";

export const DEPARTMENT_LIST: DepartmentName[] = [
  "HQ Jakarta",
  "Gudang Natal Cikarang",
  "Fulfillment Surabaya",
  "CS & Retur Natal",
];

export const INITIAL_IDENTITIES: IamIdentity[] = [
  {
    id: "id-101",
    employee_code: "RBR-ADM-001",
    full_name: "Regfran Clyverth Riry",
    email: "regfran@ribersgroup.co.id",
    role: "admin",
    department: "HQ Jakarta",
    employment_type: "Permanen",
    mfa_enabled: true,
    access_status: "Aktif",
    valid_until: "2028-12-31",
  },
  {
    id: "id-102",
    employee_code: "RBR-AUD-004",
    full_name: "Clarissa Natalia Wijaya",
    email: "clarissa.audit@ribersgroup.co.id",
    role: "auditor",
    department: "HQ Jakarta",
    employment_type: "Permanen",
    mfa_enabled: true,
    access_status: "Aktif",
    valid_until: "2028-12-31",
  },
  {
    id: "id-103",
    employee_code: "RBR-XMAS-101",
    full_name: "Kevin Pratama Putra",
    email: "kevin.musiman@ribersgroup.co.id",
    role: "staff",
    department: "Gudang Natal Cikarang",
    employment_type: "Musiman Natal",
    mfa_enabled: true,
    access_status: "Aktif",
    valid_until: "2027-01-10",
  },
  {
    id: "id-104",
    employee_code: "RBR-XMAS-102",
    full_name: "Siti Rahma Maulida",
    email: "siti.cs@ribersgroup.co.id",
    role: "staff",
    department: "CS & Retur Natal",
    employment_type: "Musiman Natal",
    mfa_enabled: false,
    access_status: "MFA Pending",
    valid_until: "2027-01-10",
  },
  {
    id: "id-105",
    employee_code: "RBR-XMAS-103",
    full_name: "Darius Hendrik T.",
    email: "darius.pack@ribersgroup.co.id",
    role: "staff",
    department: "Fulfillment Surabaya",
    employment_type: "Musiman Natal",
    mfa_enabled: true,
    access_status: "Suspended",
    valid_until: "2027-01-05",
  },
  {
    id: "id-106",
    employee_code: "RBR-XMAS-089",
    full_name: "Nadia Kusuma Dewi",
    email: "nadia.temp@ribersgroup.co.id",
    role: "staff",
    department: "Gudang Natal Cikarang",
    employment_type: "Musiman Natal",
    mfa_enabled: true,
    access_status: "Expired",
    valid_until: "2026-11-30",
  },
];

export const INITIAL_PRODUCTS: ChristmasProduct[] = [
  {
    id: "prd-101",
    sku: "XMAS-TR-210",
    product_name: "Pohon Natal Alpine Snow Pine 210cm",
    category: "Pohon Natal",
    price: 1850000,
    stock: 42,
    data_classification: "Publik",
  },
  {
    id: "prd-102",
    sku: "XMAS-LD-50M",
    product_name: "Lampu LED Warm Fairy Garland 50m",
    category: "Lampu & LED",
    price: 245000,
    stock: 180,
    data_classification: "Publik",
  },
  {
    id: "prd-103",
    sku: "XMAS-OR-36P",
    product_name: "Set Ornamen Bola Kristal Merah-Emas (36 pcs)",
    category: "Ornamen & Bola",
    price: 320000,
    stock: 95,
    data_classification: "Internal",
  },
  {
    id: "prd-104",
    sku: "XMAS-HM-VIP",
    product_name: "Hampers Natal Korporat Velvet Pine Edition",
    category: "Hampers Korporat",
    price: 980000,
    stock: 28,
    data_classification: "Rahasia",
  },
];

export const INITIAL_ORDERS: ChristmasOrder[] = [
  {
    id: "ord-101",
    order_code: "RBR-XMAS-2601",
    customer_name: "Jonathan Suryaputra",
    customer_email: "jonathan.surya@gmail.com",
    customer_phone: "081288904411",
    product_name: "Pohon Natal Alpine Snow Pine 210cm",
    qty: 2,
    total_amount: 3700000,
    payment_token: "tok_pci_live_9821a7",
    encryption_cipher: "AES-256-GCM",
    status: "Dikirim",
  },
  {
    id: "ord-102",
    order_code: "RBR-XMAS-2602",
    customer_name: "PT Sinar Harapan Sejahtera",
    customer_email: "procurement@sinarharapan.co.id",
    customer_phone: "081190237745",
    product_name: "Hampers Natal Korporat Velvet Pine Edition",
    qty: 15,
    total_amount: 14700000,
    payment_token: "tok_pci_live_5540c9",
    encryption_cipher: "AES-256-GCM",
    status: "Diproses",
  },
  {
    id: "ord-103",
    order_code: "RBR-XMAS-2603",
    customer_name: "Michelle Anggraini",
    customer_email: "michelle.ang@yahoo.com",
    customer_phone: "081377542290",
    product_name: "Set Ornamen Bola Kristal Merah-Emas (36 pcs)",
    qty: 4,
    total_amount: 1280000,
    payment_token: "tok_pci_live_3194f2",
    encryption_cipher: "AES-256-GCM",
    status: "Selesai",
  },
  {
    id: "ord-104",
    order_code: "RBR-XMAS-2604",
    customer_name: "Anonim Bot Checkout",
    customer_email: "bot.scrap99@tempmail.org",
    customer_phone: "089900001122",
    product_name: "Lampu LED Warm Fairy Garland 50m",
    qty: 40,
    total_amount: 9800000,
    payment_token: "tok_pci_flagged_008x",
    encryption_cipher: "AES-256-GCM",
    status: "Ditolak Fraud",
  },
];

export const INITIAL_POLICIES: SecurityPolicy[] = [
  {
    id: "pol-101",
    policy_code: "POL-IAM-01",
    policy_name: "Auto-Expire Akun Staf Musiman Natal Pasca 10 Januari",
    target_role: "Staf Musiman Natal",
    data_scope: "Sistem & Auth IAM",
    encryption_standard: "Supabase RLS + JWT",
    enforced: true,
  },
  {
    id: "pol-102",
    policy_code: "POL-PII-02",
    policy_name: "Masking Otomatis Email, Telepon & Token Pembayaran Pelanggan",
    target_role: "Staf Musiman Natal",
    data_scope: "PII Pelanggan",
    encryption_standard: "AES-256-GCM",
    enforced: true,
  },
  {
    id: "pol-103",
    policy_code: "POL-MFA-03",
    policy_name: "Wajib TOTP Multi-Factor Authentication untuk Akses Admin & Auditor",
    target_role: "IAM Admin & Auditor",
    data_scope: "Token Pembayaran PCI",
    encryption_standard: "TOTP MFA + RBAC",
    enforced: true,
  },
  {
    id: "pol-104",
    policy_code: "POL-GEO-04",
    policy_name: "Blokir Ekspor Massal & Akses Gudang di Luar Jam Shift (22:00-06:00)",
    target_role: "Semua Role",
    data_scope: "Akses Gudang & Stok",
    encryption_standard: "TLS 1.3 + SHA-256",
    enforced: true,
  },
];

export const INITIAL_AUDIT_LOGS: IamAuditLog[] = [
  {
    id: "log-101",
    actor_name: "Regfran Clyverth Riry",
    actor_role: "admin",
    action_type: "POLICY_ENFORCED",
    target_resource: "POL-PII-02 (Masking PII)",
    ip_address: "103.47.132.18 (HQ JKT)",
    verdict: "ALLOWED",
    detail: "Enkripsi AES-256-GCM & masking PII diaktifkan untuk peak season Natal",
    created_at: new Date().toISOString(),
  },
  {
    id: "log-102",
    actor_name: "Kevin Pratama Putra",
    actor_role: "staff",
    action_type: "EXPORT_PII_ATTEMPT",
    target_resource: "christmas_orders (CSV Full)",
    ip_address: "182.253.44.91 (Cikarang)",
    verdict: "BLOCKED",
    detail: "Ditolak RLS & RBAC: Staf Musiman Natal tidak diizinkan membuka PII tanpa masking",
    created_at: new Date().toISOString(),
  },
  {
    id: "log-103",
    actor_name: "Clarissa Natalia Wijaya",
    actor_role: "auditor",
    action_type: "PII_UNMASKED",
    target_resource: "RBR-XMAS-2604 (Fraud Check)",
    ip_address: "103.47.132.22 (HQ JKT)",
    verdict: "FLAGGED",
    detail: "Auditor membuka data kontak transaksi Ditolak Fraud untuk investigasi",
    created_at: new Date().toISOString(),
  },
];

export function maskEmail(email: string): string {
  const parts = email.split("@");
  if (parts.length !== 2) return "***@***";
  const local = parts[0];
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}****@${parts[1]}`;
}

export function maskPhone(phone: string): string {
  if (phone.length < 6) return "****";
  return `${phone.slice(0, 4)}-****-${phone.slice(-3)}`;
}

export function maskCustomerName(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .map((part) => {
      if (part.length <= 2) return `${part[0] ?? "*"}*`;
      return `${part.slice(0, 2)}${"*".repeat(Math.min(4, part.length - 2))}`;
    })
    .join(" ");
}

export interface IamBundle {
  identities: IamIdentity[];
  products: ChristmasProduct[];
  orders: ChristmasOrder[];
  policies: SecurityPolicy[];
  auditLogs: IamAuditLog[];
}

export const iamService = {
  isCloudReady(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  async getSessionProfile(): Promise<UserProfile | null> {
    if (!supabase) return null;
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, email, full_name, role, department")
      .eq("id", userData.user.id)
      .maybeSingle();

    if (profile) {
      return {
        id: profile.id,
        email: profile.email ?? userData.user.email ?? "",
        full_name: profile.full_name ?? "Pengguna RibersGuard",
        role: (profile.role as IamRole) ?? "staff",
        department: (profile.department as DepartmentName) ?? "HQ Jakarta",
      };
    }

    const meta = userData.user.user_metadata ?? {};
    return {
      id: userData.user.id,
      email: userData.user.email ?? "",
      full_name: String(meta.full_name ?? "Pengguna RibersGuard"),
      role: (meta.role as IamRole) ?? "staff",
      department: (meta.department as DepartmentName) ?? "HQ Jakarta",
    };
  },

  async signIn(email: string, password: string): Promise<{ error: string | null }> {
    if (!supabase) return { error: "Supabase belum dikonfigurasi." };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  },

  async signUp(params: {
    email: string;
    password: string;
    fullName: string;
    role: IamRole;
    department: DepartmentName;
  }): Promise<{ error: string | null }> {
    if (!supabase) return { error: "Supabase belum dikonfigurasi." };
    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: {
          full_name: params.fullName,
          role: params.role,
          department: params.department,
        },
      },
    });
    if (error) return { error: error.message };

    if (data.user) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        email: params.email,
        full_name: params.fullName,
        role: params.role,
        department: params.department,
      });
    }
    return { error: null };
  },

  async signOut(): Promise<void> {
    if (supabase) {
      await supabase.auth.signOut();
    }
  },

  async fetchAll(): Promise<IamBundle> {
    if (!supabase) {
      return {
        identities: INITIAL_IDENTITIES,
        products: INITIAL_PRODUCTS,
        orders: INITIAL_ORDERS,
        policies: INITIAL_POLICIES,
        auditLogs: INITIAL_AUDIT_LOGS,
      };
    }

    const [idRes, prdRes, ordRes, polRes, logRes] = await Promise.all([
      supabase.from("iam_identities").select("*").order("created_at", { ascending: false }),
      supabase.from("christmas_products").select("*").order("created_at", { ascending: false }),
      supabase.from("christmas_orders").select("*").order("created_at", { ascending: false }),
      supabase.from("iam_policies").select("*").order("created_at", { ascending: false }),
      supabase
        .from("iam_audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(40),
    ]);

    return {
      identities: (idRes.data as IamIdentity[] | null) ?? INITIAL_IDENTITIES,
      products: (prdRes.data as ChristmasProduct[] | null) ?? INITIAL_PRODUCTS,
      orders: (ordRes.data as ChristmasOrder[] | null) ?? INITIAL_ORDERS,
      policies: (polRes.data as SecurityPolicy[] | null) ?? INITIAL_POLICIES,
      auditLogs: (logRes.data as IamAuditLog[] | null) ?? INITIAL_AUDIT_LOGS,
    };
  },

  async createIdentity(
    payload: Omit<IamIdentity, "id" | "created_at">
  ): Promise<IamIdentity> {
    if (!supabase) {
      return {
        ...payload,
        id: "id-" + Date.now(),
        created_at: new Date().toISOString(),
      };
    }
    const { data, error } = await supabase
      .from("iam_identities")
      .insert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as IamIdentity;
  },

  async updateIdentity(
    id: string,
    patch: Partial<Pick<IamIdentity, "access_status" | "mfa_enabled" | "role">>
  ): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from("iam_identities")
      .update(patch)
      .eq("id", id);
    if (error) throw new Error(error.message);
  },

  async deleteIdentity(id: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from("iam_identities").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  async createOrder(
    payload: Omit<ChristmasOrder, "id" | "created_at">
  ): Promise<ChristmasOrder> {
    if (!supabase) {
      return {
        ...payload,
        id: "ord-" + Date.now(),
        created_at: new Date().toISOString(),
      };
    }
    const { data, error } = await supabase
      .from("christmas_orders")
      .insert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ChristmasOrder;
  },

  async updateOrderStatus(
    id: string,
    status: ChristmasOrder["status"]
  ): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from("christmas_orders")
      .update({ status })
      .eq("id", id);
    if (error) throw new Error(error.message);
  },

  async deleteOrder(id: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from("christmas_orders").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  async createProduct(
    payload: Omit<ChristmasProduct, "id" | "created_at">
  ): Promise<ChristmasProduct> {
    if (!supabase) {
      return {
        ...payload,
        id: "prd-" + Date.now(),
        created_at: new Date().toISOString(),
      };
    }
    const { data, error } = await supabase
      .from("christmas_products")
      .insert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ChristmasProduct;
  },

  async deleteProduct(id: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from("christmas_products").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  async createPolicy(
    payload: Omit<SecurityPolicy, "id" | "created_at">
  ): Promise<SecurityPolicy> {
    if (!supabase) {
      return {
        ...payload,
        id: "pol-" + Date.now(),
        created_at: new Date().toISOString(),
      };
    }
    const { data, error } = await supabase
      .from("iam_policies")
      .insert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SecurityPolicy;
  },

  async togglePolicy(id: string, enforced: boolean): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from("iam_policies")
      .update({ enforced })
      .eq("id", id);
    if (error) throw new Error(error.message);
  },

  async deletePolicy(id: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from("iam_policies").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  async createAuditLog(
    payload: Omit<IamAuditLog, "id" | "created_at">
  ): Promise<IamAuditLog> {
    if (!supabase) {
      return {
        ...payload,
        id: "log-" + Date.now(),
        created_at: new Date().toISOString(),
      };
    }
    const { data, error } = await supabase
      .from("iam_audit_logs")
      .insert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as IamAuditLog;
  },
};
