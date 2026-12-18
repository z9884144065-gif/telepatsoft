"use client";
import { useState } from "react";
import Link from "next/link";

type Teacher = {
  id: string;
  name: string;
  role: string;
  subject: string;
  subjectColor: string;
  avatarSrc?: string;
  initials: string;
  experience: string;
  bio: string;
  skills: string[];
  courses: { title: string; href: string }[];
  quote: string;
};

const teachers: Teacher[] = [
  {
    id: "lyudmila",
    name: "Людмила Алексеевна",
    role: "ИИ-преподаватель математики",
    subject: "Математика",
    subjectColor: "border-purple-400/50 text-purple-300",
    avatarSrc: "/teachers/lyudmila.jpg",
    initials: "ЛА",
    experience: "15+ лет преподавания · автор курсов по алгебре и геометрии",
    bio: "Объясняет математику простым языком: от базовой арифметики до уверенного решения задач. Помогает разобраться, где математика пригодится в жизни и программировании, а также готовит к контрольным и экзаменам.",
    skills: ["Арифметика", "Дроби и проценты", "Алгебра", "Геометрия", "Текстовые задачи", "Подготовка к экзаменам"],
    courses: [
      { title: "Марафон «Семь дней математики»", href: "/marathons/math-7" },
      { title: "Каталог курсов", href: "/courses" },
    ],
    quote: "Математика — это не про страх ошибки, а про путь к решению. Я рядом на каждом шаге.",
  },
  {
    id: "evgeny",
    name: "Евгений Анатольевич",
    role: "ИИ-преподаватель программирования",
    subject: "Программирование",
    subjectColor: "border-cyan-400/50 text-cyan-300",
    avatarSrc: "/teachers/evgeny.jpg",
    initials: "ЕА",
    experience: "10+ лет в разработке · Python, JavaScript, веб и ИИ-проекты",
    bio: "Ведёт от первой строки кода до собственного проекта: HTML/CSS/JS, Python, ИИ-агенты. Показывает живой результат в редакторе, объясняет ошибки и помогает собрать портфолио.",
    skills: ["HTML / CSS / JS", "Python", "Алгоритмы", "ИИ-агенты", "Работа с API", "Git и проекты"],
    courses: [
      { title: "Программирование: первый заголовок", href: "/lessons/1" },
      { title: "ИИ-агенты с нуля", href: "/lessons/3" },
    ],
    quote: "Код — это инструмент. Важно не просто написать, а понять, зачем.",
  },
];

function TeacherAvatar({ teacher }: { teacher: Teacher }) {
  const [failed, setFailed] = useState(false);

  if (teacher.avatarSrc && !failed) {
    return (
      <img
        src={teacher.avatarSrc}
        alt={teacher.name}
        onError={() => setFailed(true)}
        className="w-full h-56 object-cover rounded-t-2xl"
      />
    );
  }

  // Красивый неоновый аватар с инициалами
  return (
    <div
      className="w-full h-56 rounded-t-2xl flex items-center justify-center"
      style={{
        background:
          "radial-gradient(circle at 30% 30%, rgba(0,240,255,0.25), transparent 55%), radial-gradient(circle at 70% 70%, rgba(168,85,247,0.25), transparent 55%), #050914",
      }}
    >
      <div className="w-28 h-28 rounded-full border-2 border-cyan-400/60 flex items-center justify-center text-4xl font-extrabold neon-text shadow-[0_0_25px_rgba(0,240,255,0.35)]">
        {teacher.initials}
      </div>
    </div>
  );
}

export default function TeachersPage() {
  return (
    <div className="min-h-screen text-slate-100">
      {/* Навигация */}
      <nav className="glass-panel m-3 p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-2xl font-extrabold tracking-tight">
            <span className="neon-text">IQ</span>Academ
          </Link>
          <div className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-300">
            <Link href="/" className="hover:text-cyan-300 transition">Главная</Link>
            <Link href="/courses" className="hover:text-cyan-300 transition">Курсы</Link>
            <Link href="/teachers" className="text-cyan-300">Преподаватели</Link>
            <Link href="/conference" className="hover:text-cyan-300 transition">Конференция</Link>
            <Link href="/dashboard" className="hover:text-cyan-300 transition">Кабинет</Link>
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
            НАШИ ПРЕПОДАВАТЕЛИ
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            Учись у <span className="neon-text">лучших</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Каждый преподаватель — практик, который объясняет сложное простым языком
            и ведёт тебя от первой темы до уверенного результата.
          </p>
        </div>

        {/* Карточки преподавателей */}
        <div className="grid md:grid-cols-2 gap-8">
          {teachers.map((t) => (
            <div
              key={t.id}
              className="glass-panel overflow-hidden flex flex-col hover:shadow-[0_0_35px_rgba(0,240,255,0.25)] transition"
            >
              <TeacherAvatar teacher={t} />

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-extrabold text-slate-100">{t.name}</h2>
                  <span className={`text-xs px-2.5 py-1 rounded-full border ${t.subjectColor}`}>
                    {t.subject}
                  </span>
                </div>
                <p className="text-sm text-cyan-300 mb-1">{t.role}</p>
                <p className="text-xs text-slate-400 mb-4">{t.experience}</p>

                <p className="text-sm text-slate-300 leading-relaxed mb-4">{t.bio}</p>

                <div className="mb-5">
                  <div className="text-xs uppercase tracking-widest text-cyan-300/80 mb-2">
                    Навыки и темы
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {t.skills.map((s) => (
                      <span
                        key={s}
                        className="text-xs px-2.5 py-1 rounded-full border border-slate-700 bg-slate-900/60 text-slate-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mb-5">
                  <div className="text-xs uppercase tracking-widest text-cyan-300/80 mb-2">
                    Ведёт курсы
                  </div>
                  <div className="space-y-2">
                    {t.courses.map((c) => (
                      <Link
                        key={c.href}
                        href={c.href}
                        className="block text-sm text-slate-200 hover:text-cyan-300 transition underline-offset-4 hover:underline"
                      >
                        → {c.title}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-auto p-4 rounded-xl border border-cyan-400/20 bg-slate-900/40 italic text-sm text-slate-300">
                  «{t.quote}»
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Блок записи */}
        <div className="glass-panel mt-12 p-8 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold neon-text mb-3">
            Хочешь заниматься с преподавателем?
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto mb-6">
            Запишись на индивидуальное или групповое занятие. Видеосвязь, разбор задач и живые ответы на вопросы.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition"
            >
              Записаться в кабинете
            </Link>
            <Link
              href="/conference"
              className="px-6 py-3 rounded-xl font-bold border border-cyan-400/40 text-cyan-300 hover:bg-cyan-400/10 transition"
            >
              Зайти в конференцию
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
