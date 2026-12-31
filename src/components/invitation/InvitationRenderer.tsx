"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";
import {
  Calendar,
  Clock,
  MapPin,
  Heart,
  Cake,
  GraduationCap,
  Baby,
  Briefcase,
  PartyPopper,
  Volume2,
  VolumeX,
  RotateCcw,
  Send,
  CheckCircle2,
  XCircle,
  Lock,
  Sparkles,
  ExternalLink,
  CalendarPlus,
  MessageSquareHeart,
  RefreshCw,
  PhoneCall,
} from "lucide-react";
import { HeroIconKey, PublicInvitation, PublicWish, SectionKey } from "@/types";
import { getQuickWishes, parseInvitationConfig } from "@/lib/design-guardrails";
import { apiRequest, safeExternalUrl } from "@/lib/api";
import { EffectsBackground } from "@/components/ui/EffectsBackground";

interface Props {
  invitation: PublicInvitation;
  isPreview?: boolean;
}

function CenterpieceIcon({ icon, color }: { icon: HeroIconKey; color: string }) {
  const cls = "h-8 w-8 shrink-0";
  switch (icon) {
    case "heart":
      return <Heart className={`${cls} animate-pulse fill-current`} style={{ color }} />;
    case "cake":
      return <Cake className={cls} style={{ color }} />;
    case "graduation":
      return <GraduationCap className={cls} style={{ color }} />;
    case "baby":
      return <Baby className={cls} style={{ color }} />;
    case "briefcase":
      return <Briefcase className={cls} style={{ color }} />;
    case "party":
      return <PartyPopper className={cls} style={{ color }} />;
    case "sparkles":
      return <Sparkles className={cls} style={{ color }} />;
    case "none":
    default:
      return null;
  }
}

