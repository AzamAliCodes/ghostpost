"use client";

import { LANGS } from "@/lib/i18n";
import { useOffice } from "./OfficeContext";
import s from "./office.module.css";

const SHORT: Record<string, string> = { en: "EN", hi: "हि" };

// A tiny language switch for the top corner.
export function LangSwitch() {
  const { lang, setLang } = useOffice();
  return (
    <div className={s.langSwitch} role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          aria-label={l.label}
          aria-pressed={lang === l.code}
          onClick={() => setLang(l.code)}
        >
          {SHORT[l.code]}
        </button>
      ))}
    </div>
  );
}
