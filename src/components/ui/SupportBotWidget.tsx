"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X, Send, ShieldCheck, PhoneCall } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { PlanItem } from "@/types";
import { useLang } from "@/components/ui/LanguageProvider";

interface ChatMessage {
  sender: "bot" | "user";
  text: string;
}

const ABUSE_KEYWORDS = [
  "تخطي", "تحايل", "ثغرة", "اختراق", "هكر", "تهكير", "ببلاش", "بدون دفع", "تجاوز الباقة",
  "bypass", "hack", "exploit", "crack", "cheat", "free pro", "steal", "sql injection"
];

export function SupportBotWidget() {
  const pathname = usePathname();
  const { lang, t } = useLang();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [waNumber, setWaNumber] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const isPublicInvitation = pathname?.startsWith("/i/");

  useEffect(() => {
    if (isPublicInvitation) return;
    setMessages([
      {
        sender: "bot",
        text: t(
          "أهلاً بك في دعوتي (DAWTY)! اسألني عن تصميم دعوتك، أنواع المناسبات، الباقات، أو طريقة الترقية.",
          "Welcome to DAWTY! Ask me about designing your invitation, supported occasions, plans, or upgrading."
        ),
      },
    ]);
  }, [lang, isPublicInvitation]);

  useEffect(() => {
    if (!open || isPublicInvitation) return;
    if (plans.length === 0) {
      apiRequest<PlanItem[]>("/api/v1/catalog/plans").then(setPlans).catch(() => {});
    }
    if (!waNumber) {
      apiRequest<{ supportWhatsAppNumber: string }>("/api/v1/catalog/support-info")
        .then((s) => { if (s?.supportWhatsAppNumber) setWaNumber(s.supportWhatsAppNumber); })
        .catch(() => {});
    }
  }, [open, isPublicInvitation]);

  if (isPublicInvitation) return null;

  const generateReply = (raw: string): string => {
    const q = raw.trim().toLowerCase();

    if (ABUSE_KEYWORDS.some((w) => q.includes(w))) {
      return t(
        "أعتذر، لا يمكنني المساعدة في أي محاولة لتجاوز قيود الباقات أو التحايل على نظام DAWTY. يمكنك تجربة كل أدوات التصميم مجاناً ثم الترقية بسهولة لفتح الرابط للجميع.",
        "Sorry, I cannot assist with bypassing plan limits or exploiting DAWTY. You can try all design tools for free and upgrade anytime to publish publicly."
      );
    }

    if (q.includes("مجاني") || q.includes("الفرق") || q.includes("باقة") || q.includes("سعر") || q.includes("plan") || q.includes("price")) {
      if (plans.length > 0) {
        const lines = plans.map((p, i) => {
          const name = lang === "ar" ? p.name : p.nameEn;
          const price = p.priceEgp === 0 ? t("مجاناً", "Free") : `${p.priceEgp} EGP`;
          const rule = !p.isPublicAccessAllowed
            ? t(`معاينة خاصة لك ولـ ${p.maxAllowedViewerEmails} إيميل مدعو (وحتى ${p.maxWishesPerInvitation} تهاني)`, `Private preview for you + ${p.maxAllowedViewerEmails} invited emails (up to ${p.maxWishesPerInvitation} wishes)`)
            : t(`رابط عام مستقل لكل دعوة لمدة ${p.invitationDurationDays || p.durationDays} يوماً (${p.maxInvitations} رصيد، تجميد الهوية بعد ${p.creditDeductionViewThreshold} زيارة فعلية)`, `Independent public link for ${p.invitationDurationDays || p.durationDays} days per invitation (${p.maxInvitations} credit(s), identity lock after ${p.creditDeductionViewThreshold} unique visits)`);
          return `${i + 1}) ${name} (${price}): ${rule}`;
        });
        return [t("إليك تفاصيل باقات DAWTY الحالية:", "Here are the current DAWTY plans:"), ...lines].join("\n");
      }
      return t(
        "تتوفر 3 باقات: المجانية (معاينة خاصة لك ولـ 2 إيميل)، باقة المناسبة الواحدة (رابط عام)، وباقة المنظمين (10 دعوات).",
        "We offer 3 plans: Free Trial (private preview), Single Event (1 public invitation), and Organizers Pro (10 invitations)."
      );
    }

    if (q.includes("ايميل") || q.includes("بريد") || q.includes("معاينة") || q.includes("مبتفتحش") || q.includes("private") || q.includes("preview")) {
      return t(
        "في الباقة المجانية، الدعوة في وضع المعاينة الخاصة:\n1) افتح الاستوديو وأضف حتى 2 بريد إلكتروني في قسم (المدعوون للمعاينة).\n2) يسجل المدعو دخوله بنفس البريد في DAWTY لمعاينة الدعوة.\n3) بعد الترقية، تظل دعوتك التجريبية محفوظة ويمكنك تفعيلها للجمهور بضغطة زر واحدة.",
        "On the Free plan, invitations are private previews:\n1) Add up to 2 emails under 'Allowed Previewers' in Studio.\n2) Invited reviewers sign in with that email to preview.\n3) After upgrading, your trial invitation is preserved and can be published publicly in one click."
      );
    }

    if (q.includes("ترقية") || q.includes("دفع") || q.includes("كوبون") || q.includes("انستاباي") || q.includes("فودافون") || q.includes("pay") || q.includes("upgrade") || q.includes("coupon")) {
      return t(
        "للترقية في DAWTY:\n1) افتح صفحة (ترقية الباقة) من لوحة التحكم.\n2) اختر الباقة وأدخل كود الخصم إن وجد (كوبونات الخصم 100% لا تتطلب رفع إيصال وتُراجع يدوياً من الإدارة).\n3) للمبالغ المدفوعة، حوّل عبر إنستاباي أو فودافون كاش وارفع الإيصال للمراجعة الفورية.",
        "To upgrade on DAWTY:\n1) Open the Upgrade page from your dashboard.\n2) Pick a plan and enter any coupon code (100% coupons require manual admin approval with no receipt upload).\n3) For paid transfers, send via InstaPay or Vodafone Cash and upload the receipt."
      );
    }

    if (q.includes("مناسب") || q.includes("فرح") || q.includes("زفاف") || q.includes("ميلاد") || q.includes("تخرج") || q.includes("شركات") || q.includes("اكليل") || q.includes("إكليل") || q.includes("occasion") || q.includes("birthday") || q.includes("corporate")) {
      return t(
        "منصة DAWTY تدعم جميع المناسبات: الزفاف، عقد القران، الخطوبة، الإكليل ونصف الإكليل، أعياد الميلاد، حفلات التخرج، الذكرى السنوية، السبوع، وفعاليات الشركات، بهوية إسلامية أو مسيحية أو مودرن محايدة.",
        "DAWTY supports all occasions: weddings, engagements, marriage contracts, church ceremonies, birthdays, graduations, anniversaries, baby showers, and corporate events—with neutral, Islamic, or Christian wording presets."
      );
    }

    if (q.includes("pin") || q.includes("منظم") || q.includes("ضيوف") || q.includes("manage")) {
      return t(
        "من صفحة إدارة الحضور لكل دعوة، يمكنك إنشاء رمز دخول سري مشفّر (PIN من 6 أحرف على الأقل) ومشاركة رابط (/manage/slug) مع صاحب المناسبة لمتابعة الحضور وإدارة التهاني لدعوته فقط بأمان تام.",
        "From any invitation's RSVP page, you can create an encrypted PIN (min 6 chars) and share /manage/slug so the event host can track RSVPs and moderate wishes independently."
      );
    }

    return t(
      "أقدر أساعدك خطوة بخطوة في:\n• أنواع المناسبات المدعومة في DAWTY\n• مقارنة الباقات والأسعار\n• المعاينة الخاصة والترقية بإنستاباي/فودافون كاش/كوبونات\n• إدارة الضيوف المستقلة عبر رمز PIN",
      "I can help you step-by-step with:\n• All supported occasions on DAWTY\n• Plans & pricing comparison\n• Private preview & upgrading via InstaPay, Vodafone Cash, or coupons\n• Independent host management via PIN"
    );
  };

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = generateReply(clean);
    setMessages((prev) => [...prev, { sender: "user", text: clean }, { sender: "bot", text: reply }]);
    setInput("");
  };

  const waHref = waNumber
    ? `https://wa.me/${waNumber.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
        t("مرحباً، أحتاج مساعدة بخصوص منصة DAWTY.", "Hello, I need support regarding DAWTY.")
      )}`
    : "";

  return (
    <div className="fixed bottom-5 end-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open support assistant"
          className="flex items-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-xl transition hover:scale-105"
        >
          <MessageCircle className="h-5 w-5" />
          <span>{t("مساعد DAWTY", "DAWTY Help")}</span>
        </button>
      ) : (
        <div className="flex h-[480px] w-[340px] flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-950 shadow-2xl sm:w-[370px]">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-amber-400" />
              <div>
                <div className="text-sm font-bold text-white">{t("مساعد دعوتي الذكي", "DAWTY Assistant")}</div>
                <div className="text-[11px] text-emerald-400">{t("متاح مجاناً 24/7", "Available Free 24/7")}</div>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="text-slate-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs leading-relaxed">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`whitespace-pre-line rounded-2xl px-3.5 py-2.5 ${
                  m.sender === "user"
                    ? "ms-auto max-w-[85%] bg-amber-400 font-semibold text-slate-950"
                    : "me-auto max-w-[90%] border border-slate-800 bg-slate-900 text-slate-200"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-slate-800 px-3 py-2">
            {[
              t("الفرق بين الباقات", "Plans & Pricing"),
              t("أنواع المناسبات", "Supported Occasions"),
              t("طريقة الدفع", "How to Upgrade"),
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-amber-300 hover:border-amber-400"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="border-t border-slate-800 p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="mb-2 flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("اكتب سؤالك هنا...", "Type your question...")}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
              />
              <button type="submit" aria-label="Send" className="rounded-xl bg-amber-400 px-3 py-2 text-slate-950">
                <Send className="h-4 w-4" />
              </button>
            </form>
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                {t("تواصل مع الدعم عبر واتساب", "Chat with Support on WhatsApp")}
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
