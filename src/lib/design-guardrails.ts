import {
  EventType,
  GuardrailResult,
  HeroIconKey,
  HostDisplayMode,
  IdentityStyle,
  InvitationConfig,
  Lang,
} from "@/types";

export interface PalettePreset {
  id: string;
  name: string;
  nameEn: string;
  colors: {
    background: string;
    surface: string;
    primary: string;
    text: string;
  };
}

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: "emerald-gold",
    name: "زمردي وذهبي ملكي",
    nameEn: "Royal Emerald & Gold",
    colors: { background: "#061814", surface: "#0c2620", primary: "#d4af37", text: "#fbf8f1" },
  },
  {
    id: "navy-champagne",
    name: "كحلي وشامبين فاخر",
    nameEn: "Navy & Champagne",
    colors: { background: "#0b132b", surface: "#1c2541", primary: "#e0c097", text: "#f8fafc" },
  },
  {
    id: "burgundy-gold",
    name: "عنابي وذهبي كلاسيكي",
    nameEn: "Classic Burgundy & Gold",
    colors: { background: "#1f0910", surface: "#33111c", primary: "#e5b869", text: "#fdf8f5" },
  },
  {
    id: "ivory-olive",
    name: "عاجي وزيتوني هادئ",
    nameEn: "Ivory & Olive",
    colors: { background: "#f7f4eb", surface: "#ffffff", primary: "#495637", text: "#1f2419" },
  },
  {
    id: "obsidian-rose",
    name: "أسود ووردي ناعم",
    nameEn: "Obsidian & Soft Rose",
    colors: { background: "#121014", surface: "#1f1a24", primary: "#e6a4b4", text: "#faf7f9" },
  },
  {
    id: "pearl-blush",
    name: "لؤلؤي وذهبي وردي",
    nameEn: "Pearl & Blush",
    colors: { background: "#fdf9f6", surface: "#ffffff", primary: "#9c475a", text: "#2b1d22" },
  },
];

export interface EventTypeMeta {
  id: EventType;
  labelAr: string;
  labelEn: string;
  defaultHostMode: HostDisplayMode;
  defaultIcon: HeroIconKey;
  primaryLabelAr: string;
  primaryLabelEn: string;
  secondaryLabelAr: string;
  secondaryLabelEn: string;
}

