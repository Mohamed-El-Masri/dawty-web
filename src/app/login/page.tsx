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

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const redirect = safeRedirect(searchParams.get("redirect"));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest<AuthResponse>("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setToken(res.token);
      if (redirect) {
        router.push(redirect);
      } else {
        router.push(res.user.role === "SuperAdmin" ? "/admin" : "/dashboard");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("فشل تسجيل الدخول.", "Login failed."));
    } finally {
      setLoading(false);
    }
  };

  const registerHref = redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#070b14] px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-8">
        <div className="text-center">
          <div className="font-ruqaa text-2xl text-amber-400">DAWTY</div>
          <h1 className="mt-1 text-xl font-bold text-white">{t("تسجيل الدخول", "Sign In")}</h1>
        </div>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("البريد الإلكتروني", "Email address")}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
        />
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t("كلمة المرور", "Password")}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
        />
        {error && <p className="text-center text-sm text-red-400">{error}</p>}
        <button
          disabled={loading}
          className="w-full rounded-full bg-amber-400 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
        >
          {loading ? t("جاري الدخول...", "Signing in...") : t("دخول", "Sign In")}
        </button>
        <p className="text-center text-xs text-slate-400">
          {t("ليس لديك حساب؟", "Don't have an account?")}{" "}
          <Link href={registerHref} className="text-amber-400 underline">{t("إنشاء حساب جديد", "Create Account")}</Link>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070b14] text-amber-400">...</div>}>
      <LoginForm />
    </Suspense>
  );
}
