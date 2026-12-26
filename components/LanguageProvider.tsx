"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

export type Language = "ru" | "en" | "de" | "fr" | "ar" | "zh";

const languages: { code: Language; label: string; flag: string }[] = [
  { code: "ru", label: "Русский", flag: "🇷🇺" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
];

const dictionaries: Record<Language, Record<string, string>> = {
  ru: {
    directions: "Направления",
    tutors: "Тьюторы",
    conferences: "Конференции",
    login: "Войти",
    cabinet: "Личный кабинет",
    start: "Начать обучение",
    free: "Начать бесплатно",
    courses: "Все курсы",
    explore: "Исследовать направление",
    continue: "Продолжить обучение",
    pause: "Пауза",
    resume: "Продолжить",
    restart: "С начала",
    language: "Язык",
    lightTheme: "Светлая тема",
    darkTheme: "Тёмная тема",
  },
  en: {
    directions: "Programs",
    tutors: "Tutors",
    conferences: "Conferences",
    login: "Log in",
    cabinet: "My account",
    start: "Start learning",
    free: "Start for free",
    courses: "All courses",
    explore: "Explore program",
    continue: "Continue learning",
    pause: "Pause",
    resume: "Resume",
    restart: "Restart",
    language: "Language",
    lightTheme: "Light theme",
    darkTheme: "Dark theme",
  },
  de: {
    directions: "Lernbereiche",
    tutors: "Tutoren",
    conferences: "Konferenzen",
    login: "Anmelden",
    cabinet: "Mein Konto",
    start: "Lernen beginnen",
    free: "Kostenlos starten",
    courses: "Alle Kurse",
    explore: "Lernbereich entdecken",
    continue: "Weiterlernen",
    pause: "Pause",
    resume: "Fortsetzen",
    restart: "Von vorne",
    language: "Sprache",
    lightTheme: "Helles Design",
    darkTheme: "Dunkles Design",
  },
  fr: {
    directions: "Programmes",
    tutors: "Tuteurs",
    conferences: "Conférences",
    login: "Connexion",
    cabinet: "Mon espace",
    start: "Commencer à apprendre",
    free: "Commencer gratuitement",
    courses: "Tous les cours",
    explore: "Découvrir le programme",
    continue: "Continuer à apprendre",
    pause: "Pause",
    resume: "Reprendre",
    restart: "Recommencer",
    language: "Langue",
    lightTheme: "Thème clair",
    darkTheme: "Thème sombre",
  },
  ar: {
    directions: "المسارات التعليمية",
    tutors: "المعلمون",
    conferences: "المؤتمرات",
    login: "تسجيل الدخول",
    cabinet: "حسابي",
    start: "ابدأ التعلم",
    free: "ابدأ مجاناً",
    courses: "جميع الدورات",
    explore: "استكشف المسار",
    continue: "متابعة التعلم",
    pause: "إيقاف مؤقت",
    resume: "متابعة",
    restart: "من البداية",
    language: "اللغة",
    lightTheme: "المظهر الفاتح",
    darkTheme: "المظهر الداكن",
  },
  zh: {
    directions: "学习方向",
    tutors: "导师",
    conferences: "会议",
    login: "登录",
    cabinet: "个人中心",
    start: "开始学习",
    free: "免费开始",
    courses: "所有课程",
    explore: "探索学习方向",
    continue: "继续学习",
    pause: "暂停",
    resume: "继续",
    restart: "重新开始",
    language: "语言",
    lightTheme: "浅色主题",
    darkTheme: "深色主题",
  },
};

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguage must be used inside LanguageProvider"
    );
  }

  return context;
}

export default function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, setLanguageState] = useState<Language>("ru");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("iqacademy-language");

      if (
        saved === "ru" ||
        saved === "en" ||
        saved === "de" ||
        saved === "fr" ||
        saved === "ar" ||
        saved === "zh"
      ) {
        setLanguageState(saved);
      }
    } catch {
      // Используем русский язык по умолчанию.
    }
  }, []);

  useEffect(() => {
    const isArabic = language === "ar";

    document.documentElement.lang = language;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";

    try {
      localStorage.setItem("iqacademy-language", language);
    } catch {
      // Язык продолжит работать до перезагрузки.
    }
  }, [language]);

  function setLanguage(nextLanguage: Language) {
    setLanguageState(nextLanguage);
  }

  function t(key: string) {
    return dictionaries[language][key] || dictionaries.ru[key] || key;
  }

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t }}
    >
      {children}

      <div
        style={{
          position: "fixed",
          top: 16,
          right: 16,
          zIndex: 100,
        }}
      >
        <label
          htmlFor="iqacademy-language"
          style={{
            display: "block",
            marginBottom: 5,
            color: "var(--foreground, #888)",
            fontSize: 10,
            textAlign: "right",
          }}
        >
          {t("language")}
        </label>

        <select
          id="iqacademy-language"
          value={language}
          onChange={(event) =>
            setLanguage(event.target.value as Language)
          }
          aria-label={t("language")}
          style={{
            minWidth: 145,
            padding: "10px 12px",
            borderRadius: 12,
            border: "1px solid #55cce0",
            background: "var(--background, #101827)",
            color: "var(--foreground, #ffffff)",
            fontSize: 13,
            cursor: "pointer",
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          }}
        >
          {languages.map((item) => (
            <option key={item.code} value={item.code}>
              {item.flag} {item.label}
            </option>
          ))}
        </select>
      </div>
    </LanguageContext.Provider>
  );
}
