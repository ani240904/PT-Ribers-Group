"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  Gift,
  KeyRound,
  LayoutGrid,
  Lock,
  LogOut,
  Plus,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Table as TableIcon,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  DEPARTMENT_LIST,
  INITIAL_AUDIT_LOGS,
  INITIAL_IDENTITIES,
  INITIAL_ORDERS,
  INITIAL_POLICIES,
  INITIAL_PRODUCTS,
  iamService,
  maskCustomerName,
  maskEmail,
  maskPhone,
} from "@/lib/iamService";
import { supabase } from "@/lib/supabase";
import SplitAuthView from "./SplitAuthView";
import type {
  AuditVerdict,
  ChristmasOrder,
  ChristmasProduct,
  DataClassification,
  DepartmentName,
  EmploymentType,
  IamAuditLog,
  IamIdentity,
  IamRole,
  SecurityPolicy,
  UserProfile,
} from "@/types/iam";

type TabId = "overview" | "iam_users" | "ecommerce_orders" | "policies" | "audit";

const formatRupiah = (amount: number) =>
  "Rp " + Math.round(amount).toLocaleString("id-ID");

const ROLE_LABELS: Record<IamRole, string> = {
  admin: "IAM Security Admin",
  auditor: "Security Auditor",
  staff: "Staf Gudang Musiman",
};

