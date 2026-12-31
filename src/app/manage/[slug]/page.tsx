"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ShieldCheck, Download, LogOut } from "lucide-react";
import { getApiBaseUrl } from "@/lib/api";
import { AdminWishRecord, InvitationStats, RsvpRecord } from "@/types";
import { GuestModerationPanel } from "@/components/management/GuestModerationPanel";
import { useLang } from "@/components/ui/LanguageProvider";

interface ManageStats extends InvitationStats {
  slug: string;
  title: string;
  occasionType: string;
  primaryHostName: string;
  secondaryHostName?: string | null;
}

export default function HostManagePage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const [pin, setPin] = useState("");
  const [scopedToken, setScopedToken] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<ManageStats | null>(null);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [wishes, setWishes] = useState<AdminWishRecord[]>([]);

  const storageKey = `dawty_manage_jwt_${slug}`;

  const manageCall = async <T,>(path: string, token: string, options: RequestInit = {}): Promise<T> => {
    const res = await fetch(`${getApiBaseUrl()}/api/v1/manage/${slug}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
      cache: "no-store",
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      if (res.status === 401) {
        sessionStorage.removeItem(storageKey);
        setScopedToken(null);
      }
      throw new Error(body.message || t("تعذر تنفيذ الطلب.", "Request failed."));
    }
    return res.status === 204 ? (null as T) : res.json();
  };

  const loadAll = async (token: string) => {
    const [s, r, w] = await Promise.all([
      manageCall<ManageStats>("/stats", token),
      manageCall<RsvpRecord[]>("/rsvps", token),
      manageCall<AdminWishRecord[]>("/wishes", token),
    ]);
    setStats(s);
    setRsvps(r);
    setWishes(w);
    setScopedToken(token);
  };

  useEffect(() => {
    const saved = sessionStorage.getItem(storageKey);
    if (saved) {
      loadAll(saved).catch(() => sessionStorage.removeItem(storageKey));
    }
  }, [slug]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/v1/manage/${slug}/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pin.trim() }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || t("رمز الدخول غير صحيح.", "Invalid PIN."));
      }
      const data = (await res.json()) as { token: string };
      sessionStorage.setItem(storageKey, data.token);
      setPin("");
      await loadAll(data.token);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("تعذر الدخول.", "Access denied."));
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (!scopedToken) return;
    setError("");
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/v1/manage/${slug}/rsvps/export`, {
        headers: { Authorization: `Bearer ${scopedToken}` },
      });
      if (!res.ok) throw new Error(t("تعذر تصدير الملف.", "Export failed."));
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dawty-rsvps-${slug}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t("تعذر تصدير الملف.", "Export failed."));
    }
  };

  if (!scopedToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070b14] px-4 text-slate-100">
        <form onSubmit={handleLogin} className="w-full max-w-md space-y-4 rounded-3xl border border-amber-400/30 bg-slate-900 p-8 text-center">
          <ShieldCheck className="mx-auto h-12 w-12 text-amber-400" />
          <h1 className="text-xl font-bold text-amber-300">{t("لوحة متابعة الضيوف — DAWTY", "DAWTY Guest Management")}</h1>
          <p className="text-xs text-slate-400">
            {t("أدخل رمز الدخول السري (PIN) لمتابعة الحضور والاعتذارات وإدارة التهاني لهذه الدعوة.", "Enter the secret PIN to track RSVPs and moderate wishes for this invitation.")}
          </p>
          <input
            type="password"
            required
            minLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder={t("رمز الدخول (PIN)", "Access PIN")}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center text-sm outline-none focus:border-amber-400"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button disabled={loading} className="w-full rounded-full bg-amber-400 py-3 text-sm font-bold text-slate-950 disabled:opacity-50">
            {loading ? t("جاري التحقق...", "Verifying...") : t("دخول", "Enter")}
          </button>
        </form>
      </div>
    );
  }

  const hostLine = stats?.secondaryHostName
    ? `${stats.primaryHostName} & ${stats.secondaryHostName}`
    : stats?.primaryHostName;

  return (
    <div className="min-h-screen bg-[#070b14] p-6 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl font-bold text-amber-400">{stats?.title} — {hostLine}</h1>
            <p className="text-xs text-slate-400">{t("لوحة متابعة الحضور والاعتذارات والتهاني", "Guest Attendance & Wishes Panel")}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950">
              <Download className="h-4 w-4" /> {t("تصدير Excel", "Export CSV")}
            </button>
            <button
              type="button"
              onClick={() => { sessionStorage.removeItem(storageKey); setScopedToken(null); }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs"
            >
              <LogOut className="h-4 w-4" /> {t("خروج", "Logout")}
            </button>
          </div>
        </header>

        {error && <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">{error}</div>}

        <GuestModerationPanel
          stats={stats}
          rsvps={rsvps}
          wishes={wishes}
          onDeleteRsvp={async (rsvpId) => {
            await manageCall(`/rsvps/${rsvpId}`, scopedToken, { method: "DELETE" });
            await loadAll(scopedToken);
          }}
          onToggleWish={async (wishId) => {
            await manageCall(`/wishes/${wishId}/toggle`, scopedToken, { method: "PATCH" });
            await loadAll(scopedToken);
          }}
          onDeleteWish={async (wishId) => {
            await manageCall(`/wishes/${wishId}`, scopedToken, { method: "DELETE" });
            await loadAll(scopedToken);
          }}
        />
      </div>
    </div>
  );
}
