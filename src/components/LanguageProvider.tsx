"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Lang, tFor } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (k) => tFor("en", k),
});

export function LanguageProvider({
  initialLang = "en",
  children,
}: {
  initialLang?: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("sajilo_lang") : null;
    if (saved === "en" || saved === "ne") {
      setLangState(saved);
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("sajilo_lang", next);
      document.cookie = `sajilo_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: (key) => tFor(lang, key) }}>
      <div className={lang === "ne" ? "font-ne" : ""}>{children}</div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage();
  return (
    <div
      className="inline-flex items-center rounded-full border border-[#C5A15A]/45 bg-[#FAF6ED] p-0.5 text-xs font-medium"
      role="group"
      aria-label="Language Switcher"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
          lang === "en"
            ? "bg-[#702C3B] text-white"
            : "text-[#302A28] hover:text-[#702C3B]"
        }`}
      >
        {compact ? "EN" : "English"}
      </button>
      <button
        type="button"
        onClick={() => setLang("ne")}
        className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
          lang === "ne"
            ? "bg-[#702C3B] text-white"
            : "text-[#302A28] hover:text-[#702C3B]"
        }`}
      >
        {compact ? "ने" : "नेपाली"}
      </button>
    </div>
  );
}