export const EVENT_TYPES: EventTypeMeta[] = [
  {
    id: "wedding",
    labelAr: "حفل زفاف / فرح",
    labelEn: "Wedding",
    defaultHostMode: "duo",
    defaultIcon: "heart",
    primaryLabelAr: "اسم العريس / الاسم الأول",
    primaryLabelEn: "Groom / First Name",
    secondaryLabelAr: "اسم العروسة / الاسم الثاني",
    secondaryLabelEn: "Bride / Second Name",
  },
  {
    id: "katb_kitab",
    labelAr: "عقد قران / كتب كتاب",
    labelEn: "Marriage Contract",
    defaultHostMode: "duo",
    defaultIcon: "heart",
    primaryLabelAr: "اسم العريس",
    primaryLabelEn: "Groom Name",
    secondaryLabelAr: "اسم العروسة",
    secondaryLabelEn: "Bride Name",
  },
  {
    id: "engagement",
    labelAr: "خطوبة / قراءة فاتحة",
    labelEn: "Engagement",
    defaultHostMode: "duo",
    defaultIcon: "heart",
    primaryLabelAr: "اسم الخطيب",
    primaryLabelEn: "Partner 1 Name",
    secondaryLabelAr: "اسم الخطيبة",
    secondaryLabelEn: "Partner 2 Name",
  },
  {
    id: "church_ceremony",
    labelAr: "إكليل / نصف إكليل",
    labelEn: "Church Ceremony",
    defaultHostMode: "duo",
    defaultIcon: "heart",
    primaryLabelAr: "اسم العريس",
    primaryLabelEn: "Groom Name",
    secondaryLabelAr: "اسم العروسة",
    secondaryLabelEn: "Bride Name",
  },
  {
    id: "birthday",
    labelAr: "عيد ميلاد",
    labelEn: "Birthday",
    defaultHostMode: "single",
    defaultIcon: "cake",
    primaryLabelAr: "اسم صاحب عيد الميلاد",
    primaryLabelEn: "Birthday Honoree",
    secondaryLabelAr: "اسم إضافي (اختياري)",
    secondaryLabelEn: "Co-Host (Optional)",
  },
  {
    id: "graduation",
    labelAr: "حفل تخرج",
    labelEn: "Graduation",
    defaultHostMode: "single",
    defaultIcon: "graduation",
    primaryLabelAr: "اسم الخريج / الخريجة",
    primaryLabelEn: "Graduate Name",
    secondaryLabelAr: "الكلية أو الدفعة (اختياري)",
    secondaryLabelEn: "Faculty / Class (Optional)",
  },
  {
    id: "anniversary",
    labelAr: "ذكرى سنوية",
    labelEn: "Anniversary",
    defaultHostMode: "duo",
    defaultIcon: "sparkles",
    primaryLabelAr: "الاسم الأول",
    primaryLabelEn: "First Name",
    secondaryLabelAr: "الاسم الثاني",
    secondaryLabelEn: "Second Name",
  },
  {
    id: "baby_shower",
    labelAr: "سبُوع / استقبال مولود",
    labelEn: "Baby Shower / Welcome Baby",
    defaultHostMode: "single",
    defaultIcon: "baby",
    primaryLabelAr: "اسم المولود / العائلة",
    primaryLabelEn: "Baby / Family Name",
    secondaryLabelAr: "اسم إضافي (اختياري)",
    secondaryLabelEn: "Secondary Name (Optional)",
  },
  {
    id: "corporate",
    labelAr: "فعالية شركات / مؤتمر",
    labelEn: "Corporate Event",
    defaultHostMode: "organization",
    defaultIcon: "briefcase",
    primaryLabelAr: "اسم الشركة / الجهة المنظمة",
    primaryLabelEn: "Company / Organizer Name",
    secondaryLabelAr: "الشريك أو القسم (اختياري)",
    secondaryLabelEn: "Partner / Division (Optional)",
  },
  {
    id: "custom",
    labelAr: "مناسبة خاصة",
    labelEn: "Private Celebration",
    defaultHostMode: "single",
    defaultIcon: "party",
    primaryLabelAr: "اسم صاحب المناسبة",
    primaryLabelEn: "Host Name",
    secondaryLabelAr: "اسم إضافي (اختياري)",
    secondaryLabelEn: "Co-Host (Optional)",
  },
];

export function getEventTypeMeta(eventType: string): EventTypeMeta {
  return EVENT_TYPES.find((e) => e.id === eventType) || EVENT_TYPES[0];
}

export const IDENTITY_STYLES: { id: IdentityStyle; labelAr: string; labelEn: string }[] = [
  { id: "neutral", labelAr: "محايد / مودرن (بدون طابع ديني)", labelEn: "Neutral / Modern" },
  { id: "islamic", labelAr: "هوية إسلامية", labelEn: "Islamic Style" },
  { id: "christian", labelAr: "هوية مسيحية", labelEn: "Christian Style" },
];

export const AUDIO_CATEGORIES: { id: string; labelAr: string; labelEn: string }[] = [
  { id: "General", labelAr: "عام", labelEn: "General" },
  { id: "Classic", labelAr: "موسيقى هادئة وكلاسيك", labelEn: "Classic & Soft Music" },
  { id: "Wedding", labelAr: "أفراح وزفة", labelEn: "Wedding & Zaffa" },
  { id: "Celebration", labelAr: "أعياد ميلاد وتخرج", labelEn: "Birthdays & Celebrations" },
  { id: "Islamic", labelAr: "أناشيد إسلامية", labelEn: "Islamic Nasheed" },
  { id: "Christian", labelAr: "ترانيم وموسيقى كنسية", labelEn: "Christian Hymns" },
];

export function getDefaultTitle(eventType: EventType, lang: Lang): string {
  const map: Record<EventType, { ar: string; en: string }> = {
    wedding: { ar: "دعوة حفل زفاف", en: "Wedding Invitation" },
    katb_kitab: { ar: "دعوة عقد قران", en: "Marriage Contract Invitation" },
    engagement: { ar: "دعوة حفل خطوبة", en: "Engagement Invitation" },
    church_ceremony: { ar: "دعوة صلاة إكليل", en: "Church Ceremony Invitation" },
    birthday: { ar: "دعوة عيد ميلاد", en: "Birthday Party Invitation" },
    graduation: { ar: "دعوة حفل تخرج", en: "Graduation Celebration" },
    anniversary: { ar: "دعوة ذكرى سنوية", en: "Anniversary Celebration" },
    baby_shower: { ar: "دعوة استقبال مولود", en: "Baby Welcome Celebration" },
    corporate: { ar: "دعوة فعالية رسمية", en: "Official Event Invitation" },
    custom: { ar: "دعوة خاصة", en: "Special Invitation" },
  };
  return map[eventType][lang];
}

