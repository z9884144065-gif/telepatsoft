
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

export type Language = "ru" | "en" | "de" | "fr" | "ar" | "zh";

const languages: {
  code: Language;
  label: string;
  flag: string;
}[] = [
  { code: "ru", label: "Русский", flag: "🇷🇺" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
];

const dictionaries: Record<Language, Record<string, string>> = {
  ru: {
    language: "Язык",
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
    lightTheme: "Светлая тема",
    darkTheme: "Тёмная тема",
    programming: "Программирование",
    aiAgents: "ИИ-агенты",
    mathematics: "Математика",
    physics: "Физика",
    learnMore: "Подробнее",
    projects: "Мои проекты",
    achievements: "Достижения",
    progress: "Мой прогресс",
    welcome: "Добро пожаловать в IQ Academy",
  },
  en: {
    language: "Language",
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
    lightTheme: "Light theme",
    darkTheme: "Dark theme",
    programming: "Programming",
    aiAgents: "AI Agents",
    mathematics: "Mathematics",
    physics: "Physics",
    learnMore: "Learn more",
    projects: "My projects",
    achievements: "Achievements",
    progress: "My progress",
    welcome: "Welcome to IQ Academy",
  },
  de: {
    language: "Sprache",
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
    lightTheme: "Helles Design",
    darkTheme: "Dunkles Design",
    programming: "Programmierung",
    aiAgents: "KI-Agenten",
    mathematics: "Mathematik",
    physics: "Physik",
    learnMore: "Mehr erfahren",
    projects: "Meine Projekte",
    achievements: "Erfolge",
    progress: "Mein Fortschritt",
    welcome: "Willkommen bei IQ Academy",
  },
  fr: {
    language: "Langue",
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
    lightTheme: "Thème clair",
    darkTheme: "Thème sombre",
    programming: "Programmation",
    aiAgents: "Agents IA",
    mathematics: "Mathématiques",
    physics: "Physique",
    learnMore: "En savoir plus",
    projects: "Mes projets",
    achievements: "Réalisations",
    progress: "Ma progression",
    welcome: "Bienvenue à IQ Academy",
  },
  ar: {
    language: "اللغة",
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
    lightTheme: "المظهر الفاتح",
    darkTheme: "المظهر الداكن",
    programming: "البرمجة",
    aiAgents: "وكلاء الذكاء الاصطناعي",
    mathematics: "الرياضيات",
    physics: "الفيزياء",
    learnMore: "المزيد",
    projects: "مشاريعي",
    achievements: "الإنجازات",
    progress: "تقدمي",
    welcome: "مرحباً بك في IQ Academy",
  },
  zh: {
    language: "语言",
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
    lightTheme: "浅色主题",
    darkTheme: "深色主题",
    programming: "编程",
    aiAgents: "人工智能代理",
    mathematics: "数学",
    physics: "物理",
    learnMore: "了解更多",
    projects: "我的项目",
    achievements: "成就",
    progress: "我的学习进度",
    welcome: "欢迎来到 IQ Academy",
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
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}

export default function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, setLanguageState] = useState<Language>("ru");
  const [ready, setReady] = useState(false);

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

    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

    try {
      localStorage.setItem("iqacademy-language", language);
    } catch {
      // Выбранный язык останется активным до перезагрузки.
    }
  }, [language]);

  function setLanguage(nextLanguage: Language) {
    setLanguageState(nextLanguage);
  }

  function t(key: string) {
    return dictionaries[language][key] || dictionaries.ru[key] || key;
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}

      <div
        style={{
          position: "fixed",
          top: 16,
          right: language === "ar" ? "auto" : 16,
          left: language === "ar" ? 16 : "auto",
          zIndex: 1000,
          direction: "ltr",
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
