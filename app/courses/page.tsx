import Link from "next/link";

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

      <main className="max-w-4xl mx-auto p-8 mt-10">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Каталог курсов</h1>
        
        <div className="grid gap-6">
          {/* Урок 1 */}
          <Link href="/lessons/1" className="block bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Урок 1: HTML с нуля</h2>
                <p className="text-slate-500 mb-4">Твой первый заголовок (+0.5 IQ)</p>
              </div>
              <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">Начать</span>
            </div>
          </Link>

          {/* Урок 2 */}
          <Link href="/lessons/2" className="block bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Урок 2: Заголовки и текст</h2>
                <p className="text-slate-500 mb-4">Структура страницы (+1.0 IQ)</p>
              </div>
              <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">Начать</span>
            </div>
          </Link>

          {/* Урок 3 */}
          <Link href="/lessons/3" className="block bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Урок 3: Кнопки и стили</h2>
                <p className="text-slate-500 mb-4">Добавляем интерактив (+1.5 IQ)</p>
              </div>
              <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">Начать</span>
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