export function InvitationRenderer({ invitation, isPreview = false }: Props) {
  const config = useMemo(() => parseInvitationConfig(invitation.configJson), [invitation.configJson]);
  const isAr = config.language !== "en";
  const tr = (ar: string, en: string) => (isAr ? ar : en);

  const [gateOpen, setGateOpen] = useState(isPreview);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [wishes, setWishes] = useState<PublicWish[]>([]);
  const [loadingWishes, setLoadingWishes] = useState(false);

  const [guestName, setGuestName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [status, setStatus] = useState<1 | 2>(1);
  const [guestsCount, setGuestsCount] = useState(1);
  const [privateNote, setPrivateNote] = useState("");
  const [rsvpState, setRsvpState] = useState<{ type: "idle" | "loading" | "success" | "error"; msg: string }>({
    type: "idle",
    msg: "",
  });
  const [waCopyUrl, setWaCopyUrl] = useState("");

  const [senderName, setSenderName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [wishState, setWishState] = useState<{ type: "idle" | "loading" | "success" | "error"; msg: string }>({
    type: "idle",
    msg: "",
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const viewTrackedRef = useRef(false);
  const [audioStatus, setAudioStatus] = useState<"hidden" | "playing" | "paused" | "ended">("hidden");

  const easing: [number, number, number, number] =
    config.easingPreset === "royal" ? [0.77, 0, 0.175, 1] : [0.22, 1, 0.36, 1];

  const headingFont = isAr ? (config.fontPair === "ruqaa-cairo" ? "font-ruqaa" : "font-amiri") : "font-serif";
  const hiddenSet = useMemo(() => new Set(config.hiddenSections || []), [config.hiddenSections]);
  const quickWishes = useMemo(
    () => getQuickWishes(config.eventType, config.identityStyle, config.language),
    [config.eventType, config.identityStyle, config.language]
  );

  const safeMapsHref = useMemo(() => safeExternalUrl(invitation.googleMapsUrl), [invitation.googleMapsUrl]);
  const hasSecondary = Boolean(invitation.secondaryHostName && invitation.secondaryHostName.trim().length > 0);
  const hostDisplayLine = hasSecondary
    ? `${invitation.primaryHostName} & ${invitation.secondaryHostName}`
    : invitation.primaryHostName;
  const monogram = hasSecondary
    ? `${invitation.primaryHostName.charAt(0)} & ${invitation.secondaryHostName!.charAt(0)}`
    : invitation.primaryHostName.slice(0, 2).toUpperCase();

  useEffect(() => {
    if (isPreview || viewTrackedRef.current) return;
    viewTrackedRef.current = true;
    apiRequest(`/api/v1/public/invitations/${invitation.slug}/view`, { method: "POST" }).catch(() => {});
  }, [invitation.slug, isPreview]);

  useEffect(() => {
    const target = new Date(invitation.eventDate).getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [invitation.eventDate]);

  const fetchWishes = async () => {
    if (isPreview) return;
    setLoadingWishes(true);
    try {
      const data = await apiRequest<PublicWish[]>(`/api/v1/public/invitations/${invitation.slug}/wishes`);
      setWishes(data);
    } catch {
    } finally {
      setLoadingWishes(false);
    }
  };

  useEffect(() => {
    fetchWishes();
  }, [invitation.slug, isPreview]);

  const fireConfetti = () => {
    if (!config.effects.confetti || isPreview) return;
    confetti({
      particleCount: 55,
      spread: 70,
      origin: { y: 0.6 },
      colors: [config.colors.primary, "#ffffff", "#f3dc8d"],
    });
  };

  const handleOpenGate = () => {
    setGateOpen(true);
    fireConfetti();
    if (invitation.audioUrl && audioRef.current) {
      audioRef.current.volume = 0.5;
      audioRef.current
        .play()
        .then(() => setAudioStatus("playing"))
        .catch(() => setAudioStatus("paused"));
    }
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (audioStatus === "ended") {
      audioRef.current.currentTime = 0;
      audioRef.current.play().then(() => setAudioStatus("playing")).catch(() => {});
      return;
    }
    if (audioRef.current.paused) {
      audioRef.current.play().then(() => setAudioStatus("playing")).catch(() => {});
    } else {
      audioRef.current.pause();
      setAudioStatus("paused");
    }
  };

  const handleDownloadIcs = () => {
    const start = new Date(invitation.eventDate);
    const end = new Date(start.getTime() + 2.5 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//DAWTY//DigitalInvitation//EN",
      "BEGIN:VEVENT",
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${invitation.title} - ${hostDisplayLine}`,
      `LOCATION:${invitation.locationName}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dawty-${invitation.slug}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreview) return;
    setRsvpState({ type: "loading", msg: "" });
    setWaCopyUrl("");
    try {
      await apiRequest(`/api/v1/public/invitations/${invitation.slug}/rsvp`, {
        method: "POST",
        body: JSON.stringify({
          guestName,
          phoneNumber: phoneNumber || null,
          status,
          guestsCount: status === 1 ? guestsCount : 0,
          privateNote: privateNote || null,
        }),
      });
      setRsvpState({
        type: "success",
        msg: status === 1
          ? tr("تم تسجيل تأكيد حضورك بنجاح!", "Your attendance has been confirmed!")
          : tr("تم تسجيل اعتذارك، شكراً لمشاعرك الطيبة.", "Your apology has been recorded. Thank you!"),
      });

      if (invitation.whatsAppNumber) {
        const cleanWa = invitation.whatsAppNumber.replace(/[^\d]/g, "").replace(/^0/, "20");
        const statusText = status === 1
          ? tr(`تأكيد حضور (${guestsCount} أفراد)`, `Attending (${guestsCount} guest(s))`)
          : tr("اعتذار عن الحضور مع خالص التهاني", "Unable to attend, sending warm wishes");
        const waText = tr(
          `مرحباً، معكم ${guestName}\nبخصوص ${invitation.title} (${hostDisplayLine}):\nالحالة: ${statusText}${privateNote ? `\nملاحظة: ${privateNote}` : ""}`,
          `Hello, this is ${guestName}\nRegarding ${invitation.title} (${hostDisplayLine}):\nStatus: ${statusText}${privateNote ? `\nNote: ${privateNote}` : ""}`
        );
        setWaCopyUrl(`https://wa.me/${cleanWa}?text=${encodeURIComponent(waText)}`);
      }

      fireConfetti();
      setGuestName("");
      setPhoneNumber("");
      setGuestsCount(1);
      setPrivateNote("");
    } catch (err: unknown) {
      setRsvpState({ type: "error", msg: err instanceof Error ? err.message : tr("تعذر إرسال الرد.", "Failed to submit RSVP.") });
    }
  };

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreview) return;
    setWishState({ type: "loading", msg: "" });
    try {
      await apiRequest(`/api/v1/public/invitations/${invitation.slug}/wishes`, {
        method: "POST",
        body: JSON.stringify({ senderName, message: wishMessage }),
      });
      setWishState({ type: "success", msg: tr("تم نشر تهنئتك بنجاح!", "Your wish has been published!") });
      fireConfetti();
      setSenderName("");
      setWishMessage("");
      await fetchWishes();
    } catch (err: unknown) {
      setWishState({ type: "error", msg: err instanceof Error ? err.message : tr("تعذر نشر التهنئة.", "Failed to publish wish.") });
    }
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: config.effects.liquidGlass ? `${config.colors.surface}99` : `${config.colors.surface}dd`,
    borderColor: `${config.colors.primary}55`,
    backdropFilter: config.effects.liquidGlass ? "blur(20px) saturate(160%)" : "blur(10px)",
  };

  const locale = isAr ? "ar-EG" : "en-US";
  const formattedDate = new Date(invitation.eventDate).toLocaleDateString(locale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formattedTime = new Date(invitation.eventDate).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });

  const renderSection = (key: SectionKey) => {
    if (key !== "hero" && hiddenSet.has(key)) return null;

    switch (key) {
      case "hero":
        return (
          <section key="hero" className="flex min-h-[88vh] items-center justify-center px-4 py-14 text-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: easing }}
              className="w-full max-w-3xl rounded-3xl border p-8 shadow-2xl sm:p-12"
              style={cardStyle}
            >
              {config.texts.bismillah && (
                <p className={`${headingFont} mb-3 text-xl sm:text-2xl`} style={{ color: config.colors.primary }}>
                  {config.texts.bismillah}
                </p>
              )}
              {config.texts.verse && (
                <p className="font-amiri mx-auto mb-6 max-w-xl text-base opacity-80 sm:text-lg">
                  "{config.texts.verse}"
                </p>
              )}
              {config.texts.inviteLead && (
                <p className="mb-2 text-sm font-semibold" style={{ color: config.colors.primary }}>
                  {config.texts.inviteLead}
                </p>
              )}

              {hasSecondary ? (
                <h1 className={`${headingFont} my-4 flex flex-wrap items-center justify-center gap-4 text-4xl sm:text-6xl`}>
                  <span style={{ color: config.colors.primary }}>{invitation.primaryHostName}</span>
                  <CenterpieceIcon icon={config.heroIcon} color={config.colors.primary} />
                  <span style={{ color: config.colors.primary }}>{invitation.secondaryHostName}</span>
                </h1>
              ) : (
                <div className="my-4 flex flex-col items-center justify-center gap-3">
                  <CenterpieceIcon icon={config.heroIcon} color={config.colors.primary} />
                  <h1 className={`${headingFont} text-4xl sm:text-6xl`} style={{ color: config.colors.primary }}>
                    {invitation.primaryHostName}
                  </h1>
                </div>
              )}

              <div
                className="mx-auto mb-8 inline-flex flex-wrap items-center justify-center gap-3 rounded-full border px-5 py-2 text-sm font-semibold"
                style={{ borderColor: `${config.colors.primary}55`, backgroundColor: `${config.colors.background}aa` }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" style={{ color: config.colors.primary }} />
                  {formattedDate}
                </span>
                <span>|</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4" style={{ color: config.colors.primary }} />
                  {formattedTime}
                </span>
              </div>

              <div className="mx-auto mb-8 grid max-w-md grid-cols-4 gap-3">
                {[
                  { val: countdown.days, label: tr("يوم", "Days") },
                  { val: countdown.hours, label: tr("ساعة", "Hours") },
                  { val: countdown.minutes, label: tr("دقيقة", "Mins") },
                  { val: countdown.seconds, label: tr("ثانية", "Secs") },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl border p-3"
                    style={{ borderColor: `${config.colors.primary}44`, backgroundColor: `${config.colors.background}aa` }}
                  >
                    <div className="text-2xl font-extrabold sm:text-3xl" style={{ color: config.colors.primary }}>
                      <NumberFlow value={c.val} format={{ minimumIntegerDigits: 2 }} />
                    </div>
                    <div className="mt-1 text-xs opacity-75">{c.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {!hiddenSet.has("rsvp") && (
                  <a
                    href="#rsvp"
                    className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:scale-105"
                    style={{ backgroundColor: config.colors.primary, color: config.colors.background }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {tr("تأكيد الحضور", "RSVP Now")}
                  </a>
                )}
                {!hiddenSet.has("wishes") && (
                  <a
                    href="#wishes"
                    className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-bold transition hover:scale-105"
                    style={{ borderColor: config.colors.primary, color: config.colors.primary }}
                  >
                    <MessageSquareHeart className="h-4 w-4" />
                    {tr("اترك تهنئة", "Leave a Wish")}
                  </a>
                )}
              </div>
            </motion.div>
          </section>
        );

      case "details":
        return (
          <section key="details" className="mx-auto max-w-4xl px-4 py-14">
            <h2 className={`${headingFont} mb-8 text-center text-3xl`} style={{ color: config.colors.primary }}>
              {tr("الموعد والمكان", "Date & Venue")}
            </h2>
            <div className="grid gap-5 sm:grid-cols-3">
              <div className="rounded-2xl border p-6 text-center" style={cardStyle}>
                <Calendar className="mx-auto mb-3 h-8 w-8" style={{ color: config.colors.primary }} />
                <h3 className="mb-1 font-bold" style={{ color: config.colors.primary }}>{tr("التاريخ", "Date")}</h3>
                <p className="text-sm opacity-85">{formattedDate}</p>
              </div>
              <div className="rounded-2xl border p-6 text-center" style={cardStyle}>
                <Clock className="mx-auto mb-3 h-8 w-8" style={{ color: config.colors.primary }} />
                <h3 className="mb-1 font-bold" style={{ color: config.colors.primary }}>{tr("الموعد", "Time")}</h3>
                <p className="text-sm opacity-85">{formattedTime}</p>
              </div>
              <div className="rounded-2xl border p-6 text-center" style={cardStyle}>
                <MapPin className="mx-auto mb-3 h-8 w-8" style={{ color: config.colors.primary }} />
                <h3 className="mb-1 font-bold" style={{ color: config.colors.primary }}>{tr("المكان", "Location")}</h3>
                <p className="text-sm opacity-85">{invitation.locationName}</p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {safeMapsHref && (
                <a
                  href={safeMapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
                  style={{ backgroundColor: config.colors.primary, color: config.colors.background }}
                >
                  <ExternalLink className="h-4 w-4" />
                  {tr("فتح الموقع على خرائط جوجل", "Open in Google Maps")}
                </a>
              )}
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-bold"
                style={{ borderColor: config.colors.primary, color: config.colors.primary }}
              >
                <CalendarPlus className="h-4 w-4" />
                {tr("إضافة للتقويم", "Add to Calendar")}
              </button>
            </div>
          </section>
        );

      case "ceremony":
        return (
          <section key="ceremony" className="mx-auto max-w-2xl px-4 py-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: easing }}
              className="rounded-3xl border p-9 text-center shadow-xl"
              style={cardStyle}
            >
              <Sparkles className="mx-auto mb-3 h-9 w-9" style={{ color: config.colors.primary }} />
              <h3 className={`${headingFont} mb-2 text-3xl`} style={{ color: config.colors.primary }}>
                {config.texts.ceremonyTitle}
              </h3>
              <p className="mb-5 text-sm opacity-85">{config.texts.ceremonySubtitle}</p>
              <div
                className="inline-flex items-center gap-2 rounded-full border px-6 py-2 font-bold"
                style={{ borderColor: config.colors.primary, color: config.colors.primary }}
              >
                <Clock className="h-4 w-4" />
                {config.texts.ceremonyTimeLabel}
              </div>
            </motion.div>
          </section>
        );

      case "rsvp":
        return (
          <section key="rsvp" id="rsvp" className="mx-auto max-w-2xl px-4 py-14">
            <h2 className={`${headingFont} mb-8 text-center text-3xl`} style={{ color: config.colors.primary }}>
              {tr("تأكيد الحضور", "Confirm Attendance")}
            </h2>
            <form onSubmit={handleSubmitRsvp} className="space-y-4 rounded-3xl border p-6 sm:p-8" style={cardStyle}>
              <div>
                <label className="mb-1 block text-sm font-semibold" style={{ color: config.colors.primary }}>
                  {tr("الاسم بالكامل *", "Full Name *")}
                </label>
                <input
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded-xl border bg-black/25 px-4 py-3 text-sm outline-none"
                  style={{ borderColor: `${config.colors.primary}44` }}
                  placeholder={tr("اكتب اسمك الكريم...", "Enter your full name...")}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold" style={{ color: config.colors.primary }}>
                  {tr("رقم الهاتف (اختياري)", "Phone Number (Optional)")}
                </label>
                <input
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  dir="ltr"
                  className="w-full rounded-xl border bg-black/25 px-4 py-3 text-sm outline-none"
                  style={{ borderColor: `${config.colors.primary}44`, textAlign: isAr ? "right" : "left" }}
                  placeholder="010xxxxxxxx"
                />
                <p className="mt-1 flex items-center gap-1.5 text-xs opacity-70">
                  <Lock className="h-3.5 w-3.5" style={{ color: config.colors.primary }} />
                  {tr("بيانات الحضور سرية وتصل لصاحب الدعوة فقط.", "RSVP details are private and visible only to the host.")}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStatus(1)}
                  className="flex flex-col items-center gap-2 rounded-xl border p-3 text-sm font-bold transition"
                  style={{
                    borderColor: status === 1 ? config.colors.primary : `${config.colors.primary}33`,
                    backgroundColor: status === 1 ? `${config.colors.primary}22` : "transparent",
                  }}
                >
                  <CheckCircle2 className="h-5 w-5" style={{ color: config.colors.primary }} />
                  {tr("أتشرف بالحضور", "Attending")}
                </button>
                <button
                  type="button"
                  onClick={() => setStatus(2)}
                  className="flex flex-col items-center gap-2 rounded-xl border p-3 text-sm font-bold transition"
                  style={{
                    borderColor: status === 2 ? config.colors.primary : `${config.colors.primary}33`,
                    backgroundColor: status === 2 ? `${config.colors.primary}22` : "transparent",
                  }}
                >
                  <XCircle className="h-5 w-5" style={{ color: config.colors.primary }} />
                  {tr("أعتذر لظروف خاصة", "Unable to Attend")}
                </button>
              </div>

              {status === 1 && (
                <div>
                  <label className="mb-1 block text-sm font-semibold" style={{ color: config.colors.primary }}>
                    {tr("عدد الأفراد", "Number of Guests")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="w-full rounded-xl border bg-black/25 px-4 py-3 text-sm outline-none"
                    style={{ borderColor: `${config.colors.primary}44` }}
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-semibold" style={{ color: config.colors.primary }}>
                  {tr("ملاحظة خاصة (اختياري)", "Private Note (Optional)")}
                </label>
                <textarea
                  value={privateNote}
                  onChange={(e) => setPrivateNote(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border bg-black/25 px-4 py-3 text-sm outline-none"
                  style={{ borderColor: `${config.colors.primary}44` }}
                  placeholder={tr("تصل لصاحب الدعوة فقط...", "Only visible to the host...")}
                />
              </div>

              <button
                type="submit"
                disabled={rsvpState.type === "loading"}
                className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition hover:opacity-90"
                style={{ backgroundColor: config.colors.primary, color: config.colors.background }}
              >
                <Send className="h-4 w-4" />
                {rsvpState.type === "loading" ? tr("جاري الإرسال...", "Submitting...") : tr("إرسال الرد", "Submit Response")}
              </button>

              {rsvpState.msg && (
                <div className="rounded-xl border border-current/30 bg-black/25 p-3 text-center text-sm">
                  {rsvpState.msg}
                </div>
              )}

              {waCopyUrl && (
                <a
                  href={waCopyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  <PhoneCall className="h-4 w-4" />
                  {tr("إرسال نسخة عبر واتساب", "Send Copy via WhatsApp")}
                </a>
              )}
            </form>
          </section>
        );

      case "wishes":
        return (
          <section key="wishes" id="wishes" className="mx-auto max-w-4xl px-4 py-14">
            <h2 className={`${headingFont} mb-8 text-center text-3xl`} style={{ color: config.colors.primary }}>
              {tr("دفتر التهاني والكلمات", "Wishes & Guestbook")}
            </h2>

            <form
              onSubmit={handleSubmitWish}
              className="mx-auto mb-10 max-w-2xl space-y-4 rounded-3xl border p-6 sm:p-8"
              style={cardStyle}
            >
              <input
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full rounded-xl border bg-black/25 px-4 py-3 text-sm outline-none"
                style={{ borderColor: `${config.colors.primary}44` }}
                placeholder={tr("اسمك...", "Your name...")}
              />

              <div className="flex flex-wrap gap-2">
                {quickWishes.map((qw) => (
                  <button
                    key={qw}
                    type="button"
                    onClick={() => setWishMessage(qw)}
                    className="rounded-full border px-3 py-1 text-xs opacity-90 transition hover:opacity-100"
                    style={{ borderColor: `${config.colors.primary}55`, color: config.colors.primary }}
                  >
                    {qw.length > 38 ? qw.slice(0, 38) + "..." : qw}
                  </button>
                ))}
              </div>

              <textarea
                required
                rows={3}
                value={wishMessage}
                onChange={(e) => setWishMessage(e.target.value)}
                className="w-full rounded-xl border bg-black/25 px-4 py-3 text-sm outline-none"
                style={{ borderColor: `${config.colors.primary}44` }}
                placeholder={tr("اكتب أجمل تهانيك وكلماتك...", "Write your warm wishes...")}
              />
              <button
                type="submit"
                disabled={wishState.type === "loading"}
                className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold"
                style={{ backgroundColor: config.colors.primary, color: config.colors.background }}
              >
                <Send className="h-4 w-4" />
                {wishState.type === "loading" ? tr("جاري النشر...", "Publishing...") : tr("نشر التهنئة", "Publish Wish")}
              </button>
              {wishState.msg && (
                <div className="rounded-xl bg-black/25 p-3 text-center text-sm">{wishState.msg}</div>
              )}
            </form>

            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold" style={{ color: config.colors.primary }}>
                {tr(`التهاني المنشورة (${wishes.length})`, `Published Wishes (${wishes.length})`)}
              </span>
              {!isPreview && (
                <button
                  type="button"
                  onClick={fetchWishes}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs"
                  style={{ borderColor: `${config.colors.primary}55` }}
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingWishes ? "animate-spin" : ""}`} />
                  {tr("تحديث", "Refresh")}
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wishes.length === 0 ? (
                <div className="col-span-full rounded-2xl border border-dashed p-8 text-center text-sm opacity-75">
                  {tr("كن أول من يترك تهنئة جميلة!", "Be the first to leave a lovely wish!")}
                </div>
              ) : (
                wishes.map((w) => (
                  <div key={w.id} className="flex flex-col justify-between rounded-2xl border p-5" style={cardStyle}>
                    <p className="font-amiri mb-4 text-lg leading-relaxed">"{w.message}"</p>
                    <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                      <span className="font-bold" style={{ color: config.colors.primary }}>{w.senderName}</span>
                      <span className="opacity-65">{new Date(w.createdAt).toLocaleDateString(locale)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        );
    }
  };

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="relative min-h-screen overflow-x-hidden"
      style={{ backgroundColor: config.colors.background, color: config.colors.text }}
    >
      <EffectsBackground
        particles={config.effects.particles}
        aurora={config.effects.aurora}
        stars={config.effects.stars}
        primaryColor={config.colors.primary}
      />

      {invitation.audioUrl && (
        <audio
          ref={audioRef}
          src={invitation.audioUrl}
          preload="auto"
          onEnded={() => setAudioStatus("ended")}
        />
      )}

      {!isPreview && audioStatus !== "hidden" && (
        <button
          type="button"
          onClick={toggleAudio}
          aria-label="Toggle audio"
          className="fixed bottom-5 start-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border shadow-xl backdrop-blur-md transition hover:scale-110"
          style={{
            backgroundColor: `${config.colors.surface}ee`,
            borderColor: config.colors.primary,
            color: config.colors.primary,
          }}
        >
          {audioStatus === "playing" && <Volume2 className="h-5 w-5" />}
          {audioStatus === "paused" && <VolumeX className="h-5 w-5" />}
          {audioStatus === "ended" && <RotateCcw className="h-5 w-5" />}
        </button>
      )}

      <AnimatePresence>
        {!gateOpen && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.9, ease: easing } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          >
            {config.gateStyle === "curtain" ? (
              <>
                <motion.div
                  initial={{ x: 0 }}
                  exit={{ x: "-100%", transition: { duration: 0.9, ease: easing } }}
                  className="absolute inset-y-0 left-0 w-1/2 border-r"
                  style={{ backgroundColor: config.colors.background, borderColor: `${config.colors.primary}44` }}
                />
                <motion.div
                  initial={{ x: 0 }}
                  exit={{ x: "100%", transition: { duration: 0.9, ease: easing } }}
                  className="absolute inset-y-0 right-0 w-1/2 border-l"
                  style={{ backgroundColor: config.colors.background, borderColor: `${config.colors.primary}44` }}
                />
              </>
            ) : (
              <div className="absolute inset-0" style={{ backgroundColor: config.colors.background }} />
            )}

            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.08, opacity: 0, transition: { duration: 0.5, ease: easing } }}
              transition={{ duration: 0.6, ease: easing }}
              className="relative z-10 px-6 text-center"
            >
              <button
                type="button"
                onClick={handleOpenGate}
                className="mx-auto mb-6 flex h-32 w-32 flex-col items-center justify-center rounded-full border-2 shadow-2xl transition hover:scale-105"
                style={{
                  backgroundColor: config.colors.primary,
                  color: config.colors.background,
                  borderColor: "#fff4cc",
                }}
              >
                <span className={`${headingFont} text-3xl font-bold`}>{monogram}</span>
                <span className="mt-1 text-xs font-extrabold">{tr("افتح الدعوة", "Open")}</span>
              </button>
              <h2 className={`${headingFont} mb-5 text-4xl`} style={{ color: config.colors.primary }}>
                {hostDisplayLine}
              </h2>
              <button
                type="button"
                onClick={handleOpenGate}
                className="rounded-full px-8 py-3 text-sm font-bold shadow-lg transition hover:scale-105"
                style={{ backgroundColor: config.colors.primary, color: config.colors.background }}
              >
                {tr("افتح الدعوة", "Open Invitation")}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-10">{config.sections.map((sec) => renderSection(sec))}</main>

      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-xs opacity-75">
        <p className={`${headingFont} mb-1 text-xl`} style={{ color: config.colors.primary }}>
          {hostDisplayLine}
        </p>
        <p>{formattedDate} — {invitation.locationName}</p>
        {invitation.showWatermark && (
          <p className="mt-2 opacity-60">
            {tr("تم التصميم عبر", "Designed with")} {process.env.NEXT_PUBLIC_APP_NAME || "DAWTY"}
          </p>
        )}
      </footer>
    </div>
  );
}
