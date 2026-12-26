
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "./lib/supabase";
import { useLanguage } from "../components/LanguageProvider";

const slides = [
  {
    id: "programming",
    number: "01",
    title: "Программирование",
    eyebrow: "СОЗДАВАЙ ЦИФРОВЫЕ МИРЫ",
    accent: "От первой идеи до собственного сайта",
    description: "Нажимай клавиши, создавай код и наблюдай, как рождается цифровой проект.",
    tutor: "Евгений Анатольевич",
    lessons: "Практика HTML и веб-разработки",
    href: "/lessons/1",
  },
  {
    id: "ai-agents",
    number: "02",
    title: "ИИ-агенты",
    eyebrow: "СОЗДАВАЙ ИНТЕЛЛЕКТУАЛЬНЫЕ СИСТЕМЫ",
    accent: "Научи искусственный интеллект действовать",
    description: "Создавай помощников, настраивай их поведение, инструменты, память и возможности.",
    tutor: "Синтакс",
    lessons: "Практика создания ИИ-агентов",
    href: "/lessons/3",
  },
  {
    id: "math",
    number: "03",
    title: "Математика",
    eyebrow: "ОТКРОЙ ЯЗЫК ЧИСЕЛ И ФОРМУЛ",
    accent: "Понимай, рассуждай, находи решения",
    description: "Изучай формулы, дроби и геометрию через наглядные примеры и реальные задачи.",
    tutor: "Людмила Алексеевна",
    lessons: "Математика с практикой",
    href: "/lessons/7",
  },
  {
    id: "physics",
    number: "04",
    title: "Физика",
    eyebrow: "ИССЛЕДУЙ ЗАКОНЫ ВСЕЛЕННОЙ",
    accent: "Познавай мир через эксперименты",
    description: "Исследуй движение, энергию, электричество и явления окружающего мира.",
    tutor: "Альберт Германович",
    lessons: "Эксперименты и исследования",
    href: "/courses",
  },
];

const sourceCode = `const academy = {
  name: "IQAcadem",
  mission: "Учись. Создавай. Развивайся.",
  features: [
    "Интерактивные уроки",
    "Искусственный интеллект",
    "Практические проекты"
  ]
};

function createFuture() {
  return "Твоё будущее начинается здесь!";
}`;

const keys = [
  "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P",
  "A", "S", "D", "F", "G", "H", "J", "K", "L",
  "Z", "X", "C", "V", "B", "N", "M",
  "<", "/", ">", "{", "}", "=", "(", ")",
];

const phases: Record<string, string[]> = {
  programming: ["ФОРМИРУЕМ ИДЕЮ", "ПИШЕМ ПРОГРАММУ", "СОБИРАЕМ САЙТ", "ПРОЕКТ ГОТОВ"],
  "ai-agents": ["ПРИДУМЫВАЕМ АГЕНТА", "СОЗДАЁМ ИНСТРУКЦИИ", "ПОДКЛЮЧАЕМ ИНСТРУМЕНТЫ", "АГЕНТ ГОТОВ К РАБОТЕ"],
  math: ["ИЗУЧАЕМ УСЛОВИЕ", "ПРЕОБРАЗУЕМ ДРОБИ", "ВЫПОЛНЯЕМ ВЫЧИСЛЕНИЯ", "РЕШЕНИЕ ПОЛУЧЕНО"],
  physics: ["ЗАПУСКАЕМ ЭКСПЕРИМЕНТ", "ИЗУЧАЕМ ПАРАМЕТРЫ", "РАССЧИТЫВАЕМ ДВИЖЕНИЕ", "РЕЗУЛЬТАТ ЭКСПЕРИМЕНТА"],
};
const homeTranslations: Record<string, Record<string, string>> = {
  ru: {
    heroTitle: "Учись. Создавай.",
    heroAccent: "Меняй будущее.",
    startLearning: "Начать обучение",
    directions: "Направления",
    tutors: "Тьюторы",
    conferences: "Конференции",
    login: "Войти",
    cabinet: "Личный кабинет",
    education: "ОБРАЗОВАНИЕ НОВОГО ПОКОЛЕНИЯ",
    direction: "НАПРАВЛЕНИЕ",
    tutor: "ВАШ ИИ-ТЬЮТОР",
    program: "В ПРОГРАММЕ",
    explore: "Исследовать направление",
    allCourses: "Все курсы",
    thought: "ОТ МЫСЛИ К РЕЗУЛЬТАТУ",
    choose: "Выбери свой мир знаний",
    next: "ТВОЯ СЛЕДУЮЩАЯ СТУПЕНЬ",
    bannerTitle: "Знания превращаются в возможности.",
    bannerText: "Осваивай навыки, создавай проекты и открывай новые возможности.",
    continue: "Продолжить обучение",
    free: "Начать бесплатно",
    footer: "Академия знаний и технологий.",
    scroll: "ПРОКРУТИТЕ ВНИЗ",
  },

  en: {
    heroTitle: "Learn. Create.",
    heroAccent: "Shape the future.",
    startLearning: "Start learning",
    directions: "Programs",
    tutors: "Tutors",
    conferences: "Conferences",
    login: "Log in",
    cabinet: "My account",
    education: "EDUCATION FOR A NEW GENERATION",
    direction: "PROGRAM",
    tutor: "YOUR AI TUTOR",
    program: "IN THE PROGRAM",
    explore: "Explore program",
    allCourses: "All courses",
    thought: "FROM IDEA TO RESULT",
    choose: "Choose your world of knowledge",
    next: "YOUR NEXT LEVEL",
    bannerTitle: "Knowledge turns into opportunity.",
    bannerText: "Master new skills, build projects and discover new opportunities.",
    continue: "Continue learning",
    free: "Start for free",
    footer: "Academy of knowledge and technology.",
    scroll: "SCROLL DOWN",
  },

  de: {
    heroTitle: "Lerne. Erschaffe.",
    heroAccent: "Gestalte die Zukunft.",
    startLearning: "Lernen beginnen",
    directions: "Lernbereiche",
    tutors: "Tutoren",
    conferences: "Konferenzen",
    login: "Anmelden",
    cabinet: "Mein Konto",
    education: "BILDUNG FÜR EINE NEUE GENERATION",
    direction: "LERNBEREICH",
    tutor: "DEIN KI-TUTOR",
    program: "IM PROGRAMM",
    explore: "Lernbereich entdecken",
    allCourses: "Alle Kurse",
    thought: "VON DER IDEE ZUM ERGEBNIS",
    choose: "Wähle deine Welt des Wissens",
    next: "DEIN NÄCHSTER SCHRITT",
    bannerTitle: "Wissen wird zu Möglichkeiten.",
    bannerText: "Lerne neue Fähigkeiten, entwickle Projekte und entdecke neue Möglichkeiten.",
    continue: "Weiterlernen",
    free: "Kostenlos starten",
    footer: "Akademie für Wissen und Technologie.",
    scroll: "NACH UNTEN SCROLLEN",
  },

  fr: {
    heroTitle: "Apprends. Crée.",
    heroAccent: "Change l’avenir.",
    startLearning: "Commencer à apprendre",
    directions: "Programmes",
    tutors: "Tuteurs",
    conferences: "Conférences",
    login: "Connexion",
    cabinet: "Mon espace",
    education: "L’ÉDUCATION D’UNE NOUVELLE GÉNÉRATION",
    direction: "PROGRAMME",
    tutor: "VOTRE TUTEUR IA",
    program: "AU PROGRAMME",
    explore: "Découvrir le programme",
    allCourses: "Tous les cours",
    thought: "DE L’IDÉE AU RÉSULTAT",
    choose: "Choisissez votre univers de connaissances",
    next: "VOTRE PROCHAINE ÉTAPE",
    bannerTitle: "Le savoir devient une opportunité.",
    bannerText: "Développez vos compétences, créez des projets et découvrez de nouvelles possibilités.",
    continue: "Continuer à apprendre",
    free: "Commencer gratuitement",
    footer: "Académie du savoir et de la technologie.",
    scroll: "FAITES DÉFILER",
  },

  ar: {
    heroTitle: "تعلّم. ابتكر.",
    heroAccent: "غيّر المستقبل.",
    startLearning: "ابدأ التعلم",
    directions: "المسارات التعليمية",
    tutors: "المعلمون",
    conferences: "المؤتمرات",
    login: "تسجيل الدخول",
    cabinet: "حسابي",
    education: "تعليم جيل جديد",
    direction: "المسار",
    tutor: "المعلم الذكي الخاص بك",
    program: "ضمن البرنامج",
    explore: "استكشف المسار",
    allCourses: "جميع الدورات",
    thought: "من الفكرة إلى النتيجة",
    choose: "اختر عالم المعرفة الخاص بك",
    next: "خطوتك التالية",
    bannerTitle: "المعرفة تتحول إلى فرص.",
    bannerText: "اكتسب المهارات وأنشئ المشاريع واكتشف فرصاً جديدة.",
    continue: "متابعة التعلم",
    free: "ابدأ مجاناً",
    footer: "أكاديمية المعرفة والتكنولوجيا.",
    scroll: "مرر إلى الأسفل",
  },

  zh: {
    heroTitle: "学习。创造。",
    heroAccent: "改变未来。",
    startLearning: "开始学习",
    directions: "学习方向",
    tutors: "导师",
    conferences: "会议",
    login: "登录",
    cabinet: "个人中心",
    education: "面向新一代的教育",
    direction: "学习方向",
    tutor: "你的人工智能导师",
    program: "课程内容",
    explore: "探索学习方向",
    allCourses: "所有课程",
    thought: "从想法到成果",
    choose: "选择你的知识世界",
    next: "你的下一步",
    bannerTitle: "知识转化为机遇。",
    bannerText: "掌握技能、创建项目并探索更多可能。",
    continue: "继续学习",
    free: "免费开始",
    footer: "知识与科技学院。",
    scroll: "向下滚动",
  },
};

