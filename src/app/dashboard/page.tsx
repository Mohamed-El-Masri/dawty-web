"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, ExternalLink, Paintbrush, BarChart3, LogOut, Shield, Trash2, Lock, MailCheck, Globe, Rocket } from "lucide-react";
import { ApiError, apiRequest, clearToken } from "@/lib/api";
import { EventType, HostDisplayMode, IdentityStyle, InvitationSummary, SharedInvitationItem, UserProfile } from "@/types";
import {
  DEFAULT_CONFIG,
  EVENT_TYPES,
  IDENTITY_STYLES,
  getDefaultTitle,
  getEventTypeMeta,
  getPresetTexts,
  toLocalDateTimeInput,
} from "@/lib/design-guardrails";
import { useLang } from "@/components/ui/LanguageProvider";

export default function DashboardPage() {
  const router = useRouter();
  const { lang, t } = useLang();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [invitations, setInvitations] = useState<InvitationSummary[]>([]);
  const [sharedInvitations, setSharedInvitations] = useState<SharedInvitationItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<InvitationSummary | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [form, setForm] = useState<{
    slug: string;
    eventType: EventType;
    hostDisplayMode: HostDisplayMode;
    identityStyle: IdentityStyle;
    title: string;
    primaryHostName: string;
    secondaryHostName: string;
    eventDate: string;
    locationName: string;
  }>({
    slug: "",
    eventType: "wedding",
    hostDisplayMode: "duo",
    identityStyle: "neutral",
    title: getDefaultTitle("wedding", "ar"),
    primaryHostName: "",
    secondaryHostName: "",
    eventDate: toLocalDateTimeInput(),
    locationName: "",
  });
  const [formErr, setFormErr] = useState("");
  const [creating, setCreating] = useState(false);

  const load = async () => {
    try {
      const [me, list, shared] = await Promise.all([
        apiRequest<UserProfile>("/api/v1/auth/me", {}, true),
        apiRequest<InvitationSummary[]>("/api/v1/invitations", {}, true),
        apiRequest<SharedInvitationItem[]>("/api/v1/invitations/shared-with-me", {}, true).catch(() => []),
      ]);
      setUser(me);
      setInvitations(list);
      setSharedInvitations(shared);
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 401) {
        router.push("/login");
      } else {
        setBanner({ type: "err", text: e instanceof Error ? e.message : t("تعذر تحميل البيانات.", "Failed to load data.") });
      }
    }
  };

  useEffect(() => {
    load();
  }, []);

  const eventMeta = getEventTypeMeta(form.eventType);

  const handleEventTypeChange = (nextType: EventType) => {
    const meta = getEventTypeMeta(nextType);
    setForm((prev) => ({
      ...prev,
      eventType: nextType,
      hostDisplayMode: meta.defaultHostMode,
      title: getDefaultTitle(nextType, lang),
      identityStyle: nextType === "church_ceremony" ? "christian" : nextType === "katb_kitab" ? "islamic" : prev.identityStyle,
      secondaryHostName: meta.defaultHostMode === "duo" ? prev.secondaryHostName : "",
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr("");
    setCreating(true);
    try {
      const meta = getEventTypeMeta(form.eventType);
      const initialConfig = {
        ...DEFAULT_CONFIG,
        language: lang,
        eventType: form.eventType,
        identityStyle: form.identityStyle,
        heroIcon: meta.defaultIcon,
        texts: getPresetTexts(form.eventType, form.identityStyle, lang),
      };

      const created = await apiRequest<{ id: number }>("/api/v1/invitations", {
        method: "POST",
        body: JSON.stringify({
          slug: form.slug,
          title: form.title,
          occasionType: form.eventType,
          hostDisplayMode: form.hostDisplayMode,
          primaryHostName: form.primaryHostName,
          secondaryHostName: form.secondaryHostName.trim() || null,
          eventDate: new Date(form.eventDate).toISOString(),
          locationName: form.locationName,
          configJson: JSON.stringify(initialConfig),
        }),
      }, true);
      setShowModal(false);
      router.push(`/builder/${created.id}`);
    } catch (error: unknown) {
      setFormErr(error instanceof Error ? error.message : t("تعذر إنشاء الدعوة.", "Failed to create invitation."));
    } finally {
      setCreating(false);
    }
  };

  const handleActivateTrial = async (inv: InvitationSummary) => {
    setBusyId(inv.id);
    setBanner(null);
    try {
      await apiRequest(`/api/v1/invitations/${inv.id}/activate`, { method: "POST" }, true);
      setBanner({ type: "ok", text: t("تم تفعيل الدعوة للجمهور العام بنجاح!", "Invitation published publicly!") });
      await load();
    } catch (e: unknown) {
      setBanner({ type: "err", text: e instanceof Error ? e.message : t("تعذر تفعيل الدعوة.", "Activation failed.") });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setBanner(null);
    try {
      await apiRequest(`/api/v1/invitations/${deleteTarget.id}`, { method: "DELETE" }, true);
      setDeleteTarget(null);
      await load();
    } catch (e: unknown) {
      setBanner({ type: "err", text: e instanceof Error ? e.message : t("تعذر الحذف.", "Delete failed.") });
    } finally {
      setBusyId(null);
    }
  };

  const locale = lang === "ar" ? "ar-EG" : "en-US";

  return (
    <div className="min-h-screen bg-[#070b14] p-6 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-bold text-amber-400">
              {t(`مرحباً، ${user?.fullName || ""}`, `Welcome, ${user?.fullName || ""}`)}
            </h1>
            <p className="text-xs text-slate-400">
              {t("الباقة:", "Plan:")}{" "}
              <strong className="text-slate-200">{lang === "ar" ? user?.planName : user?.planNameEn}</strong>
              {" | "}
              {t("الرصيد المتبقي:", "Remaining Credits:")}{" "}
              <strong className="text-amber-300">{user?.remainingInvitationCredits ?? 0}</strong>
              {user?.planExpiresAt && (
                <>
                  {" | "}
                  {t("نافذة الرصيد حتى:", "Credit Window Until:")}{" "}
                  <strong className="text-slate-200">{new Date(user.planExpiresAt).toLocaleDateString(locale)}</strong>
                </>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {user?.role === "SuperAdmin" && (
              <Link href="/admin" className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 px-4 py-2 text-xs font-bold text-amber-300">
                <Shield className="h-4 w-4" /> {t("لوحة المالك", "SuperAdmin")}
              </Link>
            )}
            <Link href="/upgrade" className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-300">
              {t("ترقية الباقة", "Upgrade Plan")}
            </Link>
            <button
              onClick={() => {
                setForm((prev) => ({ ...prev, title: getDefaultTitle(prev.eventType, lang) }));
                setFormErr("");
                setShowModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950"
            >
              <Plus className="h-4 w-4" /> {t("دعوة جديدة", "New Invitation")}
            </button>
            <button
              onClick={() => { clearToken(); router.push("/login"); }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300"
            >
              <LogOut className="h-4 w-4" /> {t("خروج", "Logout")}
            </button>
          </div>
        </header>

        {banner && (
          <div className={`rounded-xl border p-3 text-xs ${banner.type === "ok" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-red-500/40 bg-red-500/10 text-red-300"}`}>
            {banner.text}
          </div>
        )}

        {sharedInvitations.length > 0 && (
          <section className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-amber-300">
              <MailCheck className="h-4 w-4" /> {t("دعوات مدعوّ لمعاينتها", "Invitations Shared With You")}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sharedInvitations.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4 text-xs">
                  <div>
                    <div className="font-bold text-white">{s.title}</div>
                    <div className="text-slate-400">
                      {s.secondaryHostName ? `${s.primaryHostName} & ${s.secondaryHostName}` : s.primaryHostName}
                    </div>
                  </div>
                  <Link href={`/i/${s.slug}`} className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 font-bold text-slate-950">
                    <ExternalLink className="h-3.5 w-3.5" /> {t("معاينة", "View")}
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {invitations.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
            <h2 className="mb-2 text-lg font-bold text-amber-300">{t("ابدأ تصميم أول دعوة لك على DAWTY", "Create your first invitation on DAWTY")}</h2>
            <p className="mb-6 text-xs text-slate-400">
              {t("اختر مناسبتك وخصص الألوان والموسيقى وشاركها بسهولة.", "Pick any occasion, customize colors & audio, and share effortlessly.")}
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950"
            >
              <Plus className="h-4 w-4" /> {t("إنشاء دعوة جديدة", "Create Invitation")}
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {invitations.map((inv) => {
              const hostLine = inv.secondaryHostName ? `${inv.primaryHostName} & ${inv.secondaryHostName}` : inv.primaryHostName;
              const canPromoteTrial = !inv.isPublic && Boolean(user?.isPublicAccessAllowed) && (user?.remainingInvitationCredits ?? 0) > 0;
              return (
                <div key={inv.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <h2 className="font-bold text-white">{inv.title}</h2>
                      <div className="flex items-center gap-1.5">
                        {inv.isPublic ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                            <Globe className="h-3 w-3" /> {t("عامة", "Public")}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            <Lock className="h-3 w-3" /> {t("تجريبية", "Trial")}
                          </span>
                        )}
                        {inv.hasConsumedCredit && (
                          <span title={t("هوية مجمدة ومحتسبة من الرصيد", "Identity locked & credit consumed")} className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                            <Lock className="h-3 w-3" /> {t("محتسبة", "Locked")}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mb-1 text-sm text-slate-300">{hostLine}</p>
                    {inv.expiresAt && (
                      <p className="mb-4 text-[11px] text-slate-400">
                        {t("صالحة حتى:", "Valid until:")} {new Date(inv.expiresAt).toLocaleDateString(locale)}
                      </p>
                    )}
                    <div className="mb-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-950 p-3 text-center text-xs">
                      <div><div className="font-bold text-amber-400">{inv.attendingGuests}</div>{t("حضور", "Guests")}</div>
                      <div><div className="font-bold text-amber-400">{inv.totalWishes}</div>{t("تهاني", "Wishes")}</div>
                      <div><div className="font-bold text-amber-400">{inv.totalViews}</div>{t("زيارات فعلية", "Unique Views")}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {canPromoteTrial && (
                      <button
                        type="button"
                        disabled={busyId === inv.id}
                        onClick={() => handleActivateTrial(inv)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                      >
                        <Rocket className="h-3.5 w-3.5" />
                        {busyId === inv.id ? t("جاري التفعيل...", "Publishing...") : t("تفعيل للجمهور العام (1 رصيد)", "Publish Publicly (1 Credit)")}
                      </button>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/builder/${inv.id}`} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 text-xs font-bold text-slate-950">
                        <Paintbrush className="h-3.5 w-3.5" /> {t("التصميم", "Design")}
                      </Link>
                      <Link href={`/dashboard/invitations/${inv.id}`} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 py-2 text-xs font-bold">
                        <BarChart3 className="h-3.5 w-3.5" /> {t("الحضور", "Guests")}
                      </Link>
                      <Link href={`/i/${inv.slug}`} target="_blank" aria-label="Open link" className="inline-flex items-center justify-center rounded-xl border border-slate-700 px-3 py-2 text-xs">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      {!inv.hasConsumedCredit && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(inv)}
                          aria-label="Delete invitation"
                          className="inline-flex items-center justify-center rounded-xl border border-red-900/60 px-2.5 py-2 text-xs text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <form onSubmit={handleCreate} className="w-full max-w-lg space-y-3 rounded-3xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-lg font-bold text-amber-400">{t("إنشاء دعوة جديدة", "Create New Invitation")}</h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">{t("نوع المناسبة", "Occasion Type")}</label>
                  <select
                    value={form.eventType}
                    onChange={(e) => handleEventTypeChange(e.target.value as EventType)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs"
                  >
                    {EVENT_TYPES.map((ev) => (
                      <option key={ev.id} value={ev.id}>{lang === "ar" ? ev.labelAr : ev.labelEn}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">{t("الهوية / الافتتاحية", "Identity Style")}</label>
                  <select
                    value={form.identityStyle}
                    onChange={(e) => setForm({ ...form, identityStyle: e.target.value as IdentityStyle })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs"
                  >
                    {IDENTITY_STYLES.map((st) => (
                      <option key={st.id} value={st.id}>{lang === "ar" ? st.labelAr : st.labelEn}</option>
                    ))}
                  </select>
                </div>
              </div>

              <input required placeholder={t("الرابط المخصص بالإنجليزية (مثال: sara-birthday)", "Custom English slug (e.g. sara-birthday)")} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm" />
              <input required placeholder={t("عنوان الدعوة", "Invitation Title")} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm" />

              <div className={form.hostDisplayMode === "duo" ? "grid grid-cols-2 gap-3" : "space-y-3"}>
                <input
                  required
                  placeholder={lang === "ar" ? eventMeta.primaryLabelAr : eventMeta.primaryLabelEn}
                  value={form.primaryHostName}
                  onChange={(e) => setForm({ ...form, primaryHostName: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm"
                />
                {form.hostDisplayMode === "duo" && (
                  <input
                    required
                    placeholder={lang === "ar" ? eventMeta.secondaryLabelAr : eventMeta.secondaryLabelEn}
                    value={form.secondaryHostName}
                    onChange={(e) => setForm({ ...form, secondaryHostName: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm"
                  />
                )}
              </div>

              <input required type="datetime-local" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm" />
              <input required placeholder={t("اسم المكان / القاعة / المسجد / الكنيسة", "Venue / Hall / Location")} value={form.locationName} onChange={(e) => setForm({ ...form, locationName: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm" />
              {formErr && <p className="text-xs text-red-400">{formErr}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border border-slate-700 px-4 py-2 text-xs">{t("إلغاء", "Cancel")}</button>
                <button type="submit" disabled={creating} className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">
                  {creating ? t("جاري الإنشاء...", "Creating...") : t("إنشاء والمتابعة للتصميم", "Create & Design")}
                </button>
              </div>
            </form>
          </div>
        )}

        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-sm space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 text-center">
              <h3 className="text-base font-bold text-white">{t("تأكيد حذف الدعوة", "Confirm Deletion")}</h3>
              <p className="text-xs text-slate-400">
                {t(`هل تريد حذف "${deleteTarget.title}"؟ سيتم إزالة الملفات المرفوعة المرتبطة بها.`, `Delete "${deleteTarget.title}"? Uploaded media will be removed.`)}
              </p>
              <div className="flex justify-center gap-3">
                <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-xl border border-slate-700 px-4 py-2 text-xs">
                  {t("إلغاء", "Cancel")}
                </button>
                <button type="button" disabled={busyId === deleteTarget.id} onClick={confirmDelete} className="rounded-xl bg-red-500 px-5 py-2 text-xs font-bold text-white disabled:opacity-50">
                  {t("حذف نهائي", "Delete")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
