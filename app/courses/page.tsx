import Link from "next/link";

const subjects = [
  {
    id: "programming",
    title: "Программирование",
    teacher: "Синтакс",
    avatar: "👨‍💻",
    color: "bg-blue-100 text-blue-700",
    description:
      "Изучи HTML, CSS, JavaScript и Python. Научись писать чистый код, понимать алгоритмы и создавать собственные сайты с нуля.",
    available: true,
    href: "/lessons/1",
  },
  {
    id: "ai-agents",
    title: "ИИ-агенты с нуля",
    teacher: "Синтакс",
    avatar: "🤖",
    color: "bg-cyan-100 text-cyan-700",
    description:
      "Бесплатный вводный курс: роль, цель, инструменты, память и ограничения агента. Научись писать системные промпты, которые превращают чат-бота в настоящего агента.",
    available: true,
    href: "/lessons/3",
  },
  {
    id: "math",
    title: "Математика",
    teacher: "Пифагор",
    avatar: "📐",
    color: "bg-purple-100 text-purple-700",
    description:
      "От базовой арифметики до алгебры и геометрии. Разберёмся, как математика помогает в жизни и программировании.",
    available: false,
    href: "/courses",
  },
  {
    id: "physics",
    title: "Физика",
    teacher: "Эйнштейн",
    avatar: "🍎",
    color: "bg-orange-100 text-orange-700",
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
              <div className="p-6 border-b border-cyan-400/15 flex items-center gap-4">
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl shadow-inner ${subject.color}`}
                >
                  {subject.avatar}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-100">{subject.title}</h3>
                  <p className="text-sm text-slate-400">ИИ-тьютор: {subject.teacher}</p>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <p className="text-slate-300 mb-6 text-sm leading-relaxed">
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

        <div className="glass-panel mt-10 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold neon-text">Идёт конференция</h3>
            <p className="text-sm text-slate-400 mt-1">
              Марафон «Семь дней математики» — чат участников, программа и ИИ-помощники.
            </p>
          </div>
          <Link
            href="/conference"
            className="shrink-0 px-5 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500"
          >
            Войти в конференцию
          </Link>
        </div>
      </main>
    </div>
  );
}
