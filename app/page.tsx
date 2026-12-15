"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "./lib/supabase";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);
      setLoading(false);
    };
    checkUser();
  }, []);

  return (
    <div className="min-h-screen text-slate-100">
      <nav className="glass-panel m-3 p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-2xl font-extrabold tracking-tight">
            <span className="neon-text">IQ</span>Academ
          </Link>
          <div className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-300">
            <Link href="/courses" className="hover:text-cyan-300 transition">Курсы</Link>
            <Link href="/conference" className="hover:text-cyan-300 transition">Конференция</Link>
            {user && (
              <Link href="/dashboard" className="hover:text-cyan-300 transition">Кабинет</Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!loading && (
            user ? (
              <Link
                href="/dashboard"
                className="px-5 py-2.5 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition shadow-lg shadow-cyan-500/20"
              >
                Личный кабинет
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-xl font-bold border border-cyan-400/40 text-cyan-300 hover:bg-cyan-400/10 transition"
              >
                Войти
              </Link>
            )
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <div className="inline-block px-4 py-1.5 rounded-full text-xs border border-cyan-400/40 text-cyan-300 mb-6">
            ✦ ПЕРВЫЙ КУРС — HTML / CSS / JS
          </div>

          <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6">
            Учись писать код <br className="hidden lg:block" />
            через <span className="neon-text">живой опыт</span>
          </h1>

          <p className="text-lg text-slate-400 mb-10 max-w-lg leading-relaxed">
            Пиши код слева, смотри результат справа. ИИ-тьютор подсказывает, а не решает за тебя.
            От первой строки до первого проекта.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href={user ? "/dashboard" : "/register"}
              className="px-8 py-4 rounded-xl font-bold text-lg text-center bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition shadow-xl shadow-cyan-500/20"
            >
              {user ? "Продолжить обучение" : "Начать бесплатно"}
            </Link>
            <Link
              href="/courses"
              className="px-8 py-4 rounded-xl font-bold text-lg text-center border border-cyan-400/30 text-cyan-300 hover:bg-cyan-400/10 transition"
            >
              Смотреть курсы
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-slate-400 font-medium">
            <div className="flex items-center gap-2">
              <span className="text-green-400">✓</span> Без установки программ
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-400">✓</span> Первый результат за 5 минут
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-400">✓</span> ИИ-учитель 24/7
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-r from-indigo-600/20 to-cyan-500/20 rounded-3xl blur-2xl opacity-60" />

          <div className="relative glass-panel overflow-hidden">
            <div className="bg-slate-900/80 px-4 py-3 flex items-center gap-2 border-b border-cyan-400/20">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="ml-4 text-xs font-mono text-slate-400">index.html</span>
            </div>

            <div className="p-6 font-mono text-sm leading-loose overflow-x-auto">
              <div className="text-slate-500 mb-2">&lt;!-- Твой первый код --&gt;</div>
              <div>
                <span className="text-blue-400">&lt;h1&gt;</span>
                <span className="text-white">Привет, мир!</span>
                <span className="text-blue-400">&lt;/h1&gt;</span>
              </div>
              <div>
                <span className="text-blue-400">&lt;p&gt;</span>
                <span className="text-white">Я учусь программировать.</span>
                <span className="text-blue-400">&lt;/p&gt;</span>
              </div>
              <div>
                <span className="text-blue-400">&lt;button</span>{" "}
                <span className="text-yellow-300">style</span>=
                <span className="text-green-300">{`"color: red"`}</span>
                <span className="text-blue-400">&gt;</span>
                <span className="text-white">Нажми меня</span>
                <span className="text-blue-400">&lt;/button&gt;</span>
              </div>
            </div>

            <div className="bg-white p-6 m-4 rounded-xl min-h-[150px]">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                Результат
              </div>
              <h1 className="text-2xl font-bold mb-2 text-black">Привет, мир!</h1>
              <p className="text-slate-600 mb-4">Я учусь программировать.</p>
              <button className="text-red-500 font-medium">Нажми меня</button>
            </div>
          </div>

          <div className="absolute -bottom-6 -left-6 glass-panel p-4 flex items-center gap-4">
            <div className="bg-cyan-400/10 p-3 rounded-xl">
              <span className="text-2xl">⚡</span>
            </div>
            <div>
              <div className="text-sm text-slate-400 font-medium">Твой прогресс</div>
              <div className="text-xl font-bold neon-text">+ 5.0 IQ</div>
            </div>
          </div>
        </div>
      </main>

      <section className="max-w-7xl mx-auto px-4 md:px-8 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="glass-panel p-6">
            <div className="text-3xl mb-3">🤖</div>
            <h3 className="text-lg font-bold mb-2">ИИ-учителя</h3>
            <p className="text-sm text-slate-400">
              Синтакс, Пифагор и Эйнштейн объясняют темы простым языком и отвечают на вопросы.
            </p>
          </div>
          <div className="glass-panel p-6">
            <div className="text-3xl mb-3">🎥</div>
            <h3 className="text-lg font-bold mb-2">Живые конференции</h3>
            <p className="text-sm text-slate-400">
              Марафоны и разборы задач с чатом участников и ИИ-помощниками.
            </p>
          </div>
          <div className="glass-panel p-6">
            <div className="text-3xl mb-3">⭐</div>
            <h3 className="text-lg font-bold mb-2">IQ и прогресс</h3>
            <p className="text-sm text-slate-400">
              Каждое задание сохраняется в твоём профиле. Следи за своим IQ и открывай новые уровни.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
