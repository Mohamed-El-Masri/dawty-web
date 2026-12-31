"use client";

import Link from "next/link";
import { Sparkles, ShieldCheck, Music, LayoutDashboard, Palette, Check, Lock, Globe, RefreshCw } from "lucide-react";
import { PlanItem } from "@/types";
import { useLang } from "@/components/ui/LanguageProvider";

export function HomeClient({ plans, appName }: { plans: PlanItem[]; appName: string }) {
  const { lang, t } = useLang();

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <span className="font-ruqaa text-2xl font-bold tracking-wide text-amber-400">{appName}</span>
          <span className="hidden rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300 sm:inline">
            {t("ادعُ. تواصل. احتفل.", "Invite. Connect. Celebrate.")}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="rounded-full border border-slate-700 px-5 py-2 text-sm font-semibold hover:border-amber-400">
            {t("تسجيل الدخول", "Sign In")}
          </Link>
          <Link href="/register" className="rounded-full bg-amber-400 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300">
            {t("ابدأ مجاناً", "Start Free")}
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          {t("دعوتي — لكل مناسباتك السعيدة", "DAWTY — Invite. Connect. Celebrate.")}
        </div>
        <h1 className="font-amiri mb-6 text-4xl font-bold leading-tight text-white sm:text-6xl">
          {t(
            "صمّم دعوات تفاعلية فخمة للزفاف، أعياد الميلاد، التخرج، وفعاليات الشركات",
            "Create Interactive Digital Invitations for Every Occasion"
          )}
        </h1>
        <p className="mx-auto mb-9 max-w-2xl text-base text-slate-400 sm:text-lg">
          {t(
            "جرّب كل أدوات التصميم والموسيقى والصور مجاناً داخل DAWTY وراجعها مع شخصين، وعندما تعتمد التصميم قم بالترقية واحتفظ بدعوتك التجريبية لتفعيلها للجميع بضغطة زر.",
            "Design freely with curated palettes, background audio, and RSVP tracking in private preview, then upgrade anytime and publish your preserved invitation publicly in one click."
          )}
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/register" className="rounded-full bg-amber-400 px-8 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-400/20 hover:bg-amber-300">
            {t("صمّم دعوتك مجاناً الآن", "Design Free Now")}
          </Link>
          <Link href="/login" className="rounded-full border border-slate-700 px-8 py-3.5 text-sm font-bold hover:border-amber-400">
            {t("لوحة التحكم", "Dashboard")}
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Palette,
            title: t("حماية جمالية ذكية", "Smart Design Guardrails"),
            desc: t("باليتات مدروسة وفحص تلقائي لتباين الخلفية والبطاقات والأزرار على الموبايل.", "Curated palettes with automated WCAG contrast protection across backgrounds, cards, and buttons."),
          },
          {
            icon: Music,
            title: t("لكل المناسبات والهويات", "All Occasions & Styles"),
            desc: t("زفاف، خطوبة، أعياد ميلاد، تخرج، ذكرى سنوية، وفعاليات شركات مع صوت وصورة غلاف.", "Weddings, birthdays, graduations, baby showers, and corporate events with audio & cover images."),
          },
          {
            icon: LayoutDashboard,
            title: t("إدارة ضيوف مستقلة وآمنة", "Delegated Host Management"),
            desc: t("إحصائيات حية وتصدير Excel آمن ورابط مستقل برمز PIN مشفّر لصاحب المناسبة.", "Live RSVP analytics, safe CSV exports, and PIN-protected host dashboards."),
          },
          {
            icon: ShieldCheck,
            title: t("خصوصية كاملة", "Complete Privacy"),
            desc: t("أرقام الهواتف والملاحظات سرية تماماً، ومعاينة مجانية محمية داخل المنصة.", "Guest phones and private notes remain strictly visible to authorized hosts only."),
          },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <f.icon className="mb-3 h-7 w-7 text-amber-400" />
            <h3 className="mb-2 font-bold text-white">{f.title}</h3>
            <p className="text-sm text-slate-400">{f.desc}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-amiri mb-3 text-center text-3xl font-bold text-amber-300">
          {t("باقات DAWTY الواضحة", "Clear DAWTY Plans")}
        </h2>
        <p className="mb-10 text-center text-sm text-slate-400">
          {t(
            "كل دعوة مدفوعة لها مدة صلاحية مستقلة، وتُحفظ دعوتك التجريبية بالكامل عند الترقية.",
            "Every paid invitation has an independent expiration date, and trial invitations are preserved when you upgrade."
          )}
        </p>
        {plans.length === 0 ? (
          <div className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-center text-sm text-slate-300">
            <RefreshCw className="mx-auto mb-3 h-6 w-6 text-amber-400" />
            <p>{t("جاري تجهيز الباقات... أعد تحديث الصفحة خلال لحظات.", "Loading plans... please refresh in a moment.")}</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.id}
                className={`flex flex-col justify-between rounded-3xl border p-7 ${
                  p.code === "SINGLE"
                    ? "border-amber-400 bg-slate-900 shadow-xl shadow-amber-400/10"
                    : "border-slate-800 bg-slate-900/70"
                }`}
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-white">{lang === "ar" ? p.name : p.nameEn}</h3>
                    {p.isPublicAccessAllowed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                        <Globe className="h-3 w-3" /> {t("رابط عام", "Public")}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                        <Lock className="h-3 w-3" /> {t("معاينة خاصة", "Private")}
                      </span>
                    )}
                  </div>
                  <div className="my-4 text-3xl font-extrabold text-amber-400">
                    {p.priceEgp === 0 ? t("مجاناً", "Free") : `${p.priceEgp} EGP`}
                  </div>
                  <ul className="mb-6 space-y-2.5 text-sm text-slate-300">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-amber-400" />
                      {p.durationDays > 0
                        ? t(`${p.maxInvitations} رصيد دعوة — صلاحية مستقلة ${p.invitationDurationDays || p.durationDays} يوماً لكل دعوة`, `${p.maxInvitations} credit(s) — ${p.invitationDurationDays || p.durationDays} days independent validity per invitation`)
                        : t(`${p.maxInvitations} دعوة تجريبية محفوظة عند الترقية`, `${p.maxInvitations} trial invitation preserved on upgrade`)}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-amber-400" />
                      {t("كل المناسبات والباليتات والصوت والصور", "All occasions, palettes, audio & cover uploads")}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-amber-400" />
                      {p.isPublicAccessAllowed
                        ? t("تفتح لجميع الضيوف بدون تسجيل دخول", "Open to all guests with no login")
                        : t(`معاينة خاصة لك ولـ ${p.maxAllowedViewerEmails} إيميل مدعو فقط`, `Private preview for you + ${p.maxAllowedViewerEmails} invited emails`)}
                    </li>
                    {p.creditDeductionViewThreshold > 0 && (
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 shrink-0 text-amber-400" />
                        {t(
                          `تجميد الهوية واحتساب الدعوة بعد ${p.creditDeductionViewThreshold} زيارة فعلية فريدة`,
                          `Identity lock & credit count after ${p.creditDeductionViewThreshold} unique visits`
                        )}
                      </li>
                    )}
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-amber-400" />
                      {p.maxWishesPerInvitation <= 5
                        ? t(`حتى ${p.maxWishesPerInvitation} تهاني تجريبية`, `Up to ${p.maxWishesPerInvitation} trial wishes`)
                        : t("تهاني غير محدودة", "Unlimited wishes")}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-amber-400" />
                      {t(`حتى ${p.maxGuestsPerInvitation} رد حضور`, `Up to ${p.maxGuestsPerInvitation} RSVP responses`)}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-amber-400" />
                      {p.removeWatermark ? t("بدون علامة مائية", "No watermark") : t("مع علامة مائية بسيطة", "Includes DAWTY badge")}
                    </li>
                  </ul>
                </div>
                <Link
                  href="/register"
                  className={`block rounded-full py-3 text-center text-sm font-bold ${
                    p.code === "SINGLE"
                      ? "bg-amber-400 text-slate-950 hover:bg-amber-300"
                      : "border border-amber-400/50 text-amber-300 hover:bg-amber-400/10"
                  }`}
                >
                  {p.priceEgp === 0 ? t("ابدأ التجربة المجانية", "Start Free Trial") : t("اختر هذه الباقة", "Choose Plan")}
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-slate-800 py-8 text-center text-xs text-slate-500">
        DAWTY — {t("ادعُ. تواصل. احتفل.", "Invite. Connect. Celebrate.")}
      </footer>
    </div>
  );
}
