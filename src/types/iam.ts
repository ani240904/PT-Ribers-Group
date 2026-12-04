export type IamRole = "admin" | "auditor" | "staff";

export type DepartmentName =
  | "HQ Jakarta"
  | "Gudang Natal Cikarang"
  | "Fulfillment Surabaya"
  | "CS & Retur Natal";

export type EmploymentType = "Permanen" | "Musiman Natal";

export type AccessStatus = "Aktif" | "MFA Pending" | "Suspended" | "Expired";

export type DataClassification = "Publik" | "Internal" | "Rahasia";

export type AuditVerdict = "ALLOWED" | "BLOCKED" | "FLAGGED";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: IamRole;
  department: DepartmentName;
}

export interface IamIdentity {
  id: string;
  employee_code: string;
  full_name: string;
  email: string;
  role: IamRole;
  department: DepartmentName;
  employment_type: EmploymentType;
  mfa_enabled: boolean;
  access_status: AccessStatus;
  valid_until: string;
  created_at?: string;
}

export interface ChristmasProduct {
  id: string;
  sku: string;
  product_name: string;
  category:
    | "Pohon Natal"
    | "Lampu & LED"
    | "Ornamen & Bola"
    | "Hampers Korporat";
  price: number;
  stock: number;
  data_classification: DataClassification;
  created_at?: string;
}

export interface ChristmasOrder {
  id: string;
  order_code: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  product_name: string;
  qty: number;
  total_amount: number;
  payment_token: string;
  encryption_cipher: string;
  status: "Diproses" | "Dikirim" | "Selesai" | "Ditolak Fraud";
  created_at?: string;
}

export interface SecurityPolicy {
  id: string;
  policy_code: string;
  policy_name: string;
  target_role: string;
  data_scope: string;
  encryption_standard: string;
  enforced: boolean;
  created_at?: string;
}

export interface IamAuditLog {
  id: string;
  actor_name: string;
  actor_role: string;
  action_type: string;
  target_resource: string;
  ip_address: string;
  verdict: AuditVerdict;
  detail: string;
  created_at: string;
}
