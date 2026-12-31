"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import NumberFlow from "@number-flow/react";
import { Check, X, ExternalLink, Save, Plus, Trash2, Music, Users, Ban, CheckCircle } from "lucide-react";
import { ApiError, apiRequest, clearToken } from "@/lib/api";
import { AudioTrackItem, PaymentSettings, PlanItem } from "@/types";
import { AUDIO_CATEGORIES } from "@/lib/design-guardrails";
import { useLang } from "@/components/ui/LanguageProvider";

interface PlatformStats {
  totalUsers: number;
  totalInvitations: number;
  publishedInvitations: number;
  totalRsvps: number;
  totalWishes: number;
  totalPageViews: number;
}

interface PaymentReq {
  id: number;
  referenceCode: string;
  userName: string;
  userEmail: string;
  planName: string;
  couponCode?: string | null;
  finalAmountEgp: number;
  paymentMethod: string;
  senderIdentifier?: string | null;
  customerNote?: string | null;
  receiptImageUrl?: string | null;
  status: string;
  rejectionReason?: string | null;
}

interface CouponItem {
  id: number;
  code: string;
  discountPercent: number;
  maxUses: number;
  currentUses: number;
  maxUsesPerUser: number;
  allowReuseOnRenewal: boolean;
  applicablePlanCodes?: string | null;
}

interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  planId: number;
  planName: string;
  planCode: string;
  planExpiresAt?: string | null;
  remainingInvitationCredits: number;
  isActive: boolean;
  invitationsCount: number;
}

interface AdminInvitation {
  id: number;
  slug: string;
  title: string;
  occasionType: string;
  ownerEmail: string;
  status: string;
  isPublic: boolean;
  views: number;
  rsvps: number;
  hasConsumedCredit: boolean;
}

type AdminTab = "payments" | "plans" | "settings" | "coupons" | "users" | "content";

