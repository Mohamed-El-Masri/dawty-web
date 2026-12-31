"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiRequest, setToken } from "@/lib/api";
import { AuthResponse } from "@/types";
import { useLang } from "@/components/ui/LanguageProvider";

function safeRedirect(target: string | null): string | null {
  if (!target || !target.startsWith("/") || target.startsWith("//")) return null;
  return target;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLang();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const redirect = safeRedirect(searchParams.get("redirect"));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest<AuthResponse>("/api/v1/auth/register", {
        method: "POST",
        body: JSON.stringify({ fullName, email, phoneNumber: phoneNumber || null, password }),
      });
      setToken(res.token);
      router.push(redirect || "/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("فشل إنشاء الحساب.", "Registration failed."));
    } finally {
      setLoading(false);
    }
  };

  const loginHref = redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#070b14] px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-8">
        <div className="text-center">
          <div className="font-ruqaa text-2xl text-amber-400">DAWTY</div>
          <h1 className="mt-1 text-xl font-bold text-white">{t("إنشاء حساب جديد", "Create Account")}</h1>
        </div>
        <input
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder={t("الاسم بالكامل", "Full Name")}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("البريد الإلكتروني", "Email address")}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
        />
        <input
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder={t("رقم الهاتف (اختياري)", "Phone Number (Optional)")}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
        />
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t("كلمة المرور (8 أحرف على الأقل)", "Password (min 8 characters)")}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
        />
        {error && <p className="text-center text-sm text-red-400">{error}</p>}
        <button
          disabled={loading}
          className="w-full rounded-full bg-amber-400 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
        >
          {loading ? t("جاري الإنشاء...", "Creating...") : t("إنشاء الحساب", "Create Account")}
        </button>
        <p className="text-center text-xs text-slate-400">
          {t("لديك حساب بالفعل؟", "Already have an account?")}{" "}
          <Link href={loginHref} className="text-amber-400 underline">{t("تسجيل الدخول", "Sign In")}</Link>
        </p>
      </form>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070b14] text-amber-400">...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