export default function RibersGuardApp() {
  const cloudReady = iamService.isCloudReady();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showAuthScreen, setShowAuthScreen] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [demoRole, setDemoRole] = useState<IamRole>("admin");
  const [iamViewMode, setIamViewMode] = useState<"table" | "cards">("table");

  const [identities, setIdentities] =
    useState<IamIdentity[]>(INITIAL_IDENTITIES);
  const [products, setProducts] =
    useState<ChristmasProduct[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<ChristmasOrder[]>(INITIAL_ORDERS);
  const [policies, setPolicies] =
    useState<SecurityPolicy[]>(INITIAL_POLICIES);
  const [auditLogs, setAuditLogs] =
    useState<IamAuditLog[]>(INITIAL_AUDIT_LOGS);

  const [unmaskedOrderIds, setUnmaskedOrderIds] = useState<
    Record<string, boolean>
  >({});

  // Filters
  const [idSearch, setIdSearch] = useState("");
  const [idTypeFilter, setIdTypeFilter] = useState<string>("ALL");
  const [idStatusFilter, setIdStatusFilter] = useState<string>("ALL");
  const [orderSearch, setOrderSearch] = useState("");
  const [auditVerdictFilter, setAuditVerdictFilter] = useState<string>("ALL");
  const [auditSearch, setAuditSearch] = useState("");

  // Access Simulator state
  const [simRole, setSimRole] = useState<IamRole>("staff");
  const [simResource, setSimResource] = useState<
    "unmask_pii" | "revoke_user" | "edit_policy" | "read_catalog"
  >("unmask_pii");
  const [simResult, setSimResult] = useState<{
    verdict: AuditVerdict;
    message: string;
  } | null>(null);

  // Modals
  const [modalOpen, setModalOpen] = useState<
    "identity" | "order" | "product" | "policy" | null
  >(null);
  const [toast, setToast] = useState<{
    text: string;
    tone: "pine" | "red";
  } | null>(null);

  // Identity form
  const [fCode, setFCode] = useState("");
  const [fName, setFName] = useState("");
  const [fEmail, setFEmail] = useState("");
  const [fRole, setFRole] = useState<IamRole>("staff");
  const [fDept, setFDept] = useState<DepartmentName>("Gudang Natal Cikarang");
  const [fEmpType, setFEmpType] = useState<EmploymentType>("Musiman Natal");
  const [fValidUntil, setFValidUntil] = useState("2027-01-10");
  const [fMfa, setFMfa] = useState(true);

  // Order form
  const [oCustomer, setOCustomer] = useState("");
  const [oEmail, setOEmail] = useState("");
  const [oPhone, setOPhone] = useState("");
  const [oProduct, setOProduct] = useState(
    "Pohon Natal Alpine Snow Pine 210cm"
  );
  const [oQty, setOQty] = useState("1");
  const [oStatus, setOStatus] =
    useState<ChristmasOrder["status"]>("Diproses");

  // Product form
  const [pSku, setPSku] = useState("");
  const [pName, setPName] = useState("");
  const [pCat, setPCat] =
    useState<ChristmasProduct["category"]>("Ornamen & Bola");
  const [pPrice, setPPrice] = useState("350000");
  const [pStock, setPStock] = useState("50");
  const [pClass, setPClass] = useState<DataClassification>("Internal");

  // Policy form
  const [polCode, setPolCode] = useState("");
  const [polName, setPolName] = useState("");
  const [polTarget, setPolTarget] = useState("Staf Musiman Natal");
  const [polScope, setPolScope] = useState("PII Pelanggan");
  const [polEnc, setPolEnc] = useState("AES-256-GCM");

  const notify = useCallback(
    (text: string, tone: "pine" | "red" = "pine") => {
      setToast({ text, tone });
      setTimeout(() => setToast(null), 3600);
    },
    []
  );

  const loadData = useCallback(async () => {
    try {
      const bundle = await iamService.fetchAll();
      setIdentities(bundle.identities);
      setProducts(bundle.products);
      setOrders(bundle.orders);
      setPolicies(bundle.policies);
      setAuditLogs(bundle.auditLogs);
    } catch {
      notify("Gagal sinkronisasi ke Supabase, menampilkan data lokal.", "red");
    }
  }, [notify]);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      if (cloudReady) {
        const sessionUser = await iamService.getSessionProfile();
        if (!mounted) return;
        if (sessionUser) {
          setProfile(sessionUser);
          setDemoRole(sessionUser.role);
          setShowAuthScreen(false);
          await loadData();
        } else {
          setShowAuthScreen(true);
        }
      } else {
        setProfile({
          id: "demo-admin",
          email: "regfran@ribersgroup.co.id",
          full_name: "Regfran Clyverth Riry",
          role: "admin",
          department: "HQ Jakarta",
        });
      }
      if (mounted) setAuthChecked(true);
    };
    void init();

    if (cloudReady && supabase) {
      const channel = supabase
        .channel("ribersguard-realtime")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "iam_identities" },
          () => {
            void loadData();
          }
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "christmas_orders" },
          () => {
            void loadData();
          }
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "iam_policies" },
          () => {
            void loadData();
          }
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "iam_audit_logs" },
          () => {
            void loadData();
          }
        )
        .subscribe();

      return () => {
        mounted = false;
        void supabase?.removeChannel(channel);
      };
    }

    return () => {
      mounted = false;
    };
  }, [cloudReady, loadData]);

  const activeRole: IamRole = cloudReady
    ? profile?.role ?? "staff"
    : demoRole;
  const isAdmin = activeRole === "admin";
  const canUnmaskPii = activeRole === "admin" || activeRole === "auditor";
  const actorName = profile?.full_name ?? "Regfran Clyverth Riry";

  const appendAudit = useCallback(
    async (
      actionType: string,
      targetResource: string,
      verdict: AuditVerdict,
      detail: string,
      overrideActorRole?: IamRole
    ) => {
      const entryPayload: Omit<IamAuditLog, "id" | "created_at"> = {
        actor_name: actorName,
        actor_role: overrideActorRole ?? activeRole,
        action_type: actionType,
        target_resource: targetResource,
        ip_address: "103.47.132.18 (HQ JKT)",
        verdict,
        detail,
      };
      try {
        const created = await iamService.createAuditLog(entryPayload);
        setAuditLogs((prev) => [created, ...prev]);
      } catch {
        setAuditLogs((prev) => [
          {
            ...entryPayload,
            id: "log-" + Date.now(),
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    },
    [actorName, activeRole]
  );

  // Security metrics
  const metrics = useMemo(() => {
    const activeAccounts = identities.filter(
      (i) => i.access_status === "Aktif"
    ).length;
    const seasonalAccounts = identities.filter(
      (i) => i.employment_type === "Musiman Natal"
    ).length;
    const mfaEnabledCount = identities.filter((i) => i.mfa_enabled).length;
    const mfaRate =
      identities.length > 0
        ? Math.round((mfaEnabledCount / identities.length) * 100)
        : 0;
    const enforcedPolicies = policies.filter((p) => p.enforced).length;
    const policyRate =
      policies.length > 0
        ? Math.round((enforcedPolicies / policies.length) * 100)
        : 0;
    const securityScore = Math.round(mfaRate * 0.45 + policyRate * 0.55);
    const blockedCount =
      auditLogs.filter(
        (l) => l.verdict === "BLOCKED" || l.verdict === "FLAGGED"
      ).length +
      orders.filter((o) => o.status === "Ditolak Fraud").length;
    const totalProtectedSales = orders
      .filter((o) => o.status !== "Ditolak Fraud")
      .reduce((acc, o) => acc + o.total_amount, 0);

    return {
      activeAccounts,
      seasonalAccounts,
      mfaRate,
      enforcedPolicies,
      securityScore,
      blockedCount,
      totalProtectedSales,
    };
  }, [identities, policies, auditLogs, orders]);

  // Filtered lists
  const filteredIdentities = useMemo(() => {
    return identities.filter((item) => {
      const q = idSearch.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.full_name.toLowerCase().includes(q) ||
        item.employee_code.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q);
      const matchType =
        idTypeFilter === "ALL" || item.employment_type === idTypeFilter;
      const matchStatus =
        idStatusFilter === "ALL" || item.access_status === idStatusFilter;
      return matchQuery && matchType && matchStatus;
    });
  }, [identities, idSearch, idTypeFilter, idStatusFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter(
      (o) =>
        !q ||
        o.order_code.toLowerCase().includes(q) ||
        o.product_name.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q)
    );
  }, [orders, orderSearch]);

  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((l) => {
      const q = auditSearch.trim().toLowerCase();
      const matchQ =
        !q ||
        l.actor_name.toLowerCase().includes(q) ||
        l.action_type.toLowerCase().includes(q) ||
        l.target_resource.toLowerCase().includes(q) ||
        l.detail.toLowerCase().includes(q);
      const matchV =
        auditVerdictFilter === "ALL" || l.verdict === auditVerdictFilter;
      return matchQ && matchV;
    });
  }, [auditLogs, auditSearch, auditVerdictFilter]);

  // Handlers
  const handleRunSimulator = async () => {
    let verdict: AuditVerdict = "ALLOWED";
    let message = "";

    if (simResource === "read_catalog") {
      verdict = "ALLOWED";
      message = `Role ${ROLE_LABELS[simRole]} diizinkan membaca katalog aksesori Natal.`;
    } else if (simResource === "unmask_pii") {
      if (simRole === "admin" || simRole === "auditor") {
        verdict = "FLAGGED";
        message = `Role ${ROLE_LABELS[simRole]} diizinkan membuka PII dengan catatan audit wajib.`;
      } else {
        verdict = "BLOCKED";
        message = `DITOLAK (RBAC + RLS): Staf Gudang Musiman hanya melihat PII ter-masking (AES-256).`;
      }
    } else if (simResource === "revoke_user") {
      if (simRole === "admin") {
        verdict = "ALLOWED";
        message = `IAM Security Admin berhak menangguhkan & mencabut akses staf musiman.`;
      } else {
        verdict = "BLOCKED";
        message = `DITOLAK (RBAC): Hanya IAM Security Admin yang dapat mencabut kredensial IAM.`;
      }
    } else if (simResource === "edit_policy") {
      if (simRole === "admin") {
        verdict = "ALLOWED";
        message = `IAM Security Admin diizinkan mengubah kebijakan enkripsi & batas jam akses.`;
      } else {
        verdict = "BLOCKED";
        message = `DITOLAK (Zero-Trust): Role ${ROLE_LABELS[simRole]} tidak memiliki hak ubah kebijakan.`;
      }
    }

    setSimResult({ verdict, message });
    await appendAudit(
      "IAM_POLICY_SIMULATION",
      `Simulasi (${simResource})`,
      verdict,
      message,
      simRole
    );
    notify(
      verdict === "BLOCKED"
        ? "Simulasi IAM: Akses berhasil diblokir & dicatat ke Audit Log."
        : "Simulasi IAM: Verifikasi kebijakan selesai & dicatat.",
      verdict === "BLOCKED" ? "red" : "pine"
    );
  };

  const handleCreateIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      notify("Akses ditolak: hanya IAM Security Admin yang boleh menambah akun.", "red");
      return;
    }
    const payload: Omit<IamIdentity, "id" | "created_at"> = {
      employee_code:
        fCode.trim() ||
        `RBR-XMAS-${Math.floor(110 + Math.random() * 880)}`,
      full_name: fName.trim(),
      email: fEmail.trim(),
      role: fRole,
      department: fDept,
      employment_type: fEmpType,
      mfa_enabled: fMfa,
      access_status: fMfa ? "Aktif" : "MFA Pending",
      valid_until: fValidUntil,
    };
    try {
      const created = await iamService.createIdentity(payload);
      setIdentities((prev) => [created, ...prev]);
      setModalOpen(null);
      setFCode("");
      setFName("");
      setFEmail("");
      await appendAudit(
        "IAM_USER_CREATED",
        `${created.employee_code} (${created.full_name})`,
        "ALLOWED",
        `Penambahan akses ${created.employment_type} berlaku hingga ${created.valid_until}`
      );
      notify(`Akun IAM ${created.employee_code} berhasil ditambahkan.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal membuat akun IAM.",
        "red"
      );
    }
  };

  const handleToggleIdentityStatus = async (item: IamIdentity) => {
    if (!isAdmin) {
      await appendAudit(
        "IAM_STATUS_CHANGE_DENIED",
        item.employee_code,
        "BLOCKED",
        "Percobaan ubah status akun IAM ditolak oleh kontrol RBAC"
      );
      notify("RBAC Terkunci: Hanya IAM Admin yang dapat mengubah status akses.", "red");
      return;
    }
    const nextStatus: IamIdentity["access_status"] =
      item.access_status === "Aktif" ? "Suspended" : "Aktif";
    try {
      await iamService.updateIdentity(item.id, { access_status: nextStatus });
      setIdentities((prev) =>
        prev.map((x) =>
          x.id === item.id ? { ...x, access_status: nextStatus } : x
        )
      );
      await appendAudit(
        nextStatus === "Suspended" ? "IAM_USER_SUSPENDED" : "IAM_USER_ACTIVATED",
        `${item.employee_code} (${item.full_name})`,
        nextStatus === "Suspended" ? "FLAGGED" : "ALLOWED",
        `Status akses diubah menjadi ${nextStatus}`
      );
      notify(`Status akses ${item.full_name} diubah ke ${nextStatus}.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal memperbarui status IAM.",
        "red"
      );
    }
  };

  const handleToggleMfa = async (item: IamIdentity) => {
    if (!isAdmin) {
      notify("RBAC Terkunci: Pengaturan MFA khusus IAM Admin.", "red");
      return;
    }
    const nextMfa = !item.mfa_enabled;
    try {
      await iamService.updateIdentity(item.id, { mfa_enabled: nextMfa });
      setIdentities((prev) =>
        prev.map((x) =>
          x.id === item.id ? { ...x, mfa_enabled: nextMfa } : x
        )
      );
      await appendAudit(
        "MFA_POLICY_TOGGLE",
        item.employee_code,
        nextMfa ? "ALLOWED" : "FLAGGED",
        `Status TOTP MFA diubah menjadi ${nextMfa ? "Aktif" : "Nonaktif"}`
      );
      notify(`MFA ${item.full_name} kini ${nextMfa ? "Aktif" : "Nonaktif"}.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal mengubah status MFA.",
        "red"
      );
    }
  };

  const handleDeleteIdentity = async (item: IamIdentity) => {
    if (!isAdmin) {
      await appendAudit(
        "IAM_REVOKE_DENIED",
        item.employee_code,
        "BLOCKED",
        "Percobaan hapus identitas IAM ditolak RBAC"
      );
      notify("RBAC Terkunci: Hanya IAM Admin yang dapat mencabut akun.", "red");
      return;
    }
    try {
      await iamService.deleteIdentity(item.id);
      setIdentities((prev) => prev.filter((x) => x.id !== item.id));
      await appendAudit(
        "IAM_USER_REVOKED",
        `${item.employee_code} (${item.full_name})`,
        "FLAGGED",
        "Identitas & token akses dicabut permanen dari sistem"
      );
      notify(`Akses ${item.employee_code} berhasil dicabut.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal mencabut akun IAM.",
        "red"
      );
    }
  };

  const handleToggleUnmaskOrder = async (order: ChristmasOrder) => {
    if (!canUnmaskPii) {
      await appendAudit(
        "PII_UNMASK_DENIED",
        order.order_code,
        "BLOCKED",
        "Staf Musiman mencoba membuka data PII pelanggan tanpa otorisasi"
      );
      notify(
        "DITOLAK RBAC: Staf Musiman hanya dapat melihat PII ter-masking!",
        "red"
      );
      return;
    }
    const willReveal = !unmaskedOrderIds[order.id];
    setUnmaskedOrderIds((prev) => ({ ...prev, [order.id]: willReveal }));
    if (willReveal) {
      await appendAudit(
        "PII_UNMASKED",
        order.order_code,
        "FLAGGED",
        `Data email & nomor HP pelanggan dibuka sementara oleh ${ROLE_LABELS[activeRole]}`
      );
      notify(`PII ${order.order_code} dibuka & dicatat ke Audit Trail.`);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenProduct = products.find((p) => p.product_name === oProduct);
    const unitPrice = chosenProduct ? chosenProduct.price : 450000;
    const qtyNum = Math.max(1, Number(oQty) || 1);
    const orderCode = `RBR-XMAS-${Math.floor(2610 + Math.random() * 800)}`;
    const tokenSuffix = Math.random().toString(36).substring(2, 8);

    const payload: Omit<ChristmasOrder, "id" | "created_at"> = {
      order_code: orderCode,
      customer_name: oCustomer.trim(),
      customer_email: oEmail.trim(),
      customer_phone: oPhone.trim(),
      product_name: oProduct,
      qty: qtyNum,
      total_amount: unitPrice * qtyNum,
      payment_token: `tok_pci_live_${tokenSuffix}`,
      encryption_cipher: "AES-256-GCM",
      status: oStatus,
    };

    try {
      const created = await iamService.createOrder(payload);
      setOrders((prev) => [created, ...prev]);
      setModalOpen(null);
      setOCustomer("");
      setOEmail("");
      setOPhone("");
      setOQty("1");
      await appendAudit(
        "ORDER_ENCRYPTED_CREATED",
        created.order_code,
        created.status === "Ditolak Fraud" ? "FLAGGED" : "ALLOWED",
        `Pesanan Natal baru disimpan dengan tokenisasi PCI & enkripsi AES-256-GCM`
      );
      notify(`Pesanan ${created.order_code} terenkripsi & tersimpan.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal menyimpan pesanan.",
        "red"
      );
    }
  };

  const handleUpdateOrderStatus = async (
    order: ChristmasOrder,
    nextStatus: ChristmasOrder["status"]
  ) => {
    try {
      await iamService.updateOrderStatus(order.id, nextStatus);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, status: nextStatus } : o
        )
      );
      await appendAudit(
        "ORDER_STATUS_UPDATED",
        order.order_code,
        nextStatus === "Ditolak Fraud" ? "FLAGGED" : "ALLOWED",
        `Status pesanan diubah menjadi ${nextStatus}`
      );
      notify(`Status ${order.order_code} diperbarui ke ${nextStatus}.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal memperbarui pesanan.",
        "red"
      );
    }
  };

  const handleDeleteOrder = async (order: ChristmasOrder) => {
    if (!isAdmin) {
      notify("RBAC Terkunci: Hanya IAM Admin yang dapat menghapus transaksi.", "red");
      return;
    }
    try {
      await iamService.deleteOrder(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      await appendAudit(
        "ORDER_DELETED",
        order.order_code,
        "FLAGGED",
        "Data pesanan dihapus oleh IAM Admin"
      );
      notify(`Pesanan ${order.order_code} dihapus.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal menghapus pesanan.",
        "red"
      );
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<ChristmasProduct, "id" | "created_at"> = {
      sku:
        pSku.trim() || `XMAS-NEW-${Math.floor(100 + Math.random() * 899)}`,
      product_name: pName.trim(),
      category: pCat,
      price: Math.max(0, Number(pPrice) || 0),
      stock: Math.max(0, Number(pStock) || 0),
      data_classification: pClass,
    };
    try {
      const created = await iamService.createProduct(payload);
      setProducts((prev) => [created, ...prev]);
      setModalOpen(null);
      setPSku("");
      setPName("");
      await appendAudit(
        "CATALOG_ITEM_ADDED",
        `${created.sku} (${created.data_classification})`,
        "ALLOWED",
        `Item aksesori Natal ditambahkan dengan klasifikasi ${created.data_classification}`
      );
      notify(`Produk ${created.sku} ditambahkan ke katalog Natal.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal menambah produk.",
        "red"
      );
    }
  };

  const handleDeleteProduct = async (prd: ChristmasProduct) => {
    if (!isAdmin) {
      notify("RBAC Terkunci: Hapus katalog khusus IAM Admin.", "red");
      return;
    }
    try {
      await iamService.deleteProduct(prd.id);
      setProducts((prev) => prev.filter((x) => x.id !== prd.id));
      await appendAudit(
        "CATALOG_ITEM_DELETED",
        prd.sku,
        "FLAGGED",
        "Item katalog aksesori Natal dihapus oleh IAM Admin"
      );
      notify(`Produk ${prd.sku} dihapus.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal menghapus produk.",
        "red"
      );
    }
  };

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      notify("RBAC Terkunci: Hanya IAM Admin yang dapat membuat kebijakan.", "red");
      return;
    }
    const payload: Omit<SecurityPolicy, "id" | "created_at"> = {
      policy_code:
        polCode.trim() || `POL-SEC-${Math.floor(10 + Math.random() * 89)}`,
      policy_name: polName.trim(),
      target_role: polTarget,
      data_scope: polScope,
      encryption_standard: polEnc,
      enforced: true,
    };
    try {
      const created = await iamService.createPolicy(payload);
      setPolicies((prev) => [created, ...prev]);
      setModalOpen(null);
      setPolCode("");
      setPolName("");
      await appendAudit(
        "POLICY_CREATED",
        created.policy_code,
        "ALLOWED",
        `Kebijakan baru ${created.policy_name} langsung aktif (Enforced)`
      );
      notify(`Kebijakan ${created.policy_code} diaktifkan.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal membuat kebijakan.",
        "red"
      );
    }
  };

  const handleTogglePolicy = async (pol: SecurityPolicy) => {
    if (!isAdmin) {
      await appendAudit(
        "POLICY_TOGGLE_DENIED",
        pol.policy_code,
        "BLOCKED",
        "Percobaan menonaktifkan kebijakan keamanan ditolak RBAC"
      );
      notify("RBAC Terkunci: Kebijakan keamanan hanya dapat diubah IAM Admin.", "red");
      return;
    }
    const nextEnforced = !pol.enforced;
    try {
      await iamService.togglePolicy(pol.id, nextEnforced);
      setPolicies((prev) =>
        prev.map((p) =>
          p.id === pol.id ? { ...p, enforced: nextEnforced } : p
        )
      );
      await appendAudit(
        nextEnforced ? "POLICY_ENFORCED" : "POLICY_PAUSED",
        pol.policy_code,
        nextEnforced ? "ALLOWED" : "FLAGGED",
        `Status penegakan kebijakan diubah menjadi ${
          nextEnforced ? "Enforced" : "Draft"
        }`
      );
      notify(
        `${pol.policy_code} kini ${nextEnforced ? "Enforced" : "Draft"}.`
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal mengubah kebijakan.",
        "red"
      );
    }
  };

  const handleDeletePolicy = async (pol: SecurityPolicy) => {
    if (!isAdmin) {
      notify("RBAC Terkunci: Hapus kebijakan khusus IAM Admin.", "red");
      return;
    }
    try {
      await iamService.deletePolicy(pol.id);
      setPolicies((prev) => prev.filter((p) => p.id !== pol.id));
      await appendAudit(
        "POLICY_DELETED",
        pol.policy_code,
        "FLAGGED",
        "Kebijakan keamanan dihapus dari daftar aktif"
      );
      notify(`Kebijakan ${pol.policy_code} dihapus.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal menghapus kebijakan.",
        "red"
      );
    }
  };

  const handleExportAuditCsv = () => {
    const header = [
      "Waktu",
      "Aktor",
      "Role",
      "Aksi",
      "Resource",
      "IP Address",
      "Verdict",
      "Detail",
    ];
    const rows = filteredAuditLogs.map((l) => [
      new Date(l.created_at).toLocaleString("id-ID"),
      l.actor_name,
      l.actor_role,
      l.action_type,
      l.target_resource,
      l.ip_address,
      l.verdict,
      l.detail.replace(/"/g, "'"),
    ]);
    const csv =
      "\uFEFF" +
      [header, ...rows]
        .map((r) => r.map((c) => `"${c}"`).join(","))
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ribersguard_iam_audit_log.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Laporan Audit IAM berhasil diunduh (CSV).");
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fbf9] text-[#14532d] font-bold">
        Memuat RibersGuard IAM Security Engine...
      </div>
    );
  }

  if (showAuthScreen) {
    return (
      <SplitAuthView
        cloudReady={cloudReady}
        onAuthenticated={async (demoUser) => {
          if (demoUser) {
            setProfile(demoUser);
            setDemoRole(demoUser.role);
          } else {
            const sessionUser = await iamService.getSessionProfile();
            if (sessionUser) {
              setProfile(sessionUser);
              setDemoRole(sessionUser.role);
            }
            await loadData();
          }
          setShowAuthScreen(false);
        }}
        onClosePreview={
          cloudReady ? undefined : () => setShowAuthScreen(false)
        }
      />
    );
  }

  // SVG Donut ring geometry
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (metrics.securityScore / 100) * ringCircumference;

  return (
    <div className="min-h-screen bg-[#f8fbf9] text-[#0f291a] festive-grid-bg">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold flex items-center gap-2 no-print ${
            toast.tone === "red"
              ? "bg-[#b91c1c] text-white border-red-400"
              : "bg-[#14532d] text-white border-emerald-400"
          }`}
        >
          {toast.tone === "red" ? (
            <ShieldAlert className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Pine Security Strip */}
      <div className="bg-[#14532d] text-white text-[11px] font-semibold border-b-2 border-[#b91c1c] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#b91c1c] text-white font-bold tracking-wide">
              <Sparkles className="w-3 h-3" />
              EDISI NATAL 2026
            </span>
            <span className="text-emerald-100">
              PT Ribers Group • Zero-Trust IAM &amp; AES-256-GCM PII Vault
            </span>
          </div>
          <div className="flex items-center gap-3 text-emerald-100">
            <span>Penyusun: Regfran Clyverth Riry (241011701363)</span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-bold ${
                cloudReady
                  ? "bg-white text-[#14532d]"
                  : "bg-red-950/70 text-red-100 border border-red-400/40"
              }`}
            >
              {cloudReady ? "Supabase Cloud Live" : "Mode Demo Lokal"}
            </span>
          </div>
        </div>
      </div>

      {/* Snow White Floating Masthead */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#dce8e0] shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#14532d] to-[#166534] border-2 border-[#b91c1c] flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-[#0f291a]">
                  RibersGuard IAM
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-[#b91c1c] text-[10px] font-bold">
                  v2.6 Xmas
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Keamanan Data &amp; Akses E-Commerce Natal — PT Ribers Group
              </p>
            </div>
          </div>

          {/* Segmented Navigation */}
          <nav className="flex items-center gap-1 p-1 rounded-2xl bg-[#eef5f0] border border-[#dce8e0] overflow-x-auto max-w-full">
            {(
              [
                { id: "overview", label: "Overview IAM" },
                { id: "iam_users", label: "Akses & Staf" },
                { id: "ecommerce_orders", label: "Order & PII Vault" },
                { id: "policies", label: "Kebijakan Enkripsi" },
                { id: "audit", label: "Audit Trail" },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                    active
                      ? "bg-[#14532d] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#14532d] hover:bg-white/70"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Role & Auth Controls */}
          <div className="flex items-center gap-2">
            {!cloudReady && (
              <select
                aria-label="Pilih Role Simulasi RBAC"
                value={demoRole}
                onChange={(e) => {
                  const nextRole = e.target.value as IamRole;
                  setDemoRole(nextRole);
                  setUnmaskedOrderIds({});
                  notify(`Role aktif diganti ke ${ROLE_LABELS[nextRole]}.`);
                }}
                className="px-3 py-1.5 rounded-xl border border-[#dce8e0] bg-[#f8fbf9] text-xs font-bold text-[#14532d]"
              >
                <option value="admin">Role: IAM Admin</option>
                <option value="auditor">Role: Security Auditor</option>
                <option value="staff">Role: Staf Musiman</option>
              </select>
            )}

            <button
              type="button"
              onClick={() => setShowAuthScreen(true)}
              className="px-3 py-1.5 rounded-xl border border-[#fecaca] bg-red-50 text-[#b91c1c] text-xs font-bold hover:bg-red-100 transition inline-flex items-center gap-1.5"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Login Split
            </button>

            {cloudReady && (
              <button
                type="button"
                onClick={async () => {
                  await iamService.signOut();
                  setProfile(null);
                  setShowAuthScreen(true);
                }}
                className="p-2 rounded-xl border border-[#dce8e0] text-slate-600 hover:bg-red-50 hover:text-[#b91c1c]"
                title="Keluar Sesi"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Hero Seasonal Security Banner */}
            <section className="rounded-3xl bg-white border border-[#dce8e0] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between relative">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#b91c1c] text-xs font-bold w-fit mb-4">
                  <Gift className="w-3.5 h-3.5" />
                  Peak Season Natal • Perlindungan Data E-Commerce
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f291a] tracking-tight">
                    Selamat Datang, {actorName}
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
                    Pusat kendali{" "}
                    <strong className="text-[#14532d]">
                      Identity &amp; Access Management (IAM)
                    </strong>{" "}
                    dan enkripsi data pelanggan{" "}
                    <strong className="text-[#b91c1c]">PT Ribers Group</strong>.
                    Kelola akun staf musiman Natal secara ketat, terapkan
                    masking PII otomatis, dan pantau setiap percobaan akses
                    secara real-time.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("iam_users")}
                    className="px-4 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#0f3d23] text-white text-xs font-bold transition inline-flex items-center gap-2 shadow-sm"
                  >
                    <Users className="w-4 h-4" />
                    Kelola Akses Staf Musiman
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("ecommerce_orders")}
                    className="px-4 py-2.5 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs font-bold transition inline-flex items-center gap-2 shadow-sm"
                  >
                    <Lock className="w-4 h-4" />
                    Buka PII Vault &amp; Order Natal
                  </button>
                  <span className="text-xs font-semibold text-slate-500 px-2">
                    Role Aktif:{" "}
                    <strong className="text-[#14532d]">
                      {ROLE_LABELS[activeRole]}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Right Donut Compliance Card */}
              <div className="lg:col-span-4 bg-gradient-to-br from-[#14532d] via-[#166534] to-[#7f1d1d] text-white p-6 sm:p-8 flex flex-col items-center justify-center text-center">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-32 h-32 -rotate-90" viewBox="0 0 112 112">
                    <circle
                      cx="56"
                      cy="56"
                      r={ringRadius}
                      stroke="rgba(255,255,255,0.2)"
                      strokeWidth="10"
                      fill="none"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r={ringRadius}
                      stroke="#ffffff"
                      strokeWidth="10"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold">
                      {metrics.securityScore}%
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-emerald-100">
                      IAM Score
                    </span>
                  </div>
                </div>
                <div className="mt-4 text-xs font-bold text-white">
                  Skor Kepatuhan Keamanan Natal
                </div>
                <p className="text-[11px] text-emerald-100 mt-1">
                  MFA Aktif {metrics.mfaRate}% • {metrics.enforcedPolicies} dari{" "}
                  {policies.length} Kebijakan Enforced
                </p>
              </div>
            </section>

            {/* 4 KPI Bento Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-[#dce8e0] shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>AKUN IAM AKTIF</span>
                  <UserCheck className="w-4 h-4 text-[#14532d]" />
                </div>
                <div className="text-2xl font-extrabold text-[#0f291a] mt-2">
                  {metrics.activeAccounts} / {identities.length}
                </div>
                <p className="text-xs text-[#166534] font-semibold mt-1">
                  {metrics.seasonalAccounts} akun kontrak Musiman Natal
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#dce8e0] shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>ADOPSI TOTP MFA</span>
                  <KeyRound className="w-4 h-4 text-[#14532d]" />
                </div>
                <div className="text-2xl font-extrabold text-[#14532d] mt-2">
                  {metrics.mfaRate}%
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Wajib untuk Admin &amp; Auditor Natal
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#dce8e0] shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>OMZET TERENKRIPSI</span>
                  <ShieldCheck className="w-4 h-4 text-[#b91c1c]" />
                </div>
                <div className="text-2xl font-extrabold text-[#0f291a] mt-2">
                  {formatRupiah(metrics.totalProtectedSales)}
                </div>
                <p className="text-xs text-[#166534] font-semibold mt-1">
                  Proteksi AES-256-GCM &amp; Token PCI
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-red-200 shadow-sm bg-gradient-to-b from-white to-red-50/40">
                <div className="flex items-center justify-between text-xs font-bold text-[#b91c1c]">
                  <span>ANOMALI &amp; DIBLOKIR</span>
                  <ShieldAlert className="w-4 h-4 text-[#b91c1c]" />
                </div>
                <div className="text-2xl font-extrabold text-[#b91c1c] mt-2">
                  {metrics.blockedCount} Kejadian
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Percobaan akses ilegal &amp; bot checkout
                </p>
              </div>
            </section>

            {/* Simulator Uji Kebijakan IAM + Matriks RBAC */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Interactive IAM Policy Simulator */}
              <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-[#dce8e0] shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0f291a]">
                      Simulator Uji Kebijakan IAM
                    </h3>
                    <p className="text-xs text-slate-500">
                      Uji kontrol otorisasi Zero-Trust secara langsung
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#14532d] text-[11px] font-bold border border-emerald-200">
                    RBAC Engine
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Simulasikan Role Pengakses
                    </label>
                    <select
                      value={simRole}
                      onChange={(e) => setSimRole(e.target.value as IamRole)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-sm bg-white"
                    >
                      <option value="staff">Staf Gudang Musiman Natal</option>
                      <option value="auditor">Security Auditor</option>
                      <option value="admin">IAM Security Admin</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Target Aksi / Resource Sensitif
                    </label>
                    <select
                      value={simResource}
                      onChange={(e) =>
                        setSimResource(
                          e.target.value as typeof simResource
                        )
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-sm bg-white"
                    >
                      <option value="unmask_pii">
                        Buka Masking PII Pelanggan (Email &amp; HP)
                      </option>
                      <option value="revoke_user">
                        Cabut / Hapus Akun Staf Musiman
                      </option>
                      <option value="edit_policy">
                        Ubah Kebijakan Enkripsi AES-256
                      </option>
                      <option value="read_catalog">
                        Lihat Stok Katalog Aksesori Natal
                      </option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleRunSimulator}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#14532d] to-[#b91c1c] text-white text-xs font-bold hover:opacity-95 transition shadow-sm"
                  >
                    Jalankan Pengujian Akses &amp; Catat Audit
                  </button>
                </div>

                {simResult && (
                  <div
                    className={`p-3.5 rounded-2xl border text-xs font-semibold ${
                      simResult.verdict === "BLOCKED"
                        ? "bg-red-50 border-red-200 text-[#b91c1c]"
                        : simResult.verdict === "FLAGGED"
                        ? "bg-amber-50 border-amber-200 text-amber-800"
                        : "bg-emerald-50 border-emerald-200 text-[#14532d]"
                    }`}
                  >
                    <div className="font-extrabold uppercase mb-0.5">
                      Hasil: {simResult.verdict}
                    </div>
                    <div>{simResult.message}</div>
                  </div>
                )}
              </div>

              {/* RBAC Permission Matrix */}
              <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-[#dce8e0] shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0f291a]">
                      Matriks Hak Akses (RBAC) E-Commerce Natal
                    </h3>
                    <p className="text-xs text-slate-500">
                      Penerapan prinsip Least Privilege untuk pekerja musiman
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-red-50 text-[#b91c1c] text-[11px] font-bold border border-red-200">
                    UU PDP Ready
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#dce8e0] text-slate-500">
                        <th className="py-2.5 pr-3">Modul &amp; Data</th>
                        <th className="py-2.5 px-3 text-center">IAM Admin</th>
                        <th className="py-2.5 px-3 text-center">
                          Security Auditor
                        </th>
                        <th className="py-2.5 pl-3 text-center">
                          Staf Musiman
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eef5f0]">
                      <tr>
                        <td className="py-3 pr-3 font-bold">
                          CRUD Identitas &amp; Auto-Expire Staf
                        </td>
                        <td className="py-3 px-3 text-center text-[#14532d] font-bold">
                          Penuh
                        </td>
                        <td className="py-3 px-3 text-center text-slate-600">
                          Baca Saja
                        </td>
                        <td className="py-3 pl-3 text-center text-[#b91c1c] font-bold">
                          Diblokir
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-3 font-bold">
                          Data PII Pelanggan (Email &amp; No. HP)
                        </td>
                        <td className="py-3 px-3 text-center text-[#14532d] font-bold">
                          Unmask + Log
                        </td>
                        <td className="py-3 px-3 text-center text-[#14532d] font-bold">
                          Unmask + Log
                        </td>
                        <td className="py-3 pl-3 text-center text-[#b91c1c] font-bold">
                          Ter-Masking
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-3 font-bold">
                          Katalog &amp; Status Pengiriman Natal
                        </td>
                        <td className="py-3 px-3 text-center text-[#14532d] font-bold">
                          Penuh
                        </td>
                        <td className="py-3 px-3 text-center text-slate-600">
                          Baca Saja
                        </td>
                        <td className="py-3 pl-3 text-center text-[#14532d] font-bold">
                          Proses Kirim
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-3 font-bold">
                          Kebijakan Enkripsi &amp; Hapus Transaksi
                        </td>
                        <td className="py-3 px-3 text-center text-[#14532d] font-bold">
                          Penuh
                        </td>
                        <td className="py-3 px-3 text-center text-[#b91c1c] font-bold">
                          Diblokir
                        </td>
                        <td className="py-3 pl-3 text-center text-[#b91c1c] font-bold">
                          Diblokir
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-3 font-bold">
                          Audit Trail Keamanan Immutable
                        </td>
                        <td className="py-3 px-3 text-center text-[#14532d] font-bold">
                          Baca + Ekspor
                        </td>
                        <td className="py-3 px-3 text-center text-[#14532d] font-bold">
                          Baca + Ekspor
                        </td>
                        <td className="py-3 pl-3 text-center text-slate-600">
                          Terbatas
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: IAM USERS & SEASONAL ACCESS */}
        {activeTab === "iam_users" && (
          <section className="space-y-4">
            <div className="p-5 rounded-3xl bg-white border border-[#dce8e0] shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0f291a]">
                  Pengelolaan Akses Pengguna &amp; Staf Musiman Natal
                </h2>
                <p className="text-xs text-slate-500">
                  Akun musiman dibekali tanggal kedaluwarsa otomatis agar tidak
                  menjadi celah pasca libur Natal
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex p-1 rounded-xl bg-[#eef5f0] border border-[#dce8e0]">
                  <button
                    type="button"
                    onClick={() => setIamViewMode("table")}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 ${
                      iamViewMode === "table"
                        ? "bg-white text-[#14532d] shadow-sm"
                        : "text-slate-600"
                    }`}
                  >
                    <TableIcon className="w-3.5 h-3.5" />
                    Tabel
                  </button>
                  <button
                    type="button"
                    onClick={() => setIamViewMode("cards")}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 ${
                      iamViewMode === "cards"
                        ? "bg-white text-[#14532d] shadow-sm"
                        : "text-slate-600"
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    Kartu
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!isAdmin) {
                      notify(
                        "RBAC Terkunci: Tambah akun IAM khusus IAM Security Admin.",
                        "red"
                      );
                      return;
                    }
                    setModalOpen("identity");
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition ${
                    isAdmin
                      ? "bg-[#14532d] hover:bg-[#0f3d23] text-white"
                      : "bg-slate-200 text-slate-500 cursor-not-allowed"
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  Tambah Akses Staf
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="p-4 rounded-2xl bg-white border border-[#dce8e0] flex flex-wrap gap-3">
              <input
                value={idSearch}
                onChange={(e) => setIdSearch(e.target.value)}
                placeholder="Cari nama, kode RBR, email, atau gudang..."
                className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-[#dce8e0] text-xs"
              />
              <select
                value={idTypeFilter}
                onChange={(e) => setIdTypeFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#dce8e0] text-xs bg-white font-semibold"
              >
                <option value="ALL">Semua Tipe Kontrak</option>
                <option value="Permanen">Permanen</option>
                <option value="Musiman Natal">Musiman Natal</option>
              </select>
              <select
                value={idStatusFilter}
                onChange={(e) => setIdStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#dce8e0] text-xs bg-white font-semibold"
              >
                <option value="ALL">Semua Status Akses</option>
                <option value="Aktif">Aktif</option>
                <option value="MFA Pending">MFA Pending</option>
                <option value="Suspended">Suspended</option>
                <option value="Expired">Expired</option>
              </select>
            </div>

            {iamViewMode === "table" ? (
              <div className="rounded-3xl bg-white border border-[#dce8e0] shadow-sm overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#eef5f0] text-[#14532d] border-b border-[#dce8e0]">
                    <tr>
                      <th className="p-3.5">Kode &amp; Nama Staf</th>
                      <th className="p-3.5">Role &amp; Unit</th>
                      <th className="p-3.5">Tipe</th>
                      <th className="p-3.5">MFA</th>
                      <th className="p-3.5">Berlaku Hingga</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Kontrol Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef5f0]">
                    {filteredIdentities.map((item) => (
                      <tr key={item.id} className="hover:bg-[#f8fbf9]">
                        <td className="p-3.5">
                          <div className="font-mono font-bold text-[#14532d]">
                            {item.employee_code}
                          </div>
                          <div className="font-bold text-[#0f291a]">
                            {item.full_name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.email}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-semibold">
                            {ROLE_LABELS[item.role]}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.department}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                              item.employment_type === "Musiman Natal"
                                ? "bg-red-50 text-[#b91c1c] border border-red-200"
                                : "bg-emerald-50 text-[#14532d] border border-emerald-200"
                            }`}
                          >
                            {item.employment_type}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => handleToggleMfa(item)}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] border ${
                              item.mfa_enabled
                                ? "bg-emerald-50 text-[#14532d] border-emerald-200"
                                : "bg-amber-50 text-amber-800 border-amber-200"
                            }`}
                          >
                            {item.mfa_enabled ? "MFA Aktif" : "Nonaktif"}
                          </button>
                        </td>
                        <td className="p-3.5 font-mono text-slate-700">
                          {item.valid_until}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                              item.access_status === "Aktif"
                                ? "bg-emerald-100 text-[#14532d]"
                                : item.access_status === "MFA Pending"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-[#b91c1c]"
                            }`}
                          >
                            {item.access_status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleIdentityStatus(item)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#dce8e0] hover:bg-emerald-50 font-bold text-[#14532d]"
                          >
                            {item.access_status === "Aktif"
                              ? "Suspend"
                              : "Aktifkan"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteIdentity(item)}
                            className="p-1.5 rounded-lg border border-red-200 text-[#b91c1c] hover:bg-red-50"
                            title="Cabut Akses"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredIdentities.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-3xl bg-white border border-[#dce8e0] shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#14532d]">
                          {item.employee_code}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            item.access_status === "Aktif"
                              ? "bg-emerald-100 text-[#14532d]"
                              : "bg-red-100 text-[#b91c1c]"
                          }`}
                        >
                          {item.access_status}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold mt-2">
                        {item.full_name}
                      </h3>
                      <p className="text-xs text-slate-500">{item.email}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                        <span className="px-2 py-0.5 rounded-md bg-[#eef5f0] text-[#14532d] font-semibold">
                          {ROLE_LABELS[item.role]}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-red-50 text-[#b91c1c] font-semibold">
                          {item.employment_type}
                        </span>
                      </div>
                      <div className="mt-3 text-[11px] text-slate-500">
                        Unit: <strong>{item.department}</strong> • Expire:{" "}
                        <span className="font-mono">{item.valid_until}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#eef5f0] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleIdentityStatus(item)}
                        className="flex-1 py-1.5 rounded-xl border border-[#dce8e0] text-xs font-bold text-[#14532d] hover:bg-emerald-50"
                      >
                        {item.access_status === "Aktif"
                          ? "Suspend Akses"
                          : "Aktifkan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteIdentity(item)}
                        className="px-3 py-1.5 rounded-xl border border-red-200 text-xs font-bold text-[#b91c1c] hover:bg-red-50"
                      >
                        Cabut
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: E-COMMERCE NATAL & PII VAULT */}
        {activeTab === "ecommerce_orders" && (
          <section className="space-y-6">
            {/* PII Data Masking Banner */}
            <div className="p-5 rounded-3xl bg-white border border-[#dce8e0] shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 border border-red-200 text-[#b91c1c] text-[11px] font-bold mb-1.5">
                  <Lock className="w-3 h-3" />
                  Proteksi Data PII Pelanggan (AES-256-GCM + Data Masking)
                </div>
                <h2 className="text-lg font-extrabold text-[#0f291a]">
                  Transaksi Aksesori Natal &amp; PII Vault
                </h2>
                <p className="text-xs text-slate-500">
                  Email, nomor HP, dan token kartu otomatis ter-masking untuk
                  Staf Musiman. Pembukaan masking oleh Admin/Auditor tercatat di
                  Audit Trail.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Cari kode order / produk..."
                  className="px-3.5 py-2 rounded-xl border border-[#dce8e0] text-xs"
                />
                <button
                  type="button"
                  onClick={() => setModalOpen("order")}
                  className="px-4 py-2 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Catat Pesanan Natal
                </button>
              </div>
            </div>

            {/* Orders Table */}
            <div className="rounded-3xl bg-white border border-[#dce8e0] shadow-sm overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#eef5f0] text-[#14532d] border-b border-[#dce8e0]">
                  <tr>
                    <th className="p-3.5">Kode Order</th>
                    <th className="p-3.5">Pelanggan &amp; Kontak (PII)</th>
                    <th className="p-3.5">Produk Natal</th>
                    <th className="p-3.5">Total &amp; Token PCI</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Keamanan PII</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef5f0]">
                  {filteredOrders.map((ord) => {
                    const revealed =
                      canUnmaskPii && Boolean(unmaskedOrderIds[ord.id]);
                    return (
                      <tr key={ord.id} className="hover:bg-[#f8fbf9]">
                        <td className="p-3.5">
                          <div className="font-mono font-bold text-[#b91c1c]">
                            {ord.order_code}
                          </div>
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-50 text-[#14532d] font-mono text-[10px] font-bold">
                            {ord.encryption_cipher}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <div className="font-bold text-[#0f291a]">
                            {revealed
                              ? ord.customer_name
                              : maskCustomerName(ord.customer_name)}
                          </div>
                          <div className="font-mono text-[11px] text-slate-600">
                            {revealed
                              ? ord.customer_email
                              : maskEmail(ord.customer_email)}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {revealed
                              ? ord.customer_phone
                              : maskPhone(ord.customer_phone)}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-semibold text-[#0f291a]">
                            {ord.product_name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Qty: {ord.qty} unit
                          </div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-extrabold text-[#14532d]">
                            {formatRupiah(ord.total_amount)}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {ord.payment_token}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              handleUpdateOrderStatus(
                                ord,
                                e.target.value as ChristmasOrder["status"]
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                              ord.status === "Ditolak Fraud"
                                ? "bg-red-50 text-[#b91c1c] border-red-200"
                                : ord.status === "Selesai"
                                ? "bg-emerald-50 text-[#14532d] border-emerald-200"
                                : "bg-white text-slate-700 border-[#dce8e0]"
                            }`}
                          >
                            <option value="Diproses">Diproses</option>
                            <option value="Dikirim">Dikirim</option>
                            <option value="Selesai">Selesai</option>
                            <option value="Ditolak Fraud">Ditolak Fraud</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleUnmaskOrder(ord)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 border ${
                              revealed
                                ? "bg-[#14532d] text-white border-[#14532d]"
                                : "bg-white text-[#14532d] border-[#dce8e0] hover:bg-emerald-50"
                            }`}
                          >
                            {revealed ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                Tutup PII
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                Buka Masking
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(ord)}
                            className="p-1.5 rounded-lg border border-red-200 text-[#b91c1c] hover:bg-red-50"
                            title="Hapus Pesanan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Catalog & Data Classification */}
            <div className="p-5 rounded-3xl bg-white border border-[#dce8e0] shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#0f291a]">
                    Katalog Aksesori Natal &amp; Klasifikasi Sensitivitas Data
                  </h3>
                  <p className="text-xs text-slate-500">
                    Inventori musiman PT Ribers Group lengkap dengan label
                    klasifikasi keamanan data
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen("product")}
                  className="px-3.5 py-2 rounded-xl bg-[#14532d] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Produk Natal
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {products.map((prd) => (
                  <div
                    key={prd.id}
                    className="p-4 rounded-2xl border border-[#dce8e0] bg-[#f8fbf9] flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#14532d]">
                          {prd.sku}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            prd.data_classification === "Rahasia"
                              ? "bg-red-100 text-[#b91c1c]"
                              : prd.data_classification === "Internal"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-[#14532d]"
                          }`}
                        >
                          {prd.data_classification}
                        </span>
                      </div>
                      <h4 className="text-xs font-extrabold text-[#0f291a] mt-2">
                        {prd.product_name}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {prd.category}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#dce8e0]">
                      <div>
                        <div className="text-xs font-extrabold text-[#b91c1c]">
                          {formatRupiah(prd.price)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Stok: {prd.stock} pcs
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prd)}
                        className="p-1.5 rounded-lg border border-red-200 text-[#b91c1c] hover:bg-red-50"
                        title="Hapus Produk"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: POLICIES & ENCRYPTION */}
        {activeTab === "policies" && (
          <section className="space-y-4">
            <div className="p-5 rounded-3xl bg-white border border-[#dce8e0] shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0f291a]">
                  Kebijakan Keamanan Data &amp; Standar Enkripsi
                </h2>
                <p className="text-xs text-slate-500">
                  Aturan penegakan RBAC, batas kontrak musiman, tokenisasi
                  pembayaran, dan enkripsi AES-256-GCM
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!isAdmin) {
                    notify(
                      "RBAC Terkunci: Hanya IAM Admin yang dapat menambah kebijakan.",
                      "red"
                    );
                    return;
                  }
                  setModalOpen("policy");
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                  isAdmin
                    ? "bg-[#14532d] hover:bg-[#0f3d23] text-white"
                    : "bg-slate-200 text-slate-500 cursor-not-allowed"
                }`}
              >
                <Plus className="w-4 h-4" />
                Tambah Kebijakan IAM
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {policies.map((pol) => (
                <div
                  key={pol.id}
                  className="p-5 rounded-3xl bg-white border border-[#dce8e0] shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#eef5f0] text-[#14532d] font-mono text-xs font-bold">
                        {pol.policy_code}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          pol.enforced
                            ? "bg-emerald-100 text-[#14532d]"
                            : "bg-red-100 text-[#b91c1c]"
                        }`}
                      >
                        {pol.enforced ? "ENFORCED" : "DRAFT"}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#0f291a] mt-3">
                      {pol.policy_name}
                    </h3>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                      <div className="p-2 rounded-xl bg-[#f8fbf9] border border-[#eef5f0]">
                        <div className="text-slate-400">Target Role</div>
                        <div className="font-bold text-[#0f291a]">
                          {pol.target_role}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#f8fbf9] border border-[#eef5f0]">
                        <div className="text-slate-400">Standar Enkripsi</div>
                        <div className="font-bold text-[#b91c1c]">
                          {pol.encryption_standard}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#eef5f0] flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Cakupan: {pol.data_scope}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePolicy(pol)}
                        className="px-3 py-1.5 rounded-xl border border-[#dce8e0] text-xs font-bold text-[#14532d] hover:bg-emerald-50"
                      >
                        {pol.enforced ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePolicy(pol)}
                        className="p-1.5 rounded-xl border border-red-200 text-[#b91c1c] hover:bg-red-50"
                        title="Hapus Kebijakan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 5: AUDIT TRAIL & REPORTS */}
        {activeTab === "audit" && (
          <section className="space-y-4">
            <div className="p-5 rounded-3xl bg-white border border-[#dce8e0] shadow-sm flex flex-wrap items-center justify-between gap-4 no-print">
              <div>
                <h2 className="text-lg font-extrabold text-[#0f291a]">
                  Audit Trail Keamanan &amp; Laporan Kepatuhan
                </h2>
                <p className="text-xs text-slate-500">
                  Log aktivitas IAM bersifat append-only untuk investigasi
                  insiden &amp; kepatuhan UU PDP
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportAuditCsv}
                  className="px-3.5 py-2 rounded-xl bg-[#14532d] hover:bg-[#0f3d23] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  Cetak PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowAuthScreen(true)}
                  className="px-3.5 py-2 rounded-xl border border-[#dce8e0] text-xs font-bold text-[#14532d] hover:bg-emerald-50 inline-flex items-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  Preview Login
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#dce8e0] flex flex-wrap gap-3 no-print">
              <input
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Cari aktor, aksi, atau resource..."
                className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-[#dce8e0] text-xs"
              />
              <select
                value={auditVerdictFilter}
                onChange={(e) => setAuditVerdictFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#dce8e0] text-xs bg-white font-semibold"
              >
                <option value="ALL">Semua Verdict</option>
                <option value="ALLOWED">ALLOWED</option>
                <option value="BLOCKED">BLOCKED</option>
                <option value="FLAGGED">FLAGGED</option>
              </select>
              {cloudReady && (
                <button
                  type="button"
                  onClick={() => void loadData()}
                  className="px-3 py-2 rounded-xl border border-[#dce8e0] text-xs font-bold text-[#14532d] inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh
                </button>
              )}
            </div>

            <div className="rounded-3xl bg-white border border-[#dce8e0] shadow-sm overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#eef5f0] text-[#14532d] border-b border-[#dce8e0]">
                  <tr>
                    <th className="p-3.5">Waktu</th>
                    <th className="p-3.5">Aktor &amp; Role</th>
                    <th className="p-3.5">Aksi &amp; Resource</th>
                    <th className="p-3.5">Verdict</th>
                    <th className="p-3.5">Detail Keamanan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef5f0]">
                  {filteredAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#f8fbf9]">
                      <td className="p-3.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString("id-ID")}
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-[#0f291a]">
                          {log.actor_name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {log.actor_role} • {log.ip_address}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-mono font-bold text-[#14532d]">
                          {log.action_type}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          {log.target_resource}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                            log.verdict === "BLOCKED"
                              ? "bg-red-100 text-[#b91c1c]"
                              : log.verdict === "FLAGGED"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-[#14532d]"
                          }`}
                        >
                          {log.verdict}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-600">{log.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* Modals */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#dce8e0] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0f291a]">
                {modalOpen === "identity" && "Tambah Akun Akses Staf IAM"}
                {modalOpen === "order" && "Catat Pesanan Aksesori Natal"}
                {modalOpen === "product" && "Tambah Produk Katalog Natal"}
                {modalOpen === "policy" && "Tambah Kebijakan Keamanan Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalOpen === "identity" && (
              <form onSubmit={handleCreateIdentity} className="space-y-3">
                <input
                  value={fCode}
                  onChange={(e) => setFCode(e.target.value)}
                  placeholder="Kode Pegawai (opsional, contoh: RBR-XMAS-115)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <input
                  required
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  placeholder="Nama Lengkap Staf"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <input
                  required
                  type="email"
                  value={fEmail}
                  onChange={(e) => setFEmail(e.target.value)}
                  placeholder="Email Korporat (@ribersgroup.co.id)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={fRole}
                    onChange={(e) => setFRole(e.target.value as IamRole)}
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs bg-white"
                  >
                    <option value="staff">Staf Musiman</option>
                    <option value="auditor">Security Auditor</option>
                    <option value="admin">IAM Admin</option>
                  </select>
                  <select
                    value={fEmpType}
                    onChange={(e) =>
                      setFEmpType(e.target.value as EmploymentType)
                    }
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs bg-white"
                  >
                    <option value="Musiman Natal">Musiman Natal</option>
                    <option value="Permanen">Permanen</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={fDept}
                    onChange={(e) =>
                      setFDept(e.target.value as DepartmentName)
                    }
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs bg-white"
                  >
                    {DEPARTMENT_LIST.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    required
                    value={fValidUntil}
                    onChange={(e) => setFValidUntil(e.target.value)}
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={fMfa}
                    onChange={(e) => setFMfa(e.target.checked)}
                  />
                  Wajibkan TOTP Multi-Factor Authentication (MFA)
                </label>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#14532d] text-white text-xs font-bold"
                >
                  Simpan Akun IAM
                </button>
              </form>
            )}

            {modalOpen === "order" && (
              <form onSubmit={handleCreateOrder} className="space-y-3">
                <input
                  required
                  value={oCustomer}
                  onChange={(e) => setOCustomer(e.target.value)}
                  placeholder="Nama Pelanggan / Perusahaan"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <input
                  required
                  type="email"
                  value={oEmail}
                  onChange={(e) => setOEmail(e.target.value)}
                  placeholder="Email Pelanggan (Akan di-Masking)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <input
                  required
                  value={oPhone}
                  onChange={(e) => setOPhone(e.target.value)}
                  placeholder="Nomor HP Pelanggan (contoh: 081234567890)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <select
                  value={oProduct}
                  onChange={(e) => setOProduct(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.product_name}>
                      {p.product_name} ({formatRupiah(p.price)})
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1}
                    required
                    value={oQty}
                    onChange={(e) => setOQty(e.target.value)}
                    placeholder="Jumlah"
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                  />
                  <select
                    value={oStatus}
                    onChange={(e) =>
                      setOStatus(e.target.value as ChristmasOrder["status"])
                    }
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs bg-white"
                  >
                    <option value="Diproses">Diproses</option>
                    <option value="Dikirim">Dikirim</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Ditolak Fraud">Ditolak Fraud</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#b91c1c] text-white text-xs font-bold"
                >
                  Enkripsi &amp; Simpan Pesanan
                </button>
              </form>
            )}

            {modalOpen === "product" && (
              <form onSubmit={handleCreateProduct} className="space-y-3">
                <input
                  value={pSku}
                  onChange={(e) => setPSku(e.target.value)}
                  placeholder="Kode SKU (opsional, contoh: XMAS-OR-100)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <input
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Nama Produk Aksesori Natal"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={pCat}
                    onChange={(e) =>
                      setPCat(e.target.value as ChristmasProduct["category"])
                    }
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs bg-white"
                  >
                    <option value="Pohon Natal">Pohon Natal</option>
                    <option value="Lampu & LED">Lampu &amp; LED</option>
                    <option value="Ornamen & Bola">Ornamen &amp; Bola</option>
                    <option value="Hampers Korporat">Hampers Korporat</option>
                  </select>
                  <select
                    value={pClass}
                    onChange={(e) =>
                      setPClass(e.target.value as DataClassification)
                    }
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs bg-white"
                  >
                    <option value="Publik">Publik</option>
                    <option value="Internal">Internal</option>
                    <option value="Rahasia">Rahasia</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="Harga (Rp)"
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                  />
                  <input
                    type="number"
                    required
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    placeholder="Stok"
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#14532d] text-white text-xs font-bold"
                >
                  Simpan Produk Natal
                </button>
              </form>
            )}

            {modalOpen === "policy" && (
              <form onSubmit={handleCreatePolicy} className="space-y-3">
                <input
                  value={polCode}
                  onChange={(e) => setPolCode(e.target.value)}
                  placeholder="Kode Kebijakan (contoh: POL-SEC-05)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <input
                  required
                  value={polName}
                  onChange={(e) => setPolName(e.target.value)}
                  placeholder="Nama Kebijakan Keamanan"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <input
                  required
                  value={polTarget}
                  onChange={(e) => setPolTarget(e.target.value)}
                  placeholder="Target Role"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    value={polScope}
                    onChange={(e) => setPolScope(e.target.value)}
                    placeholder="Cakupan Data"
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                  />
                  <input
                    required
                    value={polEnc}
                    onChange={(e) => setPolEnc(e.target.value)}
                    placeholder="Standar Enkripsi"
                    className="px-3 py-2.5 rounded-xl border border-[#dce8e0] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#14532d] text-white text-xs font-bold"
                >
                  Aktifkan Kebijakan
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-6 text-center text-xs text-slate-500 border-t border-[#dce8e0] mt-8">
        RibersGuard IAM • Implementasi Sistem Manajemen Keamanan Data &amp; IAM
        E-Commerce Musiman Aksesori Natal — PT Ribers Group •{" "}
        <strong className="text-[#14532d]">
          Regfran Clyverth Riry (241011701363)
        </strong>
      </footer>
    </div>
  );
}
