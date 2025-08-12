export type Locale = "en" | "de";

export interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (
    key: string,
    options?: { fallback?: string; params?: Record<string, string | number> }
  ) => string;
}
