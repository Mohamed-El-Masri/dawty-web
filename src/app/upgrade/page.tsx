"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Upload, CheckCircle2, Clock, XCircle, Tag, Copy, PhoneCall, TicketCheck } from "lucide-react";
import { ApiError, apiRequest, getToken } from "@/lib/api";
import { PaymentSettings, PlanItem } from "@/types";
import { toLocalDateTimeInput } from "@/lib/design-guardrails";
import { useLang } from "@/components/ui/LanguageProvider";

interface MyPaymentItem {
  id: number;
  referenceCode: string;
  planName: string;
  planNameEn: string;
  finalAmountEgp: number;
  paymentMethod: string;
  senderIdentifier?: string | null;
  customerNote?: string | null;
  status: "Pending" | "Approved" | "Rejected";
  rejectionReason?: string | null;
  createdAt: string;
}

export default function UpgradePage() {
  const router = useRouter();
  const { lang, t } = useLang();
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [myRequests, setMyRequests] = useState<MyPaymentItem[]>([]);

  const [selectedPlanId, setSelectedPlanId] = useState<number>(2);
  const [paymentMethod, setPaymentMethod] = useState<1 | 2>(1);
  const [senderIdentifier, setSenderIdentifier] = useState("");
  const [transferTime, setTransferTime] = useState(() => toLocalDateTimeInput(new Date().toISOString()));
  const [couponCode, setCouponCode] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [couponInfo, setCouponInfo] = useState<{ discountAmount: number; finalAmount: number; requiresReceipt: boolean } | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [lastRefCode, setLastRefCode] = useState("");

  const load = async (preservePlan = false) => {
    if (!getToken()) {
      router.push("/login?redirect=/upgrade");
      return;
    }
    try {
      const [p, s, reqs] = await Promise.all([
        apiRequest<PlanItem[]>("/api/v1/catalog/plans"),
        apiRequest<PaymentSettings>("/api/v1/payments/instructions", {}, true),
        apiRequest<MyPaymentItem[]>("/api/v1/payments/my-requests", {}, true),
      ]);
      const paid = p.filter((x) => x.priceEgp > 0);
      setPlans(paid);
      if (!preservePlan && paid.length > 0) setSelectedPlanId(paid[0].id);
      setSettings(s);
      setMyRequests(reqs);
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 401) {
        router.push("/login?redirect=/upgrade");
      } else {
        setMsg({ type: "err", text: e instanceof Error ? e.message : t("تعذر تحميل صفحة الترقية.", "Failed to load upgrade page.") });
      }
    }
  };

  useEffect(() => {
    load(false);
  }, []);

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);
  const finalAmount = couponInfo ? couponInfo.finalAmount : selectedPlan?.priceEgp ?? 0;
  const isFullCoupon = Boolean(couponInfo && finalAmount === 0);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim() || !selectedPlan) return;
    setMsg(null);
    try {
      const res = await apiRequest<{ discountAmount: number; finalAmount: number; requiresReceipt: boolean }>("/api/v1/payments/validate-coupon", {
        method: "POST",
        body: JSON.stringify({ planId: selectedPlan.id, couponCode: couponCode.trim() }),
      }, true);
      setCouponInfo(res);
      setMsg({
        type: "ok",
        text: res.finalAmount === 0
          ? t("تم تطبيق خصم 100%! يمكنك تقديم الطلب لموافقة الإدارة مباشرة بدون رفع إيصال.", "100% discount applied! Submit directly for manual admin approval with no receipt needed.")
          : t("تم تطبيق كود الخصم بنجاح!", "Coupon applied successfully!"),
      });
    } catch (e: unknown) {
      setCouponInfo(null);
      setMsg({ type: "err", text: e instanceof Error ? e.message : t("كود الخصم غير صالح", "Invalid coupon") });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    if (!isFullCoupon && !receiptFile) {
      setMsg({ type: "err", text: t("يرجى إرفاق صورة إيصال التحويل.", "Please upload the receipt screenshot.") });
      return;
    }
    setSubmitting(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("planId", String(selectedPlan.id));
      if (!isFullCoupon) {
        fd.append("paymentMethod", String(paymentMethod));
        fd.append("senderIdentifier", senderIdentifier.trim());
        fd.append("transferTimestamp", new Date(transferTime).toISOString());
        if (receiptFile) fd.append("receiptImage", receiptFile);
      }
      if (couponCode.trim()) fd.append("couponCode", couponCode.trim());
      if (customerNote.trim()) fd.append("customerNote", customerNote.trim());

      const res = await apiRequest<{ referenceCode: string }>("/api/v1/payments/submit", {
        method: "POST",
        body: fd,
      }, true);

      setLastRefCode(res.referenceCode);
      setMsg({
        type: "ok",
        text: t(`تم إرسال طلبك للمراجعة بنجاح! رقم المرجع: ${res.referenceCode}`, `Request submitted for review! Ref: ${res.referenceCode}`),
      });
      setSenderIdentifier("");
      setCouponCode("");
      setCustomerNote("");
      setCouponInfo(null);
      setReceiptFile(null);
      await load(true);
    } catch (err: unknown) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : t("تعذر إرسال الطلب.", "Submission failed.") });
    } finally {
      setSubmitting(false);
    }
  };

  const copyText = (val: string) => {
    navigator.clipboard.writeText(val);
    setMsg({ type: "ok", text: t("تم النسخ!", "Copied!") });
  };

  return (
    <div className="min-h-screen bg-[#070b14] p-6 text-slate-100">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-amber-400">
            <ArrowRight className="h-4 w-4" /> {t("العودة للوحة التحكم", "Back to Dashboard")}
          </Link>
          <h1 className="text-xl font-bold text-amber-300">{t("ترقية العضوية والدفع — DAWTY", "DAWTY Upgrade & Billing")}</h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {plans.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => { setSelectedPlanId(p.id); setCouponInfo(null); }}
              className={`rounded-2xl border p-5 text-start transition ${selectedPlanId === p.id ? "border-amber-400 bg-amber-400/10" : "border-slate-800 bg-slate-900"}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{lang === "ar" ? p.name : p.nameEn}</span>
                <span className="text-lg font-extrabold text-amber-400">{p.priceEgp} EGP</span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                {t(
                  `${p.maxInvitations} رصيد دعوة — صلاحية مستقلة ${p.invitationDurationDays || p.durationDays} يوماً لكل دعوة — تجميد الهوية بعد ${p.creditDeductionViewThreshold} زيارة فعلية`,
                  `${p.maxInvitations} credit(s) — ${p.invitationDurationDays || p.durationDays} days independent validity per invitation — identity lock after ${p.creditDeductionViewThreshold} unique visits`
                )}
              </p>
            </button>
          ))}
        </div>

        {!isFullCoupon && settings && (
          <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="font-bold text-amber-400">{t("بيانات التحويل (إنستاباي / فودافون كاش)", "Transfer Details (InstaPay / Vodafone Cash)")}</h2>
            <p className="text-xs text-slate-300">{lang === "ar" ? settings.paymentInstructionsAr : settings.paymentInstructionsEn}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {settings.instaPayHandle && (
                <div className="flex items-center justify-between rounded-xl bg-slate-950 p-4">
                  <div>
                    <div className="text-xs text-slate-400">InstaPay ({settings.instaPayAccountName})</div>
                    <div className="font-bold text-amber-300" dir="ltr">{settings.instaPayHandle}</div>
                  </div>
                  <button type="button" onClick={() => copyText(settings.instaPayHandle)} aria-label="Copy InstaPay" className="rounded-lg border border-slate-700 p-2"><Copy className="h-4 w-4" /></button>
                </div>
              )}
              {settings.vodafoneCashNumber && (
                <div className="flex items-center justify-between rounded-xl bg-slate-950 p-4">
                  <div>
                    <div className="text-xs text-slate-400">{t("فودافون كاش", "Vodafone Cash")}</div>
                    <div className="font-bold text-emerald-300" dir="ltr">{settings.vodafoneCashNumber}</div>
                  </div>
                  <button type="button" onClick={() => copyText(settings.vodafoneCashNumber)} aria-label="Copy Vodafone Cash" className="rounded-lg border border-slate-700 p-2"><Copy className="h-4 w-4" /></button>
                </div>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="font-bold text-amber-400">
            {isFullCoupon
              ? t("تقديم طلب التفعيل بكوبون خصم 100%", "Submit 100% Coupon Activation Request")
              : t("أنا دفعت — تقديم الإيصال للمراجعة", "I Paid — Submit Receipt for Review")}
          </h2>

          <div className="flex gap-2">
            <input
              value={couponCode}
              onChange={(e) => { setCouponCode(e.target.value); setCouponInfo(null); }}
              placeholder={t("كود الخصم (اختياري)", "Coupon code (optional)")}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm"
            />
            <button type="button" onClick={handleApplyCoupon} className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 px-4 py-2 text-xs font-bold text-amber-300">
              <Tag className="h-3.5 w-3.5" /> {t("تطبيق", "Apply")}
            </button>
          </div>

          <div className="rounded-xl bg-slate-950 p-3 text-sm">
            {t("المبلغ المطلوب:", "Total due:")} <strong className="text-amber-400">{finalAmount} EGP</strong>
          </div>

          {isFullCoupon ? (
            <div className="space-y-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-200">
              <div className="flex items-center gap-2 font-bold text-emerald-300">
                <TicketCheck className="h-4 w-4" />
                {t("خصم 100% — لا يلزم تحويل بنكي أو رفع إيصال", "100% Discount — No transfer or receipt required")}
              </div>
              <p>{t("سيتم مراجعة طلبك يدوياً وتفعيل الرصيد من قِبل إدارة DAWTY.", "Your request will be reviewed manually by DAWTY administration.")}</p>
              <input
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder={t("ملاحظة للإدارة (اختياري)", "Optional note for Admin")}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white"
              />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setPaymentMethod(1)} className={`rounded-xl border py-2.5 text-xs font-bold ${paymentMethod === 1 ? "border-amber-400 bg-amber-400/15 text-amber-300" : "border-slate-700"}`}>
                  InstaPay
                </button>
                <button type="button" onClick={() => setPaymentMethod(2)} className={`rounded-xl border py-2.5 text-xs font-bold ${paymentMethod === 2 ? "border-emerald-400 bg-emerald-400/15 text-emerald-300" : "border-slate-700"}`}>
                  {t("فودافون كاش", "Vodafone Cash")}
                </button>
              </div>

              <input
                required
                value={senderIdentifier}
                onChange={(e) => setSenderIdentifier(e.target.value)}
                placeholder={t("رقم الموبايل أو اسم الحساب الذي تم التحويل منه", "Sender phone number or InstaPay handle/name")}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm"
              />

              <input
                required
                type="datetime-local"
                value={transferTime}
                onChange={(e) => setTransferTime(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm"
              />

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-400/50 p-4 text-xs text-amber-300">
                <Upload className="h-4 w-4" />
                {receiptFile ? receiptFile.name : t("اضغط لرفع صورة إيصال التحويل (Screenshot)", "Click to upload receipt screenshot")}
                <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => setReceiptFile(e.target.files?.[0] || null)} />
              </label>
            </>
          )}

          {msg && (
            <div className={`rounded-xl border p-3 text-xs ${msg.type === "ok" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-red-500/40 bg-red-500/10 text-red-300"}`}>
              {msg.text}
            </div>
          )}

          <button disabled={submitting} className="w-full rounded-full bg-amber-400 py-3.5 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50">
            {submitting ? t("جاري الإرسال...", "Submitting...") : t("تأكيد وإرسال للمراجعة", "Submit for Review")}
          </button>

          {lastRefCode && settings?.supportWhatsAppNumber && (
            <a
              href={`https://wa.me/${settings.supportWhatsAppNumber.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
                t(`مرحباً DAWTY، قمت بتقديم طلب ترقية للمراجعة. رقم المرجع: ${lastRefCode}`, `Hello DAWTY, I submitted an upgrade request for review. Ref: ${lastRefCode}`)
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 py-3 text-xs font-bold text-slate-950"
            >
              <PhoneCall className="h-4 w-4" /> {t("إرسال تنبيه سريع عبر واتساب لتسريع التفعيل", "Send fast WhatsApp alert")}
            </a>
          )}
        </form>

        {myRequests.length > 0 && (
          <div className="space-y-3 rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="font-bold text-amber-400">{t("سجل طلبات الترقية", "Upgrade Request History")}</h3>
            {myRequests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950 p-4 text-xs">
                <div>
                  <div className="font-bold text-white">{r.referenceCode} — {lang === "ar" ? r.planName : r.planNameEn} ({r.finalAmountEgp} EGP)</div>
                  <div className="text-slate-400">{r.paymentMethod} {r.senderIdentifier ? `| ${r.senderIdentifier}` : ""}</div>
                  {r.customerNote && <div className="text-slate-400">{r.customerNote}</div>}
                  {r.rejectionReason && <div className="mt-1 text-red-400">{t("سبب الرفض:", "Rejection reason:")} {r.rejectionReason}</div>}
                </div>
                <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-bold">
                  {r.status === "Pending" && <><Clock className="h-3.5 w-3.5 text-amber-400" /> {t("قيد المراجعة", "Pending")}</>}
                  {r.status === "Approved" && <><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> {t("تم التفعيل", "Approved")}</>}
                  {r.status === "Rejected" && <><XCircle className="h-3.5 w-3.5 text-red-400" /> {t("مرفوض", "Rejected")}</>}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
