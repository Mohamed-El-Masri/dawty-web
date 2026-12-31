"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Save,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Upload,
  ArrowRight,
  ImagePlus,
  Users,
  Trash2,
  Lock,
  Globe,
  Sparkles,
  Rocket,
} from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import {
  AllowedViewerItem,
  AudioTrackItem,
  EventType,
  HeroIconKey,
  HostDisplayMode,
  IdentityStyle,
  InvitationConfig,
  InvitationDetail,
  SectionKey,
  TemplateItem,
  UserProfile,
} from "@/types";
import {
  EVENT_TYPES,
  IDENTITY_STYLES,
  PALETTE_PRESETS,
  evaluateDesignGuardrails,
  getEventTypeMeta,
  getPresetTexts,
  parseInvitationConfig,
  toLocalDateTimeInput,
} from "@/lib/design-guardrails";
import { SortableSections } from "@/components/builder/SortableSections";
import { InvitationRenderer } from "@/components/invitation/InvitationRenderer";
import { useLang } from "@/components/ui/LanguageProvider";

const HERO_ICONS: { id: HeroIconKey; labelAr: string; labelEn: string }[] = [
  { id: "heart", labelAr: "قلب", labelEn: "Heart" },
  { id: "sparkles", labelAr: "بريق", labelEn: "Sparkles" },
  { id: "cake", labelAr: "تورتة عيد ميلاد", labelEn: "Birthday Cake" },
  { id: "graduation", labelAr: "قبعة تخرج", labelEn: "Graduation Cap" },
  { id: "baby", labelAr: "مولود", labelEn: "Baby" },
  { id: "briefcase", labelAr: "شركات", labelEn: "Corporate" },
  { id: "party", labelAr: "احتفال", labelEn: "Celebration" },
  { id: "none", labelAr: "بدون أيقونة", labelEn: "No Icon" },
];