const slideTranslations: Record<string, Record<string, {
  title: string; eyebrow: string; accent: string; description: string;
  tutor: string; lessons: string;
}>> = {
  ru: {
    programming: { title: "Программирование", eyebrow: "СОЗДАВАЙ ЦИФРОВЫЕ МИРЫ", accent: "От первой идеи до собственного сайта", description: "Нажимай клавиши, создавай код и наблюдай, как рождается цифровой проект.", tutor: "Евгений Анатольевич", lessons: "Практика HTML и веб-разработки" },
    "ai-agents": { title: "ИИ-агенты", eyebrow: "СОЗДАВАЙ ИНТЕЛЛЕКТУАЛЬНЫЕ СИСТЕМЫ", accent: "Научи искусственный интеллект действовать", description: "Создавай помощников, настраивай их поведение, инструменты, память и возможности.", tutor: "Синтакс", lessons: "Практика создания ИИ-агентов" },
    math: { title: "Математика", eyebrow: "ОТКРОЙ ЯЗЫК ЧИСЕЛ И ФОРМУЛ", accent: "Понимай, рассуждай, находи решения", description: "Изучай формулы, дроби и геометрию через наглядные примеры и реальные задачи.", tutor: "Людмила Алексеевна", lessons: "Математика с практикой" },
    physics: { title: "Физика", eyebrow: "ИССЛЕДУЙ ЗАКОНЫ ВСЕЛЕННОЙ", accent: "Познавай мир через эксперименты", description: "Исследуй движение, энергию, электричество и явления окружающего мира.", tutor: "Альберт Германович", lessons: "Эксперименты и исследования" },
  },
  en: {
    programming: { title: "Programming", eyebrow: "CREATE DIGITAL WORLDS", accent: "From your first idea to your own website", description: "Press the keys, write code and watch a digital project come to life.", tutor: "Yevgeny Anatolyevich", lessons: "HTML and web development practice" },
    "ai-agents": { title: "AI Agents", eyebrow: "BUILD INTELLIGENT SYSTEMS", accent: "Teach artificial intelligence to take action", description: "Create assistants and configure their behavior, tools, memory and capabilities.", tutor: "Syntax", lessons: "Hands-on AI agent development" },
    math: { title: "Mathematics", eyebrow: "DISCOVER THE LANGUAGE OF NUMBERS", accent: "Understand, reason and solve problems", description: "Explore formulas, fractions and geometry through visual examples and real-world tasks.", tutor: "Lyudmila Alekseyevna", lessons: "Practical mathematics" },
    physics: { title: "Physics", eyebrow: "EXPLORE THE LAWS OF THE UNIVERSE", accent: "Discover the world through experiments", description: "Explore motion, energy, electricity and the phenomena around us.", tutor: "Albert Germanovich", lessons: "Experiments and investigations" },
  },
  de: {
    programming: { title: "Programmierung", eyebrow: "ERSCHAFFE DIGITALE WELTEN", accent: "Von der ersten Idee zur eigenen Website", description: "Drücke die Tasten, schreibe Code und beobachte, wie ein digitales Projekt entsteht.", tutor: "Jewgeni Anatoljewitsch", lessons: "Praxis in HTML und Webentwicklung" },
    "ai-agents": { title: "KI-Agenten", eyebrow: "ERSCHAFFE INTELLIGENTE SYSTEME", accent: "Bring künstlicher Intelligenz das Handeln bei", description: "Erstelle Assistenten und richte Verhalten, Werkzeuge, Gedächtnis und Fähigkeiten ein.", tutor: "Syntax", lessons: "Praxis zur Entwicklung von KI-Agenten" },
    math: { title: "Mathematik", eyebrow: "ENTDECKE DIE SPRACHE DER ZAHLEN", accent: "Verstehen, nachdenken und Lösungen finden", description: "Lerne Formeln, Brüche und Geometrie anhand anschaulicher Beispiele und echter Aufgaben.", tutor: "Ljudmila Alexejewna", lessons: "Mathematik mit Praxis" },
    physics: { title: "Physik", eyebrow: "ERFORSCHE DIE GESETZE DES UNIVERSUMS", accent: "Entdecke die Welt durch Experimente", description: "Untersuche Bewegung, Energie, Elektrizität und Phänomene unserer Umgebung.", tutor: "Albert Germanowitsch", lessons: "Experimente und Untersuchungen" },
  },
  fr: {
    programming: { title: "Programmation", eyebrow: "CRÉEZ DES MONDES NUMÉRIQUES", accent: "De votre première idée à votre propre site", description: "Appuyez sur les touches, écrivez du code et voyez un projet numérique prendre vie.", tutor: "Evgueni Anatolievitch", lessons: "Pratique HTML et développement web" },
    "ai-agents": { title: "Agents IA", eyebrow: "CRÉEZ DES SYSTÈMES INTELLIGENTS", accent: "Apprenez à l’intelligence artificielle à agir", description: "Créez des assistants et configurez leur comportement, leurs outils, leur mémoire et leurs capacités.", tutor: "Syntax", lessons: "Création pratique d’agents IA" },
    math: { title: "Mathématiques", eyebrow: "DÉCOUVREZ LE LANGAGE DES NOMBRES", accent: "Comprendre, raisonner et résoudre", description: "Étudiez les formules, les fractions et la géométrie avec des exemples visuels et des situations réelles.", tutor: "Lioudmila Alexeïevna", lessons: "Mathématiques pratiques" },
    physics: { title: "Physique", eyebrow: "EXPLOREZ LES LOIS DE L’UNIVERS", accent: "Découvrez le monde par l’expérience", description: "Explorez le mouvement, l’énergie, l’électricité et les phénomènes qui nous entourent.", tutor: "Albert Germanovitch", lessons: "Expériences et recherches" },
  },
  ar: {
    programming: { title: "البرمجة", eyebrow: "أنشئ عوالم رقمية", accent: "من الفكرة الأولى إلى موقعك الخاص", description: "اضغط على المفاتيح واكتب الشيفرة وشاهد مشروعك الرقمي وهو ينبض بالحياة.", tutor: "يفغيني أناتوليفيتش", lessons: "تطبيقات HTML وتطوير الويب" },
    "ai-agents": { title: "وكلاء الذكاء الاصطناعي", eyebrow: "أنشئ أنظمة ذكية", accent: "علّم الذكاء الاصطناعي كيف يتصرف", description: "أنشئ مساعدين واضبط سلوكهم وأدواتهم وذاكرتهم وقدراتهم.", tutor: "سينتاكس", lessons: "تطبيق عملي لإنشاء وكلاء الذكاء الاصطناعي" },
    math: { title: "الرياضيات", eyebrow: "اكتشف لغة الأرقام والمعادلات", accent: "افهم وفكّر واكتشف الحلول", description: "تعلّم المعادلات والكسور والهندسة من خلال أمثلة مرئية ومسائل واقعية.", tutor: "لودميلا أليكسييفنا", lessons: "الرياضيات بالتطبيق العملي" },
    physics: { title: "الفيزياء", eyebrow: "استكشف قوانين الكون", accent: "اكتشف العالم بالتجارب", description: "استكشف الحركة والطاقة والكهرباء والظواهر من حولك.", tutor: "ألبرت غيرمانوفيتش", lessons: "التجارب والاستكشافات" },
  },
  zh: {
    programming: { title: "编程", eyebrow: "创造数字世界", accent: "从第一个想法到属于你的网站", description: "敲击键盘、编写代码，观察数字项目逐渐诞生。", tutor: "叶夫根尼·阿纳托利耶维奇", lessons: "HTML 与网页开发实践" },
    "ai-agents": { title: "人工智能代理", eyebrow: "创建智能系统", accent: "教会人工智能采取行动", description: "创建助手，并设置它们的行为、工具、记忆和能力。", tutor: "Syntax", lessons: "人工智能代理开发实践" },
    math: { title: "数学", eyebrow: "探索数字与公式的语言", accent: "理解、推理并找到答案", description: "通过直观示例和真实任务学习公式、分数与几何。", tutor: "柳德米拉·阿列克谢耶芙娜", lessons: "实践数学" },
    physics: { title: "物理", eyebrow: "探索宇宙规律", accent: "通过实验认识世界", description: "探索运动、能量、电学以及周围世界的各种现象。", tutor: "阿尔伯特·格尔马诺维奇", lessons: "实验与探究" },
  },
};

