
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../lib/supabase";

type Donation = {
  id: string;
  amount: number;
  message: string;
  date: string;
};

type Course = {
  id: string;
  title: string;
  teacher: string;
  role: string;
  description: string;
  available: boolean;
  href: string;
  category: string;
};

const coursesCatalog: Course[] = [
  {
    id: "ai-agents",
    title: "ИИ-агенты с нуля",
    teacher: "Синтакс",
    role: "ИИ-учитель по ИИ-агентам",
    description:
      "Роль, цель, инструменты, память и ограничения интеллектуального агента.",
    available: true,
    href: "/lessons/3",
    category: "Искусственный интеллект",
  },
  {
    id: "html",
    title: "HTML с нуля",
    teacher: "Евгений Анатольевич",
    role: "ИИ-учитель программирования",
    description:
      "Первые HTML-теги, заголовки и параграфы. Создай свою первую страницу.",
    available: true,
    href: "/lessons/1",
    category: "Программирование",
  },
  {
    id: "math",
    title: "Математика: дроби",
    teacher: "Людмила Алексеевна",
    role: "ИИ-учитель математики",
    description:
      "Доли, числитель, знаменатель и сравнение обыкновенных дробей.",
    available: true,
    href: "/lessons/7",
    category: "Математика",
  },
  {
    id: "physics",
    title: "Физика: законы природы",
    teacher: "Эйнштейн",
    role: "ИИ-учитель физики",
    description:
      "Механика, энергия, электричество и физические эксперименты.",
    available: false,
    href: "/courses",
    category: "Физика",
  },
];

