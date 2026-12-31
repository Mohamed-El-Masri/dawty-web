"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import { Lang } from "@/types";

interface LangContextValue {
  lang: Lang;
  toggleLang: () => void;
  t: (ar: string, en: string) => string;
}

const LangContext = createContext<LangContextValue>({
  lang: "ar",
  toggleLang: () => {},
  t: (ar) => ar,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [lang, setLang] = useState<Lang>("ar");
  const isPublicInvitation = pathname?.startsWith("/i/");

  useEffect(() => {
    const saved = localStorage.getItem("dawty_lang") as Lang | null;
    if (saved === "en" || saved === "ar") {
      setLang(saved);
    }
  }, []);

  useEffect(() => {
    if (!isPublicInvitation) {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    }
    localStorage.setItem("dawty_lang", lang);
  }, [lang, isPublicInvitation]);

  const toggleLang = () => setLang((prev) => (prev === "ar" ? "en" : "ar"));
  const t = (ar: string, en: string) => (lang === "ar" ? ar : en);

  return (
    <LangContext.Provider value={{ lang, toggleLang, t }}>
      {children}
      {!isPublicInvitation && (
        <button
          type="button"
          onClick={toggleLang}
          aria-label="Switch language"
          className="fixed bottom-5 start-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-xs font-bold text-amber-300 shadow-lg backdrop-blur-md hover:border-amber-400"
        >
          <Globe className="h-3.5 w-3.5" />
          {lang === "ar" ? "English" : "العربية"}
        </button>
      )}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
