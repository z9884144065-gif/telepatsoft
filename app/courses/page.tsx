import Link from "next/link";

// Наши ИИ-персонажи и предметы
const subjects = [
  {
    id: "programming",
    title: "Программирование",
    teacher: "Синтакс",
    avatar: "👨‍💻",
    color: "bg-blue-100 text-blue-700",
    description: "Изучи HTML, CSS, JavaScript и Python. Научись писать чистый код, понимать алгоритмы и создавать собственные сайты с нуля.",
    lessonsCount: 3,
  },
  {
    id: "math",
    title: "Математика",
    teacher: "Пифагор",
    avatar: "📐",
    color: "bg-purple-100 text-purple-700",
    description: "От базовой арифметики до алгебры и геометрии. Разберемся, как математика помогает в жизни и программировании.",
    lessonsCount: 0, // Скоро
  },
  {
    id: "physics",
    title: "Физика",
    teacher: "Эйнштейн",
    avatar: "🍎",
    color: "bg-orange-100 text-orange-700",
    description: "Законы Ньютона, гравитация и энергия. Узнай, как устроен наш мир на самом деле.",
    lessonsCount: 0, // Скоро
  }
];

export default function Courses() {
  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl font-extrabold tracking-tight">
            Telepat<span className="text-indigo-600">Soft</span>
          </Link>
          <Link href="/dashboard" className="text-sm font-semibold text-slate-600 hover:text-indigo-600">
            В личный кабинет
          </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto p-8 mt-6">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Выбери свой путь</h1>
          <p className="text-slate-500 text-lg">Твои личные ИИ-преподаватели ждут тебя. Выбери предмет, который хочешь освоить.</p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div key={subject.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col hover:shadow-xl transition">
              
              {/* Шапка карточки с ИИ-преподавателем */}
              <div className="p-6 border-b border-slate-100 flex items-center gap-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl shadow-inner ${subject.color}`}>
                  {subject.avatar}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{subject.title}</h3>
                  <p className="text-sm text-slate-500">ИИ-тьютор: {subject.teacher}</p>
                </div>
              </div>

              {/* Описание */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <p className="text-slate-600 mb-6 text-sm leading-relaxed">
                  {subject.description}
                </p>

                {/* Кнопка */}
                {subject.lessonsCount > 0 ? (
                  <Link 
                    href={`/lessons/1`} 
                    className="block text-center w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition"
                  >
                    Начать обучение
                  </Link>
                ) : (
                  <button disabled className="w-full bg-slate-100 text-slate-400 py-3 rounded-xl font-bold cursor-not-allowed">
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