const phaseTranslations: Record<string, Record<string, string[]>> = {
  ru: phases,
  en: {
    programming: ["FORMING AN IDEA", "WRITING THE CODE", "BUILDING THE WEBSITE", "PROJECT COMPLETE"],
    "ai-agents": ["DESIGNING THE AGENT", "CREATING INSTRUCTIONS", "CONNECTING TOOLS", "AGENT READY"],
    math: ["UNDERSTANDING THE PROBLEM", "CONVERTING FRACTIONS", "CALCULATING", "SOLUTION FOUND"],
    physics: ["STARTING THE EXPERIMENT", "STUDYING PARAMETERS", "CALCULATING MOTION", "EXPERIMENT COMPLETE"],
  },
  de: {
    programming: ["IDEE ENTWICKELN", "CODE SCHREIBEN", "WEBSITE ERSTELLEN", "PROJEKT FERTIG"],
    "ai-agents": ["AGENT ENTWERFEN", "ANWEISUNGEN ERSTELLEN", "WERKZEUGE VERBINDEN", "AGENT BEREIT"],
    math: ["AUFGABE VERSTEHEN", "BRÜCHE UMFORMEN", "BERECHNEN", "LÖSUNG GEFUNDEN"],
    physics: ["EXPERIMENT STARTEN", "PARAMETER UNTERSUCHEN", "BEWEGUNG BERECHNEN", "EXPERIMENT ABGESCHLOSSEN"],
  },
  fr: {
    programming: ["FORMER UNE IDÉE", "ÉCRIRE LE CODE", "CRÉER LE SITE", "PROJET TERMINÉ"],
    "ai-agents": ["CONCEVOIR L’AGENT", "CRÉER LES INSTRUCTIONS", "CONNECTER LES OUTILS", "AGENT PRÊT"],
    math: ["COMPRENDRE LE PROBLÈME", "TRANSFORMER LES FRACTIONS", "EFFECTUER LES CALCULS", "SOLUTION TROUVÉE"],
    physics: ["LANCER L’EXPÉRIENCE", "ÉTUDIER LES PARAMÈTRES", "CALCULER LE MOUVEMENT", "EXPÉRIENCE TERMINÉE"],
  },
  ar: {
    programming: ["تكوين الفكرة", "كتابة الشيفرة", "إنشاء الموقع", "اكتمل المشروع"],
    "ai-agents": ["تصميم الوكيل", "إنشاء التعليمات", "ربط الأدوات", "الوكيل جاهز"],
    math: ["فهم المسألة", "تحويل الكسور", "إجراء الحسابات", "تم إيجاد الحل"],
    physics: ["بدء التجربة", "دراسة المعايير", "حساب الحركة", "اكتملت التجربة"],
  },
  zh: {
    programming: ["构思创意", "编写代码", "构建网站", "项目完成"],
    "ai-agents": ["设计智能代理", "创建指令", "连接工具", "代理已就绪"],
    math: ["理解题目", "转换分数", "进行计算", "找到答案"],
    physics: ["启动实验", "研究参数", "计算运动", "实验完成"],
  },
};