export default function SuperAdminPage() {
  const router = useRouter();
  const { t } = useLang();
  const [tab, setTab] = useState<AdminTab>("payments");
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [payments, setPayments] = useState<PaymentReq[]>([]);
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [audioTracks, setAudioTracks] = useState<AudioTrackItem[]>([]);
  const [allInvitations, setAllInvitations] = useState<AdminInvitation[]>([]);

  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discountPercent: 20,
    maxUses: 50,
    maxUsesPerUser: 1,
    allowReuseOnRenewal: false,
    applicablePlanCodes: "",
  });
  const [newAudio, setNewAudio] = useState({ title: "", category: "General", fileUrl: "", durationSeconds: 180 });
  const [rejectModal, setRejectModal] = useState<{ id: number; ref: string; reason: string } | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleApiError = (e: unknown) => {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
      router.push("/login?redirect=/admin");
      return;
    }
    setMsg({ type: "err", text: e instanceof Error ? e.message : t("حدث خطأ غير متوقع.", "Unexpected error.") });
  };

  const loadStats = async () => {
    try {
      const s = await apiRequest<PlatformStats>("/api/v1/superadmin/stats", {}, true);
      setStats(s);
    } catch (e) {
      handleApiError(e);
    }
  };

  const loadTab = async (activeTab: AdminTab) => {
    try {
      if (activeTab === "payments") {
        setPayments(await apiRequest<PaymentReq[]>("/api/v1/superadmin/payments", {}, true));
      } else if (activeTab === "plans") {
        setPlans(await apiRequest<PlanItem[]>("/api/v1/catalog/plans"));
      } else if (activeTab === "settings") {
        setSettings(await apiRequest<PaymentSettings>("/api/v1/superadmin/payment-settings", {}, true));
      } else if (activeTab === "coupons") {
        setCoupons(await apiRequest<CouponItem[]>("/api/v1/superadmin/coupons", {}, true));
      } else if (activeTab === "users") {
        const [u, pl] = await Promise.all([
          apiRequest<AdminUser[]>("/api/v1/superadmin/users", {}, true),
          plans.length ? Promise.resolve(plans) : apiRequest<PlanItem[]>("/api/v1/catalog/plans"),
        ]);
        setUsers(u);
        if (!plans.length) setPlans(pl);
      } else if (activeTab === "content") {
        const [tracks, invs] = await Promise.all([
          apiRequest<AudioTrackItem[]>("/api/v1/superadmin/audio-tracks", {}, true),
          apiRequest<AdminInvitation[]>("/api/v1/superadmin/invitations", {}, true),
        ]);
        setAudioTracks(tracks);
        setAllInvitations(invs);
      }
    } catch (e) {
      handleApiError(e);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    loadTab(tab);
  }, [tab]);

  const runBusy = async (key: string, fn: () => Promise<void>) => {
    setBusyKey(key);
    setMsg(null);
    try {
      await fn();
    } catch (e) {
      handleApiError(e);
    } finally {
      setBusyKey(null);
    }
  };

  const updatePlanField = <K extends keyof PlanItem>(id: number, field: K, value: PlanItem[K]) => {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const savePlan = (p: PlanItem) =>
    runBusy(`plan-${p.id}`, async () => {
      await apiRequest(`/api/v1/superadmin/plans/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: p.name,
          nameEn: p.nameEn,
          priceEgp: p.priceEgp,
          durationDays: p.durationDays,
          invitationDurationDays: p.invitationDurationDays,
          maxInvitations: p.maxInvitations,
          creditDeductionViewThreshold: p.creditDeductionViewThreshold,
          maxGuestsPerInvitation: p.maxGuestsPerInvitation,
          maxWishesPerInvitation: p.maxWishesPerInvitation,
          isActive: true,
        }),
      }, true);
      setMsg({ type: "ok", text: t(`تم حفظ تعديلات باقة ${p.name}`, `Saved ${p.nameEn}`) });
    });

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    runBusy("settings", async () => {
      await apiRequest("/api/v1/superadmin/payment-settings", {
        method: "PUT",
        body: JSON.stringify(settings),
      }, true);
      setMsg({ type: "ok", text: t("تم تحديث إعدادات الدفع والدعم بنجاح!", "Settings updated!") });
    });
  };

  return (
    <div className="min-h-screen bg-[#070b14] p-6 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-bold text-amber-400">{t("لوحة إدارة DAWTY (SuperAdmin)", "DAWTY SuperAdmin")}</h1>
          <button type="button" onClick={() => { clearToken(); router.push("/login"); }} className="rounded-xl border border-slate-700 px-4 py-2 text-xs">
            {t("خروج", "Logout")}
          </button>
        </header>

        {stats && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: t("المستخدمين", "Users"), val: stats.totalUsers },
              { label: t("الدعوات", "Invitations"), val: stats.totalInvitations },
              { label: t("المنشورة", "Published"), val: stats.publishedInvitations },
              { label: t("ردود الحضور", "RSVPs"), val: stats.totalRsvps },
              { label: t("التهاني", "Wishes"), val: stats.totalWishes },
              { label: t("الزيارات الفريدة", "Unique Views"), val: stats.totalPageViews },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-900 p-4 text-center">
                <div className="text-xs text-slate-400">{item.label}</div>
                <div className="mt-1 text-2xl font-extrabold text-amber-400"><NumberFlow value={item.val} /></div>
              </div>
            ))}
          </div>
        )}

        {msg && (
          <div className={`rounded-xl border p-3 text-xs ${msg.type === "ok" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-red-500/40 bg-red-500/10 text-red-300"}`}>
            {msg.text}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {[
            { k: "payments", l: t("مراجعة التحويلات", "Payments") },
            { k: "plans", l: t("الباقات والأسعار", "Plans & Pricing") },
            { k: "settings", l: t("إنستاباي وفودافون كاش", "Payment Settings") },
            { k: "coupons", l: t("أكواد الخصم", "Coupons") },
            { k: "users", l: t("المستخدمين", "Users") },
            { k: "content", l: t("الصوتيات والدعوات", "Audio & Invitations") },
          ].map((tb) => (
            <button
              key={tb.k}
              type="button"
              onClick={() => setTab(tb.k as AdminTab)}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === tb.k ? "bg-amber-400 text-slate-950" : "bg-slate-900 text-slate-300"}`}
            >
              {tb.l}
            </button>
          ))}
        </div>

        {tab === "payments" && (
          <div className="space-y-3">
            {payments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
                {t("لا توجد طلبات دفع حالياً.", "No payment requests yet.")}
              </div>
            ) : (
              payments.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 text-xs">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-amber-300">
                      {p.referenceCode} — {p.planName} ({p.finalAmountEgp} EGP) {p.couponCode ? `[${p.couponCode}]` : ""}
                    </div>
                    <div>{p.userName} ({p.userEmail})</div>
                    <div>{p.paymentMethod} {p.senderIdentifier ? `| ${p.senderIdentifier}` : ""}</div>
                    {p.customerNote && <div className="text-slate-300">{p.customerNote}</div>}
                    <div className="text-slate-400">{p.status} {p.rejectionReason ? `— ${p.rejectionReason}` : ""}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.receiptImageUrl && (
                      <a href={p.receiptImageUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2">
                        <ExternalLink className="h-3.5 w-3.5" /> {t("الإيصال", "Receipt")}
                      </a>
                    )}
                    {p.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          disabled={busyKey === `approve-${p.id}`}
                          onClick={() =>
                            runBusy(`approve-${p.id}`, async () => {
                              await apiRequest(`/api/v1/superadmin/payments/${p.id}/approve`, { method: "POST" }, true);
                              setMsg({ type: "ok", text: t("تمت الموافقة وتفعيل رصيد العميل تلقائياً!", "Approved & credits activated!") });
                              await Promise.all([loadTab("payments"), loadStats()]);
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-2 font-bold text-slate-950 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" /> {t("موافقة وتفعيل", "Approve")}
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `reject-${p.id}`}
                          onClick={() => setRejectModal({ id: p.id, ref: p.referenceCode, reason: "" })}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-500/20 px-3 py-2 font-bold text-red-300 disabled:opacity-50"
                        >
                          <X className="h-3.5 w-3.5" /> {t("رفض", "Reject")}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "plans" && (
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.id} className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900 p-5 text-xs">
                <div className="font-bold text-amber-400">{p.code}</div>
                <label className="block text-[11px] text-slate-400">{t("الاسم بالعربي", "Arabic Name")}</label>
                <input value={p.name} onChange={(e) => updatePlanField(p.id, "name", e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2" />
                <label className="block text-[11px] text-slate-400">English Name</label>
                <input value={p.nameEn} onChange={(e) => updatePlanField(p.id, "nameEn", e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2" />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-400">{t("السعر (EGP)", "Price (EGP)")}</label>
                    <input type="number" min={0} value={p.priceEgp} onChange={(e) => updatePlanField(p.id, "priceEgp", Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400">{t("نافذة الرصيد (أيام)", "Window Days")}</label>
                    <input type="number" min={0} value={p.durationDays} onChange={(e) => updatePlanField(p.id, "durationDays", Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-400">{t("صلاحية الدعوة", "Invite Days")}</label>
                    <input type="number" min={0} value={p.invitationDurationDays} onChange={(e) => updatePlanField(p.id, "invitationDurationDays", Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2" />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400">{t("الرصيد", "Credits")}</label>
                    <input type="number" min={1} value={p.maxInvitations} onChange={(e) => updatePlanField(p.id, "maxInvitations", Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2" />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400">{t("حد التجميد", "Lock Views")}</label>
                    <input type="number" min={0} value={p.creditDeductionViewThreshold} onChange={(e) => updatePlanField(p.id, "creditDeductionViewThreshold", Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2" />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busyKey === `plan-${p.id}`}
                  onClick={() => savePlan(p)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 font-bold text-slate-950 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" /> {t("حفظ الباقة", "Save Plan")}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "settings" && settings && (
          <form onSubmit={saveSettings} className="max-w-xl space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm">
            <input value={settings.instaPayHandle} onChange={(e) => setSettings({ ...settings, instaPayHandle: e.target.value })} placeholder="InstaPay Handle" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5" />
            <input value={settings.instaPayAccountName} onChange={(e) => setSettings({ ...settings, instaPayAccountName: e.target.value })} placeholder="InstaPay Account Name" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5" />
            <input value={settings.vodafoneCashNumber} onChange={(e) => setSettings({ ...settings, vodafoneCashNumber: e.target.value })} placeholder="Vodafone Cash Number" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5" />
            <input value={settings.supportWhatsAppNumber} onChange={(e) => setSettings({ ...settings, supportWhatsAppNumber: e.target.value })} placeholder="Support WhatsApp (2010...)" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5" />
            <textarea rows={2} value={settings.paymentInstructionsAr} onChange={(e) => setSettings({ ...settings, paymentInstructionsAr: e.target.value })} placeholder="تعليمات الدفع بالعربي" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs" />
            <textarea rows={2} value={settings.paymentInstructionsEn} onChange={(e) => setSettings({ ...settings, paymentInstructionsEn: e.target.value })} placeholder="Payment Instructions (English)" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs" />
            <button disabled={busyKey === "settings"} className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-50">
              <Save className="h-4 w-4" /> {t("حفظ الإعدادات", "Save Settings")}
            </button>
          </form>
        )}

        {tab === "coupons" && (
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runBusy("create-coupon", async () => {
                  await apiRequest("/api/v1/superadmin/coupons", {
                    method: "POST",
                    body: JSON.stringify({
                      ...newCoupon,
                      applicablePlanCodes: newCoupon.applicablePlanCodes.trim() || null,
                    }),
                  }, true);
                  setNewCoupon({ code: "", discountPercent: 20, maxUses: 50, maxUsesPerUser: 1, allowReuseOnRenewal: false, applicablePlanCodes: "" });
                  setMsg({ type: "ok", text: t("تم إنشاء كود الخصم بنجاح.", "Coupon created.") });
                  await loadTab("coupons");
                });
              }}
              className="grid gap-2.5 rounded-2xl border border-slate-800 bg-slate-900 p-4 text-xs sm:grid-cols-6"
            >
              <input required value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })} placeholder="DAWTY100" className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2" />
              <input type="number" min={1} max={100} value={newCoupon.discountPercent} onChange={(e) => setNewCoupon({ ...newCoupon, discountPercent: Number(e.target.value) })} placeholder="% الخصم" className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2" />
              <input type="number" min={1} value={newCoupon.maxUses} onChange={(e) => setNewCoupon({ ...newCoupon, maxUses: Number(e.target.value) })} placeholder="إجمالي الاستخدامات" className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2" />
              <input type="number" min={1} value={newCoupon.maxUsesPerUser} onChange={(e) => setNewCoupon({ ...newCoupon, maxUsesPerUser: Number(e.target.value) })} placeholder="حد المستخدم الواحد" className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2" />
              <input value={newCoupon.applicablePlanCodes} onChange={(e) => setNewCoupon({ ...newCoupon, applicablePlanCodes: e.target.value })} placeholder="SINGLE,PRO (اختياري)" className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2" />
              <button disabled={busyKey === "create-coupon"} className="inline-flex items-center justify-center gap-1 rounded-xl bg-amber-400 px-4 py-2 font-bold text-slate-950 disabled:opacity-50">
                <Plus className="h-3.5 w-3.5" /> {t("إضافة", "Add")}
              </button>
              <label className="col-span-full flex items-center gap-2 text-slate-300">
                <input type="checkbox" checked={newCoupon.allowReuseOnRenewal} onChange={(e) => setNewCoupon({ ...newCoupon, allowReuseOnRenewal: e.target.checked })} />
                {t("السماح بإعادة استخدام الكود عند تجديد نفس الباقة", "Allow coupon reuse on plan renewal")}
              </label>
            </form>

            <div className="space-y-2">
              {coupons.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs">
                  <div>
                    <strong>{c.code}</strong> — {c.discountPercent}% ({c.currentUses}/{c.maxUses})
                    {" | "}
                    {t(`حد/مستخدم: ${c.maxUsesPerUser}`, `Per user: ${c.maxUsesPerUser}`)}
                    {" | "}
                    {c.allowReuseOnRenewal ? t("يُسمح بالتجديد", "Renewal OK") : t("أول اشتراك فقط", "First purchase only")}
                    {c.applicablePlanCodes ? ` | [${c.applicablePlanCodes}]` : ""}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      runBusy(`del-c-${c.id}`, async () => {
                        await apiRequest(`/api/v1/superadmin/coupons/${c.id}`, { method: "DELETE" }, true);
                        await loadTab("coupons");
                      })
                    }
                    className="text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "users" && (
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-950 text-amber-400">
                <tr>
                  <th className="p-3">{t("الاسم", "Name")}</th>
                  <th className="p-3">{t("البريد", "Email")}</th>
                  <th className="p-3">{t("الباقة", "Plan")}</th>
                  <th className="p-3">{t("الرصيد", "Credits")}</th>
                  <th className="p-3">{t("تغيير الباقة / الحالة", "Plan & Status")}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-slate-800">
                    <td className="p-3 font-bold">{u.fullName}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">{u.planName} ({u.planCode})</td>
                    <td className="p-3">{u.remainingInvitationCredits} ({u.invitationsCount} inv)</td>
                    <td className="flex flex-wrap gap-1.5 p-3">
                      {plans.map((pl) => (
                        <button
                          key={pl.id}
                          type="button"
                          disabled={busyKey === `uplan-${u.id}-${pl.id}`}
                          onClick={() =>
                            runBusy(`uplan-${u.id}-${pl.id}`, async () => {
                              await apiRequest(`/api/v1/superadmin/users/${u.id}/plan`, {
                                method: "PATCH",
                                body: JSON.stringify({ planId: pl.id, addCredits: false }),
                              }, true);
                              setMsg({ type: "ok", text: t("تم تحديث باقة المستخدم.", "User plan updated.") });
                              await loadTab("users");
                            })
                          }
                          className={`rounded-lg border px-2 py-1 ${u.planId === pl.id ? "border-amber-400 text-amber-300" : "border-slate-700 hover:border-amber-400"}`}
                        >
                          {pl.code}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={busyKey === `ustatus-${u.id}`}
                        onClick={() =>
                          runBusy(`ustatus-${u.id}`, async () => {
                            await apiRequest(`/api/v1/superadmin/users/${u.id}/status`, {
                              method: "PATCH",
                              body: JSON.stringify({ isActive: !u.isActive }),
                            }, true);
                            setMsg({ type: "ok", text: t("تم تحديث حالة الحساب بدون المساس بالباقة أو الرصيد.", "Account status updated safely.") });
                            await loadTab("users");
                          })
                        }
                        className={`rounded-lg px-2.5 py-1 font-bold ${u.isActive ? "bg-red-500/20 text-red-300" : "bg-emerald-500/20 text-emerald-300"}`}
                      >
                        {u.isActive ? t("إيقاف", "Suspend") : t("تفعيل", "Activate")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "content" && (
          <div className="space-y-6">
            <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-amber-400"><Music className="h-4 w-4" /> {t("مكتبة الصوتيات والموسيقى", "System Audio Library")}</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runBusy("add-audio", async () => {
                    await apiRequest("/api/v1/superadmin/audio-tracks", { method: "POST", body: JSON.stringify(newAudio) }, true);
                    setNewAudio({ title: "", category: "General", fileUrl: "", durationSeconds: 180 });
                    setMsg({ type: "ok", text: t("تمت إضافة الصوت للمكتبة.", "Audio track added.") });
                    await loadTab("content");
                  });
                }}
                className="flex flex-wrap gap-2 text-xs"
              >
                <input required value={newAudio.title} onChange={(e) => setNewAudio({ ...newAudio, title: e.target.value })} placeholder={t("عنوان المقطع الصوتي", "Audio Title")} className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2" />
                <select value={newAudio.category} onChange={(e) => setNewAudio({ ...newAudio, category: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2">
                  {AUDIO_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.labelAr} / {cat.labelEn}</option>
                  ))}
                </select>
                <input required value={newAudio.fileUrl} onChange={(e) => setNewAudio({ ...newAudio, fileUrl: e.target.value })} placeholder="HTTPS MP3 URL" className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2" />
                <button disabled={busyKey === "add-audio"} className="rounded-xl bg-amber-400 px-4 py-2 font-bold text-slate-950">{t("إضافة", "Add")}</button>
              </form>
              <div className="space-y-2">
                {audioTracks.map((tr) => (
                  <div key={tr.id} className="flex items-center justify-between rounded-xl bg-slate-950 px-4 py-2.5 text-xs">
                    <span><strong>{tr.title}</strong> — {tr.category}</span>
                    <button
                      type="button"
                      onClick={() =>
                        runBusy(`del-a-${tr.id}`, async () => {
                          await apiRequest(`/api/v1/superadmin/audio-tracks/${tr.id}`, { method: "DELETE" }, true);
                          await loadTab("content");
                        })
                      }
                      className="text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-amber-400"><Users className="h-4 w-4" /> {t("مراقبة جميع الدعوات", "All Invitations Monitor")}</h3>
              <div className="space-y-2">
                {allInvitations.map((inv) => (
                  <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950 px-4 py-3 text-xs">
                    <div>
                      <strong>{inv.title}</strong> (/{inv.slug}) [{inv.occasionType}] — {inv.ownerEmail} | {inv.views} views | {inv.isPublic ? "Public" : "Trial"} | {inv.status}
                    </div>
                    <div className="flex gap-2">
                      {inv.status !== "Suspended" ? (
                        <button
                          type="button"
                          onClick={() =>
                            runBusy(`inv-s-${inv.id}`, async () => {
                              await apiRequest(`/api/v1/superadmin/invitations/${inv.id}/status`, { method: "PATCH", body: JSON.stringify({ status: 3 }) }, true);
                              await loadTab("content");
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-red-500/20 px-2.5 py-1 text-red-300"
                        >
                          <Ban className="h-3.5 w-3.5" /> {t("إيقاف", "Suspend")}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            runBusy(`inv-a-${inv.id}`, async () => {
                              await apiRequest(`/api/v1/superadmin/invitations/${inv.id}/status`, { method: "PATCH", body: JSON.stringify({ status: 2 }) }, true);
                              await loadTab("content");
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-emerald-300"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> {t("تفعيل", "Activate")}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {rejectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-md space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-base font-bold text-red-300">
                {t(`رفض طلب الترقية (${rejectModal.ref})`, `Reject Request (${rejectModal.ref})`)}
              </h3>
              <textarea
                rows={3}
                value={rejectModal.reason}
                onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
                placeholder={t("اكتب سبب الرفض ليظهر للعميل...", "Enter rejection reason...")}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs outline-none focus:border-red-400"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setRejectModal(null)} className="rounded-xl border border-slate-700 px-4 py-2 text-xs">
                  {t("إلغاء", "Cancel")}
                </button>
                <button
                  type="button"
                  disabled={!rejectModal.reason.trim() || busyKey === `reject-${rejectModal.id}`}
                  onClick={() =>
                    runBusy(`reject-${rejectModal.id}`, async () => {
                      await apiRequest(`/api/v1/superadmin/payments/${rejectModal.id}/reject`, {
                        method: "POST",
                        body: JSON.stringify({ reason: rejectModal.reason.trim() }),
                      }, true);
                      setRejectModal(null);
                      setMsg({ type: "ok", text: t("تم رفض الطلب وتسجيل السبب.", "Request rejected.") });
                      await loadTab("payments");
                    })
                  }
                  className="rounded-xl bg-red-500 px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
                >
                  {t("تأكيد الرفض", "Confirm Rejection")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
