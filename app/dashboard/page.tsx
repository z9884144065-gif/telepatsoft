"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import Link from "next/link";

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Проверяем, вошел ли пользователь
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push("/login"); // Если не вошел — кидаем на вход
      } else {
        setUser(session.user);
        setLoading(false);
      }
    };
    checkUser();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-xl">Загрузка...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Шапка профиля */}
      <nav className="bg-white border-b border-slate-200 p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl font-extrabold tracking-tight">
            Telepat<span className="text-indigo-600">Soft</span>
          </Link>
          <button onClick={handleLogout} className="text-sm font-semibold text-red-500 hover:text-red-700">
            Выйти
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto p-8 mt-10">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">
            Привет, {user?.user_metadata?.full_name || "Студент"}! 👋
          </h1>
          <p className="text-slate-500 mb-8">Добро пожаловать в твой личный кабинет.</p>

          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6">
            <h2 className="text-lg font-bold text-indigo-900 mb-2">Твой прогресс</h2>
            <p className="text-indigo-700">Пока здесь пусто, но совсем скоро тут появится твой первый курс по HTML/CSS/JS и оценки!</p>

            <Link href="/courses" className="inline-block mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition">
  Перейти к курсам
</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