export default function Home() {
  const { language } = useLanguage();
  const tx = homeTranslations[language] || homeTranslations.ru;
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkUser() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (mounted) {
          setUser(session?.user || null);
          setLoading(false);
        }
      } catch (error) {
        console.error("Ошибка проверки сессии:", error);
        if (mounted) setLoading(false);
      }
    }

    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setUser(session?.user || null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (paused) return;

    const timer = window.setInterval(() => {
      setElapsed((value) => (value + 100) % 60000);
    }, 100);

    return () => window.clearInterval(timer);
  }, [paused]);

  const progress = elapsed / 60000;
  const step = Math.min(3, Math.floor(progress * 4));
  const current = slides[activeSlide];
  const currentText = slideTranslations[language]?.[current.id] || current;
  const phase = (phaseTranslations[language]?.[current.id] || phases[current.id])[step];

  const typingProgress = Math.min(1, Math.max(0, (progress - 0.08) / 0.55));
  const visibleCode = sourceCode.slice(0, Math.floor(sourceCode.length * typingProgress));
  const currentChar = sourceCode[Math.max(0, visibleCode.length - 1)] || "A";
  const activeKey = currentChar.toUpperCase();
  const previewReady = progress > 0.65;
  const siteReady = progress > 0.88;

  const seconds = Math.floor(elapsed / 1000).toString().padStart(2, "0");

  function selectSlide(index: number) {
    setActiveSlide(index);
    setElapsed(0);
    setPaused(false);
  }

  return (
    <main className="iq-home">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <nav className="iq-nav">
        <Link href="/" className="iq-logo">
          <span>IQ</span>Academ
          <small>NEURO ACADEMY</small>
        </Link>

        <div className="nav-links">
          <Link href="/courses">{tx.directions || "Направления"}</Link>
<Link href="/teachers">{tx.tutors || "Тьюторы"}</Link>
<Link href="/conference">{tx.conferences || "Конференции"}</Link>
</div>

        <div className="nav-actions">
          {!loading && (
            user ? (
             <Link href="/dashboard" className="nav-button">{tx.cabinet} ↗</Link>
) : (
  <>
    <Link href="/login" className="nav-login">{tx.login}</Link>
                <Link href="/register" className="nav-button">{tx.startLearning || tx.free} ↗</Link>
              </>
            )
          )}
        </div>
      </nav>

      <section className="hero">
        <div className="hero-grid" />

        <div className="hero-copy">
          <div className="overline">
            <span className="live-dot" />
            {tx.education}
          </div>

          <div className="slide-number">{tx.direction} {current.number} / 04</div>

          <div key={current.id} className="copy-animation">
            <p className="eyebrow">{currentText.eyebrow}</p>
            <h1>
              {currentText.title}
              <span>{currentText.accent}</span>
            </h1>

            <p className="description">{currentText.description}</p>

            <div className="meta">
              <div>
                <small>{tx.tutor}</small>
                <strong>{currentText.tutor}</strong>
              </div>
              <div>
                <small>{tx.program}</small>
                <strong>{currentText.lessons}</strong>
              </div>
            </div>

            <div className="hero-buttons">
              <Link href={current.href} className="primary-button">
                {tx.explore} <span>↗</span>
              </Link>
              <Link href="/courses" className="secondary-button">{tx.allCourses}</Link>
            </div>
          </div>

          <div className="slide-controls">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                className={activeSlide === index ? "selected" : ""}
                onClick={() => selectSlide(index)}
                aria-label={`${tx.choose}: ${slideTranslations[language]?.[slide.id]?.title || slide.title}`}
              >
                {slide.number}
              </button>
            ))}
          </div>
        </div>

        <div className={`world world-${current.id}`} key={current.id}>
          <div className="world-heading">
            <div><span className="live-dot" /> IQACADEMY CREATIVE ENGINE</div>
            <span className="world-time">{seconds} / 60</span>
          </div>

          <div className="world-title">
            <span>{tx.thought}</span>
            <strong>{phase}</strong>
          </div>

          <div className="three-scenes">

            {current.id === "programming" && (
              <>
                <div className="scene keyboard-scene">
                  <div className="scene-label"><span>01</span> МЫСЛЬ</div>
                  <div className="hologram-hand">✧</div>
                  <div className="keyboard">
                    {keys.map((key, index) => (
                      <div
                        key={`${key}-${index}`}
                        className={`key ${key === activeKey || index === Math.floor(progress * 100) % keys.length ? "key-active" : ""}`}
                      >
                        {key}
                      </div>
                    ))}
                  </div>
                  <div className="scene-status"><span className="status-dot" /> ВИРТУАЛЬНАЯ КЛАВИАТУРА</div>
                </div>

                <div className="scene code-scene">
                  <div className="scene-label"><span>02</span> ДЕЙСТВИЕ</div>
                  <div className="code-window">
                    <div className="window-bar">
                      <div className="window-dots"><i /><i /><i /></div>
                      <span>academy.ts</span>
                      <span>● LIVE</span>
                    </div>
                    <pre><code>{visibleCode}<span className="cursor">▍</span></code></pre>
                  </div>
                  <div className="scene-status"><span className="status-dot" /> КОД СОЗДАЁТСЯ</div>
                </div>

                <div className="scene result-scene">
                  <div className="scene-label"><span>03</span> РЕЗУЛЬТАТ</div>
                  <div className={`browser ${siteReady ? "browser-ready" : ""}`}>
                    <div className="browser-bar">
                      <div className="window-dots"><i /><i /><i /></div>
                      <span>iqacademy.site</span>
                    </div>
                    <div className="site-preview">
                      {previewReady ? (
                        <>
                          <div className="preview-nav">
                            <b><span>IQ</span>Academ</b>
                            <small>Главная　 Курсы　 О нас</small>
                          </div>
                          <div className="preview-hero">
                            <span>БУДУЩЕЕ НАЧИНАЕТСЯ ЗДЕСЬ</span>
                            <strong>Создавай<br />свой мир</strong>
                            <div className="preview-glow">✦</div>
                            <div className="preview-button">{tx.startLearning || tx.free} ↗</div>
                          </div>
                          <div className="preview-cards"><i>⌘</i><i>✧</i><i>◈</i></div>
                        </>
                      ) : (
                        <div className="building">
                          <span className="building-icon">✧</span>
                          <strong>Создаём структуру...</strong>
                          <div className="build-line" />
                          <div className="build-line short" />
                          <div className="build-boxes"><i /><i /><i /></div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="scene-status"><span className="status-dot" /> {siteReady ? "САЙТ СОБРАН" : "СОБИРАЕМ ИНТЕРФЕЙС"}</div>
                </div>
              </>
            )}

            {current.id === "ai-agents" && (
              <>
                <div className="scene">
                  <div className="scene-label"><span>01</span> ИДЕЯ АГЕНТА</div>
                  <div className="ai-orb">✧</div>
                  <div className="ai-prompt">
                    <small>НОВЫЙ ПРОЕКТ</small>
                    <strong>Агент поддержки</strong>
                    <p>Ты — вежливый помощник онлайн-магазина. Помогай клиентам, отвечай на вопросы и находи решения.</p>
                    <span>{step >= 1 ? "✓ Инструкция создана" : "✎ Формируем промт..."}</span>
                  </div>
                  <div className="scene-status"><span className="status-dot" /> ПРОЕКТИРУЕМ ИНТЕЛЛЕКТ</div>
                </div>

                <div className="scene">
                  <div className="scene-label"><span>02</span> НАСТРОЙКА</div>
                  <div className="agent-config">
                    <div className="agent-config-title">КОНСТРУКТОР АГЕНТА</div>
                    {[
                      ["Роль", "Помощник поддержки"],
                      ["Память", "История диалога"],
                      ["Инструменты", "Поиск заказов"],
                      ["Правила", "Безопасные ответы"],
                    ].map(([name, value], index) => (
                      <div className={`agent-option ${step > index / 2 ? "agent-enabled" : ""}`} key={name}>
                        <span>{name}</span><strong>{value}</strong>
                        <i>{step > index / 2 ? "✓" : "○"}</i>
                      </div>
                    ))}
                    <div className="agent-flow">
                      <span>ВОПРОС</span><b>→</b><span>АГЕНТ</span><b>→</b><span>ОТВЕТ</span>
                    </div>
                  </div>
                  <div className="scene-status"><span className="status-dot" /> ПОДКЛЮЧАЕМ ВОЗМОЖНОСТИ</div>
                </div>

                <div className="scene">
                  <div className="scene-label"><span>03</span> РАБОТА АГЕНТА</div>
                  <div className="agent-chat">
                    <div className="agent-chat-head">
                      <span className="agent-avatar">✧</span>
                      <div><strong>IQ Support</strong><small>ИИ-АГЕНТ · ОНЛАЙН</small></div>
                    </div>
                    <div className="chat-message user-message">Где мой заказ?</div>
                    {step >= 2 && <div className="chat-message bot-message">Сейчас проверю информацию по вашему заказу.</div>}
                    {step >= 3 && (
                      <>
                        <div className="chat-tool">✓ Заказ найден · № 2048</div>
                        <div className="chat-message bot-message">Ваш заказ уже отправлен! Ожидаемая доставка — завтра.</div>
                      </>
                    )}
                    {step < 2 && <div className="agent-thinking">Агент анализирует запрос <span>•••</span></div>}
                  </div>
                  <div className="scene-status"><span className="status-dot" /> {step >= 3 ? "АГЕНТ ОТВЕЧАЕТ" : "ПРОВЕРЯЕМ РАБОТУ"}</div>
                </div>
              </>
            )}

            {current.id === "math" && (
              <>
                <div className="scene">
                  <div className="scene-label"><span>01</span> МАТЕМАТИЧЕСКАЯ ЗАДАЧА</div>
                  <div className="math-board">
                    <small>РЕШИМ ПРИМЕР</small>
                    <div className="fraction-equation">
                      <span><b>1</b><i /><b>2</b></span>
                      <strong>+</strong>
                      <span><b>9</b><i /><b>4</b></span>
                    </div>
                    <div className="math-glow">∑</div>
                    <p>{step >= 1 ? "Приводим к общему знаменателю" : "Изучаем исходные дроби"}</p>
                  </div>
                  <div className="scene-status"><span className="status-dot" /> РАБОТАЕМ С ДРОБЯМИ</div>
                </div>

                <div className="scene">
                  <div className="scene-label"><span>02</span> ПОШАГОВОЕ РЕШЕНИЕ</div>
                  <div className="math-steps">
                    <div className={step >= 1 ? "math-step-done" : ""}>
                      <span>01</span><strong>1/2 + 9/4</strong><small>Исходное выражение</small>
                    </div>
                    <div className={step >= 2 ? "math-step-done" : ""}>
                      <span>02</span><strong>2/4 + 9/4</strong><small>Общий знаменатель — 4</small>
                    </div>
                    <div className={step >= 3 ? "math-step-done" : ""}>
                      <span>03</span><strong>11/4 = 2,75</strong><small>Складываем числители</small>
                    </div>
                    <div className="math-progress"><i style={{ width: `${step * 33.33}%` }} /></div>
                  </div>
                  <div className="scene-status"><span className="status-dot" /> ВЫЧИСЛЯЕМ ПО ШАГАМ</div>
                </div>

                <div className="scene">
                  <div className="scene-label"><span>03</span> ПРИМЕНЕНИЕ</div>
                  <div className="accounting">
                    <div className="accounting-head">БУХГАЛТЕРСКИЙ РАСЧЁТ</div>
                    <div className="accounting-row"><span>Сумма покупки</span><strong>1 000 ₽</strong></div>
                    <div className="accounting-row"><span>Доля</span><strong>2,75%</strong></div>
                    <div className="accounting-total">
                      <small>РАСЧЁТНАЯ СУММА</small>
                      <strong>{step >= 3 ? "27,50 ₽" : "— — —"}</strong>
                    </div>
                    <div className="accounting-check">{step >= 3 ? "✓ РАСЧЁТ ВЫПОЛНЕН" : "ОЖИДАНИЕ РЕШЕНИЯ"}</div>
                  </div>
                  <div className="scene-status"><span className="status-dot" /> МАТЕМАТИКА В ЖИЗНИ</div>
                </div>
              </>
            )}

            {current.id === "physics" && (
              <>
                <div className="scene">
                  <div className="scene-label"><span>01</span> ФИЗИЧЕСКИЙ ЭКСПЕРИМЕНТ</div>
                  <div className="physics-lab">
                    <div className="pendulum">
                      <div className="pendulum-string" />
                      <div className="pendulum-ball" />
                    </div>
                    <div className="lab-floor" />
                    <small>МОДЕЛЬ МАЯТНИКА</small>
                  </div>
                  <div className="scene-status"><span className="status-dot" /> НАБЛЮДАЕМ ДВИЖЕНИЕ</div>
                </div>

                <div className="scene">
                  <div className="scene-label"><span>02</span> ФОРМУЛА И ПАРАМЕТРЫ</div>
                  <div className="physics-formula">
                    <small>ПЕРИОД МАЯТНИКА</small>
                    <strong>T = 2π√(L / g)</strong>
                    <div className="physics-param"><span>Длина нити</span><b>1,0 м</b></div>
                    <div className="physics-param"><span>Ускорение g</span><b>9,81 м/с²</b></div>
                    <div className="physics-result">
                      <small>РАСЧЁТНЫЙ ПЕРИОД</small>
                      <strong>{step >= 2 ? "2,01 с" : "ОЖИДАЕМ"}</strong>
                    </div>
                  </div>
                  <div className="scene-status"><span className="status-dot" /> ИССЛЕДУЕМ ЗАКОНЫ</div>
                </div>

                <div className="scene">
                  <div className="scene-label"><span>03</span> РЕЗУЛЬТАТ</div>
                  <div className="physics-graph">
                    <div className="graph-title">КОЛЕБАНИЯ ВО ВРЕМЕНИ</div>
                    <svg viewBox="0 0 300 180" role="img" aria-label="График колебаний маятника">
                      <path d="M10 90 H290 M10 15 V165" stroke="#6885a8" strokeWidth="1" fill="none" />
                      <path
                        d="M10 90 C35 5 60 5 85 90 S135 175 160 90 S210 5 235 90 S270 150 290 90"
                        stroke="#69eaff"
                        strokeWidth="3"
                        fill="none"
                        strokeDasharray={step >= 3 ? "0" : "500"}
                        strokeDashoffset={step >= 3 ? "0" : "500"}
                      />
                    </svg>
                    <div className="physics-conclusion">
                      {step >= 3 ? "✓ Закон колебаний показан на модели" : "Запускаем расчёт и строим график..."}
                    </div>
                  </div>
                  <div className="scene-status"><span className="status-dot" /> {step >= 3 ? "ЭКСПЕРИМЕНТ ЗАВЕРШЁН" : "АНАЛИЗИРУЕМ ДАННЫЕ"}</div>
                </div>
              </>
            )}

          </div>

          <div className="world-progress">
            <div className="progress-track">
              <div style={{ width: `${progress * 100}%` }} />
            </div>
            <div className="world-footer">
              <span>ИДЕЯ</span>
              <span>ПРОЦЕСС</span>
              <span>СОЗДАНИЕ</span>
              <span>ГОТОВЫЙ РЕЗУЛЬТАТ</span>
            </div>
          </div>

          <div className="world-controls">
            <button onClick={() => setPaused((value) => !value)}>
              {paused ? "▶ Продолжить" : "Ⅱ Пауза"}
            </button>
            <button onClick={() => setElapsed(0)}>↻ С начала</button>
          </div>
        </div>

        <div className="hero-bottom">
          <span>01 — ОБУЧЕНИЕ</span>
          <span>02 — ПРАКТИКА</span>
          <span>03 — СОЗДАНИЕ ПРОЕКТОВ</span>
          <span>ПРОКРУТИТЕ ВНИЗ ↓</span>
        </div>
      </section>

      <section className="directions">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{tx.next}</p>
            <h2>{tx.choose}</h2>
          </div>
          <Link href="/courses">{tx.directions} ↗</Link>
        </div>

        <div className="direction-grid">
          {slides.map((slide, index) => (
            <Link
              href={slide.href}
              key={slide.id}
              className={`direction-card card-${slide.id}`}
              onMouseEnter={() => selectSlide(index)}
            >
              <div className="card-art">
                <span>{slide.number}</span>
                <strong>
                  {index === 0 && "{"}
                  {index === 1 && "✧"}
                  {index === 2 && "∑"}
                  {index === 3 && "⚡"}
                </strong>
                <i />
              </div>
              <div className="card-info">
                <div><h3>{slideTranslations[language]?.[slide.id]?.title || slide.title}</h3><p>{slideTranslations[language]?.[slide.id]?.tutor || slide.tutor}</p></div>
                <span>↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="final-banner">
        <div>
          <p className="eyebrow">IQACADEMY · {tx.next}</p>
          <h2>{tx.bannerTitle}</h2>
          <p>{tx.bannerText}</p>
        </div>
        <Link href={user ? "/dashboard" : "/register"}>
          {user ? tx.continue : tx.free} ↗
        </Link>
      </section>

      <footer className="footer">
        <Link href="/" className="iq-logo"><span>IQ</span>Academ</Link>
        <p>© IQAcadem. {tx.footer}</p>
        <Link href="/courses">{tx.directions}</Link>
      </footer>

      <style jsx>{`
        .iq-home {
          --cyan: #66efff;
          --purple: #ae8aff;
          min-height: 100vh;
          overflow: hidden;
          color: #f5f8ff;
          background:
            radial-gradient(ellipse at 75% 15%, #19265b 0%, transparent 36%),
            radial-gradient(ellipse at 15% 55%, #063b51 0%, transparent 35%),
            #050714;
          font-family: Inter, Arial, sans-serif;
        }
        .ambient {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(110px);
          opacity: .16;
          pointer-events: none;
          animation: ambientMove 12s ease-in-out infinite alternate;
        }
        .ambient-one { background: #00cfff; top: 350px; left: -200px; }
        .ambient-two { background: #874cff; top: 800px; right: -200px; animation-delay: -5s; }
        .iq-nav {
          position: relative; z-index: 20; display: flex; align-items: center;
          justify-content: space-between; gap: 20px; max-width: 1600px;
          margin: auto; padding: 22px 5vw; border-bottom: 1px solid #ffffff16;
        }
        .iq-logo {
          color: #fff; font-size: 26px; font-weight: 900; letter-spacing: -1.5px;
          text-decoration: none; white-space: nowrap;
        }
        .iq-logo span { color: var(--cyan); text-shadow: 0 0 25px #4deaff; }
        .iq-logo small {
          display: block; margin-top: 3px; color: #71859f;
          font-size: 8px; letter-spacing: 3px;
        }
        .nav-links, .nav-actions { display: flex; align-items: center; gap: 25px; }
        .nav-links a, .nav-login {
          color: #b3c2d9; font-size: 13px; text-decoration: none; transition: .2s;
        }
        .nav-links a:hover, .nav-login:hover { color: var(--cyan); }
        .nav-button {
          padding: 12px 19px; border: 1px solid #66efff80; border-radius: 12px;
          color: #eafcff; background: linear-gradient(120deg, #087ba477, #7148a877);
          box-shadow: 0 0 25px #26bfff20; font-size: 12px;
          font-weight: 800; text-decoration: none;
        }
        .hero {
          position: relative; display: grid;
          grid-template-columns: minmax(290px, .75fr) minmax(0, 1.5fr);
          align-items: center; gap: 35px; max-width: 1650px;
          min-height: 760px; margin: auto; padding: 65px 4vw 100px;
        }
        .hero-grid {
          position: absolute; inset: 0; pointer-events: none; opacity: .24;
          background-image: linear-gradient(#68cfff12 1px, transparent 1px),
            linear-gradient(90deg, #68cfff12 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: linear-gradient(to bottom, black, transparent 90%);
        }
        .hero-copy { position: relative; z-index: 2; }
        .overline, .eyebrow {
          color: var(--cyan); font-size: 10px; font-weight: 900; letter-spacing: 2px;
        }
        .overline { display: flex; align-items: center; gap: 10px; margin-bottom: 35px; }
        .live-dot, .status-dot {
          display: inline-block; width: 7px; height: 7px; border-radius: 50%;
          background: #61f5c2; box-shadow: 0 0 15px #61f5c2;
          animation: pulse 1.8s infinite;
        }
        .slide-number {
          margin-bottom: 17px; color: #7588a5; font-family: monospace;
          font-size: 11px; letter-spacing: 2px;
        }
        .copy-animation { animation: copyIn .7s ease both; }
        h1 {
          margin: 15px 0 20px; color: #fff; font-size: clamp(40px, 4vw, 65px);
          font-weight: 900; letter-spacing: -3px; line-height: 1.04;
        }
        h1 span {
          display: block; margin-top: 16px; color: #9eacc9;
          font-size: clamp(18px, 1.8vw, 25px); font-weight: 500;
          letter-spacing: -.5px; line-height: 1.35;
        }
        .description { max-width: 510px; color: #a0b0c9; font-size: 14px; line-height: 1.85; }
        .meta { display: flex; flex-wrap: wrap; gap: 28px; margin-top: 28px; }
        .meta div { display: grid; gap: 7px; }
        .meta small { color: #7588a5; font-size: 9px; letter-spacing: 1px; }
        .meta strong { color: #e5f4ff; font-size: 12px; }
        .hero-buttons { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 30px; }
        .primary-button, .secondary-button {
          display: inline-flex; align-items: center; justify-content: center;
          gap: 15px; min-height: 49px; padding: 0 18px; border-radius: 11px;
          font-size: 11px; font-weight: 900; text-decoration: none; transition: .25s;
        }
        .primary-button {
          color: #04111c; background: linear-gradient(110deg, #7df5ff, #a4a1ff);
          box-shadow: 0 8px 35px #46beff38;
        }
        .primary-button:hover { transform: translateY(-3px); box-shadow: 0 0 35px #61e9ff70; }
        .secondary-button { border: 1px solid #a5bee144; color: #d9e7fa; background: #101a30aa; }
        .secondary-button:hover { border-color: var(--cyan); color: var(--cyan); }
        .slide-controls { display: flex; gap: 8px; margin-top: 35px; }
        .slide-controls button {
          padding: 9px 12px; border: 1px solid #ffffff20; border-radius: 8px;
          color: #879ab5; background: #111a2c; cursor: pointer; font-size: 10px;
        }
        .slide-controls button.selected {
          border-color: var(--cyan); color: var(--cyan); box-shadow: 0 0 15px #61e9ff28;
        }
        .world {
          position: relative; z-index: 2; min-width: 0; padding: 17px;
          border: 1px solid #75dfff4a; border-radius: 23px;
          background: radial-gradient(ellipse at 50% 0%, #2d4d8c66, transparent 55%),
            linear-gradient(145deg, #0d1930f2, #080d1cf5);
          box-shadow: 0 30px 100px #0009, 0 0 65px #28c9ff1a, inset 0 0 45px #4ccaff0a;
          backdrop-filter: blur(20px); animation: worldFloat 7s ease-in-out infinite;
        }
        .world-ai-agents { border-color: #b18aff70; background: radial-gradient(ellipse at 50% 0%, #633da955, transparent 55%), linear-gradient(145deg, #17132f, #080d1c); }
        .world-math { border-color: #b18aff70; background: radial-gradient(ellipse at 50% 0%, #7953c455, transparent 55%), linear-gradient(145deg, #17132f, #080d1c); }
        .world-physics { border-color: #55dfff70; background: radial-gradient(ellipse at 50% 0%, #197b8d55, transparent 55%), linear-gradient(145deg, #0d2535, #080d1c); }
        .world-heading, .world-footer, .world-controls {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
        }
        .world-heading {
          padding: 3px 4px 15px; color: #9ab0d0; font-family: monospace;
          font-size: 9px; letter-spacing: 1px;
        }
        .world-heading > div { display: flex; align-items: center; gap: 9px; }
        .world-time { color: var(--cyan); }
        .world-title {
          display: flex; justify-content: space-between; align-items: center; gap: 12px;
          padding: 13px 15px; border: 1px solid #ffffff12;
          border-radius: 10px; background: #ffffff06;
        }
        .world-title span { color: #8ba1bf; font-size: 9px; letter-spacing: 1.4px; }
        .world-title strong { color: var(--cyan); font-size: 10px; letter-spacing: 1px; }
        .three-scenes {
          display: grid; grid-template-columns: .92fr 1.12fr 1.12fr;
          gap: 10px; margin-top: 13px;
        }
        .scene {
          position: relative; display: flex; flex-direction: column; min-width: 0;
          min-height: 330px; overflow: hidden; padding: 11px;
          border: 1px solid #83caff2b; border-radius: 13px;
          background: linear-gradient(160deg, #122441dd, #080f20f5);
          box-shadow: inset 0 0 35px #43bfff0a;
          animation: revealSite .5s ease both;
        }
        .scene-label {
          display: flex; align-items: center; gap: 8px; color: #a6b9d4;
          font-size: 9px; font-weight: 900; letter-spacing: 1px;
        }
        .scene-label span { color: var(--cyan); font-family: monospace; }
        .scene-status {
          display: flex; align-items: center; gap: 7px; margin-top: auto;
          padding-top: 12px; color: #829ab9; font-size: 8px; letter-spacing: .5px;
        }
        .status-dot { width: 5px; height: 5px; }
        .keyboard { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin: auto 0; }
        .key {
          display: grid; min-height: 29px; place-items: center;
          border: 1px solid #86caff24; border-radius: 5px; color: #8299b9;
          background: linear-gradient(145deg, #263a59, #101c32);
          font-family: monospace; font-size: 10px; box-shadow: 0 3px 0 #050a15;
          transition: .12s;
        }
        .key-active {
          color: #06121d; border-color: #9ffaff;
          background: linear-gradient(145deg, #b8ffff, #4bcfff);
          box-shadow: 0 0 17px #48dfff, 0 0 30px #48dfff66;
          transform: translateY(2px);
        }
        .hologram-hand {
          position: absolute; top: 38%; left: 50%; color: #91eaff;
          font-size: 42px; opacity: .22; text-shadow: 0 0 30px #57dfff;
          animation: handMove 2.4s ease-in-out infinite; pointer-events: none;
        }
        .code-window, .browser {
          flex: 1; min-height: 0; margin-top: 13px; overflow: hidden;
          border: 1px solid #6b9dcf38; border-radius: 8px; background: #060b16;
        }
        .window-bar, .browser-bar {
          display: flex; align-items: center; justify-content: space-between;
          gap: 6px; padding: 9px 8px; border-bottom: 1px solid #ffffff12;
          color: #7e94b4; font-size: 8px;
        }
        .window-bar > span:last-child { color: #65f3c1; }
        .window-dots { display: flex; gap: 4px; }
        .window-dots i { width: 6px; height: 6px; border-radius: 50%; background: #ff6d8b; }
        .window-dots i:nth-child(2) { background: #ffc96a; }
        .window-dots i:nth-child(3) { background: #58e6b5; }
        pre {
          margin: 0; padding: 12px 9px; color: #a4f0e2;
          font-size: clamp(7px, .72vw, 10px); line-height: 1.85;
          white-space: pre-wrap; overflow-wrap: anywhere;
        }
        .cursor { color: #fff; animation: blink .8s infinite; }
        .browser { display: flex; flex-direction: column; }
        .site-preview {
          flex: 1; min-height: 0; padding: 10px;
          background: linear-gradient(145deg, #10234a, #11152d);
        }
        .preview-nav {
          display: flex; align-items: center; justify-content: space-between;
          gap: 5px; color: #e8f6ff; font-size: 8px;
        }
        .preview-nav b { font-size: 10px; }
        .preview-nav b span { color: var(--cyan); }
        .preview-nav small { color: #91a7c7; font-size: 6px; }
        .preview-hero {
          position: relative; min-height: 145px; margin-top: 14px; padding: 13px 9px;
          overflow: hidden; border: 1px solid #8bdfff26; border-radius: 8px;
          background: radial-gradient(circle at 80% 30%, #5d42b577, transparent 45%), #101b38;
          animation: revealSite .9s ease both;
        }
        .preview-hero > span { display: block; color: var(--cyan); font-size: 6px; letter-spacing: 1px; }
        .preview-hero > strong {
          display: block; margin-top: 9px; color: white;
          font-size: clamp(15px, 1.5vw, 24px); line-height: 1.05;
        }
        .preview-glow {
          position: absolute; top: 22px; right: 12px; color: #a98aff;
          font-size: 45px; text-shadow: 0 0 25px #a98aff; animation: pulse 2s infinite;
        }
        .preview-button {
          display: inline-block; margin-top: 12px; padding: 7px 9px;
          border-radius: 5px; color: #061321;
          background: linear-gradient(100deg, #7df5ff, #b39aff);
          font-size: 7px; font-weight: 900;
        }
        .preview-cards { display: flex; gap: 6px; margin-top: 8px; }
        .preview-cards i {
          display: grid; flex: 1; height: 33px; place-items: center;
          border: 1px solid #80dfff30; border-radius: 5px; color: var(--cyan);
          background: #ffffff09; font-size: 14px;
        }
        .building {
          display: flex; height: 100%; flex-direction: column; align-items: center;
          justify-content: center; gap: 12px; color: #a9bad5; font-size: 8px;
        }
        .building-icon { color: var(--cyan); font-size: 30px; animation: pulse 1.5s infinite; }
        .build-line {
          width: 80%; height: 5px; border-radius: 10px;
          background: linear-gradient(90deg, #61e9ff, #a78bfa);
          animation: build 2s infinite alternate;
        }
        .build-line.short { width: 50%; animation-delay: .4s; }
        .build-boxes { display: flex; gap: 7px; width: 80%; }
        .build-boxes i {
          flex: 1; height: 30px; border: 1px solid #67e9ff77;
          border-radius: 5px; animation: pulse 1.5s infinite;
        }
        .build-boxes i:nth-child(2) { animation-delay: .3s; }
        .build-boxes i:nth-child(3) { animation-delay: .6s; }
        .browser-ready { box-shadow: 0 0 22px #4edfff20; }

        /* AI AGENT */
        .ai-orb {
          display: grid; width: 82px; height: 82px; margin: 22px auto 15px;
          place-items: center; border: 1px solid #a88aff; border-radius: 50%;
          color: #e2d4ff; background: radial-gradient(circle, #a477ff88, #34215c 65%, transparent);
          box-shadow: 0 0 35px #a477ff88, inset 0 0 25px #c5a5ff55;
          font-size: 40px; animation: pulse 2s infinite;
        }
        .ai-prompt, .agent-config, .agent-chat {
          margin-top: 15px; padding: 12px; border: 1px solid #a88aff35;
          border-radius: 10px; background: #17152d;
        }
        .ai-prompt small { color: #bda2ff; font-size: 8px; letter-spacing: 1px; }
        .ai-prompt strong { display: block; margin: 8px 0; color: white; font-size: 15px; }
        .ai-prompt p { color: #aeb8d0; font-size: 9px; line-height: 1.7; }
        .ai-prompt > span { display: block; margin-top: 12px; color: #71f2c5; font-size: 8px; }
        .agent-config-title { margin-bottom: 12px; color: #bda2ff; font-size: 8px; letter-spacing: 1px; }
        .agent-option {
          display: grid; grid-template-columns: .7fr 1.5fr 15px; gap: 5px;
          align-items: center; margin: 7px 0; padding: 9px 6px;
          border: 1px solid #ffffff12; border-radius: 6px;
          color: #8092af; background: #ffffff05; font-size: 8px;
        }
        .agent-option strong { color: #c8d4e8; font-size: 8px; }
        .agent-option i { color: #7186a4; font-style: normal; }
        .agent-enabled { border-color: #9c83ff55; background: #9c83ff12; }
        .agent-enabled i { color: #75f2c5; }
        .agent-flow {
          display: flex; justify-content: space-around; align-items: center;
          margin-top: 18px; color: #bca3ff; font-size: 8px;
        }
        .agent-chat { display: flex; flex-direction: column; gap: 12px; min-height: 245px; }
        .agent-chat-head {
          display: flex; align-items: center; gap: 9px;
          padding-bottom: 10px; border-bottom: 1px solid #ffffff15;
        }
        .agent-avatar {
          display: grid; width: 30px; height: 30px; place-items: center;
          border-radius: 50%; color: white; background: #7454bd;
          box-shadow: 0 0 15px #a77cff;
        }
        .agent-chat-head strong, .agent-chat-head small { display: block; }
        .agent-chat-head strong { color: white; font-size: 10px; }
        .agent-chat-head small { margin-top: 4px; color: #72edc1; font-size: 7px; }
        .chat-message {
          max-width: 90%; padding: 9px; border-radius: 9px;
          color: #dce8f8; font-size: 9px; line-height: 1.5;
          animation: revealSite .4s ease both;
        }
        .user-message { align-self: flex-end; background: #34466b; }
        .bot-message { align-self: flex-start; border: 1px solid #9a7aff40; background: #292044; }
        .chat-tool { color: #70f1c0; font-size: 8px; }
        .agent-thinking { color: #a99acb; font-size: 8px; }
        .agent-thinking span { margin-left: 8px; animation: pulse 1s infinite; }

        /* MATHEMATICS */
        .math-board {
          position: relative; display: flex; flex: 1; flex-direction: column;
          align-items: center; justify-content: center; gap: 22px;
          margin-top: 12px; overflow: hidden; border: 1px solid #a98aff33;
          border-radius: 12px;
          background: radial-gradient(circle at center, #5b3e9b55, #15152f 70%);
        }
        .math-board > small { color: #c2aaff; font-size: 8px; letter-spacing: 2px; }
        .fraction-equation { display: flex; align-items: center; gap: 12px; color: white; font-size: 25px; }
        .fraction-equation > span { display: flex; flex-direction: column; align-items: center; gap: 5px; }
        .fraction-equation b { font-size: 24px; }
        .fraction-equation i { width: 32px; height: 2px; background: #c4aaff; box-shadow: 0 0 12px #a98aff; }
        .fraction-equation > strong { color: #bda2ff; font-size: 28px; }
        .math-glow { color: #bda2ff; font-size: 40px; text-shadow: 0 0 25px #9b78ff; animation: cardFloat 3s infinite; }
        .math-board p { color: #aeb8d0; font-size: 9px; }
        .math-steps { display: flex; flex: 1; flex-direction: column; justify-content: center; gap: 15px; margin-top: 14px; }
        .math-steps > div:not(.math-progress) {
          display: grid; grid-template-columns: 25px 1fr; gap: 3px 8px;
          padding: 10px; border: 1px solid #ffffff14; border-radius: 8px;
          background: #ffffff05;
        }
        .math-steps span { grid-row: span 2; color: #8d78c9; font-size: 9px; }
        .math-steps strong { color: #9daac5; font-size: 13px; }
        .math-steps small { color: #7186a4; font-size: 8px; }
        .math-steps .math-step-done { border-color: #a98aff66; background: #8c69dc18; }
        .math-steps .math-step-done strong { color: #e5d8ff; }
        .math-progress { height: 5px; overflow: hidden; border-radius: 5px; background: #ffffff15; }
        .math-progress i {
          display: block; height: 100%; background: linear-gradient(90deg, #a98aff, #65eaff);
          transition: width .5s;
        }
        .accounting {
          display: flex; flex: 1; flex-direction: column; justify-content: center;
          gap: 17px; margin-top: 14px; padding: 13px;
          border: 1px solid #6be8c344; border-radius: 10px;
          background: linear-gradient(145deg, #102d34, #101c2c);
        }
        .accounting-head { color: #bda2ff; font-size: 8px; letter-spacing: 1px; }
        .accounting-row { display: flex; justify-content: space-between; gap: 6px; color: #9fb8c8; font-size: 8px; }
        .accounting-row strong { color: white; }
        .accounting-total {
          display: grid; gap: 8px; padding: 14px 8px; border-radius: 8px;
          text-align: center; background: #5de5bd12;
        }
        .accounting-total small { color: #77eac9; font-size: 8px; }
        .accounting-total strong {
          color: #8fffe0; font-size: 25px; text-shadow: 0 0 15px #5de5bd88;
        }
        .accounting-check { color: #77eac9; text-align: center; font-size: 8px; }

        /* PHYSICS */
        .physics-lab {
          position: relative; display: flex; flex: 1; align-items: center;
          justify-content: center; margin-top: 12px; overflow: hidden;
          border: 1px solid #55dff044; border-radius: 10px;
          background: radial-gradient(circle at 50% 35%, #17617a66, #0b1c31 70%);
        }
        .physics-lab > small {
          position: absolute; bottom: 17px; color: #8fdcf0;
          font-size: 8px; letter-spacing: 1px;
        }
        .pendulum {
          position: absolute; top: 25px; left: 50%; width: 4px; height: 170px;
          transform-origin: top center; animation: swing 2.4s ease-in-out infinite alternate;
        }
        .pendulum-string {
          width: 2px; height: 130px; margin: auto;
          background: linear-gradient(#b8f5ff, #55dfff); box-shadow: 0 0 8px #55dfff;
        }
        .pendulum-ball {
          width: 28px; height: 28px; margin-left: -13px;
          border: 2px solid #b8faff; border-radius: 50%;
          background: radial-gradient(circle at 30% 25%, white, #31bce8 45%, #14517c);
          box-shadow: 0 0 22px #45dfff;
        }
        .lab-floor {
          position: absolute; right: 12%; bottom: 50px; left: 12%;
          height: 1px; background: #67dfff66; box-shadow: 0 0 15px #55dfff;
        }
        .physics-formula {
          display: flex; flex: 1; flex-direction: column; justify-content: center;
          gap: 17px; margin-top: 12px; padding: 13px;
          border: 1px solid #55dfff33; border-radius: 10px; background: #0c2434;
        }
        .physics-formula > small { color: #75dff5; font-size: 8px; letter-spacing: 1px; }
        .physics-formula > strong {
          margin: 10px 0; color: #b9f5ff; text-align: center;
          font-size: 20px; text-shadow: 0 0 15px #55dfff77;
        }
        .physics-param { display: flex; justify-content: space-between; color: #91aabe; font-size: 9px; }
        .physics-param b { color: white; }
        .physics-result {
          display: grid; gap: 7px; padding: 12px; border-radius: 8px;
          text-align: center; background: #55dfff12;
        }
        .physics-result small { color: #70dff3; font-size: 8px; }
        .physics-result strong { color: #b9faff; font-size: 19px; }
        .physics-graph { display: flex; flex: 1; flex-direction: column; justify-content: center; gap: 12px; margin-top: 12px; }
        .graph-title { color: #75dff5; font-size: 8px; letter-spacing: 1px; }
        .physics-graph svg {
          width: 100%; border: 1px solid #55dfff22; border-radius: 8px; background: #081522;
        }
        .physics-conclusion { color: #92e8f4; font-size: 8px; line-height: 1.6; }

        .world-progress { margin-top: 16px; }
        .progress-track { height: 4px; overflow: hidden; border-radius: 5px; background: #ffffff16; }
        .progress-track div {
          height: 100%; border-radius: 5px;
          background: linear-gradient(90deg, #55eaff, #9b83ff);
          box-shadow: 0 0 15px #55eaff; transition: width .1s linear;
        }
        .world-footer {
          margin-top: 8px; color: #7186a4; font-family: monospace;
          font-size: 7px; letter-spacing: .5px;
        }
        .world-controls { justify-content: flex-end; margin-top: 12px; }
        .world-controls button {
          padding: 7px 10px; border: 1px solid #83caff30; border-radius: 7px;
          color: #a7bdd8; background: #ffffff08; cursor: pointer; font-size: 9px;
        }
        .world-controls button:hover { color: var(--cyan); border-color: var(--cyan); }
        .hero-bottom {
          position: absolute; right: 4vw; bottom: 25px; left: 4vw;
          display: flex; gap: 22px; color: #7186a2;
          font-family: monospace; font-size: 8px; letter-spacing: 1px;
        }
        .directions { max-width: 1500px; margin: auto; padding: 85px 5vw 100px; }
        .section-heading {
          display: flex; align-items: end; justify-content: space-between;
          gap: 20px; margin-bottom: 30px;
        }
        .section-heading h2 {
          margin-top: 12px; color: #f1f6ff;
          font-size: clamp(30px, 4vw, 46px); letter-spacing: -1.5px;
        }
        .section-heading h2 span { color: var(--cyan); }
        .section-heading > a { color: var(--cyan); font-size: 12px; font-weight: 800; text-decoration: none; }
        .direction-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 17px; }
        .direction-card {
          overflow: hidden; border: 1px solid #81addc28; border-radius: 17px;
          color: inherit; background: #0d182cbb; text-decoration: none; transition: .35s;
        }
        .direction-card:hover {
          border-color: #61e9ff88; transform: translateY(-7px); box-shadow: 0 15px 40px #14aae622;
        }
        .card-art {
          position: relative; display: grid; height: 155px; place-items: center;
          overflow: hidden; background: radial-gradient(circle, #2c70a777, transparent 60%), #0b1429;
        }
        .card-art::before, .card-art::after {
          position: absolute; width: 150px; height: 150px;
          border: 1px solid #67dfff44; border-radius: 50%;
          content: ""; animation: orbit 15s linear infinite;
        }
        .card-art::after { width: 110px; height: 110px; border-color: #ad8aff55; animation-direction: reverse; }
        .card-art > span { position: absolute; top: 12px; left: 13px; color: #8da7c6; font-family: monospace; font-size: 10px; }
        .card-art > strong {
          z-index: 1; color: var(--cyan); font-size: 55px;
          text-shadow: 0 0 30px #61e9ff; animation: cardFloat 4s infinite;
        }
        .card-math .card-art { background: radial-gradient(circle, #7953c477, transparent 65%), #10102b; }
        .card-physics .card-art { background: radial-gradient(circle, #197b8d77, transparent 65%), #081b2a; }
        .card-ai-agents .card-art { background: radial-gradient(circle, #633da977, transparent 65%), #10102c; }
        .card-info { display: flex; align-items: center; justify-content: space-between; padding: 17px; }
        .card-info h3 { color: #f1f6ff; font-size: 15px; }
        .card-info p { margin-top: 6px; color: #8da1bd; font-size: 10px; }
        .card-info > span { color: var(--cyan); font-size: 21px; }
        .final-banner {
          display: flex; align-items: center; justify-content: space-between;
          gap: 25px; max-width: 1400px; margin: 0 auto 65px; padding: 38px;
          border: 1px solid #61e9ff38; border-radius: 22px;
          background: radial-gradient(circle at 90% 30%, #6958dc33, transparent 40%),
            linear-gradient(120deg, #0d1b32, #10152b);
        }
        .final-banner h2 { margin: 12px 0; color: white; font-size: clamp(23px, 3vw, 35px); }
        .final-banner p:last-child { color: #9aacc4; font-size: 13px; }
        .final-banner > a {
          flex-shrink: 0; padding: 15px 20px; border-radius: 10px;
          color: #071321; background: var(--cyan); font-size: 11px;
          font-weight: 900; text-decoration: none;
        }
        .footer {
          display: flex; align-items: center; justify-content: space-between;
          gap: 20px; padding: 28px 5vw; border-top: 1px solid #ffffff16;
          color: #7e91aa; font-size: 11px;
        }
        .footer .iq-logo { font-size: 19px; }
        .footer a:last-child { color: #9db4d0; text-decoration: none; }

        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .35; } }
        @keyframes blink { 50% { opacity: 0; } }
        @keyframes copyIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes worldFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
        @keyframes cardFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes handMove {
          0%,100% { transform: translate(-50%,0); }
          50% { transform: translate(-35%,10px); }
        }
        @keyframes orbit { to { transform: rotate(360deg); } }
        @keyframes build {
          from { opacity: .3; transform: scaleX(.55); }
          to { opacity: 1; transform: scaleX(1); }
        }
        @keyframes revealSite {
          from { opacity: 0; transform: translateY(10px) scale(.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes ambientMove { to { transform: translate(80px,50px) scale(1.2); } }
        @keyframes swing {
          from { transform: translateX(-50%) rotate(-24deg); }
          to { transform: translateX(-50%) rotate(24deg); }
        }

        @media (max-width: 1100px) {
          .hero { grid-template-columns: 1fr; gap: 35px; }
          .hero-copy { max-width: 850px; }
          .world { max-width: 100%; }
          .direction-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 700px) {
          .iq-nav { flex-wrap: wrap; padding: 16px 5vw; }
          .nav-links { order: 3; width: 100%; justify-content: space-between; gap: 8px; }
          .nav-links a { font-size: 10px; }
          .nav-actions { gap: 10px; }
          .nav-button { padding: 10px; font-size: 10px; }
          .hero { padding: 40px 4vw 90px; }
          h1 { font-size: clamp(39px, 10vw, 58px); }
          .world { padding: 10px; }
          .three-scenes { grid-template-columns: 1fr; }
          .scene { min-height: 230px; }
          .keyboard { grid-template-columns: repeat(10, 1fr); }
          .key { min-height: 27px; }
          .code-window { min-height: 210px; }
          .browser { min-height: 260px; }
          pre { font-size: 10px; }
          .preview-hero { min-height: 150px; }
          .hero-bottom { flex-wrap: wrap; gap: 9px 15px; }
          .world-title { align-items: flex-start; flex-direction: column; }
          .world-footer { font-size: 6px; }
          .directions { padding: 60px 5vw; }
          .section-heading { align-items: flex-start; flex-direction: column; }
          .direction-grid { gap: 11px; }
          .card-art { height: 120px; }
          .card-info { padding: 12px; }
          .card-info h3 { font-size: 12px; }
          .final-banner { flex-direction: column; align-items: flex-start; margin: 0 5vw 40px; padding: 24px; }
          .footer { flex-wrap: wrap; }
          .pendulum { height: 145px; }
          .pendulum-string { height: 110px; }
        }
        @media (max-width: 420px) {
          .direction-grid { grid-template-columns: 1fr; }
          .nav-links { flex-wrap: wrap; justify-content: flex-start; }
          .hero-buttons { flex-direction: column; }
          .primary-button, .secondary-button { width: 100%; }
          .world-heading { font-size: 7px; }
        }


        /* LIGHT THEME: светлая оболочка сайта, игровые сцены остаются тёмными */
        :global(html:not(.dark)) .iq-home {
          color: #17243b;
          background:
            radial-gradient(ellipse at 75% 15%, #dce8ff 0%, transparent 38%),
            radial-gradient(ellipse at 15% 55%, #d9f7fb 0%, transparent 38%),
            #f5f8ff;
        }
        :global(html:not(.dark)) .iq-nav { border-bottom-color: #152b4618; }
        :global(html:not(.dark)) .iq-logo { color: #17243b; }
        :global(html:not(.dark)) .nav-links a,
        :global(html:not(.dark)) .nav-login { color: #43536c; }
        :global(html:not(.dark)) .nav-button {
          color: #123047; background: linear-gradient(120deg, #c8f7ff, #ddd5ff);
          border-color: #5aaecb80; box-shadow: 0 5px 22px #4c9fbd22;
        }
        :global(html:not(.dark)) .hero-grid {
          opacity: .35;
          background-image: linear-gradient(#397b9a12 1px, transparent 1px),
            linear-gradient(90deg, #397b9a12 1px, transparent 1px);
        }
        :global(html:not(.dark)) .overline,
        :global(html:not(.dark)) .eyebrow { color: #087f9d; }
        :global(html:not(.dark)) .slide-number,
        :global(html:not(.dark)) .meta small { color: #718198; }
        :global(html:not(.dark)) .hero-copy h1 { color: #14243c; }
        :global(html:not(.dark)) .hero-copy h1 span { color: #536780; }
        :global(html:not(.dark)) .description { color: #52647d; }
        :global(html:not(.dark)) .meta strong { color: #243b55; }
        :global(html:not(.dark)) .secondary-button {
          color: #25415c; background: #ffffffc9; border-color: #9db5cc;
        }
        :global(html:not(.dark)) .slide-controls button {
          color: #52647d; background: #ffffffd9; border-color: #c6d3e2;
        }
        :global(html:not(.dark)) .slide-controls button.selected {
          color: #087f9d; border-color: #20b9d1; background: #e7fbff;
        }
        :global(html:not(.dark)) .hero-bottom { color: #687b94; }
        :global(html:not(.dark)) .directions { background: #edf3fb; }
        :global(html:not(.dark)) .section-heading h2 { color: #172943; }
        :global(html:not(.dark)) .section-heading > a { color: #087f9d; }
        :global(html:not(.dark)) .direction-card {
          background: linear-gradient(145deg, #ffffff, #eaf1fa);
          border-color: #cbd9e8; box-shadow: 0 14px 35px #314e6b12;
        }
        :global(html:not(.dark)) .card-info h3 { color: #1c3049; }
        :global(html:not(.dark)) .card-info p { color: #718198; }
        :global(html:not(.dark)) .final-banner {
          border-color: #b7cde0; background: linear-gradient(120deg, #e4f7fc, #eee9ff);
          box-shadow: 0 18px 45px #526b8718;
        }
        :global(html:not(.dark)) .final-banner h2 { color: #172943; }
        :global(html:not(.dark)) .final-banner p:last-child { color: #536780; }
        :global(html:not(.dark)) .footer {
          border-top-color: #203d5a20; color: #65768d;
        }
        :global(html:not(.dark)) .footer a:last-child { color: #42627f; }
        /* Контрастные игровые панели сохраняют исходную неоновую палитру */
        :global(html:not(.dark)) .world { color: #f5f8ff; }
        :global(html:not(.dark)) .world .scene,
        :global(html:not(.dark)) .world .code-window,
        :global(html:not(.dark)) .world .browser { color: #f5f8ff; }
        :global(html[dir="rtl"]) .iq-home { direction: rtl; }
        :global(html[dir="rtl"]) .iq-nav,
        :global(html[dir="rtl"]) .nav-links,
        :global(html[dir="rtl"]) .nav-actions,
        :global(html[dir="rtl"]) .hero-buttons,
        :global(html[dir="rtl"]) .meta,
        :global(html[dir="rtl"]) .section-heading,
        :global(html[dir="rtl"]) .final-banner,
        :global(html[dir="rtl"]) .footer { direction: rtl; }
        :global(html[dir="rtl"]) .world { direction: ltr; }

        @media (prefers-reduced-motion: reduce) {
          .iq-home *, .iq-home *::before, .iq-home *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
