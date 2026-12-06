"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "./lib/supabase";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Проверяем, вошел ли пользователь
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);
      setLoading(false);
    };
    checkUser();
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-indigo-100">
      
      {/* Навигация */}
      <nav className="p-6 max-w-7xl mx-auto flex justify-between items-center border-b border-slate-100">
        <div className="text-2xl font-extrabold tracking-tight">
          Telepat<span className="text-indigo-600">Soft</span>
        </div>
        <div className="flex gap-6 items-center">
          <Link href="/courses" className="text-slate-600 font-semibold hover:text-indigo-600 transition hidden sm:block">
            Курсы
          </Link>
          
          {/* Кнопка меняется в зависимости от того, вошел пользователь или нет */}
          {!loading && (
            user ? (
              <Link href="/dashboard" className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
                Личный кабинет
              </Link>
            ) : (
              <Link href="/login" className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition">
                Войти
              </Link>
            )
          )}
        </div>
      </nav>

      {/* Главный экран */}
      <main className="max-w-7xl mx-auto px-6 py-20 lg:py-32 grid lg:grid-cols-2 gap-16 items-center">
        
        {/* Левая часть: Текст и Кнопки */}
        <div>
          <div className="flex items-center gap-2 mb-6">
            <div className="flex text-yellow-400 text-lg">★★★★★</div>
            <span className="text-slate-600 font-medium text-sm">Первый курс — HTML/CSS/JS</span>
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
            Учись писать код <br className="hidden lg:block"/>
            через <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">живой опыт</span>
          </h1>
          
          <p className="text-lg text-slate-500 mb-10 max-w-lg leading-relaxed">
            Пишите код слева, смотрите результат справа. ИИ-тьютор подсказывает, а не решает за вас. От первой строки до первого проекта.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href={user ? "/dashboard" : "/register"} className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition shadow-xl shadow-indigo-200 text-center">
              {user ? "Продолжить обучение" : "Начать бесплатно"}
            </Link>
            <Link href="/courses" className="bg-white text-slate-900 border-2 border-slate-200 px-8 py-4 rounded-xl font-bold text-lg hover:border-slate-300 hover:bg-slate-50 transition text-center">
              Смотреть курсы
            </Link>
          </div>
          
          <div className="mt-8 flex items-center gap-6 text-sm text-slate-500 font-medium">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              Без установки программ
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              Первый результат за 5 минут
            </div>
          </div>
        </div>

        {/* Правая часть: Красивый макет редактора кода */}
        <div className="relative">
          {/* Декоративный фон */}
          <div className="absolute -inset-4 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-3xl blur-2xl opacity-50"></div>
          
          <div className="relative bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden">
            {/* Шапка редактора */}
            <div className="bg-slate-800 px-4 py-3 flex items-center gap-2 border-b border-slate-700">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="ml-4 text-xs font-mono text-slate-400">index.html</span>
            </div>
            
            {/* Код */}
            <div className="p-6 font-mono text-sm leading-loose overflow-x-auto">
              <div className="text-slate-500 mb-2">&lt;!-- Твой первый код --&gt;</div>
              <div><span className="text-blue-400">&lt;h1&gt;</span><span className="text-white">Привет, мир!</span><span className="text-blue-400">&lt;/h1&gt;</span></div>
              <div><span className="text-blue-400">&lt;p&gt;</span><span className="text-white">Я учусь программировать.</span><span className="text-blue-400">&lt;/p&gt;</span></div>
              <div><span className="text-blue-400">&lt;button</span> <span className="text-yellow-300">style</span>=<span className="text-green-300">{`"color: red"`}</span><span className="text-blue-400">&gt;</span><span className="text-white">Нажми меня</span><span className="text-blue-400">&lt;/button&gt;</span></div>
            </div>

            {/* Фейковый Preview */}
            <div className="bg-white p-6 m-4 rounded-xl shadow-inner min-h-[150px]">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Результат</div>
              <h1 className="text-2xl font-bold mb-2 text-black">Привет, мир!</h1>
              <p className="text-slate-600 mb-4">Я учусь программировать.</p>
              <button className="text-red-500 font-medium">Нажми меня</button>
            </div>
          </div>
          
          {/* Плавающий бейдж с IQ */}
          <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-4">
            <div className="bg-indigo-100 p-3 rounded-xl">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <div>
              <div className="text-sm text-slate-500 font-medium">Твой прогресс</div>
              <div className="text-xl font-bold text-slate-900">+ 5.0 IQ</div>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