export function getPresetTexts(eventType: EventType, identity: IdentityStyle, lang: Lang): InvitationConfig["texts"] {
  const isWeddingLike = ["wedding", "katb_kitab", "engagement", "church_ceremony", "anniversary"].includes(eventType);

  const opening: Record<IdentityStyle, { ar: [string, string]; en: [string, string] }> = {
    neutral: {
      ar:
        eventType === "corporate"
          ? ["دعوة رسمية", "يسعدنا الترحيب بكم في هذه الفعالية المميزة"]
          : ["معاً تبدأ الحكاية", "بكل حب وسعادة، يسعدنا أن نشارككم أجمل اللحظات"],
      en:
        eventType === "corporate"
          ? ["Official Invitation", "We are pleased to welcome you to our upcoming event"]
          : ["Save The Date", "With joy and warmth, we invite you to celebrate this special day"],
    },
    islamic: {
      ar: isWeddingLike
        ? [
            "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ",
            "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
          ]
        : ["بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ", "الحمد لله الذي بنعمته تتم الصالحات — يسعدنا مشاركتكم فرحتنا"],
      en: isWeddingLike
        ? [
            "In the Name of Allah, the Most Gracious, the Most Merciful",
            "And among His signs is that He created for you mates from among yourselves, and placed between you affection and mercy.",
          ]
        : ["In the Name of Allah, the Most Gracious, the Most Merciful", "All praise to Allah — We joyfully invite you to celebrate with us."],
    },
    christian: {
      ar: isWeddingLike
        ? [
            "الذي جمعه الله لا يفرقه إنسان",
            "المحبة تتأنى وترفق، المحبة لا تسقط أبداً — بنعمة الله يسعدنا مشاركتكم فرحتنا",
          ]
        : ["هذا هو اليوم الذي صنعه الرب", "نفرح ونبتهج فيه — بنعمة الله يسعدنا حضوركم معنا"],
      en: isWeddingLike
        ? [
            "What God has joined together, let no one separate",
            "Love never fails — With God's blessing, we joyfully invite you to celebrate with us.",
          ]
        : ["This is the day the Lord has made", "Let us rejoice and be glad in it — We warmly invite you to celebrate."],
    },
  };

  const eventWording: Record<EventType, { ar: [string, string, string]; en: [string, string, string] }> = {
    wedding: {
      ar: ["نتشرف بدعوتكم لحضور حفل زفاف", "حفل الزفاف", "بكم تكتمل فرحتنا في هذه الليلة السعيدة"],
      en: ["We joyfully invite you to the wedding of", "Wedding Reception", "Your presence will make our celebration truly unforgettable"],
    },
    katb_kitab: {
      ar: ["نتشرف بدعوتكم لحضور مراسم عقد قران", "مراسم عقد القران", "يسعدنا حضوركم ومشاركتنا هذه اللحظة المباركة"],
      en: ["We are honored to invite you to the marriage contract of", "Marriage Ceremony", "We would be delighted to share this blessed moment with you"],
    },
    engagement: {
      ar: ["يسعدنا دعوتكم لحضور حفل خطوبة", "حفل الخطوبة", "شاركونا فرحة بداية رحلتنا معاً"],
      en: ["We warmly invite you to the engagement celebration of", "Engagement Party", "Come celebrate the beginning of our journey together"],
    },
    church_ceremony: {
      ar: ["نتشرف بدعوتكم لحضور صلاة إكليل / نصف إكليل", "مراسم الإكليل", "يسعدنا حضوركم ومشاركتنا بركة هذه اللحظة في رحاب الكنيسة"],
      en: ["We are blessed to invite you to the church ceremony of", "Church Ceremony", "We would be honored to have you join us in prayer and celebration"],
    },
    birthday: {
      ar: ["يسعدنا دعوتكم للاحتفال بعيد ميلاد", "حفل عيد الميلاد", "جهّزوا أجمل الابتسامات لنحتفل معاً بيوم لا يُنسى"],
      en: ["You're invited to celebrate the birthday of", "Birthday Party", "Join us for cake, music, and unforgettable memories"],
    },
    graduation: {
      ar: ["يسعدنا دعوتكم لحضور حفل تخرج", "حفل التخرج", "بعد سنوات من الجد والاجتهاد، شاركونا فرحة النجاح"],
      en: ["Join us in celebrating the graduation of", "Graduation Party", "Let's celebrate this proud milestone together"],
    },
    anniversary: {
      ar: ["يسعدنا دعوتكم للاحتفال بالذكرى السنوية لـ", "احتفال الذكرى السنوية", "نحتفل معاً بسنوات من الحب والمودة"],
      en: ["Please join us to celebrate the anniversary of", "Anniversary Dinner", "Celebrating years of love, laughter, and memories"],
    },
    baby_shower: {
      ar: ["يسعدنا دعوتكم للاحتفال باستقبال المولود", "حفل استقبال المولود", "شاركونا فرحة قدوم أجمل هدية إلى عائلتنا"],
      en: ["You are invited to welcome baby", "Baby Celebration", "Come share in the joy of our newest arrival"],
    },
    corporate: {
      ar: ["يسرّنا دعوتكم لحضور فعالية", "تفاصيل الفعالية", "نتطلع لحضوركم الكريم ومشاركتكم معنا"],
      en: ["You are cordially invited to attend", "Event Schedule", "We look forward to welcoming you and your team"],
    },
    custom: {
      ar: ["يسعدنا دعوتكم لحضور احتفال", "تفاصيل المناسبة", "نتطلع لقضاء أوقات سعيدة بصحبتكم"],
      en: ["You are cordially invited to celebrate with", "Celebration Details", "We look forward to sharing wonderful moments with you"],
    },
  };

  const [bismillah, verse] = opening[identity][lang];
  const [inviteLead, ceremonyTitle, ceremonySubtitle] = eventWording[eventType][lang];

  return {
    bismillah,
    verse,
    inviteLead,
    ceremonyTitle,
    ceremonySubtitle,
    ceremonyTimeLabel: lang === "ar" ? "الساعة 7:00 مساءً" : "7:00 PM",
  };
}