const navigation = [
  { href: "/", label: "Главная" },
  { href: "/courses", label: "Курсы" },
  { href: "/learn", label: "Тренажёры" },
  { href: "/conference", label: "Конференция" },
];

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<
    "courses" | "marathons" | "donations"
  >("courses");

  const [progress, setProgress] = useState<any[]>([]);
  const [totalIq, setTotalIq] = useState(0);

  const [donations, setDonations] = useState<Donation[]>([]);
  const [selectedAmount, setSelectedAmount] = useState(300);
  const [customAmount, setCustomAmount] = useState("");
  const [donationMessage, setDonationMessage] = useState("");
  const [donationThanks, setDonationThanks] = useState("");

  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          router.push("/login");
          return;
        }

        const currentUser = session.user;

        if (cancelled) return;
        setUser(currentUser);

        const { data: progressData, error: progressError } =
          await supabase
            .from("user_progress")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("updated_at", { ascending: false });

        if (progressError) {
          console.error("Ошибка загрузки прогресса:", progressError);
        }

        if (!cancelled && progressData) {
          setProgress(progressData);

          const iq = progressData.reduce(
            (sum, item) => sum + Number(item.score || 0),
            0
          );

          setTotalIq(iq);
        }

        try {
          const saved = localStorage.getItem(
            `iqacadem_donations_${currentUser.id}`
          );

          if (!cancelled && saved) {
            setDonations(JSON.parse(saved));
          }
        } catch (error) {
          console.error("Ошибка чтения истории донатов:", error);
        }
      } catch (error) {
        console.error("Ошибка загрузки кабинета:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const handleDonate = async () => {
    const amount = customAmount
      ? Number(customAmount)
      : selectedAmount;

    if (!Number.isFinite(amount) || amount <= 0) {
      return;
    }

    const newDonation: Donation = {
      id: Date.now().toString(),
      amount,
      message:
        donationMessage.trim() || "Поддержка проекта IQAcadem",
      date: new Date().toLocaleString("ru-RU"),
    };

    const updated = [newDonation, ...donations];

    setDonations(updated);

    if (user) {
      try {
        localStorage.setItem(
          `iqacadem_donations_${user.id}`,
          JSON.stringify(updated)
        );
      } catch (error) {
        console.error("Ошибка сохранения доната:", error);
      }

      try {
        const { error } = await supabase.from("donations").insert({
          user_id: user.id,
          amount,
          message: newDonation.message,
        });

        if (error) {
          console.error("Ошибка записи доната в Supabase:", error);
        }
      } catch (error) {
        console.error("Ошибка отправки доната:", error);
      }
    }

    setCustomAmount("");
    setDonationMessage("");
    setDonationThanks(`Спасибо! Донат на ${amount} ₽ учтён.`);

    window.setTimeout(() => {
      setDonationThanks("");
    }, 4000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl neon-text">
        Загрузка кабинета...
      </div>
    );
  }

  const totalDonated = donations.reduce(
    (sum, donation) => sum + donation.amount,
    0
  );

  const completedLessonIds = progress.map((item) =>
    String(item.lesson_id)
  );

  const getCourseStarted = (courseId: string) => {
    const lessonGroups: Record<string, string[]> = {
      html: ["1", "2"],
      "ai-agents": ["3", "4", "5", "6"],
      math: ["7", "8", "9"],
    };

    return (lessonGroups[courseId] || []).some((id) =>
      completedLessonIds.includes(id)
    );
  };

  const studentName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    "Студент";

  return (
    <div className="min-h-screen text-slate-100">
      {/* Навигация */}
      <nav className="glass-panel m-3 p-4 rounded-2xl flex flex-wrap justify-between items-center gap-4">
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-tight"
        >
          <span className="neon-text">IQ</span>Academ
        </Link>

        <div className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-300">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-cyan-300 transition"
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/dashboard"
            className="text-cyan-300"
          >
            Кабинет
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-block px-3 py-1 rounded-full text-xs border border-cyan-400/40 bg-cyan-400/10 text-cyan-300">
            УЧЕНИК
          </span>

          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:opacity-90 transition"
          >
            Выйти
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        {/* Приветствие */}
        <section className="relative overflow-hidden glass-panel rounded-3xl p-6 md:p-9 mb-7 border border-cyan-400/20">
          <div className="absolute -right-20 -top-24 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="text-xs uppercase tracking-[0.25em] text-cyan-300 mb-3">
              ЛИЧНОЕ ПРОСТРАНСТВО IQ ACADEMY
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold mb-3">
              Привет, <span className="neon-text">{studentName}!</span>
            </h1>

            <p className="text-slate-400 max-w-2xl mb-6">
              Продолжай обучение, развивай навыки и отслеживай
              свои результаты. Твой следующий шаг начинается здесь.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/learn"
                className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 hover:opacity-90 transition shadow-lg shadow-cyan-500/20"
              >
                Открыть каталог обучения →
              </Link>

              <Link
                href="/courses"
                className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-bold border border-cyan-400/30 bg-slate-900/50 hover:bg-cyan-400/10 transition"
              >
                Все курсы
              </Link>
            </div>
          </div>
        </section>

        {/* Показатели */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="glass-panel rounded-2xl p-5 border border-cyan-400/20">
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">
              Пройдено уроков
            </div>
            <div className="text-3xl font-extrabold text-cyan-300">
              {progress.length}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Записи в истории обучения
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-purple-400/20">
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">
              Набрано IQ
            </div>
            <div className="text-3xl font-extrabold text-purple-300">
              {totalIq}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Сумма баллов за уроки
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-cyan-400/20">
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">
              Поддержка проекта
            </div>
            <div className="text-3xl font-extrabold text-cyan-300">
              {donations.length}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Донатов на {totalDonated} ₽
            </div>
          </div>
        </section>

        {/* Основная область */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Переключение разделов */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setActiveTab("courses")}
                className={`px-5 py-3 rounded-xl font-bold text-sm border transition ${
                  activeTab === "courses"
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 border-transparent"
                    : "glass-panel border-cyan-400/20 text-slate-300"
                }`}
              >
                📚 Моё обучение
              </button>

              <button
                onClick={() => setActiveTab("marathons")}
                className={`px-5 py-3 rounded-xl font-bold text-sm border transition ${
                  activeTab === "marathons"
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 border-transparent"
                    : "glass-panel border-cyan-400/20 text-slate-300"
                }`}
              >
                ⚡ Марафоны
              </button>

              <button
                onClick={() => setActiveTab("donations")}
                className={`px-5 py-3 rounded-xl font-bold text-sm border transition ${
                  activeTab === "donations"
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 border-transparent"
                    : "glass-panel border-cyan-400/20 text-slate-300"
                }`}
              >
                ♥ Донаты
              </button>
            </div>

            {/* Курсы */}
            {activeTab === "courses" && (
              <section className="glass-panel rounded-2xl p-5 md:p-6 space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold neon-text mb-2">
                    Мои курсы
                  </h2>
                  <p className="text-sm text-slate-400">
                    Выбирай направление и продолжай обучение.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {coursesCatalog.map((course) => {
                    const started = getCourseStarted(course.id);

                    return (
                      <article
                        key={course.id}
                        className="rounded-2xl border border-cyan-400/15 bg-slate-900/50 p-5 flex flex-col"
                      >
                        <div className="text-xs text-cyan-300 mb-3">
                          {course.category}
                        </div>

                        <h3 className="font-extrabold text-lg mb-2">
                          {course.title}
                        </h3>

                        <div className="text-xs text-slate-400 mb-3">
                          {course.teacher}
                        </div>

                        <p className="text-sm text-slate-400 mb-5 flex-1">
                          {course.description}
                        </p>

                        {course.available ? (
                          <Link
                            href={course.href}
                            className="block text-center px-4 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-cyan-500 hover:opacity-90 transition"
                          >
                            {started ? "Продолжить обучение →" : "Начать курс →"}
                          </Link>
                        ) : (
                          <div className="text-center px-4 py-3 rounded-xl border border-slate-700 text-slate-500 text-sm">
                            Скоро
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>

                <Link
                  href="/learn"
                  className="block text-center p-4 rounded-xl border border-cyan-400/30 bg-cyan-400/5 text-cyan-300 font-bold hover:bg-cyan-400/10 transition"
                >
                  Смотреть все тренажёры и учебные модули →
                </Link>

                {progress.length > 0 && (
                  <div className="pt-4 border-t border-slate-800">
                    <h3 className="font-bold text-lg mb-3">
                      Последние записи обучения
                    </h3>

                    <div className="space-y-2">
                      {progress.slice(0, 8).map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between items-center gap-3 p-3 rounded-xl border border-cyan-400/10 bg-slate-900/40 text-sm"
                        >
                          <span className="text-slate-300">
                            Урок {item.lesson_id}
                          </span>
                          <span className="font-bold text-green-400 whitespace-nowrap">
                            +{Number(item.score || 0)} IQ
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {progress.length === 0 && (
                  <div className="text-center py-5 text-slate-400 text-sm">
                    Здесь появится история твоего обучения.
                    Выбери первый курс и начни заниматься!
                  </div>
                )}
              </section>
            )}

            {/* Марафоны */}
            {activeTab === "marathons" && (
              <section className="glass-panel rounded-2xl p-5 md:p-6 space-y-4">
                <div>
                  <h2 className="text-2xl font-extrabold neon-text mb-2">
                    Марафоны и практика
                  </h2>
                  <p className="text-sm text-slate-400">
                    Дополнительные задания, интенсивы и совместное обучение.
                  </p>
                </div>

                <div className="rounded-2xl border border-cyan-400/20 bg-slate-900/50 p-5">
                  <h3 className="font-bold text-lg mb-2">
                    Математические тренажёры
                  </h3>
                  <p className="text-sm text-slate-400 mb-4">
                    Дроби, натуральные числа и интерактивные упражнения.
                  </p>
                  <Link
                    href="/learn"
                    className="inline-block px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-cyan-500"
                  >
                    Выбрать тренажёр →
                  </Link>
                </div>

                <div className="rounded-2xl border border-cyan-400/20 bg-slate-900/50 p-5">
                  <h3 className="font-bold text-lg mb-2">
                    Марафон «Семь дней математики»
                  </h3>
                  <p className="text-sm text-slate-400 mb-4">
                    Семь дней практики и подготовки по математике.
                  </p>
                  <Link
                    href="/marathons/math-7"
                    className="inline-block px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-cyan-500"
                  >
                    Открыть марафон →
                  </Link>
                </div>

                <div className="rounded-2xl border border-cyan-400/20 bg-slate-900/50 p-5">
                  <h3 className="font-bold text-lg mb-2">
                    HTML: от тега до страницы
                  </h3>
                  <p className="text-sm text-slate-400 mb-4">
                    Практика с ИИ-учителем Евгением Анатольевичем.
                  </p>
                  <Link
                    href="/lessons/1"
                    className="inline-block px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-cyan-500"
                  >
                    Начать →
                  </Link>
                </div>

                <div className="rounded-2xl border border-cyan-400/20 bg-slate-900/50 p-5">
                  <h3 className="font-bold text-lg mb-2">
                    ИИ-агенты за четыре дня
                  </h3>
                  <p className="text-sm text-slate-400 mb-4">
                    Собери системный промпт интеллектуального агента.
                  </p>
                  <Link
                    href="/lessons/3"
                    className="inline-block px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-cyan-500"
                  >
                    Начать →
                  </Link>
                </div>

                <div className="rounded-2xl border border-purple-400/20 bg-slate-900/50 p-5">
                  <h3 className="font-bold text-lg mb-2">
                    Живая конференция
                  </h3>
                  <p className="text-sm text-slate-400 mb-4">
                    Общение участников, программа встречи и ИИ-помощники.
                  </p>
                  <Link
                    href="/conference"
                    className="inline-block px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-cyan-500"
                  >
                    Войти →
                  </Link>
                </div>
              </section>
            )}

            {/* Донаты */}
            {activeTab === "donations" && (
              <section className="glass-panel rounded-2xl p-5 md:p-6">
                <h2 className="text-2xl font-extrabold neon-text mb-4">
                  История поддержки проекта
                </h2>

                {donations.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    Пока здесь нет записей. Спасибо, что поддерживаешь развитие IQ Academy!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {donations.map((donation) => (
                      <div
                        key={donation.id}
                        className="p-4 rounded-xl border border-cyan-400/15 bg-slate-900/40 flex justify-between gap-4"
                      >
                        <div>
                          <div className="font-bold text-cyan-300">
                            {donation.amount} ₽
                          </div>
                          <div className="text-xs text-slate-400 mt-1">
                            {donation.message}
                          </div>
                        </div>

                        <div className="text-xs text-slate-500 whitespace-nowrap">
                          {donation.date}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Правая колонка */}
          <aside className="lg:col-span-4">
            <div className="glass-panel rounded-2xl p-5 md:p-6 lg:sticky lg:top-4 space-y-5">
              <div>
                <div className="text-xs uppercase tracking-widest text-cyan-300 mb-2">
                  ПОДДЕРЖКА
                </div>

                <h2 className="text-2xl font-extrabold mb-2">
                  Развиваем IQ Academy вместе
                </h2>

                <p className="text-sm text-slate-400">
                  Поддержка помогает оплачивать серверы, ИИ-модели
                  и создавать новые образовательные материалы.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[100, 300, 500, 1000].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => {
                      setSelectedAmount(amount);
                      setCustomAmount("");
                    }}
                    className={`px-4 py-2 rounded-xl text-sm font-bold border transition ${
                      !customAmount && selectedAmount === amount
                        ? "border-cyan-400 bg-cyan-400/15 text-cyan-300"
                        : "border-slate-700 bg-slate-900/40 text-slate-300 hover:border-cyan-400/50"
                    }`}
                  >
                    {amount} ₽
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-2">
                  Своя сумма, ₽
                </label>

                <input
                  type="number"
                  min={1}
                  value={customAmount}
                  onChange={(event) =>
                    setCustomAmount(event.target.value)
                  }
                  placeholder="Например, 250"
                  className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-2">
                  Сообщение
                </label>

                <textarea
                  rows={3}
                  value={donationMessage}
                  onChange={(event) =>
                    setDonationMessage(event.target.value)
                  }
                  placeholder="Слова поддержки проекту..."
                  className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <button
                onClick={handleDonate}
                className="w-full py-3 rounded-xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-400 hover:opacity-95 transition shadow-lg shadow-cyan-500/20"
              >
                ♥ Поддержать проект
              </button>

              {donationThanks && (
                <div className="p-3 rounded-xl bg-green-500/10 border border-green-400/30 text-green-300 text-sm text-center">
                  {donationThanks}
                </div>
              )}

              <div className="pt-4 border-t border-slate-800 flex justify-between text-sm">
                <span className="text-slate-400">
                  Всего поддержано:
                </span>
                <span className="font-bold text-cyan-300">
                  {totalDonated} ₽
                </span>
              </div>
            </div>
          </aside>
        </div>

        <footer className="text-center text-xs text-slate-500 py-8">
          IQ Academy · Пространство знаний и развития
        </footer>
      </main>
    </div>
  );
}
