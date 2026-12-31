export type Lang = "ar" | "en";

export type EventType =
  | "wedding"
  | "katb_kitab"
  | "engagement"
  | "church_ceremony"
  | "birthday"
  | "graduation"
  | "anniversary"
  | "baby_shower"
  | "corporate"
  | "custom";

export type HostDisplayMode = "duo" | "single" | "organization";
export type IdentityStyle = "neutral" | "islamic" | "christian";
export type HeroIconKey = "heart" | "sparkles" | "cake" | "graduation" | "baby" | "briefcase" | "party" | "none";

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  role: "Customer" | "SuperAdmin";
  planId: number;
  planName: string;
  planNameEn: string;
  planCode: string;
  planExpiresAt?: string | null;
  remainingInvitationCredits: number;
  maxInvitations: number;
  creditDeductionViewThreshold: number;
  maxWishesPerInvitation: number;
  isPublicAccessAllowed: boolean;
  maxAllowedViewerEmails: number;
  allowCustomAudioUpload: boolean;
  allowCustomColors: boolean;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: UserProfile;
}

export interface PlanItem {
  id: number;
  name: string;
  nameEn: string;
  code: string;
  priceEgp: number;
  durationDays: number;
  invitationDurationDays: number;
  maxInvitations: number;
  creditDeductionViewThreshold: number;
  maxGuestsPerInvitation: number;
  maxWishesPerInvitation: number;
  isPublicAccessAllowed: boolean;
  maxAllowedViewerEmails: number;
  allowCustomAudioUpload: boolean;
  allowCustomColors: boolean;
  removeWatermark: boolean;
  isActive?: boolean;
}

export interface PaymentSettings {
  instaPayHandle: string;
  instaPayAccountName: string;
  vodafoneCashNumber: string;
  supportWhatsAppNumber: string;
  paymentInstructionsAr: string;
  paymentInstructionsEn: string;
}

export interface AllowedViewerItem {
  id: number;
  email: string;
  isApproved: boolean;
  createdAt: string;
}

export interface TemplateItem {
  id: number;
  name: string;
  key: string;
  thumbnailUrl?: string | null;
  defaultConfigJson: string;
  isPremium: boolean;
}

export interface AudioTrackItem {
  id: number;
  title: string;
  category: string;
  fileUrl: string;
  durationSeconds: number;
}

export type SectionKey = "hero" | "details" | "ceremony" | "rsvp" | "wishes";

export interface InvitationConfig {
  language: Lang;
  eventType: EventType;
  identityStyle: IdentityStyle;
  heroIcon: HeroIconKey;
  palette: string;
  colors: {
    background: string;
    surface: string;
    primary: string;
    text: string;
  };
  fontPair: "ruqaa-cairo" | "amiri-cairo";
  gateStyle: "curtain" | "seal";
  easingPreset: "royal" | "modern";
  effects: {
    particles: boolean;
    aurora: boolean;
    stars: boolean;
    liquidGlass: boolean;
    confetti: boolean;
  };
  texts: {
    bismillah: string;
    verse: string;
    inviteLead: string;
    ceremonyTitle: string;
    ceremonySubtitle: string;
    ceremonyTimeLabel: string;
  };
  sections: SectionKey[];
  hiddenSections: SectionKey[];
}

export interface InvitationSummary {
  id: number;
  slug: string;
  title: string;
  occasionType: string;
  hostDisplayMode: HostDisplayMode;
  primaryHostName: string;
  secondaryHostName?: string | null;
  eventDate: string;
  status: string;
  isPublic: boolean;
  expiresAt?: string | null;
  hasConsumedCredit: boolean;
  viewLockThreshold: number;
  totalRsvps: number;
  attendingGuests: number;
  totalWishes: number;
  totalViews: number;
  createdAt: string;
}

export interface SharedInvitationItem {
  id: number;
  slug: string;
  title: string;
  occasionType: string;
  primaryHostName: string;
  secondaryHostName?: string | null;
  eventDate: string;
}

export interface InvitationDetail {
  id: number;
  slug: string;
  title: string;
  occasionType: string;
  hostDisplayMode: HostDisplayMode;
  primaryHostName: string;
  secondaryHostName?: string | null;
  eventDate: string;
  locationName: string;
  googleMapsUrl?: string | null;
  whatsAppNumber?: string | null;
  templateId?: number | null;
  audioTrackId?: number | null;
  customAudioUrl?: string | null;
  resolvedAudioUrl?: string | null;
  coverImageUrl?: string | null;
  configJson: string;
  status: string;
  isPublic: boolean;
  activatedAt?: string | null;
  expiresAt?: string | null;
  hasConsumedCredit: boolean;
  viewLockThreshold: number;
  hasGuestManagerPin: boolean;
}

export interface PublicInvitation {
  slug: string;
  title: string;
  occasionType: string;
  hostDisplayMode: HostDisplayMode;
  primaryHostName: string;
  secondaryHostName?: string | null;
  eventDate: string;
  locationName: string;
  googleMapsUrl?: string | null;
  whatsAppNumber?: string | null;
  audioUrl?: string | null;
  coverImageUrl?: string | null;
  configJson: string;
  showWatermark: boolean;
}

export interface PublicWish {
  id: number;
  senderName: string;
  message: string;
  createdAt: string;
}

export interface InvitationStats {
  totalResponses: number;
  attendingResponses: number;
  totalAttendingGuests: number;
  apologizedCount: number;
  totalWishes: number;
  totalViews: number;
}

export interface RsvpRecord {
  id: number;
  guestName: string;
  phoneNumber?: string | null;
  status: "Attending" | "Apologized";
  guestsCount: number;
  privateNote?: string | null;
  createdAt: string;
}

export interface AdminWishRecord {
  id: number;
  senderName: string;
  message: string;
  isVisible: boolean;
  createdAt: string;
}

export interface GuardrailResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  contrastRatio: number;
  surfaceContrastRatio: number;
  accentContrastRatio: number;
}