export function getQuickWishes(eventType: EventType, identity: IdentityStyle, lang: Lang): string[] {
  if (eventType === "birthday") {
    return lang === "en"
      ? ["Happy Birthday! Wishing you a year filled with joy and success.", "Many happy returns! Have an amazing celebration!", "Wishing you health, happiness, and unforgettable moments!"]
      : ["كل سنة وأنت طيب وبألف خير وسعادة!", "عيد ميلاد سعيد! عقبال 100 سنة نجاح وفرحة", "أتمنى لك عاماً جديداً مليئاً بالخير وتحقيق الأمنيات"];
  }
  if (eventType === "graduation") {
    return lang === "en"
      ? ["Congratulations on your graduation! Wishing you a bright future.", "So proud of this achievement! Onward to great success.", "Well done, Graduate! The best is yet to come."]
      : ["ألف مبروك التخرج! ومن نجاح إلى نجاح أكبر دائماً", "فخورين جداً بهذا الإنجاز، بالتوفيق في حياتك المهنية", "مبروك التخرج وعقبال أعلى المناصب والنجاحات"];
  }
  if (eventType === "corporate") {
    return lang === "en"
      ? ["Looking forward to a productive and inspiring event!", "Thank you for the invitation. Wishing you a successful event!", "Delighted to join and connect with everyone."]
      : ["نتطلع لحضور فعالية مثمرة ومميزة!", "شكراً على الدعوة الكريمة، مع خالص التمنيات بالتوفيق والنجاح", "يسعدنا المشاركة والتواصل معكم في هذه الفعالية"];
  }

  if (lang === "en") {
    if (identity === "islamic") {
      return [
        "BarakAllahu lakuma wa baraka alaykuma wa jama'a baynakuma fi khayr!",
        "May Allah bless your celebration with peace and endless joy.",
        "Warmest congratulations! Wishing you a blessed journey ahead.",
      ];
    }
    if (identity === "christian") {
      return [
        "May God bless this celebration with joy, grace, and lifelong love!",
        "Wishing you a blessed union filled with faith, peace, and happiness.",
        "Congratulations! May your home always be filled with love and light.",
      ];
    }
    return [
      "Congratulations! Wishing you endless joy and unforgettable memories.",
      "So happy to celebrate with you! Best wishes always.",
      "Warmest congratulations on this wonderful occasion!",
    ];
  }

  if (identity === "islamic") {
    return [
      "بارك الله لكما وبارك عليكما وجمع بينكما في خير",
      "ألف مبروك، ربنا يتمم على خير ويسعد قلوبكم دائماً",
      "اللهم بارك لهما وبارك عليهما وارزقهما السعادة والسكينة",
    ];
  }
  if (identity === "christian") {
    return [
      "ألف مبروك! ربنا يبارك حياتكم ويملأ بيتكم بالفرح والسلام",
      "تمنياتنا لكم بحياة مليئة بالمحبة والبركة والسعادة الدائمة",
      "مبروك، ليبارك الرب هذه البداية الجميلة بكل خير",
    ];
  }
  return [
    "ألف مبروك! أتمنى لكم حياة مليئة بالحب والسعادة والنجاح",
    "سعداء جداً بفرحتكم، عقبال العمر كله سعادة وراحة بال",
    "أجمل التهاني وأرق الأمنيات في هذه المناسبة السعيدة",
  ];
}

