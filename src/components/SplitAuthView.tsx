"use client";

import React, { useState } from "react";
import { ArrowRight, KeyRound, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { DEPARTMENT_LIST, iamService } from "@/lib/iamService";
import type { DepartmentName, IamRole, UserProfile } from "@/types/iam";

interface SplitAuthViewProps {
  cloudReady: boolean;
  onAuthenticated: (profile?: UserProfile) => void;
  onClosePreview?: () => void;
}

export default function SplitAuthView({
  cloudReady,
  onAuthenticated,
  onClosePreview,
}: SplitAuthViewProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("Regfran Clyverth Riry");
  const [role, setRole] = useState<IamRole>("admin");
  const [department, setDepartment] = useState<DepartmentName>("HQ Jakarta");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setMessage(null);

    if (!cloudReady) {
      onAuthenticated({
        id: "demo-user",
        email: email || "regfran@ribersgroup.co.id",
        full_name: fullName || "Regfran Clyverth Riry",
        role,
        department,
      });
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const res = await iamService.signIn(email, password);
        if (res.error) {
          setErrorMsg(res.error);
        } else {
          onAuthenticated();
        }
      } else {
        const res = await iamService.signUp({
          email,
          password,
          fullName,
          role,
          department,
        });
        if (res.error) {
          setErrorMsg(res.error);
        } else {
          setMessage("Akun IAM berhasil dibuat! Mengarahkan ke Command Center...");
          onAuthenticated();
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8fbf9] festive-grid-bg">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden border border-[#dce8e0] bg-white shadow-2xl">
        {/* Left Panel — Pine Forest Green + Christmas Berry Red Ribbon */}
        <div className="md:col-span-6 relative bg-gradient-to-br from-[#0f3d23] via-[#14532d] to-[#7f1d1d] text-white p-8 flex flex-col justify-between overflow-hidden">
          <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-[#dc2626]/25 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-10 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-bold tracking-wide uppercase mb-6">
              <Sparkles className="w-3.5 h-3.5 text-red-300" />
              PT Ribers Group • Christmas IAM
            </div>

            <div className="flex items-center gap-3.5 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-white text-[#14532d] flex items-center justify-center font-extrabold text-lg shadow-lg border-2 border-[#dc2626]">
                RG
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  RibersGuard IAM
                </h1>
                <p className="text-xs text-emerald-100">
                  E-Commerce Musiman Aksesori Natal
                </p>
              </div>
            </div>

            <p className="text-sm text-emerald-50/90 leading-relaxed mt-4">
              Portal manajemen keamanan data dan{" "}
              <strong className="text-white">Identity &amp; Access Management (IAM)</strong>{" "}
              untuk melindungi transaksi puncak musim Natal, data PII pelanggan
              (<strong className="text-white">AES-256-GCM</strong>), serta pembatasan hak
              akses staf kontrak musiman secara otomatis.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold">
                Zero-Trust RBAC
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#dc2626]/35 border border-red-300/30 text-[11px] font-semibold">
                PII Data Masking
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold">
                UU PDP No. 27/2022
              </span>
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-200 font-semibold">
              <ShieldCheck className="w-4 h-4 text-red-300" />
              Node Terproteksi: HQ JKT • Cikarang • Surabaya • CS Natal
            </div>
            <div className="p-3.5 rounded-2xl bg-black/30 border border-white/15 text-emerald-50">
              <div className="font-semibold">Penyusun: Regfran Clyverth Riry</div>
              <div className="font-mono text-red-200 mt-0.5">NIM: 241011701363</div>
            </div>
          </div>
        </div>

        {/* Right Panel — Snow White Auth Form */}
        <div className="md:col-span-6 p-8 flex flex-col justify-center bg-white">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-extrabold text-[#0f291a]">
                {mode === "login" ? "Masuk Portal IAM Natal" : "Registrasi Akses Staf"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {cloudReady
                  ? "Terhubung ke Supabase Auth & Row-Level Security"
                  : "Mode Demo Lokal aktif (Supabase env belum diisi)"}
              </p>
            </div>
            {onClosePreview && (
              <button
                type="button"
                onClick={onClosePreview}
                className="px-3 py-1.5 rounded-lg border border-[#dce8e0] text-xs font-semibold text-[#14532d] hover:bg-emerald-50"
              >
                Tutup
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#eef5f0] mb-5">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-bold transition ${
                mode === "login"
                  ? "bg-white text-[#14532d] shadow-sm border border-[#dce8e0]"
                  : "text-slate-600"
              }`}
            >
              Masuk (Login)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-bold transition ${
                mode === "register"
                  ? "bg-white text-[#b91c1c] shadow-sm border border-[#fecaca]"
                  : "text-slate-600"
              }`}
            >
              Daftar Akun
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Regfran Clyverth Riry"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-sm focus:outline-none focus:ring-2 focus:ring-[#14532d]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Role RBAC
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as IamRole)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce8e0] text-sm bg-white"
                    >
                      <option value="admin">IAM Security Admin</option>
                      <option value="auditor">Security Auditor</option>
                      <option value="staff">Staf Gudang Musiman</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Unit / Departemen
                    </label>
                    <select
                      value={department}
                      onChange={(e) =>
                        setDepartment(e.target.value as DepartmentName)
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce8e0] text-sm bg-white"
                    >
                      {DEPARTMENT_LIST.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Email Korporat PT Ribers Group
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="regfran@ribersgroup.co.id"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-sm focus:outline-none focus:ring-2 focus:ring-[#14532d]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Kata Sandi
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8e0] text-sm focus:outline-none focus:ring-2 focus:ring-[#14532d]"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                {errorMsg}
              </div>
            )}
            {message && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#14532d] to-[#b91c1c] hover:opacity-95 text-white text-sm font-bold flex items-center justify-center gap-2 transition shadow-md"
            >
              <KeyRound className="w-4 h-4" />
              {loading
                ? "Memverifikasi Kredensial..."
                : mode === "login"
                ? "Masuk dengan Zero-Trust IAM"
                : "Daftarkan & Aktifkan Akses"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#eef5f0] flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1 font-medium text-[#14532d]">
              <Lock className="w-3.5 h-3.5 text-[#b91c1c]" />
              Enkripsi Sesi TLS 1.3 + JWT
            </span>
            <span>PT Ribers Group • 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
}