export default function BuilderPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { lang, t } = useLang();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [inv, setInv] = useState<InvitationDetail | null>(null);
  const [config, setConfig] = useState<InvitationConfig | null>(null);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [audioTracks, setAudioTracks] = useState<AudioTrackItem[]>([]);
  const [viewers, setViewers] = useState<AllowedViewerItem[]>([]);
  const [newViewerEmail, setNewViewerEmail] = useState("");
  const [statusNum, setStatusNum] = useState<1 | 2>(2);
  const [mobileView, setMobileView] = useState<"editor" | "preview">("editor");
  const [saving, setSaving] = useState(false);
  const [activating, setActivating] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const loadData = async () => {
    setLoadErr("");
    try {
      const [me, detail, tmpls, tracks, allowed] = await Promise.all([
        apiRequest<UserProfile>("/api/v1/auth/me", {}, true),
        apiRequest<InvitationDetail>(`/api/v1/invitations/${id}`, {}, true),
        apiRequest<TemplateItem[]>("/api/v1/catalog/templates").catch(() => []),
        apiRequest<AudioTrackItem[]>("/api/v1/catalog/audio-tracks").catch(() => []),
        apiRequest<AllowedViewerItem[]>(`/api/v1/invitations/${id}/allowed-viewers`, {}, true),
      ]);
      setUser(me);
      setInv(detail);
      setStatusNum(detail.status === "Draft" ? 1 : 2);
      setConfig(parseInvitationConfig(detail.configJson));
      setTemplates(tmpls);
      setAudioTracks(tracks);
      setViewers(allowed);
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 401) {
        router.push(`/login?redirect=${encodeURIComponent(`/builder/${id}`)}`);
      } else {
        setLoadErr(e instanceof Error ? e.message : t("تعذر تحميل الاستوديو.", "Failed to load Studio."));
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const guardrails = useMemo(() => (config ? evaluateDesignGuardrails(config) : null), [config]);

  const applyTemplate = (tmpl: TemplateItem) => {
    if (!config || !inv) return;
    const parsed = parseInvitationConfig(tmpl.defaultConfigJson);
    setInv({ ...inv, templateId: tmpl.id });
    setConfig({
      ...config,
      palette: parsed.palette,
      colors: { ...parsed.colors },
      fontPair: parsed.fontPair,
      gateStyle: parsed.gateStyle,
      easingPreset: parsed.easingPreset,
      effects: { ...parsed.effects },
    });
    setMsg({ type: "ok", text: t(`تم تطبيق قالب "${tmpl.name}"`, `Applied template "${tmpl.name}"`) });
  };

  const applyOccasionPreset = (eventType: EventType, identityStyle: IdentityStyle, targetLang: "ar" | "en", overwriteTexts = false) => {
    if (!config || !inv) return;
    const meta = getEventTypeMeta(eventType);
    setInv({
      ...inv,
      occasionType: eventType,
      hostDisplayMode: meta.defaultHostMode,
    });
    setConfig({
      ...config,
      language: targetLang,
      eventType,
      identityStyle,
      heroIcon: meta.defaultIcon,
      texts: overwriteTexts ? getPresetTexts(eventType, identityStyle, targetLang) : config.texts,
    });
  };

  const handleToggleHiddenSection = (key: SectionKey) => {
    if (!config || key === "hero") return;
    const hidden = config.hiddenSections || [];
    const next = hidden.includes(key) ? hidden.filter((s) => s !== key) : [...hidden, key];
    setConfig({ ...config, hiddenSections: next });
  };

  const handleSave = async () => {
    if (!inv || !config || (guardrails && !guardrails.isValid)) return;
    setSaving(true);
    setMsg(null);
    try {
      await apiRequest(`/api/v1/invitations/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: inv.title,
          occasionType: inv.occasionType,
          hostDisplayMode: inv.hostDisplayMode,
          primaryHostName: inv.primaryHostName,
          secondaryHostName: inv.secondaryHostName?.trim() || null,
          eventDate: inv.eventDate,
          locationName: inv.locationName,
          googleMapsUrl: inv.googleMapsUrl,
          whatsAppNumber: inv.whatsAppNumber,
          templateId: inv.templateId,
          audioTrackId: inv.audioTrackId,
          configJson: JSON.stringify(config),
          status: statusNum,
        }),
      }, true);
      setMsg({ type: "ok", text: t("تم حفظ التعديلات بنجاح!", "Changes saved successfully!") });
    } catch (e: unknown) {
      setMsg({ type: "err", text: e instanceof Error ? e.message : t("فشل الحفظ.", "Save failed.") });
    } finally {
      setSaving(false);
    }
  };

  const handleActivatePublic = async () => {
    if (!inv) return;
    setActivating(true);
    setMsg(null);
    try {
      await apiRequest(`/api/v1/invitations/${id}/activate`, { method: "POST" }, true);
      setMsg({ type: "ok", text: t("تم تفعيل الدعوة للجمهور العام بنجاح!", "Invitation is now live for all guests!") });
      await loadData();
    } catch (e: unknown) {
      setMsg({ type: "err", text: e instanceof Error ? e.message : t("تعذر التفعيل.", "Activation failed.") });
    } finally {
      setActivating(false);
    }
  };

  const handleAudioUpload = async (file: File) => {
    setUploadingAudio(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiRequest<{ audioUrl: string }>(`/api/v1/invitations/${id}/upload-audio`, {
        method: "POST",
        body: fd,
      }, true);
      setInv((prev) => (prev ? { ...prev, customAudioUrl: res.audioUrl, resolvedAudioUrl: res.audioUrl, audioTrackId: null } : prev));
      setMsg({ type: "ok", text: t("تم رفع الملف الصوتي بنجاح!", "Audio uploaded successfully!") });
    } catch (e: unknown) {
      setMsg({ type: "err", text: e instanceof Error ? e.message : t("فشل رفع الصوت.", "Audio upload failed.") });
    } finally {
      setUploadingAudio(false);
    }
  };

  const handleDeleteAudio = async () => {
    setMsg(null);
    try {
      await apiRequest(`/api/v1/invitations/${id}/audio`, { method: "DELETE" }, true);
      setInv((prev) => (prev ? { ...prev, customAudioUrl: null, resolvedAudioUrl: null, audioTrackId: null } : prev));
      setMsg({ type: "ok", text: t("تمت إزالة الملف الصوتي.", "Audio removed.") });
    } catch (e: unknown) {
      setMsg({ type: "err", text: e instanceof Error ? e.message : t("تعذر حذف الصوت.", "Failed to remove audio.") });
    }
  };

  const handleCoverUpload = async (file: File) => {
    setUploadingCover(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiRequest<{ coverImageUrl: string }>(`/api/v1/invitations/${id}/upload-cover`, {
        method: "POST",
        body: fd,
      }, true);
      setInv((prev) => (prev ? { ...prev, coverImageUrl: res.coverImageUrl } : prev));
      setMsg({ type: "ok", text: t("تم رفع صورة الغلاف بنجاح!", "Cover image uploaded!") });
    } catch (e: unknown) {
      setMsg({ type: "err", text: e instanceof Error ? e.message : t("فشل رفع الصورة.", "Cover upload failed.") });
    } finally {
      setUploadingCover(false);
    }
  };

  const handleDeleteCover = async () => {
    setMsg(null);
    try {
      await apiRequest(`/api/v1/invitations/${id}/cover`, { method: "DELETE" }, true);
      setInv((prev) => (prev ? { ...prev, coverImageUrl: null } : prev));
      setMsg({ type: "ok", text: t("تمت إزالة صورة الغلاف.", "Cover image removed.") });
    } catch (e: unknown) {
      setMsg({ type: "err", text: e instanceof Error ? e.message : t("تعذر إزالة الصورة.", "Failed to remove cover.") });
    }
  };

  const handleAddViewer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newViewerEmail.trim()) return;
    setMsg(null);
    try {
      await apiRequest(`/api/v1/invitations/${id}/allowed-viewers`, {
        method: "POST",
        body: JSON.stringify({ email: newViewerEmail.trim() }),
      }, true);
      setNewViewerEmail("");
      const updated = await apiRequest<AllowedViewerItem[]>(`/api/v1/invitations/${id}/allowed-viewers`, {}, true);
      setViewers(updated);
      setMsg({ type: "ok", text: t("تمت إضافة البريد للمعاينة بنجاح.", "Viewer email added.") });
    } catch (err: unknown) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : t("تعذر إضافة البريد.", "Failed to add viewer.") });
    }
  };

  const handleRemoveViewer = async (viewerId: number) => {
    setMsg(null);
    try {
      await apiRequest(`/api/v1/invitations/${id}/allowed-viewers/${viewerId}`, { method: "DELETE" }, true);
      setViewers((prev) => prev.filter((item) => item.id !== viewerId));
    } catch (e: unknown) {
      setMsg({ type: "err", text: e instanceof Error ? e.message : t("تعذر حذف البريد.", "Failed to remove viewer.") });
    }
  };

  if (loadErr) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#070b14] p-6 text-center text-red-300">
        <p>{loadErr}</p>
        <Link href="/dashboard" className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950">
          {t("العودة للوحة التحكم", "Back to Dashboard")}
        </Link>
      </div>
    );
  }

  if (!inv || !config || !guardrails || !user) {
    return <div className="flex min-h-screen items-center justify-center bg-[#070b14] text-amber-400">{t("جاري تحميل استوديو DAWTY...", "Loading DAWTY Studio...")}</div>;
  }

  const localDateValue = toLocalDateTimeInput(inv.eventDate);
  const lockLimit = inv.viewLockThreshold || user.creditDeductionViewThreshold || 50;
  const eventMeta = getEventTypeMeta(inv.occasionType);
  const canPromoteTrial = !inv.isPublic && user.isPublicAccessAllowed && user.remainingInvitationCredits > 0;

  return (
    <div className="grid min-h-screen bg-[#070b14] text-slate-100 lg:grid-cols-12">
      <div className="flex border-b border-slate-800 bg-slate-950 p-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView("editor")}
          className={`flex-1 rounded-xl py-2 text-xs font-bold ${mobileView === "editor" ? "bg-amber-400 text-slate-950" : "text-slate-300"}`}
        >
          {t("أدوات التصميم", "Editor")}
        </button>
        <button
          type="button"
          onClick={() => setMobileView("preview")}
          className={`flex-1 rounded-xl py-2 text-xs font-bold ${mobileView === "preview" ? "bg-amber-400 text-slate-950" : "text-slate-300"}`}
        >
          {t("المعاينة الحية", "Live Preview")}
        </button>
      </div>

      <aside className={`${mobileView === "preview" ? "hidden lg:block" : "block"} space-y-5 overflow-y-auto border-e border-slate-800 bg-slate-950 p-5 lg:col-span-5 lg:max-h-screen`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-amber-400">
            <ArrowRight className="h-4 w-4" /> {t("لوحة التحكم", "Dashboard")}
          </Link>
          <div className="flex items-center gap-2">
            <select
              value={statusNum}
              onChange={(e) => setStatusNum(Number(e.target.value) as 1 | 2)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs"
            >
              <option value={2}>{t("منشورة", "Published")}</option>
              <option value={1}>{t("مسودة", "Draft")}</option>
            </select>
            <Link href={`/i/${inv.slug}`} target="_blank" className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs">
              <ExternalLink className="h-3.5 w-3.5" /> {t("معاينة", "Open")}
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !guardrails.isValid}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" /> {saving ? t("جاري الحفظ...", "Saving...") : t("حفظ", "Save")}
            </button>
          </div>
        </div>

        {!inv.isPublic && (
          <div className="space-y-2 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-3.5 text-xs leading-relaxed text-amber-200">
            <div className="flex items-center gap-1.5 font-bold text-amber-300">
              <Lock className="h-4 w-4" /> {t("هذه الدعوة في وضع المعاينة الخاصة", "Invitation in Private Preview Mode")}
            </div>
            <p>
              {t(
                `الدعوة مرئية حالياً لك ولـ ${user.maxAllowedViewerEmails} إيميل مدعو فقط (وحتى 5 تهاني).`,
                `Currently visible only to you and up to ${user.maxAllowedViewerEmails} invited emails (up to 5 wishes).`
              )}
            </p>
            {canPromoteTrial ? (
              <button
                type="button"
                disabled={activating}
                onClick={handleActivatePublic}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                <Rocket className="h-3.5 w-3.5" />
                {activating ? t("جاري التفعيل...", "Publishing...") : t("تفعيل للجمهور العام الآن (1 رصيد)", "Publish Publicly Now (1 Credit)")}
              </button>
            ) : (
              <Link href="/upgrade" className="inline-block rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-bold text-slate-950">
                {t("ترقية العضوية لفتح الرابط للجميع", "Upgrade to Go Public")}
              </Link>
            )}
          </div>
        )}

        {inv.hasConsumedCredit && (
          <div className="rounded-2xl border border-sky-400/40 bg-sky-400/10 p-3.5 text-xs leading-relaxed text-sky-200">
            <div className="mb-1 flex items-center gap-1.5 font-bold text-sky-300">
              <Lock className="h-4 w-4" /> {t(`هوية الدعوة مجمدة (بعد ${lockLimit} زيارة فعلية)`, `Identity Locked (After ${lockLimit} Unique Visits)`)}
            </div>
            {t(
              "تم احتساب هذه الدعوة من رصيد باقتك وتجميد العنوان والأسماء والتاريخ. يمكنك الاستمرار في تعديل الألوان والصوت والمكان.",
              "This invitation has consumed 1 credit. Title, names, and date are locked; colors, audio, and venue remain editable."
            )}
          </div>
        )}

        {msg && (
          <div className={`rounded-xl border p-3 text-xs ${msg.type === "ok" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-red-500/40 bg-red-500/10 text-red-300"}`}>
            {msg.text}
          </div>
        )}

        {!guardrails.isValid && (
          <div className="space-y-1 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {guardrails.errors.map((e) => (
              <div key={e} className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 shrink-0" /> {e}</div>
            ))}
          </div>
        )}
        {guardrails.warnings.length > 0 && (
          <div className="space-y-1 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
            {guardrails.warnings.map((w) => <div key={w}>{w}</div>)}
          </div>
        )}

        {templates.length > 0 && (
          <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-amber-400">
              <Sparkles className="h-4 w-4" /> {t("قوالب سريعة", "Quick Templates")}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {templates.map((tm) => (
                <button
                  key={tm.id}
                  type="button"
                  onClick={() => applyTemplate(tm)}
                  className={`rounded-xl border p-2 text-xs transition ${inv.templateId === tm.id ? "border-amber-400 bg-amber-400/15 text-amber-200" : "border-slate-700 hover:border-slate-500"}`}
                >
                  {tm.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <h3 className="flex items-center justify-between text-sm font-bold text-amber-400">
            <span>{t("1. نوع المناسبة والهوية واللغة", "1. Occasion, Identity & Language")}</span>
            <span className="inline-flex items-center gap-1 text-xs font-normal text-slate-300">
              <Globe className="h-3.5 w-3.5" />
              <select
                value={config.language}
                onChange={(e) => applyOccasionPreset(config.eventType, config.identityStyle, e.target.value as "ar" | "en", false)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs"
              >
                <option value="ar">العربية (RTL)</option>
                <option value="en">English (LTR)</option>
              </select>
            </span>
          </h3>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">{t("نوع المناسبة", "Occasion")}</label>
              <select
                value={config.eventType}
                onChange={(e) => applyOccasionPreset(e.target.value as EventType, config.identityStyle, config.language, false)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs"
              >
                {EVENT_TYPES.map((ev) => (
                  <option key={ev.id} value={ev.id}>{lang === "ar" ? ev.labelAr : ev.labelEn}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">{t("الهوية / الافتتاحية", "Identity Style")}</label>
              <select
                value={config.identityStyle}
                onChange={(e) => applyOccasionPreset(config.eventType, e.target.value as IdentityStyle, config.language, false)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs"
              >
                {IDENTITY_STYLES.map((st) => (
                  <option key={st.id} value={st.id}>{lang === "ar" ? st.labelAr : st.labelEn}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">{t("نمط العرض", "Host Mode")}</label>
              <select
                value={inv.hostDisplayMode}
                onChange={(e) => setInv({ ...inv, hostDisplayMode: e.target.value as HostDisplayMode })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs"
              >
                <option value="duo">{t("اسمان (ثنائي)", "Two Hosts (Duo)")}</option>
                <option value="single">{t("اسم واحد (فردي)", "Single Honoree")}</option>
                <option value="organization">{t("شركة / جهة", "Organization")}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">{t("الأيقونة الرئيسية", "Centerpiece Icon")}</label>
              <select
                value={config.heroIcon}
                onChange={(e) => setConfig({ ...config, heroIcon: e.target.value as HeroIconKey })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs"
              >
                {HERO_ICONS.map((ic) => (
                  <option key={ic.id} value={ic.id}>{lang === "ar" ? ic.labelAr : ic.labelEn}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => applyOccasionPreset(config.eventType, config.identityStyle, config.language, true)}
            className="w-full rounded-xl border border-amber-400/40 bg-amber-400/10 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-400/20"
          >
            {t("تعبئة النصوص الافتراضية لهذه المناسبة واللغة", "Fill Default Texts for This Occasion & Language")}
          </button>

          <input disabled={inv.hasConsumedCredit} value={inv.title} onChange={(e) => setInv({ ...inv, title: e.target.value })} placeholder={t("عنوان الدعوة", "Invitation Title")} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50" />
          <div className={inv.hostDisplayMode === "duo" ? "grid grid-cols-2 gap-2" : "space-y-2"}>
            <input disabled={inv.hasConsumedCredit} value={inv.primaryHostName} onChange={(e) => setInv({ ...inv, primaryHostName: e.target.value })} placeholder={lang === "ar" ? eventMeta.primaryLabelAr : eventMeta.primaryLabelEn} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50" />
            <input disabled={inv.hasConsumedCredit} value={inv.secondaryHostName || ""} onChange={(e) => setInv({ ...inv, secondaryHostName: e.target.value })} placeholder={lang === "ar" ? eventMeta.secondaryLabelAr : eventMeta.secondaryLabelEn} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50" />
          </div>
          <input disabled={inv.hasConsumedCredit} type="datetime-local" value={localDateValue} onChange={(e) => { if (e.target.value) setInv({ ...inv, eventDate: new Date(e.target.value).toISOString() }); }} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50" />
          <input value={inv.locationName} onChange={(e) => setInv({ ...inv, locationName: e.target.value })} placeholder={t("المكان / القاعة / المسجد / الكنيسة", "Hall / Mosque / Church / Venue")} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input value={inv.googleMapsUrl || ""} onChange={(e) => setInv({ ...inv, googleMapsUrl: e.target.value })} placeholder={t("رابط خرائط جوجل (https://maps.app.goo.gl/...)", "Google Maps HTTPS URL")} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input value={inv.whatsAppNumber || ""} onChange={(e) => setInv({ ...inv, whatsAppNumber: e.target.value })} placeholder={t("رقم واتساب لاستلام نسخ الحضور (2010...)", "WhatsApp for RSVP copy (2010...)")} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-400/50 p-2.5 text-xs text-amber-300">
            <ImagePlus className="h-4 w-4" />
            {uploadingCover ? t("جاري رفع صورة الغلاف...", "Uploading cover...") : t("رفع صورة غلاف (لمعاينة واتساب)", "Upload Cover Image (WhatsApp Preview)")}
            <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0])} />
          </label>
          {inv.coverImageUrl && (
            <div className="flex items-center justify-between text-xs text-emerald-400">
              <span>{t("تم رفع صورة الغلاف", "Cover image active")}</span>
              <button type="button" onClick={handleDeleteCover} className="text-red-400 underline">{t("إزالة", "Remove")}</button>
            </div>
          )}
        </div>

        <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <h3 className="text-sm font-bold text-amber-400">{t("2. النصوص والكلمات (اترك أي حقل فارغاً لإخفائه)", "2. Custom Wording (Leave blank to hide)")}</h3>
          <input value={config.texts.bismillah} onChange={(e) => setConfig({ ...config, texts: { ...config.texts, bismillah: e.target.value } })} placeholder={t("السطر الافتتاحي (اختياري)", "Opening Line (Optional)")} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <textarea rows={2} value={config.texts.verse} onChange={(e) => setConfig({ ...config, texts: { ...config.texts, verse: e.target.value } })} placeholder={t("آية أو عبارة افتتاحية (اختياري)", "Quote or Verse (Optional)")} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input value={config.texts.inviteLead} onChange={(e) => setConfig({ ...config, texts: { ...config.texts, inviteLead: e.target.value } })} placeholder={t("جملة الدعوة قبل الاسم", "Invitation Lead Line")} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input value={config.texts.ceremonyTitle} onChange={(e) => setConfig({ ...config, texts: { ...config.texts, ceremonyTitle: e.target.value } })} placeholder={t("عنوان كرت التذكير", "Highlight Card Title")} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input value={config.texts.ceremonySubtitle} onChange={(e) => setConfig({ ...config, texts: { ...config.texts, ceremonySubtitle: e.target.value } })} placeholder={t("وصف كرت التذكير", "Highlight Card Subtitle")} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input value={config.texts.ceremonyTimeLabel} onChange={(e) => setConfig({ ...config, texts: { ...config.texts, ceremonyTimeLabel: e.target.value } })} placeholder={t("التوقيت (مثال: الساعة 7:00 مساءً)", "Time Label (e.g. 7:00 PM)")} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <h3 className="text-sm font-bold text-amber-400">{t("3. الألوان والخطوط والتأثيرات", "3. Colors, Fonts & Effects")}</h3>
          <div className="grid grid-cols-2 gap-2">
            {PALETTE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setConfig({ ...config, palette: p.id, colors: { ...p.colors } })}
                className={`flex items-center justify-between rounded-xl border p-2 text-xs ${config.palette === p.id ? "border-amber-400 bg-amber-400/10" : "border-slate-700"}`}
              >
                <span>{lang === "ar" ? p.name : p.nameEn}</span>
                <span className="flex gap-1">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: p.colors.background }} />
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: p.colors.primary }} />
                </span>
              </button>
            ))}
          </div>
          {user.allowCustomColors && (
            <div className="grid grid-cols-4 gap-2 text-xs">
              {(["background", "surface", "primary", "text"] as const).map((k) => (
                <label key={k} className="flex flex-col items-center gap-1">
                  <span>{k}</span>
                  <input
                    type="color"
                    value={config.colors[k]}
                    onChange={(e) => setConfig({ ...config, palette: "custom", colors: { ...config.colors, [k]: e.target.value } })}
                    className="h-8 w-full cursor-pointer rounded bg-transparent"
                  />
                </label>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-emerald-400">
            <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> BG: {guardrails.contrastRatio.toFixed(1)}:1</span>
            <span>Card: {guardrails.surfaceContrastRatio.toFixed(1)}:1</span>
            <span>Accent: {guardrails.accentContrastRatio.toFixed(1)}:1</span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <select value={config.fontPair} onChange={(e) => setConfig({ ...config, fontPair: e.target.value as "ruqaa-cairo" | "amiri-cairo" })} className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-2">
              <option value="ruqaa-cairo">{t("خط رقعة", "Ruqaa")}</option>
              <option value="amiri-cairo">{t("خط أميري", "Amiri")}</option>
            </select>
            <select value={config.gateStyle} onChange={(e) => setConfig({ ...config, gateStyle: e.target.value as "curtain" | "seal" })} className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-2">
              <option value="curtain">{t("ستارة ملكية", "Split Curtain")}</option>
              <option value="seal">{t("ختم كلاسيك", "Royal Seal")}</option>
            </select>
            <select value={config.easingPreset} onChange={(e) => setConfig({ ...config, easingPreset: e.target.value as "royal" | "modern" })} className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-2">
              <option value="royal">{t("حركة هادئة", "Royal Smooth")}</option>
              <option value="modern">{t("حركة عصرية", "Modern Snappy")}</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {(["particles", "aurora", "stars"] as const).map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    effects: {
                      ...config.effects,
                      particles: bg === "particles" ? !config.effects.particles : false,
                      aurora: bg === "aurora" ? !config.effects.aurora : false,
                      stars: bg === "stars" ? !config.effects.stars : false,
                    },
                  })
                }
                className={`rounded-full border px-3 py-1 ${config.effects[bg] ? "border-amber-400 bg-amber-400/20 text-amber-300" : "border-slate-700"}`}
              >
                {bg}
              </button>
            ))}
            <button type="button" onClick={() => setConfig({ ...config, effects: { ...config.effects, liquidGlass: !config.effects.liquidGlass } })} className={`rounded-full border px-3 py-1 ${config.effects.liquidGlass ? "border-amber-400 bg-amber-400/20 text-amber-300" : "border-slate-700"}`}>
              Liquid Glass
            </button>
            <button type="button" onClick={() => setConfig({ ...config, effects: { ...config.effects, confetti: !config.effects.confetti } })} className={`rounded-full border px-3 py-1 ${config.effects.confetti ? "border-amber-400 bg-amber-400/20 text-amber-300" : "border-slate-700"}`}>
              Confetti
            </button>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <h3 className="text-sm font-bold text-amber-400">{t("4. الصوت والموسيقى في الخلفية", "4. Background Audio / Music")}</h3>
          <select
            value={inv.audioTrackId || ""}
            onChange={(e) => {
              const selectedId = e.target.value ? Number(e.target.value) : null;
              const track = audioTracks.find((tr) => tr.id === selectedId);
              setInv({ ...inv, audioTrackId: selectedId, resolvedAudioUrl: track ? track.fileUrl : inv.customAudioUrl });
            }}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
          >
            <option value="">{t("بدون صوت من المكتبة", "No library track")}</option>
            {audioTracks.map((tr) => (
              <option key={tr.id} value={tr.id}>{tr.title} ({tr.category})</option>
            ))}
          </select>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-400/50 p-2.5 text-xs text-amber-300">
            <Upload className="h-4 w-4" />
            {uploadingAudio ? t("جاري رفع الصوت...", "Uploading audio...") : t("رفع ملف MP3 خاص", "Upload Custom MP3")}
            <input type="file" accept=".mp3,.m4a,.wav" className="hidden" onChange={(e) => e.target.files?.[0] && handleAudioUpload(e.target.files[0])} />
          </label>
          {inv.customAudioUrl && (
            <div className="flex items-center justify-between text-xs text-emerald-400">
              <span>{t("ملف صوتي مخصص مفعّل", "Custom audio active")}</span>
              <button type="button" onClick={handleDeleteAudio} className="text-red-400 underline">{t("إزالة", "Remove")}</button>
            </div>
          )}
        </div>

        {!inv.isPublic && (
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-amber-400">
              <Users className="h-4 w-4" /> {t(`5. المدعوون للمعاينة الخاصة (${viewers.length}/${user.maxAllowedViewerEmails})`, `5. Allowed Previewers (${viewers.length}/${user.maxAllowedViewerEmails})`)}
            </h3>
            <form onSubmit={handleAddViewer} className="flex gap-2">
              <input
                type="email"
                required
                value={newViewerEmail}
                onChange={(e) => setNewViewerEmail(e.target.value)}
                placeholder={t("أدخل بريد الشخص المسموح له...", "Enter viewer email...")}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs"
              />
              <button type="submit" className="rounded-xl bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950">{t("إضافة", "Add")}</button>
            </form>
            <div className="space-y-1.5">
              {viewers.map((v) => (
                <div key={v.id} className="flex items-center justify-between rounded-lg bg-slate-950 px-3 py-2 text-xs">
                  <span>{v.email}</span>
                  <button type="button" onClick={() => handleRemoveViewer(v.id)} aria-label="Remove viewer" className="text-red-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <h3 className="text-sm font-bold text-amber-400">{t("ترتيب وإظهار أقسام الدعوة (سحب وإفلات)", "Reorder & Show/Hide Sections")}</h3>
          <SortableSections
            sections={config.sections}
            hiddenSections={config.hiddenSections || []}
            onChange={(sections) => setConfig({ ...config, sections })}
            onToggleHidden={handleToggleHiddenSection}
          />
        </div>
      </aside>

      <section className={`${mobileView === "editor" ? "hidden lg:flex" : "flex"} items-center justify-center bg-slate-900 p-4 lg:col-span-7`}>
        <div className="h-[86vh] w-full max-w-[430px] overflow-y-auto rounded-[2.5rem] border-[8px] border-slate-800 shadow-2xl">
          <InvitationRenderer
            isPreview
            invitation={{
              slug: inv.slug,
              title: inv.title,
              occasionType: inv.occasionType,
              hostDisplayMode: inv.hostDisplayMode,
              primaryHostName: inv.primaryHostName,
              secondaryHostName: inv.secondaryHostName,
              eventDate: inv.eventDate,
              locationName: inv.locationName,
              googleMapsUrl: inv.googleMapsUrl,
              whatsAppNumber: inv.whatsAppNumber,
              audioUrl: inv.resolvedAudioUrl,
              coverImageUrl: inv.coverImageUrl,
              configJson: JSON.stringify(config),
              showWatermark: !inv.isPublic,
            }}
          />
        </div>
      </section>
    </div>
  );
}
