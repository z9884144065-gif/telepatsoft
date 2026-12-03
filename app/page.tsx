import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <nav className="p-6 max-w-6xl mx-auto flex justify-between items-center">
        <div className="text-xl font-extrabold tracking-tight">
          Telepat<span className="text-indigo-600">Soft</span>
        </div>
        <div className="flex gap-6 items-center">
          <Link
            href="/courses"
            className="text-slate-600 hover:text-slate-900 font-medium"
          >
            Курсы
          </Link>
          <Link
            href="/login"
            className="bg-slate-900 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-indigo-600 transition"
          >
            Войти
          </Link>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="inline-block px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold mb-6">
          ✦ Первый курс — HTML/CSS/JS
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
          Учись программировать
          <br />
          через{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
            живой код
          </span>
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10">
          Пишите код слева, смотрите результат справа. ИИ-тьютор подсказывает, а
          не решает за вас.
        </p>

        <div className="flex gap-4 justify-center">
          <Link
            href="/register"
            className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
          >
            Начать бесплатно
          </Link>
          <Link
            href="/login"
            className="bg-white text-slate-900 border border-slate-200 px-8 py-4 rounded-xl font-bold text-lg hover:bg-slate-50 transition"
          >
            Войти в аккаунт
          </Link>
        </div>
      </main>
    </div>
  );
}
