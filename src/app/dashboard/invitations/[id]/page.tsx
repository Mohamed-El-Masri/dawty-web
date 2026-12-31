"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, Download, KeyRound, Copy, Share2, Wand2 } from "lucide-react";
import { ApiError, apiRequest, getApiBaseUrl, getToken } from "@/lib/api";
import { AdminWishRecord, InvitationDetail, InvitationStats, RsvpRecord } from "@/types";
import { GuestModerationPanel } from "@/components/management/GuestModerationPanel";
import { useLang } from "@/components/ui/LanguageProvider";

function generateSecurePin(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 8; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export default function InvitationManagePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLang();

  const [detail, setDetail] = useState<InvitationDetail | null>(null);
  const [stats, setStats] = useState<InvitationStats | null>(null);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [wishes, setWishes] = useState<AdminWishRecord[]>([]);
  const [pinInput, setPinInput] = useState("");
  const [revealedPin, setRevealedPin] = useState<string | null>(null);
  const [pinMsg, setPinMsg] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    setErr("");
    try {
      const [d, s, r, w] = await Promise.all([
        apiRequest<InvitationDetail>(`/api/v1/invitations/${id}`, {}, true),
        apiRequest<InvitationStats>(`/api/v1/invitations/${id}/stats`, {}, true),
        apiRequest<RsvpRecord[]>(`/api/v1/invitations/${id}/rsvps`, {}, true),
        apiRequest<AdminWishRecord[]>(`/api/v1/invitations/${id}/wishes`, {}, true),
      ]);
      setDetail(d);
      setStats(s);
      setRsvps(r);
      setWishes(w);
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 401) {
        router.push(`/login?redirect=${encodeURIComponent(`/dashboard/invitations/${id}`)}`);
      } else {
        setErr(e instanceof Error ? e.message : t("تعذر تحميل بيانات الدعوة.", "Failed to load invitation."));
      }
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleSavePin = async (newPin: string | null) => {
    setPinMsg("");
    try {
      const res = await apiRequest<{ hasGuestManagerPin: boolean }>(`/api/v1/invitations/${id}/manager-pin`, {
        method: "PATCH",
        body: JSON.stringify({ pin: newPin }),
      }, true);
      setDetail((prev) => (prev ? { ...prev, hasGuestManagerPin: res.hasGuestManagerPin } : prev));
      setRevealedPin(newPin && res.hasGuestManagerPin ? newPin : null);
      setPinInput("");
      setPinMsg(
        res.hasGuestManagerPin
          ? t("تم تشفير وحفظ رمز الدخول بنجاح. انسخه الآن فلن يظهر مجدداً لأسباب أمنية.", "Encrypted PIN saved. Copy it now—it will not be displayed again for security.")
          : t("تم إيقاف رابط إدارة الضيوف المستقل وإلغاء الجلسات النشطة.", "Independent management link disabled and active sessions revoked.")
      );
    } catch (e: unknown) {
      setPinMsg(e instanceof Error ? e.message : t("تعذر تحديث الرمز.", "Failed to update PIN."));
    }
  };

  const handleExport = async () => {
    setErr("");
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/v1/invitations/${id}/rsvps/export`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error(t("تعذر تصدير الملف.", "Export failed."));
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dawty-rsvps-${detail?.slug || id}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : t("تعذر تصدير الملف.", "Export failed."));
    }
  };

  const manageUrl = typeof window !== "undefined" && detail ? `${window.location.origin}/manage/${detail.slug}` : "";

  return (
    <div className="min-h-screen bg-[#070b14] p-6 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-amber-400">
            <ArrowRight className="h-4 w-4" /> {t("العودة للوحة التحكم", "Back to Dashboard")}
          </Link>
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950">
            <Download className="h-4 w-4" /> {t("تصدير Excel (CSV)", "Export Excel (CSV)")}
          </button>
        </div>

        {err && <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">{err}</div>}

        {detail && (
          <div className="rounded-2xl border border-amber-400/30 bg-slate-900 p-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                <KeyRound className="h-4 w-4" /> {t("رابط إدارة الضيوف المستقل (مشفر بـ PIN)", "Independent Host Management Link (Encrypted PIN)")}
              </div>
              {detail.hasGuestManagerPin && (
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  {t("مفعّل", "Active")}
                </span>
              )}
            </div>
            <p className="mb-4 text-xs text-slate-400">
              {t(
                "أنشئ رمز دخول سري (6 أحرف أو أرقام على الأقل) وأرسل الرابط لصاحب المناسبة لمتابعة الحضور والتهاني لدعوته فقط بدون الوصول لحسابك.",
                "Create a secret PIN (min 6 chars) and share the link so the event host can manage RSVPs and wishes for this invitation only."
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder={t("رمز PIN جديد (6+ أحرف/أرقام)", "New PIN (6+ chars)")}
                className="w-56 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => setPinInput(generateSecurePin())}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs text-amber-300"
              >
                <Wand2 className="h-3.5 w-3.5" /> {t("توليد تلقائي", "Generate")}
              </button>
              <button
                type="button"
                onClick={() => handleSavePin(pinInput)}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
              >
                {t("حفظ وتشفير الرمز", "Save PIN")}
              </button>
              {detail.hasGuestManagerPin && (
                <button
                  type="button"
                  onClick={() => handleSavePin(null)}
                  className="rounded-xl border border-red-900 px-3 py-2 text-xs text-red-400"
                >
                  {t("إيقاف الرابط", "Disable")}
                </button>
              )}
            </div>

            {revealedPin && (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <span>PIN: <strong dir="ltr">{revealedPin}</strong></span>
                <button
                  type="button"
                  onClick={() => { navigator.clipboard.writeText(`${manageUrl}\nPIN: ${revealedPin}`); setPinMsg(t("تم نسخ الرابط والرمز!", "Link & PIN copied!")); }}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 px-2.5 py-1"
                >
                  <Copy className="h-3.5 w-3.5" /> {t("نسخ", "Copy")}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${t("رابط إدارة ضيوف وتهاني دعوتكم عبر DAWTY:", "Your DAWTY guest management link:")}\n${manageUrl}\nPIN: ${revealedPin}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 font-bold text-slate-950"
                >
                  <Share2 className="h-3.5 w-3.5" /> {t("إرسال عبر واتساب", "Share via WhatsApp")}
                </a>
              </div>
            )}
            {pinMsg && <p className="mt-2 text-xs text-amber-300">{pinMsg}</p>}
          </div>
        )}

        <GuestModerationPanel
          stats={stats}
          rsvps={rsvps}
          wishes={wishes}
          onDeleteRsvp={async (rsvpId) => {
            await apiRequest(`/api/v1/invitations/${id}/rsvps/${rsvpId}`, { method: "DELETE" }, true);
            await load();
          }}
          onToggleWish={async (wishId) => {
            await apiRequest(`/api/v1/invitations/${id}/wishes/${wishId}/toggle`, { method: "PATCH" }, true);
            await load();
          }}
          onDeleteWish={async (wishId) => {
            await apiRequest(`/api/v1/invitations/${id}/wishes/${wishId}`, { method: "DELETE" }, true);
            await load();
          }}
        />
      </div>
    </div>
  );
}