export function toLocalDateTimeInput(iso?: string | null): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const DEFAULT_CONFIG: InvitationConfig = {
  language: "ar",
  eventType: "wedding",
  identityStyle: "neutral",
  heroIcon: "heart",
  palette: "emerald-gold",
  colors: {
    background: "#061814",
    surface: "#0c2620",
    primary: "#d4af37",
    text: "#fbf8f1",
  },
  fontPair: "ruqaa-cairo",
  gateStyle: "curtain",
  easingPreset: "royal",
  effects: {
    particles: true,
    aurora: false,
    stars: false,
    liquidGlass: false,
    confetti: true,
  },
  texts: getPresetTexts("wedding", "neutral", "ar"),
  sections: ["hero", "details", "ceremony", "rsvp", "wishes"],
  hiddenSections: [],
};

export function parseInvitationConfig(json?: string | null): InvitationConfig {
  if (!json) return DEFAULT_CONFIG;
  try {
    const parsed = JSON.parse(json);
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      colors: { ...DEFAULT_CONFIG.colors, ...(parsed.colors || {}) },
      effects: { ...DEFAULT_CONFIG.effects, ...(parsed.effects || {}) },
      texts: { ...DEFAULT_CONFIG.texts, ...(parsed.texts || {}) },
      sections: Array.isArray(parsed.sections) && parsed.sections.length > 0
        ? parsed.sections
        : DEFAULT_CONFIG.sections,
      hiddenSections: Array.isArray(parsed.hiddenSections) ? parsed.hiddenSections : [],
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function getLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return 0;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function calculateContrast(hex1: string, hex2: string): number {
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function evaluateDesignGuardrails(config: InvitationConfig): GuardrailResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const contrastRatio = calculateContrast(config.colors.background, config.colors.text);
  const surfaceContrastRatio = calculateContrast(config.colors.surface, config.colors.text);
  const accentContrastRatio = calculateContrast(config.colors.background, config.colors.primary);

  if (contrastRatio < 4.5) {
    errors.push(`تباين النص مع الخلفية ضعيف (${contrastRatio.toFixed(2)}:1). الحد الأدنى 4.5:1.`);
  } else if (contrastRatio < 6) {
    warnings.push("التباين مقبول، لكن زيادة الفرق بين الخلفية والنص تجعل القراءة أوضح على الموبايل.");
  }

  if (surfaceContrastRatio < 4.5) {
    errors.push(`تباين النص داخل البطاقات ضعيف (${surfaceContrastRatio.toFixed(2)}:1). الحد الأدنى 4.5:1.`);
  }

  if (accentContrastRatio < 3.0) {
    errors.push(`تباين اللون الرئيسي (الأزرار والعناوين) مع الخلفية ضعيف (${accentContrastRatio.toFixed(2)}:1). الحد الأدنى 3.0:1.`);
  }

  const activeBgs = [config.effects.particles, config.effects.aurora, config.effects.stars].filter(Boolean).length;
  if (activeBgs > 1) {
    errors.push("لا يمكن تفعيل أكثر من خلفية متحركة واحدة في نفس الوقت للحفاظ على سلاسة التصميم.");
  }

  if (config.effects.liquidGlass && activeBgs === 1) {
    warnings.push("الجمع بين Liquid Glass والخلفية المتحركة يستهلك موارد أعلى على الموبايلات المتوسطة.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    contrastRatio,
    surfaceContrastRatio,
    accentContrastRatio,
  };
}
