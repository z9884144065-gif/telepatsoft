"use client";
import { useMemo, useState } from "react";
import Link from "next/link";

type Topic = {
  slug: string;
  title: string;
  subject: string;
  grade: string;
  description: string;
  href: string;
  available: boolean;
};

const topics: Topic[] = [
  {
    slug: "fractions",
    title: "Доли. Обыкновенные дроби",
    subject: "Математика",
    grade: "5 класс",
    description:
      "Что такое доля, числитель и знаменатель, сравнение дробей. Интерактивные задания с закрашиванием долей.",
    href: "/trainer/math",
    available: true,
  },
  {
    slug: "fractions-compare",
    title: "Сравнение дробей",
    subject: "Математика",
    grade: "5 класс",
    description:
      "Учимся сравнивать дроби с одинаковыми и разными знаменателями.",
    href: "/trainer/math",
    available: false,
  },
  {
    slug: "fractions-add",
    title: "Сложение дробей",
    subject: "Математика",
    grade: "5 класс",
    description: "Сложение дробей с одинаковыми знаменателями.",
    href: "/trainer/math",
    available: false,
  },
  {
    slug: "html-basics",
    title: "HTML с нуля",
    subject: "Программирование",
    grade: "5–9 класс",
    description: "Первые теги, заголовки и параграфы. Живой результат в редакторе.",
    href: "/lessons/1",
    available: true,
  },
];

export default function LearnPage() {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("Все");

  const subjects = ["Все", "Математика", "Программирование"];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topics.filter((t) => {
      const matchSubject = subject === "Все" || t.subject === subject;
      const matchQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q);
      return matchSubject && matchQuery;
    });
  }, [query, subject]);

  return (
    <div className="min-h-screen text-slate-100">
      <nav className="glass-panel m-3 p-4 flex flex-wrap justify-between items-center gap-4">
        <Link href="/" className="text-2xl font-extrabold tracking-tight">
          <span className="neon-text">IQ</span>Academ
        </Link>
        <div className="flex items-center gap-5 text-sm text-slate-300">
          <Link href="/courses" className="hover:text-cyan-300 transition">Курсы</Link>
          <Link href="/dashboard" className="hover:text-cyan-300 transition">Кабинет</Link>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <div className="text-center mb-10">
          <div className="inline-block px-4 py-1.5 rounded-full text-xs border border-cyan-400/40 text-cyan-300 mb-4">
            ТРЕНАЖЁРЫ
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3">
            Учись <span className="neon-text">в игровой форме</span>
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Интерактивные задания от простого к сложному: пойми тему, закрепи на практике и подготовься к контрольным.
          </p>
        </div>

        <div className="glass-panel p-4 mb-8 flex flex-col md:flex-row gap-4 items-stretch md:items-center">
          <div className="flex-1 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти тренажёр: дроби, HTML, сравнение…"
              className="w-full bg-slate-900/70 border border-slate-700 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {subjects.map((s) => (
              <button
                key={s}
                onClick={() => setSubject(s)}
                className={`px-4 py-2 rounded-xl text-sm font-bold border transition ${
                  subject === s
                    ? "border-cyan-400 bg-cyan-400/15 text-cyan-300"
                    : "border-slate-700 text-slate-300 hover:border-cyan-400/50"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-panel p-8 text-center text-slate-400">
            Ничего не найдено. Попробуй другой запрос.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((t) => (
              <div key={t.slug} className="glass-panel p-6 flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs px-2 py-0.5 rounded-full border border-cyan-400/40 text-cyan-300">
                    {t.subject}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full border border-slate-700 text-slate-400">
                    {t.grade}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-100 mb-2">{t.title}</h2>
                <p className="text-sm text-slate-400 mb-5 flex-1">{t.description}</p>
                {t.available ? (
                  <Link
                    href={t.href}
                    className="block text-center w-full py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition"
                  >
                    Начать
                  </Link>
                ) : (
                  <button
                    disabled
                    className="w-full py-3 rounded-xl font-bold border border-slate-700 text-slate-500 cursor-not-allowed"
                  >
                    Скоро
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
