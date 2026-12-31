import type { Metadata } from "next";
import { Cairo, Amiri, Aref_Ruqaa } from "next/font/google";
import "./globals.css";
import { SupportBotWidget } from "@/components/ui/SupportBotWidget";
import { LanguageProvider } from "@/components/ui/LanguageProvider";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });
const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-amiri" });
const ruqaa = Aref_Ruqaa({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-ruqaa" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const appName = process.env.NEXT_PUBLIC_APP_NAME || "DAWTY";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${appName} — Invite. Connect. Celebrate.`,
  description: "Design modern interactive digital invitations for weddings, birthdays, graduations, corporate events, and private celebrations.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: `${appName} — Invite. Connect. Celebrate.`,
    description: "Create and manage luxury interactive digital invitations for every occasion.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${amiri.variable} ${ruqaa.variable}`}>
      <body className="font-cairo antialiased">
        <LanguageProvider>
          {children}
          <SupportBotWidget />
        </LanguageProvider>
      </body>
    </html>
  );
}
