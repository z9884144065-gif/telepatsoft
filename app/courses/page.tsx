"use client";
import { useState } from "react";
import Link from "next/link";

function CourseArt({ id }: { id: string }) {
  const [failed, setFailed] = useState(false);

  const map: Record<string, string> = {
    programming: "/courses/programming.jpg",
    "ai-agents": "/courses/ai-agents.jpg",
    math: "/courses/math.jpg",
    physics: "/courses/physics.jpg",
  };

  if (!failed && map[id]) {
    return (
      <img
        src={map[id]}
        alt={id}
        onError={() => setFailed(true)}
        className="w-full h-44 object-cover"
      />
    );
  }

  return (
    <div className="w-full h-44 flex items-center justify-center bg-slate-900 text-4xl">
      {id === "programming" && "👨‍💻"}
      {id === "ai-agents" && "🤖"}
      {id === "math" && "📐"}
      {id === "physics" && "🍎"}
    </div>
  );
}

const subjects = [
  {
    id: "programming",
    title: "Программирование",
    teacher: "Евгений Анатольевич",
    description:
      "Изучи HTML, CSS, JavaScript и Python. Научись писать чистый код, понимать алгоритмы и создавать собственные сайты с нуля.",
    available: true,
    href: "/lessons/1",
  },
  {
    id: "ai-agents",
    title: "ИИ-агенты с нуля",
    teacher: "Синтакс",
    description:
      "Бесплатный вводный курс: роль, цель, инструменты, память и ограничения агента. Научись писать системные промпты, которые превращают чат-бота в настоящего агента.",
    available: true,
    href: "/lessons/3",
  },
  {
    id: "math",
    title: "Математика",
    teacher: "Людмила Алексеевна",
    description:
      "Первый видеоурок — что такое дроби, числитель и знаменатель. Наглядные схемы и разбор сравнения дробей.",
    available: true,
    href: "/lessons/7",
  },
  {
    id: "physics",
    title: "Физика",
    teacher: "Эйнштейн",
    description:
      "Законы Ньютона, гравитация и энергия. Узнай, как устроен наш мир на самом деле.",
    available: false,
    href: "/courses",
  },
];

export default function Courses() {
  return (
    <div className="min-h-screen text-slate-100">
      <nav className="glass-panel m-3 p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-2xl font-extrabold tracking-tight">
            <span className="neon-text">IQ</span>Academ
          </Link>
          <div className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-300">
            <Link href="/" className="hover:text-cyan-300 transition">Главная</Link>
            <Link href="/courses" className="text-cyan-300">Курсы</Link>
            <Link href="/teachers" className="hover:text-cyan-300 transition">Преподаватели</Link>
            <Link href="/dashboard" className="hover:text-cyan-300 transition">Кабинет</Link>
            <Link href="/conference" className="hover:text-cyan-300 transition">Конференция</Link>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition"
        >
          В личный кабинет
        </Link>
      </nav>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        <div className="text-center mb-12">
          <div className="inline-block px-4 py-1.5 rounded-full text-xs border border-cyan-400/40 text-cyan-300 mb-4">
            НЕЙРО-АКАДЕМИЯ
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            Выбери <span className="neon-text">свой путь</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Твои личные ИИ-преподаватели ждут тебя. Выбери предмет, который хочешь освоить.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div
              key={subject.id}
              className="glass-panel overflow-hidden flex flex-col hover:shadow-[0_0_35px_rgba(0,240,255,0.25)] transition"
            >
              <div className="border-b border-cyan-400/15">
                <CourseArt id={subject.id} />
              </div>

              <div className="p-5 pb-3">
                <h3 className="text-lg font-bold text-slate-100">{subject.title}</h3>
                <p className="text-sm text-slate-400">ИИ-тьютор: {subject.teacher}</p>
              </div>

              <div className="px-5 pb-6 flex-1 flex flex-col justify-between">
                <p className="text-slate-300 mb-5 text-sm leading-relaxed">
                  {subject.description}
                </p>

                {subject.available ? (
                  <Link
                    href={subject.href}
                    className="block text-center w-full py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition"
                  >
                    Начать обучение
                  </Link>
                ) : (
                  <button
                    disabled
                    className="w-full py-3 rounded-xl font-bold border border-slate-700 text-slate-500 cursor-not-allowed"
                  >
                    Скоро откроется
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
