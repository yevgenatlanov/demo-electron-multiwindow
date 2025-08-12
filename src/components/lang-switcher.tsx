"use client";

import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();

  const getLanguageFlag = (localeCode: string) => {
    const flags: Record<string, string> = {
      en: "🇬🇧",
      de: "🇩🇪",
    };
    return flags[localeCode] || "";
  };

  const toggleLanguage = () => {
    const newLocale = locale === "en" ? "de" : "en";
    setLocale(newLocale);
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleLanguage}
      title={`Switch to ${locale === "en" ? "Deutsch" : "English"}`}
      className="flex items-center gap-2"
    >
      <span>{getLanguageFlag(locale)}</span>
    </Button>
  );
}
