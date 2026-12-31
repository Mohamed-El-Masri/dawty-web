"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, LogIn, PhoneCall, Clock } from "lucide-react";
import { apiRequest, getApiBaseUrl, getToken } from "@/lib/api";
import { PublicInvitation } from "@/types";
import { InvitationRenderer } from "@/components/invitation/InvitationRenderer";
import { useLang } from "@/components/ui/LanguageProvider";

export function PublicInvitationClient({ slug, initialData }: { slug: string; initialData: PublicInvitation | null }) {
  const { t } = useLang();
  const [data, setData] = useState<PublicInvitation | null>(initialData);
  const [status, setStatus] = useState<"loading" | "ok" | "private" | "expired" | "notfound">(initialData ? "ok" : "loading");
  const [msg, setMsg] = useState("");
  const [waNumber, setWaNumber] = useState("");

  useEffect(() => {
    if (initialData) return;
    const token = getToken();
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    fetch(`${getApiBaseUrl()}/api/v1/public/invitations/${slug}`, { headers, cache: "no-store" })
      .then(async (res) => {
        if (res.ok) {
          const inv = await res.json();
          setData(inv);
          setStatus("ok");
        } else if (res.status === 403) {
          const body = await res.json().catch(() => ({}));
          setMsg(body.message || "");
          setStatus(body.code === "PLAN_EXPIRED" ? "expired" : "private");
          apiRequest<{ supportWhatsAppNumber: string }>("/api/v1/catalog/support-info")
            .then((s) => { if (s?.supportWhatsAppNumber) setWaNumber(s.supportWhatsAppNumber); })
            .catch(() => {});
        } else {
          setStatus("notfound");
        }
      })
      .catch(() => setStatus("notfound"));
  }, [slug, initialData]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#061814] text-amber-400">
        {t("جاري تحميل الدعوة...", "Loading invitation...")}
      </div>
    );
  }

  if (status === "expired") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070b14] px-4 text-center text-slate-100">
        <div className="max-w-lg rounded-3xl border border-amber-400/30 bg-slate-900 p-8 shadow-2xl">
          <Clock className="mx-auto mb-4 h-12 w-12 text-amber-400" />
          <h1 className="mb-3 text-2xl font-bold text-amber-300">
            {t("انتهت مدة صلاحية الدعوة", "Invitation Expired")}
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-slate-300">
            {msg || t("انتهت المدة المحددة لصلاحية هذه الدعوة. يمكن لصاحب الدعوة التجديد من داخل DAWTY.", "This invitation's active period has ended. The host can renew it inside DAWTY.")}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/upgrade" className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-2.5 text-sm font-bold text-slate-950">
              {t("تجديد الباقة", "Renew Plan")}
            </Link>
            {waNumber && (
              <a
                href={`https://wa.me/${waNumber.replace(/[^\d]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-500/50 px-6 py-2.5 text-sm font-bold text-emerald-300"
              >
                <PhoneCall className="h-4 w-4" /> {t("تواصل عبر واتساب", "Contact Support")}
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (status === "private") {
    const loginHref = `/login?redirect=${encodeURIComponent(`/i/${slug}`)}`;
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070b14] px-4 text-center text-slate-100">
        <div className="max-w-lg rounded-3xl border border-amber-400/30 bg-slate-900 p-8 shadow-2xl">
          <Lock className="mx-auto mb-4 h-12 w-12 text-amber-400" />
          <h1 className="mb-3 text-2xl font-bold text-amber-300">
            {t("دعوة في وضع المعاينة الخاصة", "Invitation in Private Preview Mode")}
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-slate-300">
            {msg || t("هذه الدعوة في الوضع التجريبي الخاص داخل DAWTY ومتاحة فقط لصاحبها وللبريدين المدعوين.", "This invitation is in private preview mode on DAWTY and accessible only to the host and 2 invited emails.")}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href={loginHref} className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-2.5 text-sm font-bold text-slate-950">
              <LogIn className="h-4 w-4" /> {t("تسجيل الدخول (للمدعوين للمراجعة)", "Sign In (Invited Reviewers)")}
            </Link>
            {waNumber && (
              <a
                href={`https://wa.me/${waNumber.replace(/[^\d]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-500/50 px-6 py-2.5 text-sm font-bold text-emerald-300"
              >
                <PhoneCall className="h-4 w-4" /> {t("تواصل عبر واتساب", "Contact Support")}
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (status === "notfound" || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070b14] text-slate-300">
        {t("الدعوة غير موجودة أو غير منشورة حالياً.", "Invitation not found or not published.")}
      </div>
    );
  }

  return <InvitationRenderer invitation={data} />;
}
