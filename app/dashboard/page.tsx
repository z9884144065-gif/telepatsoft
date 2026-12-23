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

const coursesCatalog = [
  {
    id: "ai-agents",
    title: "ИИ-агенты с нуля: системный промпт",
    teacher: "Синтакс",
    role: "ИИ-учитель по ИИ-агентам",
    description:
      "Бесплатный вводный курс из 4 уроков: роль, цель, инструменты, память и ограничения агента.",
    available: true,
    href: "/lessons/3",
  },
  {
    id: "1",
    title: "HTML с нуля: первый заголовок",
    teacher: "Евгений Анатольевич",
    role: "ИИ-учитель программирования",
    description:
      "Создай свой первый HTML-тег h1 и увидь результат в живом превью.",
    available: true,
    href: "/lessons/1",
  },
  {
    id: "math",
    title: "Математика: дроби с Людмилой Алексеевной",
    teacher: "Людмила Алексеевна",
    role: "ИИ-учитель математики",
    description:
      "Первый видеоурок — что такое дроби, числитель и знаменатель. Наглядные схемы и разбор сравнения дробей.",
    available: true,
    href: "/lessons/7",
  },
  {
    id: "physics",
    title: "Физика: законы природы вокруг нас",
    teacher: "Эйнштейн",
    role: "ИИ-учитель физики",
    description:
      "Механика, энергия, электричество и опыты с живыми объяснениями.",
    available: false,
    href: "/courses",
  },
];

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"courses" | "marathons" | "donations">("courses");
  const [progress, setProgress] = useState<any[]>([]);
  const [totalIq, setTotalIq] = useState(0);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [selectedAmount, setSelectedAmount] = useState<number>(300);
  const [customAmount, setCustomAmount] = useState("");
  const [donationMessage, setDonationMessage] = useState("");
  const [donationThanks, setDonationThanks] = useState("");

  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }
      const currentUser = session.user;
      setUser(currentUser);

      const { data: progressData } = await supabase
        .from("user_progress")
        .select("*")
        .order("updated_at", { ascending: false });

      if (progressData) {
        setProgress(progressData);
        const iq = progressData.reduce((sum, item) => sum + Number(item.score || 0), 0);
        setTotalIq(iq);
      }

      try {
        const saved = localStorage.getItem(`iqacadem_donations_${currentUser.id}`);
        if (saved) setDonations(JSON.parse(saved));
      } catch {}

      setLoading(false);
    };
    init();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const handleDonate = async () => {
    const amount = customAmount ? Number(customAmount) : selectedAmount;
    if (!amount || amount <= 0) return;

    const newDonation: Donation = {
      id: Date.now().toString(),
      amount,
      message: donationMessage.trim() || "Поддержка проекта IQAcadem",
      date: new Date().toLocaleString("ru-RU"),
    };

    const updated = [newDonation, ...donations];
    setDonations(updated);

    if (user) {
      try {
        localStorage.setItem(`iqacadem_donations_${user.id}`, JSON.stringify(updated));
      } catch {}
    }

    if (user) {
      try {
        await supabase.from("donations").insert({
          user_id: user.id,
          amount,
          message: newDonation.message,
        });
      } catch {}
    }

    setCustomAmount("");
    setDonationMessage("");
    setDonationThanks(`Спасибо! Донат на ${amount} ₽ учтён.`);
    setTimeout(() => setDonationThanks(""), 4000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl neon-text">
        Загрузка кабинета...
      </div>
    );
  }

  const totalDonated = donations.reduce((sum, d) => sum + d.amount, 0);
  const completedLessonIds = progress.map((p) => String(p.lesson_id));

  return (
    <div className="min-h-screen bg-transparent text-slate-100">
      <nav className="glass-panel m-3 p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-2xl font-extrabold tracking-tight">
            <span className="neon-text">IQ</span>Academ
          </Link>
          <div className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-300">
            <Link href="/" className="hover:text-cyan-300 transition">Главная</Link>
            <Link href="/courses" className="hover:text-cyan-300 transition">Курсы</Link>
            <Link href="/dashboard" className="text-cyan-300">Кабинет</Link>
            <Link href="/trainer/math" className="hover:text-cyan-300 transition">Тренажёр</Link>
            <Link href="/conference" className="hover:text-cyan-300 transition">Конференция</Link>
            <Link href="/admin" className="hover:text-cyan-300 transition">Админка</Link>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-block px-3 py-1 rounded-full text-xs border border-cyan-400/40 bg-cyan-400/10 text-cyan-300">
            РОЛЬ: УЧЕНИК
          </span>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition shadow-lg shadow-cyan-500/20"
          >
            Выйти
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-2">
            Кабинет <span className="neon-text">ученика</span>
          </h1>
          <p className="text-slate-400 max-w-2xl">
            Здесь хранятся ваши курсы, прогресс IQ, тренажёры, марафоны и история поддержки проекта.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="glass-panel p-6">
              <div className="text-xs uppercase tracking-widest text-cyan-300/80 mb-2">
                Кабинет ученика
              </div>
              <div className="text-3xl font-extrabold mb-1">
                {user?.user_metadata?.full_name || "Студент"}
              </div>
              <p className="text-sm text-slate-400 mb-4">
                {user?.email} · Роль: <span className="text-cyan-300">ученик</span>
              </p>

              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full text-xs border border-cyan-400/30 bg-slate-900/60">
                  {progress.length} УРОКОВ
                </span>
                <span className="px-3 py-1 rounded-full text-xs border border-cyan-400/30 bg-slate-900/60 text-cyan-300">
                  {totalIq} IQ
                </span>
                <span className="px-3 py-1 rounded-full text-xs border border-purple-400/30 bg-slate-900/60">
                  {donations.length} ДОНАТОВ
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setActiveTab("courses")}
                className={`px-5 py-2.5 rounded-xl font-bold text-sm transition border ${
                  activeTab === "courses"
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 border-transparent shadow-lg shadow-cyan-500/25"
                    : "glass-panel border-cyan-400/20 text-slate-300 hover:text-cyan-300"
                }`}
              >
                📖 Мои курсы
              </button>
              <button
                onClick={() => setActiveTab("marathons")}
                className={`px-5 py-2.5 rounded-xl font-bold text-sm transition border ${
                  activeTab === "marathons"
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 border-transparent shadow-lg shadow-cyan-500/25"
                    : "glass-panel border-cyan-400/20 text-slate-300 hover:text-cyan-300"
                }`}
              >
                ⚡ Марафоны и тренажёры
              </button>
              <button
                onClick={() => setActiveTab("donations")}
                className={`px-5 py-2.5 rounded-xl font-bold text-sm transition border ${
                  activeTab === "donations"
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 border-transparent shadow-lg shadow-cyan-500/25"
                    : "glass-panel border-cyan-400/20 text-slate-300 hover:text-cyan-300"
                }`}
              >
                ♥ История донатов
              </button>
            </div>

            {activeTab === "courses" && (
              <div className="glass-panel p-6 space-y-6">
                {progress.length === 0 && (
                  <p className="text-slate-400 text-sm">
                    Пока вы не выполнили ни одного урока. Выберите курс ниже и начните обучение.
                  </p>
                )}

                <div>
                  <h2 className="text-xl font-bold mb-4 neon-text">Доступные курсы</h2>
                  <div className="space-y-3">
                    {coursesCatalog.map((course) => {
                      const isStarted =
                        (course.id === "1" &&
                          (completedLessonIds.includes("1") || completedLessonIds.includes("2"))) ||
                        (course.id === "ai-agents" &&
                          (completedLessonIds.includes("3") ||
                            completedLessonIds.includes("4") ||
                            completedLessonIds.includes("5") ||
                            completedLessonIds.includes("6"))) ||
                        (course.id === "math" &&
                          (completedLessonIds.includes("7") ||
                            completedLessonIds.includes("8") ||
                            completedLessonIds.includes("9")));

                      return (
                        <div
                          key={course.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-cyan-400/15 bg-slate-900/40"
                        >
                          <div>
                            <div className="font-bold text-base text-slate-100">
                              {course.title}
                            </div>
                            <div className="text-xs text-slate-400 mt-1">
                              {course.teacher} · {course.role}
                            </div>
                            <p className="text-xs text-slate-400 mt-2 max-w-xl">
                              {course.description}
                            </p>
                          </div>

                          {course.available ? (
                            <Link
                              href={course.href}
                              className="shrink-0 text-center px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition"
                            >
                              {isStarted ? "Продолжить" : "Начать"}
                            </Link>
                          ) : (
                            <span className="shrink-0 text-center px-4 py-2 rounded-xl text-xs font-bold border border-slate-700 text-slate-400">
                              Скоро
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Быстрый вход в тренажёр */}
                <div>
                  <h2 className="text-lg font-bold mb-3 text-cyan-300">Быстрая практика</h2>
                  <div className="p-4 rounded-xl border border-cyan-400/20 bg-slate-900/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <div className="font-bold text-slate-100">Тренажёр: Дроби</div>
                      <div className="text-xs text-slate-400 mt-1">
                        5 вопросов на понимание числителя, знаменателя и сравнения дробей.
                      </div>
                    </div>
                    <Link
                      href="/trainer/math"
                      className="shrink-0 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition"
                    >
                      Пройти тренажёр
                    </Link>
                  </div>
                </div>

                {progress.length > 0 && (
                  <div>
                    <h2 className="text-lg font-bold mb-3 text-cyan-300">Ваш прогресс</h2>
                    <div className="space-y-2">
                      {progress.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between items-center p-3 rounded-lg border border-cyan-400/15 bg-slate-900/50 text-sm"
                        >
                          <span>Урок {item.lesson_id}: пройден</span>
                          <span className="font-bold text-green-400">+{item.score} IQ</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "marathons" && (
              <div className="glass-panel p-6 space-y-4">
                <h2 className="text-xl font-bold neon-text">Марафоны и тренажёры</h2>
                <p className="text-sm text-slate-400">
                  Короткие челленджи, практика и живые конференции. Выполняйте задания и получайте дополнительные IQ.
                </p>

                {/* Тренажёр (шаг 3) */}
                <div className="p-4 rounded-xl border border-cyan-400/20 bg-slate-900/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="font-bold">Тренажёр: Дроби</div>
                    <div className="text-xs text-slate-400 mt-1">
                      5 вопросов на понимание числителя, знаменателя и сравнения дробей.
                    </div>
                  </div>
                  <Link
                    href="/trainer/math"
                    className="shrink-0 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500"
                  >
                    Пройти
                  </Link>
                </div>

                <div className="p-4 rounded-xl border border-cyan-400/20 bg-slate-900/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="font-bold">Марафон «Семь дней математики»</div>
                    <div className="text-xs text-slate-400 mt-1">
                      7 дней по 60–90 минут + бесплатная подготовка из 3 задач.
                    </div>
                  </div>
                  <Link
                    href="/marathons/math-7"
                    className="shrink-0 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500"
                  >
                    Открыть
                  </Link>
                </div>

                <div className="p-4 rounded-xl border border-cyan-400/20 bg-slate-900/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="font-bold">7 дней HTML: от тега до страницы</div>
                    <div className="text-xs text-slate-400 mt-1">
                      Ежедневно по одному короткому заданию с ИИ-учителем Евгением Анатольевичем.
                    </div>
                  </div>
                  <Link
                    href="/lessons/1"
                    className="shrink-0 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500"
                  >
                    Начать
                  </Link>
                </div>

                <div className="p-4 rounded-xl border border-cyan-400/20 bg-slate-900/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="font-bold">4 дня ИИ-агентов: от роли до ограничений</div>
                    <div className="text-xs text-slate-400 mt-1">
                      Бесплатный вводный марафон: собираем системный промпт агента по шагам.
                    </div>
                  </div>
                  <Link
                    href="/lessons/3"
                    className="shrink-0 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500"
                  >
                    Начать
                  </Link>
                </div>

                <div className="p-4 rounded-xl border border-purple-400/20 bg-slate-900/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="font-bold">Живая конференция</div>
                    <div className="text-xs text-slate-400 mt-1">
                      Чат участников, программа встречи и ИИ-помощники в реальном времени.
                    </div>
                  </div>
                  <Link
                    href="/conference"
                    className="shrink-0 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500"
                  >
                    Войти
                  </Link>
                </div>
              </div>
            )}

            {activeTab === "donations" && (
              <div className="glass-panel p-6 space-y-4">
                <h2 className="text-xl font-bold neon-text">История донатов</h2>
                {donations.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    Вы пока не поддерживали проект. Это можно сделать в панели справа.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {donations.map((d) => (
                      <div
                        key={d.id}
                        className="p-4 rounded-xl border border-cyan-400/15 bg-slate-900/40 flex justify-between gap-4"
                      >
                        <div>
                          <div className="font-bold text-cyan-300">{d.amount} ₽</div>
                          <div className="text-xs text-slate-400 mt-1">{d.message}</div>
                        </div>
                        <div className="text-xs text-slate-500 whitespace-nowrap">{d.date}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="glass-panel p-6 sticky top-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-2xl font-bold">Поддержать</h2>
                <span className="px-2.5 py-1 rounded-full text-[11px] border border-cyan-400/40 text-cyan-300">
                  ПРИМЕР СУММ
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-5">
                Донаты помогают оплачивать серверы, ИИ-модели и разработку новых уроков.
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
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

              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">
                Своя сумма, ₽
              </label>
              <input
                type="number"
                min={1}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="например, 250"
                className="w-full mb-4 bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
              />

              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">
                Сообщение
              </label>
              <textarea
                rows={3}
                value={donationMessage}
                onChange={(e) => setDonationMessage(e.target.value)}
                placeholder="Слова поддержки проекту..."
                className="w-full mb-4 bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-400 resize-none"
              />

              <button
                onClick={handleDonate}
                className="w-full py-3 rounded-xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-400 hover:opacity-95 transition shadow-lg shadow-cyan-500/25"
              >
                ♥ Поддержать
              </button>

              {donationThanks && (
                <div className="mt-4 p-3 rounded-xl bg-green-500/10 border border-green-400/30 text-green-300 text-sm text-center">
                  {donationThanks}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-slate-800 text-xs text-slate-400 flex justify-between">
                <span>Всего поддержано:</span>
                <span className="font-bold text-cyan-300">{totalDonated} ₽</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
